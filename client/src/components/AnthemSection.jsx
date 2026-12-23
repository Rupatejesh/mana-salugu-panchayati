import { useTranslation } from 'react-i18next';
import { Disc3, Music2, Play, Sparkles } from 'lucide-react';
import { useAnthem } from '../context/useAnthem';

export function AnthemSection() {
  const { i18n, t } = useTranslation();
  const isTe = i18n.language === 'te';
  const { anthem, configured, isPlaying, togglePlay, openDrawer } = useAnthem();

  return (
    <section className="overflow-hidden rounded-3xl border border-gold-600/30 bg-gradient-to-br from-forest-950 via-forest-900 to-forest-800 p-6 text-ivory-50 shadow-card sm:p-8">
      <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
        <div className="flex items-start gap-4">
          <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl border border-gold-100/30 bg-forest-950/80 text-gold-100 shadow-inner sm:h-24 sm:w-24">
            {configured && anthem.artworkUrl ? (
              <img
                src={anthem.artworkUrl}
                alt={isTe ? anthem.title.te : anthem.title.en}
                className="h-full w-full rounded-2xl object-cover"
              />
            ) : (
              <Disc3
                className={`h-10 w-10 text-gold-100 ${isPlaying ? 'animate-spin' : ''}`}
                aria-hidden="true"
              />
            )}
          </div>
          <div className="min-w-0">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-gold-100/30 bg-gold-100/10 px-3 py-1 text-xs font-semibold text-gold-100">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              {t('anthem.badge')}
            </span>
            <h2 className="mt-2.5 text-xl font-extrabold tracking-tight text-white sm:text-2xl">
              {isTe ? anthem.title.te : anthem.title.en}
            </h2>
            <p className="mt-1 text-sm text-ivory-50/80">
              {isTe ? anthem.subtitle.te : anthem.subtitle.en}
            </p>
            <p className="mt-2 max-w-xl text-xs leading-relaxed text-ivory-50/75">
              {isTe ? anthem.rightsNote.te : anthem.rightsNote.en}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 md:shrink-0">
          <button
            type="button"
            onClick={togglePlay}
            className="inline-flex items-center gap-2 rounded-xl bg-gold-100 px-5 py-2.5 text-sm font-bold text-forest-950 transition hover:bg-white"
          >
            <Play className="h-4 w-4" aria-hidden="true" />
            <span>
              {configured
                ? isPlaying
                  ? t('anthem.pause')
                  : t('anthem.play')
                : t('anthem.openPlayer')}
            </span>
          </button>
          <button
            type="button"
            onClick={openDrawer}
            className="inline-flex items-center gap-2 rounded-xl border border-ivory-50/30 px-4 py-2.5 text-sm font-semibold text-ivory-50 transition hover:bg-forest-800"
          >
            <Music2 className="h-4 w-4" aria-hidden="true" />
            <span>{t('anthem.lyrics')}</span>
          </button>
        </div>
      </div>
    </section>
  );
}
