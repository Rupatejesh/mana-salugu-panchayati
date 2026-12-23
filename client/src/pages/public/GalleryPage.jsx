import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { Camera, ShieldCheck, X } from 'lucide-react';
import { fetchMediaAlbum, fetchMediaAlbums, fetchStorageAdapterStatus } from '../../api/apiClient';
import { PageHeader } from '../../components/ui/PageHeader';
import { HeritageHubNav } from '../../components/HeritageHubNav';
import { AnthemSection } from '../../components/AnthemSection';

export function GalleryPage() {
  const { slug } = useParams();
  const { i18n, t } = useTranslation();
  const isTe = i18n.language === 'te';
  const [lightboxAsset, setLightboxAsset] = useState(null);

  const albumsQuery = useQuery({
    queryKey: ['media-albums'],
    queryFn: () => fetchMediaAlbums(),
    enabled: !slug,
  });
  const albumDetailQuery = useQuery({
    queryKey: ['media-album', slug],
    queryFn: () => fetchMediaAlbum(slug),
    enabled: Boolean(slug),
  });
  const adapterQuery = useQuery({
    queryKey: ['media-adapter-status'],
    queryFn: fetchStorageAdapterStatus,
  });

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') setLightboxAsset(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const albums = albumsQuery.data?.data || [];
  const album = albumDetailQuery.data;
  const adapter = adapterQuery.data;

  return (
    <div>
      <PageHeader
        title={
          slug && album
            ? isTe && album.title.te
              ? album.title.te
              : album.title.en
            : t('gallery.title')
        }
        subtitle={t('gallery.subtitle')}
        status="pending_verification"
      />
      <HeritageHubNav />

      <div className="mx-auto max-w-7xl space-y-8 px-4 py-10 sm:px-6">
        <AnthemSection />

        {adapter && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-sand-200 bg-surface p-4 text-xs text-ink-700">
            <span className="inline-flex items-center gap-2 font-semibold text-forest-900">
              <ShieldCheck className="h-4 w-4 text-forest-700" aria-hidden="true" />
              {t('gallery.securityBadge')}
            </span>
            <span>
              {t('gallery.storageStatus')}: <strong>{adapter.provider}</strong> · EXIF GPS stripped
              · SVG blocked
            </span>
          </div>
        )}

        {slug && album ? (
          <div className="space-y-4">
            <Link to="/gallery" className="text-sm font-bold text-forest-900 hover:underline">
              ← {t('gallery.backToAlbums')}
            </Link>
            <div className="columns-1 gap-4 space-y-4 sm:columns-2 lg:columns-3">
              {(album.assets || []).map((asset) => (
                <button
                  key={asset.id}
                  type="button"
                  onClick={() => setLightboxAsset(asset)}
                  className="block w-full break-inside-avoid overflow-hidden rounded-2xl border border-sand-200 bg-surface text-left shadow-soft"
                >
                  {asset.publicUrl && (
                    <img
                      src={asset.publicUrl}
                      alt={isTe && asset.caption.te ? asset.caption.te : asset.caption.en}
                      loading="lazy"
                      className="w-full object-cover"
                    />
                  )}
                  <div className="p-3 text-xs">
                    <p className="font-semibold text-forest-900">
                      {isTe && asset.caption.te ? asset.caption.te : asset.caption.en}
                    </p>
                    <p className="mt-0.5 text-ink-500">
                      {asset.photographer} · {asset.license}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        ) : albums.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-sand-200 bg-surface p-10 text-center">
            <Camera className="mx-auto h-8 w-8 text-forest-700" aria-hidden="true" />
            <h2 className="mt-3 text-lg font-bold text-forest-900">{t('gallery.emptyTitle')}</h2>
            <p className="mx-auto mt-1.5 max-w-xl text-sm leading-relaxed text-ink-700">
              {t('gallery.emptyBody')}
            </p>
          </div>
        ) : (
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {albums.map((a) => (
              <Link
                key={a.id}
                to={`/gallery/${a.slug}`}
                className="rounded-2xl border border-sand-200 bg-surface p-5 shadow-soft hover:border-forest-700/40"
              >
                <p className="text-xs font-semibold uppercase text-terracotta-700">{a.category}</p>
                <h2 className="mt-1 text-base font-bold text-forest-900">
                  {isTe && a.title.te ? a.title.te : a.title.en}
                </h2>
              </Link>
            ))}
          </div>
        )}
      </div>

      {/* Accessible Lightbox Modal */}
      {lightboxAsset && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
          onClick={() => setLightboxAsset(null)}
        >
          <div
            className="relative max-w-4xl rounded-2xl bg-forest-950 p-4 text-ivory-50"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setLightboxAsset(null)}
              aria-label={t('gallery.closeLightbox')}
              className="absolute top-3 right-3 rounded-lg bg-forest-800 p-1.5 text-white"
            >
              <X className="h-4 w-4" />
            </button>
            <img
              src={lightboxAsset.publicUrl}
              alt={
                isTe && lightboxAsset.caption.te
                  ? lightboxAsset.caption.te
                  : lightboxAsset.caption.en
              }
              className="max-h-[75vh] w-auto rounded-xl"
            />
            <p className="mt-3 text-sm font-semibold">
              {isTe && lightboxAsset.caption.te
                ? lightboxAsset.caption.te
                : lightboxAsset.caption.en}
            </p>
            <p className="text-xs text-ivory-50/75">
              {lightboxAsset.photographer} · {lightboxAsset.license}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
