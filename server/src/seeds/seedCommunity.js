/**
 * Safe, idempotent seed script for Community Development Knowledge Resources (Phase 13).
 * Seeds 21 bilingual educational resources ONLY — ZERO fabricated local institutions!
 * `community_institutions` remains honestly empty until verified Salugu records are added.
 *
 * Run via: npm --prefix server run seed:community
 */
import mongoose from 'mongoose';
import { connectDatabase, disconnectDatabase } from '../config/db.js';
import { logger } from '../config/logger.js';
import { CommunityResource, Panchayat } from '../models/index.js';
import { COMMUNITY_RESOURCES_SEED } from './communityResources.data.js';

export async function runCommunitySeed() {
  const gp = await Panchayat.findOne({ slug: 'salugu' }).select('_id').lean();
  if (!gp)
    throw new Error('Salugu GP root record missing. Run `npm --prefix server run seed` first.');

  let inserted = 0;
  for (const r of COMMUNITY_RESOURCES_SEED) {
    const res = await CommunityResource.updateOne(
      { slug: r.slug },
      {
        $setOnInsert: {
          ...r,
          panchayatId: gp._id,
          editorialStatus: 'published',
          version: 1,
          versionHistory: [
            {
              version: 1,
              summary:
                'Initial Phase 13 educational seed (pending domain-specialist verification).',
              editorialStatus: 'published',
              updatedAt: new Date(),
            },
          ],
          verification: {
            status: 'pending_verification',
            sourceUrl: r.officialUrl || '',
            reviewNotes:
              'Educational awareness content; specialist review required (especially health & agriculture) before marking verified.',
            lastVerifiedDate: null,
          },
        },
      },
      { upsert: true }
    );
    if (res.upsertedCount > 0) inserted += 1;
  }

  return { total: COMMUNITY_RESOURCES_SEED.length, inserted };
}

const isDirectRun =
  process.argv[1] &&
  mongoose.version &&
  process.argv[1].replace(/\\/g, '/').endsWith('seedCommunity.js');

if (isDirectRun) {
  connectDatabase()
    .then(async (status) => {
      if (!status.connected) {
        logger.error({ reason: status.reason }, 'Cannot run community seed: DB not connected');
        process.exit(1);
      }
      const summary = await runCommunitySeed();
      logger.info(summary, 'Community resources seed completed idempotently');
      await disconnectDatabase();
      process.exit(0);
    })
    .catch((err) => {
      logger.error({ err: err.message }, 'Community seed failed');
      process.exit(1);
    });
}
