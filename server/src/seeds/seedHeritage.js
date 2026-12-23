/**
 * Safe, idempotent seed script for Phase 14 Heritage, Culture, Oral History Policy & Tourism.
 * Seeds ONLY general ASR regional / national awareness guides (10 records).
 * ZERO fabricated Salugu-specific oral histories, upcoming events, photos, or GIS markers!
 *
 * Run via: npm --prefix server run seed:heritage
 */
import mongoose from 'mongoose';
import { connectDatabase, disconnectDatabase } from '../config/db.js';
import { logger } from '../config/logger.js';
import { HeritageArticle, Panchayat } from '../models/index.js';
import { HERITAGE_ARTICLES_SEED } from './heritage.data.js';

export async function runHeritageSeed() {
  const gp = await Panchayat.findOne({ slug: 'salugu' }).select('_id').lean();
  if (!gp) {
    throw new Error('Salugu GP root record missing. Run `npm --prefix server run seed` first.');
  }

  let inserted = 0;
  for (const item of HERITAGE_ARTICLES_SEED) {
    const res = await HeritageArticle.updateOne(
      { slug: item.slug },
      {
        $setOnInsert: {
          ...item,
          panchayatId: gp._id,
          isRestricted: false,
          withdrawalRequested: false,
          editorialStatus: 'published',
          version: 1,
          versionHistory: [
            {
              version: 1,
              summary:
                'Initial Phase 14 regional awareness seed (pending cultural/source verification).',
              editorialStatus: 'published',
              updatedAt: new Date(),
            },
          ],
          verification: {
            status: 'pending_verification',
            sourceUrl: item.sourceReferences?.[0]?.url || '',
            reviewNotes:
              'Regional/general educational context; verify primary references and obtain community consent before marking Salugu-specific.',
            lastVerifiedDate: null,
          },
        },
      },
      { upsert: true }
    );
    if (res.upsertedCount > 0) inserted += 1;
  }

  return { total: HERITAGE_ARTICLES_SEED.length, inserted };
}

const isDirectRun =
  process.argv[1] &&
  mongoose.version &&
  process.argv[1].replace(/\\/g, '/').endsWith('seedHeritage.js');

if (isDirectRun) {
  connectDatabase()
    .then(async (status) => {
      if (!status.connected) {
        logger.error({ reason: status.reason }, 'Cannot run heritage seed: DB not connected');
        process.exit(1);
      }
      const summary = await runHeritageSeed();
      logger.info(summary, 'Heritage awareness seed completed idempotently');
      await disconnectDatabase();
      process.exit(0);
    })
    .catch((err) => {
      logger.error({ err: err.message }, 'Heritage seed failed');
      process.exit(1);
    });
}
