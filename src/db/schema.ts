// _shared/db スキーマ — concept §5.1 / 001_db_SPEC.md §3 を確定スキーマ化
// 全 user スコープテーブルに user_id（所有者強制 SEC-001 は owned-repo.ts で AND 結合）
import { sql } from 'drizzle-orm';
import {
  boolean,
  check,
  index,
  integer,
  jsonb,
  numeric,
  pgEnum,
  pgTable,
  primaryKey,
  text,
  timestamp,
  uniqueIndex,
} from 'drizzle-orm/pg-core';
import type { InferInsertModel, InferSelectModel } from 'drizzle-orm';

// --- enums ---
export const questionStatus = pgEnum('question_status', ['unexplored', 'resolved', 'mulling']);
export const aiPeriodType = pgEnum('ai_period_type', ['monthly', 'lifetime']);
export const aiProvider = pgEnum('ai_provider', ['gpt-4o-mini', 'claude-haiku']);
export const creditKind = pgEnum('credit_kind', ['ai_investigation']);
export const pdfStatus = pgEnum('pdf_status', ['paid', 'generated']);
export const feedbackType = pgEnum('feedback_type', ['reaction', 'bug']);

const id = () => text('id').primaryKey();
const createdAt = () =>
  timestamp('created_at', { withTimezone: true }).notNull().defaultNow();

// --- users（Clerk 連携、ゲスト→アカウント） ---
export const users = pgTable('users', {
  id: id(),
  clerkUserId: text('clerk_user_id').notNull().unique(),
  isVerified: boolean('is_verified').notNull().default(false),
  createdAt: createdAt(),
});

// --- questions（問い） ---
export const questions = pgTable(
  'questions',
  {
    id: id(),
    userId: text('user_id')
      .notNull()
      .references(() => users.id),
    title: text('title').notNull(),
    body: text('body'),
    status: questionStatus('status').notNull().default('unexplored'),
    tags: text('tags').array().notNull().default(sql`'{}'::text[]`),
    resolutionNote: text('resolution_note'),
    createdAt: createdAt(),
    resolvedAt: timestamp('resolved_at', { withTimezone: true }),
  },
  (t) => [
    index('questions_user_created_idx').on(t.userId, t.createdAt.desc()),
    index('questions_user_status_idx').on(t.userId, t.status),
  ],
);

// --- investigations（AI 調査記録） ---
export const investigations = pgTable(
  'investigations',
  {
    id: id(),
    questionId: text('question_id')
      .notNull()
      .references(() => questions.id),
    userId: text('user_id')
      .notNull()
      .references(() => users.id),
    prompt: text('prompt').notNull(), // PII scrub 済（SEC-003）
    aiProvider: aiProvider('ai_provider').notNull(),
    aiResponse: text('ai_response').notNull(),
    disclaimerShown: boolean('disclaimer_shown').notNull().default(true),
    userSummary: text('user_summary'),
    inputTokens: integer('input_tokens').notNull().default(0),
    outputTokens: integer('output_tokens').notNull().default(0),
    costEstimate: numeric('cost_estimate', { precision: 10, scale: 5 }).notNull().default('0'),
    createdAt: createdAt(),
  },
  (t) => [
    index('investigations_user_created_idx').on(t.userId, t.createdAt.desc()),
    index('investigations_question_idx').on(t.questionId),
  ],
);

// --- ai_usage（無料枠：複合 PK） ---
export const aiUsage = pgTable(
  'ai_usage',
  {
    userId: text('user_id')
      .notNull()
      .references(() => users.id),
    periodType: aiPeriodType('period_type').notNull(),
    periodKey: text('period_key').notNull(), // '2026-05' or 'lifetime'
    freeUsed: integer('free_used').notNull().default(0),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [primaryKey({ columns: [t.userId, t.periodType, t.periodKey] })],
);

// --- credits（買い切り、無期限） ---
export const credits = pgTable(
  'credits',
  {
    id: id(),
    userId: text('user_id')
      .notNull()
      .references(() => users.id),
    kind: creditKind('kind').notNull().default('ai_investigation'),
    total: integer('total').notNull().default(10),
    remaining: integer('remaining').notNull(),
    stripePaymentId: text('stripe_payment_id').notNull(),
    createdAt: createdAt(),
  },
  (t) => [
    uniqueIndex('credits_stripe_payment_uniq').on(t.stripePaymentId), // webhook 冪等
    index('credits_user_idx').on(t.userId),
    check('credits_remaining_nonneg', sql`${t.remaining} >= 0`),
  ],
);

// --- pdf_purchases ---
export const pdfPurchases = pgTable(
  'pdf_purchases',
  {
    id: id(),
    userId: text('user_id')
      .notNull()
      .references(() => users.id),
    stripePaymentId: text('stripe_payment_id').notNull(),
    status: pdfStatus('status').notNull().default('paid'),
    exportUrl: text('export_url'),
    createdAt: createdAt(),
  },
  (t) => [
    uniqueIndex('pdf_stripe_payment_uniq').on(t.stripePaymentId),
    index('pdf_user_idx').on(t.userId),
  ],
);

// --- donations（投げ銭、ゲスト可で user_id nullable） ---
export const donations = pgTable(
  'donations',
  {
    id: id(),
    userId: text('user_id').references(() => users.id), // nullable
    stripePaymentId: text('stripe_payment_id').notNull(),
    amount: integer('amount').notNull().default(100),
    createdAt: createdAt(),
  },
  (t) => [uniqueIndex('donation_stripe_payment_uniq').on(t.stripePaymentId)],
);

// --- feedback（匿名可、PII scrub 済 payload） ---
export const feedback = pgTable('feedback', {
  id: id(),
  userId: text('user_id').references(() => users.id), // nullable
  type: feedbackType('type').notNull(),
  payload: jsonb('payload').notNull(), // PII scrub 済（SEC-003/O40）
  context: jsonb('context').notNull(), // route/version/UA（PII 除外）
  createdAt: createdAt(),
});

// --- 型エクスポート（各 feature はこれを参照、独自重複型を作らない） ---
export type User = InferSelectModel<typeof users>;
export type NewUser = InferInsertModel<typeof users>;
export type Question = InferSelectModel<typeof questions>;
export type NewQuestion = InferInsertModel<typeof questions>;
export type Investigation = InferSelectModel<typeof investigations>;
export type NewInvestigation = InferInsertModel<typeof investigations>;
export type AiUsage = InferSelectModel<typeof aiUsage>;
export type Credit = InferSelectModel<typeof credits>;
export type PdfPurchase = InferSelectModel<typeof pdfPurchases>;
export type Donation = InferSelectModel<typeof donations>;
export type Feedback = InferSelectModel<typeof feedback>;

export const schema = {
  users,
  questions,
  investigations,
  aiUsage,
  credits,
  pdfPurchases,
  donations,
  feedback,
};
