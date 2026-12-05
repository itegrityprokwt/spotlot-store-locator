import { useEffect, useRef, useState, useCallback } from 'react';
import {
  Map as MapLibreMap,
  Marker,
  type StyleSpecification,
} from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import {
  Pencil,
  Save,
  Plus,
  ArrowLeft,
  MapPin,
  Building2,
  Check,
} from 'lucide-react';

interface BranchData {
  id: string;
  branchName: string;
  phoneNo: string;
  faxNo: string;
  physicalStock: 'No' | 'Yes';
  country: string;
  state: string;
  city: string;
  address: string;
  latitude: string;
  longitude: string;
  additionalDetails: string;
}

const INITIAL_BRANCHES: BranchData[] = [
  {
    id: 'branch-1',
    branchName: 'Head Office',
    phoneNo: '(965) 65646809',
    faxNo: '1234561155',
    physicalStock: 'No',
    country: 'Kuwait',
    state: 'Farwaniya Governorate',
    city: 'Ahmadi',
    address:
      'Kuwait University - Shaddadiya Campus, Street 14, Jileeb Al-Shuyoukh - Block 4, Jaleeb Al Shoyoukh, Farwaniya Governorate, 86355, Kuwait',
    latitude: '29.26304',
    longitude: '47.897934',
    additionalDetails: '',
  },
  {
    id: 'branch-2',
    branchName: 'Salmiya Branch',
    phoneNo: '(965) 22458910',
    faxNo: '1234561199',
    physicalStock: 'Yes',
    country: 'Kuwait',
    state: 'Hawalli Governorate',
    city: 'Salmiya',
    address: 'Salem Al Mubarak St, Block 2, Salmiya, Kuwait',
    latitude: '29.33389',
    longitude: '48.07611',
    additionalDetails: '',
  },
];

const ESRI_STYLE: StyleSpecification = {
  version: 8,
  sources: {
    'esri-world-street': {
      type: 'raster',
      tiles: [
        'https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}',
      ],
      tileSize: 256,
      attribution: 'Tiles © Esri',
    },
  },
  layers: [
    {
      id: 'esri-world-street-layer',
      type: 'raster',
      source: 'esri-world-street',
      minzoom: 0,
      maxzoom: 19,
    },
  ],
};

