import {
  IonPage,
  IonContent,
  IonHeader,
  IonToolbar,
  IonTitle,
  IonList,
  IonItem,
  IonLabel,
  IonButton,
  IonButtons,
  IonSelect,
  IonSelectOption,
  IonIcon,
  IonSearchbar,
  IonBadge,
  IonToast,
  SearchbarCustomEvent,
  SelectCustomEvent
} from '@ionic/react';

import { useState, useMemo, useEffect } from 'react';
import SearchAndSortBar, { SortOption } from '../components/SearchAndSortBar';
import { useHistory, useLocation, useParams } from 'react-router-dom';
import {
  businessOutline,
  locationOutline,
  arrowUpOutline,
  arrowDownOutline,
  calendarOutline,
  pricetagOutline,
  imageOutline,
  warningOutline,
  refreshOutline,
  addOutline,
  createOutline,
  informationCircleOutline,
  mapOutline,
} from 'ionicons/icons';

import EmptyState from '../components/EmptyState';
import LoadingSpinner from '../components/LoadingSpinner';
import { useInspectionSites, InspectionSiteWithSummary } from '../hooks/useInspectionSites';
import MapViewerModal from '../components/map/MapViewerModal';
import useSyncFeedback from '../hooks/useSyncFeedback';
import SiteModal from '../components/admin/SiteModal';
import { SiteDetailModal } from '../components/admin/SiteDetailModal';
import {
  SITE_TYPES,
  POULTRY_TYPES,
  CHICKEN_TYPES,
  getSiteTypeLabel,
  getPoultryTypeLabel,
  getChickenTypeLabel
} from '../constants/siteConstants';

