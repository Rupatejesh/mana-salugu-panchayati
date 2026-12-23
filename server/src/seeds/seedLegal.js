/**
 * Safe, idempotent seed script for LegalSources & LegalArticles (Phase 9).
 * Uses $setOnInsert only — NEVER deletes or overwrites curated editorial edits!
 *
 * Run via: npm --prefix server run seed:legal
 */
import mongoose from 'mongoose';
import { connectDatabase, disconnectDatabase } from '../config/db.js';
import { logger } from '../config/logger.js';
import { LegalSource, LegalArticle } from '../models/index.js';
import { LEGAL_SOURCES } from './legalSources.data.js';
import { LEGAL_ARTICLES } from './legalArticles.data.js';

export async function runLegalSeed() {
  const sourceIdBySlug = new Map();
  let sourcesInserted = 0;

  for (const src of LEGAL_SOURCES) {
    const res = await LegalSource.updateOne(
      { slug: src.slug },
      { $setOnInsert: src },
      { upsert: true }
    );
    if (res.upsertedCount > 0) sourcesInserted += 1;
    const saved = await LegalSource.findOne({ slug: src.slug }).select('_id').lean();
    if (saved) sourceIdBySlug.set(src.slug, saved._id);
  }

  let articlesInserted = 0;
  for (const raw of LEGAL_ARTICLES) {
    const { sourceSlugs = [], ...article } = raw;
    const sourceIds = sourceSlugs.map((s) => sourceIdBySlug.get(s)).filter(Boolean);

    const doc = {
      ...article,
      sourceIds,
      editorialStatus: 'published',
      version: 1,
      versionHistory: [
        {
          version: 1,
          summary:
            'Initial Phase 9 educational seed (pending independent legal_reviewer sign-off).',
          editorialStatus: 'published',
          updatedAt: new Date(),
        },
      ],
      verification: {
        status: 'pending_verification',
        sourceTitle: sourceSlugs.join(', '),
        reviewNotes:
          'Verify exact statutory text and current AP gazette amendments via legal_reviewer before marking verified.',
        lastVerifiedDate: null,
      },
    };

    const res = await LegalArticle.updateOne(
      { slug: article.slug },
      { $setOnInsert: doc },
      { upsert: true }
    );
    if (res.upsertedCount > 0) articlesInserted += 1;
  }

  return {
    sourcesTotal: LEGAL_SOURCES.length,
    sourcesInserted,
    articlesTotal: LEGAL_ARTICLES.length,
    articlesInserted,
  };
}

const isDirectRun =
  process.argv[1] &&
  mongoose.version &&
  process.argv[1].replace(/\\/g, '/').endsWith('seedLegal.js');

if (isDirectRun) {
  connectDatabase()
    .then(async (status) => {
      if (!status.connected) {
        logger.error({ reason: status.reason }, 'Cannot run legal seed: DB not connected');
        process.exit(1);
      }
      const summary = await runLegalSeed();
      logger.info(summary, 'Legal seed completed idempotently');
      await disconnectDatabase();
      process.exit(0);
    })
    .catch((err) => {
      logger.error({ err: err.message }, 'Legal seed failed');
      process.exit(1);
    });
}
