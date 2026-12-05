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
} from 'lucide-react';

interface BranchData {
  id: string;
  branchName: string;
  branchType: string;
  mobileNo: string;
  email: string;
  country: string;
  governorate: string;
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
    branchType: 'Main Branch',
    mobileNo: '(965) 65646809',
    email: 'fadel.bohamad@gmail.com',
    country: 'Kuwait',
    governorate: 'Farwaniya Governorate',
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
    branchType: 'Sales Branch',
    mobileNo: '(965) 22458910',
    email: 'salmiya@spotlot.com',
    country: 'Kuwait',
    governorate: 'Hawalli Governorate',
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
      const nextGov = addr.state || addr.governorate || addr.region || '';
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
        nextGov,
        nextCountry,
      ].filter(Boolean);
      const nextAddress = data?.display_name || areaParts.join(', ');

      setDraft((prev) => ({
        ...prev,
        country: nextCountry || prev.country,
        governorate: nextGov || prev.governorate,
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

    map.on('move', () => {
      marker.setLngLat(map.getCenter());
    });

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

  // Sync map when lat/lng changes from input or branch selection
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
      branchType: 'Main Branch',
      mobileNo: '',
      email: '',
      country: 'Kuwait',
      governorate: '',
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
    <div className="aman-page">
      <div className="aman-page__top">
        <h1 className="aman-page__heading">Branches</h1>
      </div>

      {/* 50% Left List / 50% Right Details Split */}
      <div className="aman-split-50">
        {/* Left 50%: Amanrow-style Flat Line List (Name Only) */}
        <section className="aman-card aman-list-card" aria-label="Branches list">
          <div className="aman-list-card__header">
            <span className="aman-list-card__title">Branches</span>
            <button
              type="button"
              className="aman-icon-btn"
              onClick={handleStartAddNew}
              title="Add new branch"
              aria-label="Add new branch"
            >
              <Plus size={16} strokeWidth={2.2} />
            </button>
          </div>

          <div className="aman-line-list" role="listbox" aria-label="Branches">
            {branches.map((branch) => {
              const isSelected = !isAddingNew && branch.id === selectedId;
              return (
                <button
                  key={branch.id}
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  className={`aman-line-row ${
                    isSelected ? 'aman-line-row--selected' : ''
                  }`}
                  onClick={() => handleSelectBranch(branch.id)}
                >
                  {branch.branchName}
                </button>
              );
            })}
          </div>
        </section>

        {/* Right 50%: Selected Branch Details (Amanrow Style + Orosarto Fields) */}
        <section className="aman-card aman-detail-card" aria-label="Selected branch">
          <div className="aman-detail-card__topbar">
            <div className="aman-detail-card__nav">
              {isEditingTop ? (
                <button
                  type="button"
                  className="aman-icon-btn"
                  onClick={handleCancelEdit}
                  title="Back"
                  aria-label="Cancel edit"
                >
                  <ArrowLeft size={16} strokeWidth={2} />
                </button>
              ) : (
                <span className="aman-detail-card__count">
                  {isAddingNew ? 'New Branch' : currentBranch.branchName}
                </span>
              )}
            </div>

            <div className="aman-detail-card__actions">
              {isEditingTop ? (
                <button
                  type="button"
                  className="aman-icon-btn aman-icon-btn--primary"
                  onClick={() => handleSaveChanges('Branch saved.')}
                  title="Save branch"
                  aria-label="Save branch"
                >
                  <Save size={16} strokeWidth={2} />
                </button>
              ) : (
                <button
                  type="button"
                  className="aman-icon-btn"
                  onClick={() => {
                    setIsEditingTop(true);
                    setSaveNotice(null);
                  }}
                  title="Edit branch"
                  aria-label="Edit branch"
                >
                  <Pencil size={16} strokeWidth={2} />
                </button>
              )}
            </div>
          </div>

          {saveNotice && <div className="aman-save-banner">{saveNotice}</div>}

          {/* Orosarto Branch Fields in Amanrow Key-Value Row Style */}
          <div className="aman-info-list">
            <div className="aman-info-row">
              <span className="aman-info-row__label">Branch Name</span>
              {isEditingTop ? (
                <input
                  type="text"
                  className="aman-inline-input"
                  value={draft.branchName}
                  onChange={(e) =>
                    setDraft((prev) => ({ ...prev, branchName: e.target.value }))
                  }
                  placeholder="Enter branch name"
                />
              ) : (
                <span className="aman-info-row__value">{draft.branchName}</span>
              )}
            </div>

            <div className="aman-info-row">
              <span className="aman-info-row__label">Branch Type</span>
              {isEditingTop ? (
                <input
                  type="text"
                  className="aman-inline-input"
                  value={draft.branchType}
                  onChange={(e) =>
                    setDraft((prev) => ({ ...prev, branchType: e.target.value }))
                  }
                  placeholder="Main Branch"
                />
              ) : (
                <span className="aman-info-row__value">{draft.branchType}</span>
              )}
            </div>

            <div className="aman-info-row">
              <span className="aman-info-row__label">Mobile No</span>
              {isEditingTop ? (
                <input
                  type="text"
                  className="aman-inline-input"
                  value={draft.mobileNo}
                  onChange={(e) =>
                    setDraft((prev) => ({ ...prev, mobileNo: e.target.value }))
                  }
                  placeholder="(965) 65646809"
                />
              ) : (
                <span className="aman-info-row__value">{draft.mobileNo}</span>
              )}
            </div>

            <div className="aman-info-row">
              <span className="aman-info-row__label">Email</span>
              {isEditingTop ? (
                <input
                  type="email"
                  className="aman-inline-input"
                  value={draft.email}
                  onChange={(e) =>
                    setDraft((prev) => ({ ...prev, email: e.target.value }))
                  }
                  placeholder="email@example.com"
                />
              ) : (
                <span className="aman-info-row__value">{draft.email}</span>
              )}
            </div>
          </div>

          {/* Amanrow Tabs: Location | Banks | Cashiers */}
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
                {/* Left Location Fields */}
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
                    <span className="aman-info-row__label">Governorate</span>
                    {isEditingLocation ? (
                      <input
                        type="text"
                        className="aman-inline-input"
                        value={draft.governorate}
                        onChange={(e) =>
                          setDraft((prev) => ({ ...prev, governorate: e.target.value }))
                        }
                        placeholder="Governorate / Area"
                      />
                    ) : (
                      <span className="aman-info-row__value">
                        {draft.governorate || '—'}
                      </span>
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
        </section>
      </div>
    </div>
  );
}