export default function AdminInspectionSites() {
  const history = useHistory();
  const location = useLocation();
  const params = useParams<{ siteId?: string; id?: string }>();
  const queryParams = new URLSearchParams(location.search);
  const targetSiteId = params.siteId || params.id || queryParams.get('siteId');

  const { sites, loading, fetchInspectionSites } = useInspectionSites();
  const { syncToast, triggerSync, dismissSyncToast } = useSyncFeedback();
  const [searchTerm, setSearchTerm] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [poultryTypeFilter, setPoultryTypeFilter] = useState('all');
  const [chickenTypeFilter, setChickenTypeFilter] = useState('all');
  const [sortBy, setSortBy] = useState('site_name');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');

  // Identify focused site from map navigation
  const selectedSite = useMemo(() => {
    if (!targetSiteId) return null;
    return sites.find(s => String(s.id) === String(targetSiteId)) || null;
  }, [sites, targetSiteId]);

  // Scroll to focused site card once loaded
  useEffect(() => {
    if (selectedSite) {
      const timer = setTimeout(() => {
        const el = document.getElementById(`site-card-${selectedSite.id}`);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
      }, 200);
      return () => clearTimeout(timer);
    }
  }, [selectedSite]);

  // Map modal state
  const [showMapModal, setShowMapModal] = useState(false);
  const [mapTarget, setMapTarget] = useState<InspectionSiteWithSummary | null>(null);

  // Add/Edit Site modal state
  const [showSiteModal, setShowSiteModal] = useState(false);
  const [selectedSiteForEdit, setSelectedSiteForEdit] = useState<InspectionSiteWithSummary | null>(null);

  // Site Detail modal state
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [selectedSiteForDetail, setSelectedSiteForDetail] = useState<InspectionSiteWithSummary | null>(null);

  const handleOpenAddSite = () => {
    setSelectedSiteForEdit(null);
    setShowSiteModal(true);
  };

  const handleOpenEditSite = (site: InspectionSiteWithSummary) => {
    setSelectedSiteForEdit(site);
    setShowSiteModal(true);
  };

  const filteredSites = useMemo(() => {
    const list = sites.filter(s => {
      if (typeFilter !== 'all' && s.site_type?.toUpperCase() !== typeFilter.toUpperCase()) {
        return false;
      }
      if (poultryTypeFilter !== 'all' && s.poultry_type?.toUpperCase() !== poultryTypeFilter.toUpperCase()) {
        return false;
      }
      if (chickenTypeFilter !== 'all' && s.chicken_type?.toUpperCase() !== chickenTypeFilter.toUpperCase()) {
        return false;
      }
      if (!searchTerm) return true;
      const term = searchTerm.toLowerCase();
      return (
        s.site_name?.toLowerCase().includes(term) ||
        s.site_code?.toLowerCase().includes(term) ||
        s.address?.toLowerCase().includes(term) ||
        s.site_type?.toLowerCase().includes(term) ||
        getPoultryTypeLabel(s.poultry_type).toLowerCase().includes(term) ||
        getChickenTypeLabel(s.chicken_type).toLowerCase().includes(term)
      );
    }).sort((a, b) => {
      const aVal = String(a[sortBy as keyof InspectionSiteWithSummary] ?? '').toLowerCase();
      const bVal = String(b[sortBy as keyof InspectionSiteWithSummary] ?? '').toLowerCase();
      if (aVal < bVal) return sortOrder === 'asc' ? -1 : 1;
      if (aVal > bVal) return sortOrder === 'asc' ? 1 : -1;
      return 0;
    });

    // If navigated from map with a selected site, prioritize it at the top
    if (selectedSite) {
      const idx = list.findIndex(s => s.id === selectedSite.id);
      if (idx > 0) {
        const [target] = list.splice(idx, 1);
        list.unshift(target);
      }
    }

    return list;
  }, [sites, typeFilter, poultryTypeFilter, chickenTypeFilter, searchTerm, sortBy, sortOrder, selectedSite]);

  const handleSort = (field: string) => {
    if (sortBy === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(field);
      setSortOrder('asc');
    }
  };

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar style={{ '--background': '#1a365d', '--color': '#ffffff' }}>
          <IonTitle style={{ fontWeight: 'bold' }}>INSPECTION SITES DIRECTORY</IonTitle>
          <IonButtons slot="end" style={{ display: 'flex', alignItems: 'center', gap: '8px', paddingRight: '8px' }}>
            <IonButton
              fill="solid"
              color="primary"
              onClick={handleOpenAddSite}
              style={{
                fontWeight: 700,
                fontSize: '13px',
                '--background': '#ffffff',
                '--color': '#1a365d',
                '--box-shadow': '0 2px 6px rgba(0,0,0,0.2)',
                borderRadius: '6px'
              }}
            >
              <IonIcon icon={addOutline} slot="start" style={{ fontSize: '18px', color: '#1a365d' }} />
              <span style={{ color: '#1a365d', fontWeight: 800 }}>+ ADD SITE</span>
            </IonButton>
            <IonButton onClick={() => triggerSync(fetchInspectionSites)} style={{ '--color': '#ffffff' }}>
              <IonIcon icon={refreshOutline} />
            </IonButton>
          </IonButtons>
        </IonToolbar>

        <SearchAndSortBar
          searchTerm={searchTerm}
          onSearchChange={setSearchTerm}
          placeholder="Search sites..."
          sortBy={sortBy === 'site_name' ? (sortOrder === 'asc' ? 'name_asc' : 'name_desc') : sortBy === 'site_code' ? 'code' : 'type'}
          onSortChange={(val) => {
            if (val === 'name_asc') { setSortBy('site_name'); setSortOrder('asc'); }
            else if (val === 'name_desc') { setSortBy('site_name'); setSortOrder('desc'); }
            else if (val === 'code') { setSortBy('site_code'); setSortOrder('asc'); }
            else if (val === 'type') { setSortBy('site_type'); setSortOrder('asc'); }
          }}
          sortOptions={[
            { value: 'name_asc', label: 'Name (A-Z)' },
            { value: 'name_desc', label: 'Name (Z-A)' },
            { value: 'code', label: 'Code' },
            { value: 'type', label: 'Type' }
          ]}
          sortPlaceholder="Sort"
        >
          <div className="sort-control-wrapper">
            <IonSelect
              value={typeFilter}
              onIonChange={(e: SelectCustomEvent) => setTypeFilter(e.detail.value || 'all')}
              interface="popover"
              className="sort-select-chip"
            >
              <IonSelectOption value="all">All Types</IonSelectOption>
              {SITE_TYPES.map(t => (
                <IonSelectOption key={t.value} value={t.value}>{t.label}</IonSelectOption>
              ))}
            </IonSelect>
          </div>

          <div className="sort-control-wrapper">
            <IonSelect
              value={poultryTypeFilter}
              onIonChange={(e: SelectCustomEvent) => setPoultryTypeFilter(e.detail.value || 'all')}
              interface="popover"
              className="sort-select-chip"
            >
              <IonSelectOption value="all">All Poultry</IonSelectOption>
              {POULTRY_TYPES.map(p => (
                <IonSelectOption key={p.value} value={p.value}>{p.label}</IonSelectOption>
              ))}
            </IonSelect>
          </div>

          <div className="sort-control-wrapper">
            <IonSelect
              value={chickenTypeFilter}
              onIonChange={(e: SelectCustomEvent) => setChickenTypeFilter(e.detail.value || 'all')}
              interface="popover"
              className="sort-select-chip"
            >
              <IonSelectOption value="all">All Chickens</IonSelectOption>
              {CHICKEN_TYPES.map(c => (
                <IonSelectOption key={c.value} value={c.value}>{c.label}</IonSelectOption>
              ))}
            </IonSelect>
          </div>

          {/* Add Site Button on the Most Right of the Search and Sort Bar */}
          <button
            type="button"
            onClick={handleOpenAddSite}
            style={{
              marginLeft: 'auto',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '6px',
              height: '42px',
              padding: '0 16px',
              backgroundColor: '#1a365d',
              color: '#ffffff',
              border: 'none',
              borderRadius: '21px',
              fontWeight: 700,
              fontSize: '13px',
              cursor: 'pointer',
              boxShadow: '0 2px 6px rgba(26, 54, 93, 0.3)',
              transition: 'all 0.2s ease',
              whiteSpace: 'nowrap'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = '#2c5282';
              e.currentTarget.style.transform = 'translateY(-1px)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = '#1a365d';
              e.currentTarget.style.transform = 'translateY(0)';
            }}
            title="Add Site"
          >
            <IonIcon icon={addOutline} style={{ fontSize: '18px', fontWeight: 'bold' }} />
            <span>ADD SITE</span>
          </button>
        </SearchAndSortBar>
      </IonHeader>

      <IonContent className="ion-padding" style={{ '--background': '#f1f5f9' }}>
        {/* Banner when navigated from map with a focused site */}
        {selectedSite && (
          <div
            style={{
              backgroundColor: '#eff6ff',
              border: '1.5px solid #93c5fd',
              borderRadius: '12px',
              padding: '12px 16px',
              marginBottom: '16px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: '10px',
              boxShadow: '0 2px 8px rgba(37,99,235,0.08)'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <IonIcon icon={businessOutline} style={{ color: '#1a365d', fontSize: '24px' }} />
              <div>
                <strong style={{ color: '#1a365d', fontSize: '15px' }}>
                  Viewing Site Details: {selectedSite.site_name}
                </strong>
                <span style={{ fontSize: '12px', color: '#475569', display: 'block' }}>
                  Code: {selectedSite.site_code} &bull; {selectedSite.address || 'Manolo Fortich'}
                </span>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
              <IonButton
                size="small"
                fill="outline"
                color="dark"
                onClick={() => history.push('/inspection-sites')}
              >
                View All Sites
              </IonButton>
              <IonButton
                size="small"
                fill="solid"
                color="primary"
                onClick={() => history.push('/dashboard')}
              >
                &larr; Back to Dashboard
              </IonButton>
            </div>
          </div>
        )}

        {loading ? (
          <LoadingSpinner />
        ) : filteredSites.length === 0 ? (
          <EmptyState
            title="NO INSPECTION SITES FOUND"
            message={searchTerm || typeFilter !== 'all' ? 'TRY A DIFFERENT FILTER OR SEARCH TERM' : 'NO SITES REGISTERED YET'}
          />
        ) : (
          <IonList style={{ background: 'transparent' }}>
            {filteredSites.map((site) => {
              const hasCritical = (site.critical_readings || 0) > 0;
              const hasAvgAmmonia = site.avg_ammonia !== null && site.avg_ammonia !== undefined;
              const isSelected = selectedSite && site.id === selectedSite.id;

              return (
                <IonItem
                  id={`site-card-${site.id}`}
                  key={site.id}
                  style={{
                    '--background': '#ffffff',
                    borderRadius: '12px',
                    marginBottom: '12px',
                    boxShadow: isSelected ? '0 4px 16px rgba(37,99,235,0.22)' : '0 2px 8px rgba(0,0,0,0.04)',
                    borderLeft: `5px solid ${hasCritical ? '#dc2626' : site.is_active ? '#1a365d' : '#94a3b8'}`,
                    outline: isSelected ? '2px solid #2563eb' : 'none',
                    outlineOffset: isSelected ? '1px' : '0'
                  }}
                >
                  <IonLabel style={{ margin: '14px 0' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap', marginBottom: '4px' }}>
                      <h2
                        style={{ color: '#1a365d', fontWeight: 'bold', fontSize: '17px', margin: 0, cursor: 'pointer' }}
                        onClick={() => {
                          setSelectedSiteForDetail(site);
                          setShowDetailModal(true);
                        }}
                        title="Click to view full site details"
                      >
                        <IonIcon icon={businessOutline} style={{ verticalAlign: 'middle', marginRight: '6px' }} />
                        {site.site_name}
                      </h2>
                      {isSelected && (
                        <IonBadge color="primary" style={{ fontSize: '11px', display: 'inline-flex', alignItems: 'center', gap: '3px' }}>
                          <IonIcon icon={locationOutline} /> Selected From Map
                        </IonBadge>
                      )}
                      <IonBadge color="primary" style={{ fontSize: '11px' }}>
                        {site.site_code}
                      </IonBadge>
                      <IonBadge color="secondary" style={{ fontSize: '11px' }}>
                        {getSiteTypeLabel(site.site_type)}
                      </IonBadge>
                      {site.poultry_type && (
                        <IonBadge color="tertiary" style={{ fontSize: '11px' }}>
                          Poultry: {getPoultryTypeLabel(site.poultry_type)}
                        </IonBadge>
                      )}
                      {site.chicken_type && (
                        <IonBadge color="dark" style={{ fontSize: '11px' }}>
                          Chicken: {getChickenTypeLabel(site.chicken_type)}
                        </IonBadge>
                      )}
                      {!site.is_active && (
                        <IonBadge color="medium" style={{ fontSize: '11px' }}>
                          INACTIVE
                        </IonBadge>
                      )}
                    </div>

                    <p style={{ color: '#475569', fontSize: '13px', margin: '3px 0' }}>
                      <IonIcon icon={locationOutline} style={{ verticalAlign: 'middle', marginRight: '4px', color: '#059669' }} />
                      {site.address || 'Address not specified'}
                      {site.area_size_hectares ? ` • ${site.area_size_hectares} ha` : ''}
                      {site.current_latitude && site.current_longitude ? ` (${site.current_latitude.toFixed(4)}°, ${site.current_longitude.toFixed(4)}°)` : ''}
                    </p>

                    {/* Summary metrics chips from inspection_site_summary */}
                    <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginTop: '8px' }}>
                      <span style={{ fontSize: '11px', color: '#1e293b', backgroundColor: '#f1f5f9', padding: '3px 8px', borderRadius: '6px', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                        <IonIcon icon={calendarOutline} style={{ color: '#2563eb' }} />
                        <b>{site.schedule_count || 0}</b> Schedules
                      </span>

                      <span style={{ fontSize: '11px', color: '#1e293b', backgroundColor: '#f1f5f9', padding: '3px 8px', borderRadius: '6px', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                        <IonIcon icon={pricetagOutline} style={{ color: '#0891b2' }} />
                        <b>{site.tag_count || 0}</b> Tags
                      </span>

                      <span style={{ fontSize: '11px', color: '#1e293b', backgroundColor: '#f1f5f9', padding: '3px 8px', borderRadius: '6px', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                        <IonIcon icon={imageOutline} style={{ color: '#7c3aed' }} />
                        <b>{site.photo_count || 0}</b> Photos
                      </span>

                      {hasAvgAmmonia && (
                        <span style={{ fontSize: '11px', color: (site.avg_ammonia || 0) > 25 ? '#dc2626' : '#15803d', backgroundColor: (site.avg_ammonia || 0) > 25 ? '#fef2f2' : '#f0fdf4', padding: '3px 8px', borderRadius: '6px', display: 'inline-flex', alignItems: 'center', gap: '4px', fontWeight: 'bold' }}>
                          Avg NH₃: {site.avg_ammonia?.toFixed(1)} PPM
                        </span>
                      )}

                      {hasCritical && (
                        <span style={{ fontSize: '11px', color: '#dc2626', backgroundColor: '#fee2e2', padding: '3px 8px', borderRadius: '6px', display: 'inline-flex', alignItems: 'center', gap: '4px', fontWeight: 'bold' }}>
                          <IonIcon icon={warningOutline} />
                          {site.critical_readings} Critical Readings
                        </span>
                      )}

                      {site.last_inspection_at && (
                        <span style={{ fontSize: '11px', color: '#64748b', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                          Last inspected: {new Date(site.last_inspection_at).toLocaleDateString()}
                        </span>
                      )}
                    </div>
                  </IonLabel>

                  <div style={{ textAlign: 'right', display: 'flex', flexDirection: 'column', alignItems: 'flex-end', justifyContent: 'center', gap: '6px' }}>
                    <IonButton
                      size="small"
                      fill="outline"
                      color="tertiary"
                      onClick={() => {
                        setSelectedSiteForDetail(site);
                        setShowDetailModal(true);
                      }}
                    >
                      <IonIcon icon={informationCircleOutline} slot="start" /> Details
                    </IonButton>
                    <IonButton
                      size="small"
                      fill="outline"
                      color="primary"
                      onClick={() => handleOpenEditSite(site)}
                    >
                      <IonIcon icon={createOutline} slot="start" /> Edit
                    </IonButton>
                    <IonButton
                      size="small"
                      fill="outline"
                      color="secondary"
                      onClick={() => {
                        setMapTarget(site);
                        setShowMapModal(true);
                      }}
                    >
                      <IonIcon icon={locationOutline} slot="start" /> Map
                    </IonButton>
                  </div>
                </IonItem>
              );
            })}
          </IonList>
        )}

        {/* Site Detail Modal */}
        <SiteDetailModal
          isOpen={showDetailModal}
          onClose={() => {
            setShowDetailModal(false);
            setSelectedSiteForDetail(null);
          }}
          site={selectedSiteForDetail}
          onOpenInSites={(siteId) => {
            setShowDetailModal(false);
            const el = document.getElementById(`site-card-${siteId}`);
            if (el) {
              el.scrollIntoView({ behavior: 'smooth', block: 'center' });
            }
          }}
        />

        {/* Site Add / Edit Modal */}
        <SiteModal
          isOpen={showSiteModal}
          onClose={() => {
            setShowSiteModal(false);
            setSelectedSiteForEdit(null);
          }}
          site={selectedSiteForEdit}
          onSaved={() => {
            fetchInspectionSites();
          }}
        />

        {/* Map Viewer Modal */}
        {mapTarget && (
          <MapViewerModal
            isOpen={showMapModal}
            onDismiss={() => {
              setShowMapModal(false);
              setMapTarget(null);
            }}
            title={`${mapTarget.site_name} Location`}
            siteName={mapTarget.site_name}
            siteId={mapTarget.id}
            latitude={mapTarget.current_latitude || 8.3697}
            longitude={mapTarget.current_longitude || 124.8640}
            areaHectares={mapTarget.area_size_hectares}
            onSelectSite={(id) => {
              const s = sites.find(x => x.id === id);
              if (s) {
                setSelectedSiteForDetail(s);
                setShowDetailModal(true);
              }
            }}
          />
        )}

        <IonToast
          isOpen={syncToast.isOpen}
          onDidDismiss={dismissSyncToast}
          message={syncToast.message}
          duration={syncToast.duration}
          color={syncToast.color}
          position="bottom"
        />
      </IonContent>
    </IonPage>
  );
}
