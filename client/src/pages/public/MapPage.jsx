import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { MapContainer, TileLayer, CircleMarker, Popup, GeoJSON, ZoomControl } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import { Layers, Maximize2, Minimize2, Search, ShieldAlert } from 'lucide-react';
import { fetchGisFeatures, fetchGisSummary } from '../../api/apiClient';
import { PageHeader } from '../../components/ui/PageHeader';
import { HeritageHubNav } from '../../components/HeritageHubNav';

/**
 * Neutral regional map framing centered on Alluri Sitharama Raju (ASR) district highlands.
 * Strictly a REGIONAL reference view — NOT a verified Salugu GP pin or boundary!
 */
const ASR_REGIONAL_CENTER = [18.08, 82.66];

export function MapPage() {
  const { i18n, t } = useTranslation();
  const isTe = i18n.language === 'te';
  const [featureType, setFeatureType] = useState('');
  const [q, setQ] = useState('');
  const [showBoundaries, setShowBoundaries] = useState(true);
  const [showPoints, setShowPoints] = useState(true);
  const [fullScreen, setFullScreen] = useState(false);
  const [tileError, setTileError] = useState(false);

  const summaryQuery = useQuery({ queryKey: ['gis-summary'], queryFn: fetchGisSummary });
  const featuresQuery = useQuery({
    queryKey: ['gis-features', featureType, q],
    queryFn: () =>
      fetchGisFeatures({
        ...(featureType ? { featureType } : {}),
        ...(q.trim() ? { q: q.trim() } : {}),
      }),
  });

  const features = (featuresQuery.data?.data || []).filter((f) => {
    const isBoundary = f.geometry?.type === 'Polygon' || f.geometry?.type === 'LineString';
    if (isBoundary && !showBoundaries) return false;
    if (!isBoundary && !showPoints) return false;
    return true;
  });

  return (
    <div>
      <PageHeader
        title={t('map.title')}
        subtitle={t('map.subtitle')}
        status="pending_verification"
      />
      <HeritageHubNav />

      <div className="mx-auto max-w-7xl space-y-6 px-4 py-10 sm:px-6">
        {/* Mandatory KI-01 Regional Disclaimer */}
        <div className="rounded-2xl border border-gold-600/40 bg-gold-100/50 p-4 text-sm text-ink-900">
          <p className="inline-flex items-center gap-2 font-bold text-forest-900">
            <ShieldAlert className="h-4 w-4 text-gold-700" aria-hidden="true" />
            {t('map.disclaimerTitle')}
          </p>
          <p className="mt-1 leading-relaxed text-ink-700">{t('map.disclaimerBody')}</p>
        </div>

        {/* Search, Layer Toggles & Category Filters */}
        <div className="flex flex-col gap-3 rounded-2xl border border-sand-200 bg-surface p-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-1 flex-wrap items-center gap-3">
            <div className="relative min-w-[200px] flex-1 sm:max-w-xs">
              <Search
                className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-ink-500"
                aria-hidden="true"
              />
              <input
                type="search"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder={t('map.searchPlaceholder')}
                aria-label={t('map.searchPlaceholder')}
                className="w-full rounded-xl border border-sand-200 py-2 pr-3 pl-9 text-sm focus:border-forest-700 focus:outline-none"
              />
            </div>

            <select
              value={featureType}
              onChange={(e) => setFeatureType(e.target.value)}
              aria-label={t('map.categoryFilter')}
              className="rounded-xl border border-sand-200 bg-ivory-50 px-3 py-2 text-sm text-ink-900"
            >
              <option value="">{t('map.allLayers')}</option>
              <option value="gp_boundary">GP Boundary</option>
              <option value="ward_boundary">Ward Boundary</option>
              <option value="school">Schools</option>
              <option value="anganwadi">Anganwadi</option>
              <option value="healthcare">Healthcare</option>
              <option value="drinking_water">Drinking Water</option>
              <option value="development_project">Development Projects</option>
              <option value="emergency_facility">Emergency Facilities</option>
            </select>
          </div>

          <div className="flex flex-wrap items-center gap-3 text-xs font-semibold">
            <span className="inline-flex items-center gap-1 text-ink-600">
              <Layers className="h-3.5 w-3.5" aria-hidden="true" />
              {t('map.layers')}:
            </span>
            <label className="inline-flex items-center gap-1.5">
              <input
                type="checkbox"
                checked={showBoundaries}
                onChange={(e) => setShowBoundaries(e.target.checked)}
              />
              {t('map.boundaries')}
            </label>
            <label className="inline-flex items-center gap-1.5">
              <input
                type="checkbox"
                checked={showPoints}
                onChange={(e) => setShowPoints(e.target.checked)}
              />
              {t('map.points')}
            </label>
            <button
              type="button"
              onClick={() => setFullScreen((f) => !f)}
              className="inline-flex items-center gap-1 rounded-lg border border-sand-200 px-2.5 py-1.5 hover:bg-sand-100"
            >
              {fullScreen ? (
                <Minimize2 className="h-3.5 w-3.5" />
              ) : (
                <Maximize2 className="h-3.5 w-3.5" />
              )}
              <span>{fullScreen ? t('map.exitFull') : t('map.fullScreen')}</span>
            </button>
          </div>
        </div>

        {/* Interactive Leaflet Map Container */}
        <div
          className={`relative overflow-hidden rounded-3xl border border-sand-200 bg-surface shadow-card ${
            fullScreen ? 'fixed inset-3 z-50 flex flex-col' : 'h-[420px] sm:h-[480px]'
          }`}
        >
          {fullScreen && (
            <div className="flex items-center justify-between border-b border-sand-200 bg-forest-950 px-4 py-2 text-xs text-ivory-50">
              <span>{t('map.regionalLabel')}</span>
              <button
                type="button"
                onClick={() => setFullScreen(false)}
                className="rounded bg-forest-700 px-2.5 py-1 font-semibold"
              >
                {t('map.exitFull')}
              </button>
            </div>
          )}

          {tileError && (
            <div className="absolute top-3 left-1/2 z-[1000] -translate-x-1/2 rounded-xl border border-gold-600/40 bg-surface/95 px-4 py-2 text-xs font-semibold text-forest-900 shadow">
              {t('map.tileError')}
            </div>
          )}

          <MapContainer
            center={ASR_REGIONAL_CENTER}
            zoom={10}
            zoomControl={false}
            className="h-full w-full flex-1"
          >
            <ZoomControl position="topright" />
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">OpenStreetMap</a> contributors (ODbL)'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              eventHandlers={{ tileerror: () => setTileError(true) }}
            />
            {features.map((f) => {
              if (f.geometry?.type === 'Point') {
                const [lng, lat] = f.geometry.coordinates;
                return (
                  <CircleMarker
                    key={f.id}
                    center={[lat, lng]}
                    radius={7}
                    pathOptions={{ color: '#123524' }}
                  >
                    <Popup>
                      <p className="font-bold">{isTe && f.name.te ? f.name.te : f.name.en}</p>
                      <p className="text-xs">{f.featureType}</p>
                      <p className="text-[11px]">{f.sourceReference}</p>
                    </Popup>
                  </CircleMarker>
                );
              }
              return (
                <GeoJSON
                  key={f.id}
                  data={{ type: 'Feature', geometry: f.geometry, properties: { name: f.name.en } }}
                  style={{ color: '#b84a2d', weight: 2, fillOpacity: 0.12 }}
                />
              );
            })}
          </MapContainer>
        </div>

        {/* Accessible Honest Empty / List Alternative */}
        <section className="rounded-2xl border border-sand-200 bg-surface p-6 shadow-soft">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-lg font-bold text-forest-900">{t('map.listTitle')}</h2>
            <span className="text-xs font-semibold text-ink-600">
              {t('map.verifiedCount')}: {summaryQuery.data?.verifiedSaluguFeatures ?? 0} · CRS:
              WGS84
            </span>
          </div>

          {features.length === 0 ? (
            <p className="mt-3 text-sm leading-relaxed text-ink-700">{t('map.emptyList')}</p>
          ) : (
            <ul className="mt-4 divide-y divide-sand-100 text-sm">
              {features.map((f) => (
                <li key={f.id} className="flex flex-wrap items-center justify-between gap-2 py-2.5">
                  <span className="font-semibold text-forest-900">
                    {isTe && f.name.te ? f.name.te : f.name.en}
                  </span>
                  <span className="text-xs text-ink-600">
                    {f.featureType} · {f.sourceReference}
                  </span>
                </li>
              ))}
            </ul>
          )}

          <p className="mt-4 border-t border-sand-100 pt-3 text-xs text-ink-500">
            {t('map.attributionNote')}
          </p>
        </section>
      </div>
    </div>
  );
}