export function VendorBranches() {
  const [branches, setBranches] = useState<BranchData[]>(INITIAL_BRANCHES);
  const [selectedId, setSelectedId] = useState<string>(INITIAL_BRANCHES[0].id);
  const [activeTab, setActiveTab] = useState<'location' | 'banks' | 'cashiers'>('location');

  const currentBranch =
    branches.find((b) => b.id === selectedId) || branches[0];

  const [isEditingTop, setIsEditingTop] = useState(false);
  const [isEditingLocation, setIsEditingLocation] = useState(false);
  const [isAddingNew, setIsAddingNew] = useState(false);
  const [draft, setDraft] = useState<BranchData>(currentBranch);
  const [saveNotice, setSaveNotice] = useState<string | null>(null);

  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<MapLibreMap | null>(null);
  const markerRef = useRef<Marker | null>(null);
  const initialCoordsRef = useRef<{ lat: number; lng: number }>({
    lat: Number(currentBranch.latitude) || 29.26304,
    lng: Number(currentBranch.longitude) || 47.897934,
  });
  const skipNextFlyRef = useRef(false);
  const geocodeAbortRef = useRef<AbortController | null>(null);

  const reverseGeocode = useCallback(async (lat: number, lng: number) => {
    geocodeAbortRef.current?.abort();
    const controller = new AbortController();
    geocodeAbortRef.current = controller;

    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lng}&accept-language=en`,
        { signal: controller.signal }
      );
      if (!res.ok) return;
      const data = await res.json();
      const addr = data?.address || {};

      const nextCountry = addr.country || '';
      const nextState = addr.state || addr.governorate || addr.region || '';
      const nextCity =
        addr.city ||
        addr.town ||
        addr.village ||
        addr.suburb ||
        addr.neighbourhood ||
        addr.county ||
        '';
      const areaParts = [
        addr.road,
        addr.neighbourhood || addr.suburb,
        addr.city_district,
        nextCity,
        nextState,
        nextCountry,
      ].filter(Boolean);
      const nextAddress =
        data?.display_name || areaParts.join(', ');

      setDraft((prev) => ({
        ...prev,
        country: nextCountry || prev.country,
        state: nextState || prev.state,
        city: nextCity || prev.city,
        address: nextAddress || prev.address,
      }));
    } catch {
      // ignore abort or network errors
    }
  }, []);

  const handleSelectBranch = (id: string) => {
    const found = branches.find((b) => b.id === id);
    if (!found) return;
    setSelectedId(id);
    setDraft(found);
    setIsEditingTop(false);
    setIsEditingLocation(false);
    setIsAddingNew(false);
    setSaveNotice(null);
  };

  // Initialize mini map in Location tab
  useEffect(() => {
    if (activeTab !== 'location' || !mapContainerRef.current) return;
    if (mapRef.current) return;

    const { lat, lng } = initialCoordsRef.current;

    const map = new MapLibreMap({
      container: mapContainerRef.current,
      style: ESRI_STYLE,
      center: [lng, lat],
      zoom: 14,
      attributionControl: false,
    });

    const el = document.createElement('div');
    el.className = 'amanrow-map-pin';
    el.innerHTML = `<svg width="30" height="38" viewBox="0 0 36 45" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M18 1.5C8.887 1.5 1.5 8.887 1.5 18C1.5 29.8 16.25 42.3 17.15 43.05C17.64 43.46 18.36 43.46 18.85 43.05C19.75 42.3 34.5 29.8 34.5 18C34.5 8.887 27.113 1.5 18 1.5Z" fill="#1A73E8" stroke="#FFFFFF" stroke-width="2.5"/><circle cx="18" cy="18" r="5" fill="#FFFFFF"/></svg>`;

    const marker = new Marker({ element: el, anchor: 'bottom' })
      .setLngLat([lng, lat])
      .addTo(map);

    // Keep pin at map center while panning/moving map
    map.on('move', () => {
      const center = map.getCenter();
      marker.setLngLat(center);
    });

    // When map finishes moving, update lat/lng & reverse geocode city/area/address
    map.on('moveend', () => {
      const center = map.getCenter();
      skipNextFlyRef.current = true;
      setDraft((prev) => ({
        ...prev,
        latitude: center.lat.toFixed(6),
        longitude: center.lng.toFixed(6),
      }));
      void reverseGeocode(center.lat, center.lng);
    });

    // Clicking on map centers map & updates fields
    map.on('click', (e) => {
      map.flyTo({ center: [e.lngLat.lng, e.lngLat.lat], speed: 1.4, essential: true });
    });

    mapRef.current = map;
    markerRef.current = marker;

    return () => {
      geocodeAbortRef.current?.abort();
      marker.remove();
      markerRef.current = null;
      map.remove();
      mapRef.current = null;
    };
  }, [activeTab, reverseGeocode]);

  // Sync map when lat/lng inputs are edited manually
  useEffect(() => {
    const map = mapRef.current;
    const marker = markerRef.current;
    if (!map || !marker) return;

    if (skipNextFlyRef.current) {
      skipNextFlyRef.current = false;
      return;
    }

    const lat = Number(draft.latitude);
    const lng = Number(draft.longitude);
    if (
      Number.isFinite(lat) &&
      Number.isFinite(lng) &&
      lat >= -90 &&
      lat <= 90 &&
      lng >= -180 &&
      lng <= 180
    ) {
      marker.setLngLat([lng, lat]);
      map.flyTo({ center: [lng, lat], speed: 1.4, essential: true });
    }
  }, [draft.latitude, draft.longitude]);

  const handleStartAddNew = () => {
    const emptyBranch: BranchData = {
      id: `branch-${Date.now()}`,
      branchName: '',
      phoneNo: '',
      faxNo: '',
      physicalStock: 'No',
      country: 'Kuwait',
      state: '',
      city: '',
      address: '',
      latitude: '29.26304',
      longitude: '47.897934',
      additionalDetails: '',
    };
    setDraft(emptyBranch);
    setIsAddingNew(true);
    setIsEditingTop(true);
    setIsEditingLocation(true);
    setActiveTab('location');
    setSaveNotice(null);
  };

  const handleSaveChanges = (noticeText = 'Branch saved.') => {
    const finalName = draft.branchName.trim() || 'New Branch';
    const updatedBranch: BranchData = { ...draft, branchName: finalName };

    if (isAddingNew) {
      setBranches((prev) => [...prev, updatedBranch]);
      setSelectedId(updatedBranch.id);
      setIsAddingNew(false);
    } else {
      setBranches((prev) =>
        prev.map((b) => (b.id === updatedBranch.id ? updatedBranch : b))
      );
    }

    setDraft(updatedBranch);
    setIsEditingTop(false);
    setIsEditingLocation(false);
    setSaveNotice(noticeText);
  };

  const handleCancelEdit = () => {
    setDraft(currentBranch);
    setIsAddingNew(false);
    setIsEditingTop(false);
    setIsEditingLocation(false);
    setSaveNotice(null);
  };

  return (
    <div className="aman-branches-layout">
      {/* Left Side: Flat List of Branches (No Tree Structure) */}
      <aside className="aman-branches-list-panel" aria-label="Branches list">
        <div className="aman-branches-list-panel__header">
          <div>
            <h2 className="aman-branches-list-panel__title">Branches</h2>
            <span className="aman-branches-list-panel__sub">
              {branches.length} {branches.length === 1 ? 'branch' : 'branches'}
            </span>
          </div>
          <button
            type="button"
            className="aman-icon-btn aman-icon-btn--dark"
            onClick={handleStartAddNew}
            title="Add new branch"
            aria-label="Add new branch"
          >
            <Plus size={16} strokeWidth={2.2} />
          </button>
        </div>

        <div className="aman-branches-list" role="listbox" aria-label="Branches">
          {branches.map((branch) => {
            const isSelected = !isAddingNew && branch.id === selectedId;
            return (
              <button
                key={branch.id}
                type="button"
                role="option"
                aria-selected={isSelected}
                className={`aman-branch-item ${
                  isSelected ? 'aman-branch-item--selected' : ''
                }`}
                onClick={() => handleSelectBranch(branch.id)}
              >
                <span className="aman-branch-item__left">
                  <Building2 size={16} strokeWidth={1.9} />
                  <span className="aman-branch-item__name">{branch.branchName}</span>
                </span>
                <Check size={15} strokeWidth={2.3} className="aman-branch-item__check" />
              </button>
            );
          })}
        </div>
      </aside>

      {/* Right Side: Selected Branch Details */}
      <div className="aman-branches">
        <div className="aman-branches__header">
          <div className="aman-branches__header-left">
            <h1 className="aman-branches__title">
              {isAddingNew ? 'New Branch' : currentBranch.branchName}
            </h1>
          </div>

          <div className="aman-branches__header-actions">
            <button
              type="button"
              className="aman-icon-btn aman-icon-btn--dark"
              onClick={handleStartAddNew}
              title="Add new branch"
              aria-label="Add new branch"
            >
              <Plus size={16} strokeWidth={2.2} />
            </button>
          {isEditingTop ? (
            <>
              <button
                type="button"
                className="aman-icon-btn"
                onClick={handleCancelEdit}
                title="Cancel"
                aria-label="Cancel edit"
              >
                <ArrowLeft size={16} strokeWidth={2} />
              </button>
              <button
                type="button"
                className="aman-icon-btn aman-icon-btn--primary"
                onClick={() => handleSaveChanges('Branch details saved.')}
                title="Save branch"
                aria-label="Save branch"
              >
                <Save size={16} strokeWidth={2} />
              </button>
            </>
          ) : (
            <button
              type="button"
              className="aman-icon-btn"
              onClick={() => {
                setIsEditingTop(true);
                setSaveNotice(null);
              }}
              title="Edit branch details"
              aria-label="Edit branch details"
            >
              <Pencil size={16} strokeWidth={2} />
            </button>
          )}
        </div>
      </div>

      {saveNotice && <div className="aman-save-banner">{saveNotice}</div>}

      {/* Top Info Table (Inline Editable) */}
      <div className="aman-info-list">
        {(isEditingTop || isAddingNew) && (
          <div className="aman-info-row">
            <span className="aman-info-row__label">Branch Name</span>
            <input
              type="text"
              className="aman-inline-input"
              value={draft.branchName}
              onChange={(e) =>
                setDraft((prev) => ({ ...prev, branchName: e.target.value }))
              }
              placeholder="Enter branch name"
            />
          </div>
        )}

        <div className="aman-info-row">
          <span className="aman-info-row__label">Phone No.</span>
          {isEditingTop ? (
            <input
              type="text"
              className="aman-inline-input"
              value={draft.phoneNo}
              onChange={(e) =>
                setDraft((prev) => ({ ...prev, phoneNo: e.target.value }))
              }
              placeholder="(965) 65646809"
            />
          ) : (
            <span className="aman-info-row__value">{draft.phoneNo}</span>
          )}
        </div>

        <div className="aman-info-row">
          <span className="aman-info-row__label">Fax No.</span>
          {isEditingTop ? (
            <input
              type="text"
              className="aman-inline-input"
              value={draft.faxNo}
              onChange={(e) =>
                setDraft((prev) => ({ ...prev, faxNo: e.target.value }))
              }
              placeholder="1234561155"
            />
          ) : (
            <span className="aman-info-row__value">{draft.faxNo}</span>
          )}
        </div>

        <div className="aman-info-row">
          <span className="aman-info-row__label">Physical Stock</span>
          {isEditingTop ? (
            <select
              className="aman-inline-input"
              value={draft.physicalStock}
              onChange={(e) =>
                setDraft((prev) => ({
                  ...prev,
                  physicalStock: e.target.value as 'No' | 'Yes',
                }))
              }
            >
              <option value="No">No</option>
              <option value="Yes">Yes</option>
            </select>
          ) : (
            <span className="aman-info-row__value">{draft.physicalStock}</span>
          )}
        </div>
      </div>

      {/* Tabs: Location | Banks | Cashiers */}
      <div className="aman-tabs" role="tablist">
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'location'}
          className={`aman-tab ${activeTab === 'location' ? 'aman-tab--active' : ''}`}
          onClick={() => setActiveTab('location')}
        >
          Location
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'banks'}
          className={`aman-tab ${activeTab === 'banks' ? 'aman-tab--active' : ''}`}
          onClick={() => setActiveTab('banks')}
        >
          Banks
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'cashiers'}
          className={`aman-tab ${activeTab === 'cashiers' ? 'aman-tab--active' : ''}`}
          onClick={() => setActiveTab('cashiers')}
        >
          Cashiers
        </button>
      </div>

      {/* Tab Content */}
      {activeTab === 'location' && (
        <div className="aman-location-section">
          <div className="aman-location-toolbar">
            {isEditingLocation ? (
              <>
                <button
                  type="button"
                  className="aman-icon-btn"
                  onClick={handleCancelEdit}
                  title="Back"
                  aria-label="Back"
                >
                  <ArrowLeft size={16} strokeWidth={2} />
                </button>
                <button
                  type="button"
                  className="aman-icon-btn aman-icon-btn--primary"
                  onClick={() => handleSaveChanges('Location saved.')}
                  title="Save location"
                  aria-label="Save location"
                >
                  <Save size={16} strokeWidth={2} />
                </button>
              </>
            ) : (
              <button
                type="button"
                className="aman-icon-btn"
                onClick={() => {
                  setIsEditingLocation(true);
                  setSaveNotice(null);
                }}
                title="Edit location"
                aria-label="Edit location"
              >
                <Pencil size={16} strokeWidth={2} />
              </button>
            )}
          </div>

          <div className="aman-location-grid">
            {/* Left Fields */}
            <div className="aman-location-fields">
              <div className="aman-info-row">
                <span className="aman-info-row__label">Country</span>
                {isEditingLocation ? (
                  <input
                    type="text"
                    className="aman-inline-input"
                    value={draft.country}
                    onChange={(e) =>
                      setDraft((prev) => ({ ...prev, country: e.target.value }))
                    }
                    placeholder="Country"
                  />
                ) : (
                  <span className="aman-info-row__value">{draft.country}</span>
                )}
              </div>

              <div className="aman-info-row">
                <span className="aman-info-row__label">State</span>
                {isEditingLocation ? (
                  <input
                    type="text"
                    className="aman-inline-input"
                    value={draft.state}
                    onChange={(e) =>
                      setDraft((prev) => ({ ...prev, state: e.target.value }))
                    }
                    placeholder="State / Area"
                  />
                ) : (
                  <span className="aman-info-row__value">{draft.state || '—'}</span>
                )}
              </div>

              <div className="aman-info-row">
                <span className="aman-info-row__label">City</span>
                {isEditingLocation ? (
                  <input
                    type="text"
                    className="aman-inline-input"
                    value={draft.city}
                    onChange={(e) =>
                      setDraft((prev) => ({ ...prev, city: e.target.value }))
                    }
                    placeholder="City"
                  />
                ) : (
                  <span className="aman-info-row__value">{draft.city}</span>
                )}
              </div>

              <div className="aman-info-row">
                <span className="aman-info-row__label">Address</span>
                {isEditingLocation ? (
                  <textarea
                    className="aman-inline-textarea"
                    rows={3}
                    value={draft.address}
                    onChange={(e) =>
                      setDraft((prev) => ({ ...prev, address: e.target.value }))
                    }
                    placeholder="Street, block, area"
                  />
                ) : (
                  <span className="aman-info-row__value">{draft.address}</span>
                )}
              </div>

              <div className="aman-info-row">
                <span className="aman-info-row__label">Latitude</span>
                {isEditingLocation ? (
                  <input
                    type="text"
                    className="aman-inline-input"
                    value={draft.latitude}
                    onChange={(e) =>
                      setDraft((prev) => ({ ...prev, latitude: e.target.value }))
                    }
                  />
                ) : (
                  <span className="aman-info-row__value">{draft.latitude}</span>
                )}
              </div>

              <div className="aman-info-row">
                <span className="aman-info-row__label">Longitude</span>
                {isEditingLocation ? (
                  <input
                    type="text"
                    className="aman-inline-input"
                    value={draft.longitude}
                    onChange={(e) =>
                      setDraft((prev) => ({ ...prev, longitude: e.target.value }))
                    }
                  />
                ) : (
                  <span className="aman-info-row__value">{draft.longitude}</span>
                )}
              </div>
            </div>

            {/* Right Map + Location Details + Save Address */}
            <div className="aman-map-card">
              <div className="aman-map-box">
                <div ref={mapContainerRef} className="aman-map-canvas" />
                <div className="aman-map-zoom">
                  <button
                    type="button"
                    className="aman-map-zoom__btn"
                    onClick={() => mapRef.current?.zoomIn({ duration: 200 })}
                    aria-label="Zoom in"
                  >
                    +
                  </button>
                  <button
                    type="button"
                    className="aman-map-zoom__btn"
                    onClick={() => mapRef.current?.zoomOut({ duration: 200 })}
                    aria-label="Zoom out"
                  >
                    −
                  </button>
                </div>
              </div>

              <div className="aman-loc-details">
                <span className="aman-loc-details__caption">Location details</span>
                <div className="aman-loc-details__summary">
                  <MapPin size={18} className="aman-loc-details__pin" />
                  <div>
                    <div className="aman-loc-details__city">
                      {draft.city || 'Location'}
                    </div>
                    <div className="aman-loc-details__addr">
                      {draft.address || `${draft.latitude}, ${draft.longitude}`}
                    </div>
                  </div>
                </div>

                <input
                  type="text"
                  className="aman-inline-input"
                  value={draft.additionalDetails}
                  onChange={(e) =>
                    setDraft((prev) => ({
                      ...prev,
                      additionalDetails: e.target.value,
                    }))
                  }
                  placeholder="Additional address details"
                />

                <button
                  type="button"
                  className="aman-save-addr-btn"
                  onClick={() => handleSaveChanges('Address saved.')}
                >
                  Save address
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'banks' && (
        <div className="aman-tab-placeholder">
          No banks added yet. (Hardcoded placeholder — API will be connected later.)
        </div>
      )}

      {activeTab === 'cashiers' && (
        <div className="aman-tab-placeholder">
          No cashiers added yet. (Hardcoded placeholder — API will be connected later.)
        </div>
      )}
      </div>
    </div>
  );
}
