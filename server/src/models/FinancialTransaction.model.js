import mongoose from 'mongoose';
import { verificationMetaSchema } from './shared.schemas.js';

const { Schema } = mongoose;

export const TX_TYPES = [
  'sanction',
  'allocation',
  'release',
  'commitment',
  'expenditure',
  'refund',
  'adjustment',
];

/**
 * Append-only financial ledger entry stored in EXACT integer paise.
 * Verified financial entries are NEVER silently overwritten — corrections use `reversalOfId`.
 */
const financialTransactionSchema = new Schema(
  {
    panchayatId: { type: Schema.Types.ObjectId, ref: 'Panchayat', required: true, index: true },
    projectId: {
      type: Schema.Types.ObjectId,
      ref: 'DevelopmentProject',
      required: true,
      index: true,
    },
    fundingSourceId: { type: Schema.Types.ObjectId, ref: 'FundingSource', default: null },
    idempotencyKey: { type: String, required: true, unique: true, trim: true },
    financialYear: { type: String, required: true, trim: true, index: true },
    txType: { type: String, enum: TX_TYPES, required: true, index: true },
    amountPaise: {
      type: Number,
      required: true,
      min: 0,
      validate: {
        validator: (v) => Number.isSafeInteger(v),
        message: 'amountPaise must be an exact non-negative safe integer.',
      },
    },
    voucherRef: { type: String, default: '', trim: true },
    transactionDate: { type: Date, required: true },
    description: { type: String, default: '', trim: true, maxlength: 400 },
    isReversal: { type: Boolean, default: false },
    reversalOfId: { type: Schema.Types.ObjectId, ref: 'FinancialTransaction', default: null },
    editorialStatus: {
      type: String,
      enum: ['draft', 'verified', 'published', 'reversed'],
      default: 'draft',
      index: true,
    },
    createdBy: { type: Schema.Types.ObjectId, ref: 'User', default: null },
    verification: {
      type: verificationMetaSchema,
      default: () => ({ status: 'pending_verification' }),
    },
  },
  { timestamps: true, collection: 'financial_transactions' }
);

financialTransactionSchema.index({ projectId: 1, txType: 1, editorialStatus: 1 });

export const FinancialTransaction = mongoose.model(
  'FinancialTransaction',
  financialTransactionSchema
);
