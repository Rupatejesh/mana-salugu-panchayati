/**
 * Safe targeted migration to correct Sickle Cell Disease genotype wording in live Atlas
 * (`HbSS`, `HbSC`, and `HbS/beta-thalassemia` — NOT exclusively `HbSS`).
 * Preserves `verification.status: 'pending_verification'`.
 *
 * Run once live Atlas IP allowlist is active:
 *   npm --prefix server run fix:sickle-cell
 */
import { connectDatabase, disconnectDatabase } from '../config/db.js';
import { logger } from '../config/logger.js';
import { CommunityResource } from '../models/index.js';
import { COMMUNITY_RESOURCES_SEED } from './communityResources.data.js';

const sickleData = COMMUNITY_RESOURCES_SEED.find((r) => r.slug === 'sickle-cell-awareness-mission');

connectDatabase()
  .then(async (status) => {
    if (!status.connected) {
      logger.error(
        { reason: status.reason },
        'DB not connected; cannot apply sickle-cell copy fix'
      );
      process.exit(1);
    }
    const res = await CommunityResource.updateOne(
      { slug: 'sickle-cell-awareness-mission' },
      {
        $set: {
          highlights: sickleData.highlights,
          'verification.status': 'pending_verification',
          'verification.reviewNotes':
            'Corrected HbSS oversimplification to include HbSS, HbSC, and HbS/beta-thalassemia; still pending qualified medical specialist review.',
        },
      }
    );
    logger.info(
      { matched: res.matchedCount, modified: res.modifiedCount },
      'Sickle cell genotype wording updated safely'
    );
    await disconnectDatabase();
    process.exit(0);
  })
  .catch((err) => {
    logger.error({ err: err.message }, 'Sickle cell copy update failed');
    process.exit(1);
  });
