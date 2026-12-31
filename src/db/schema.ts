import { relations } from 'drizzle-orm';
import {
  boolean,
  index,
  integer,
  jsonb,
  pgTable,
  text,
  timestamp,
  uuid,
} from 'drizzle-orm/pg-core';

export const adminUsers = pgTable(
  'admin_users',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    uid: text('uid').unique(),
    email: text('email').notNull().unique(),
    displayName: text('display_name'),
    role: text('role').notNull().default('analyst'), // 'super_admin' | 'admin' | 'analyst'
    isActive: boolean('is_active').notNull().default(true),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [index('admin_users_email_idx').on(table.email)],
);

export const services = pgTable(
  'services',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    slug: text('slug').notNull().unique(),
    title: text('title').notNull(),
    shortTitle: text('short_title').notNull(),
    summary: text('summary').notNull(),
    whoItIsFor: jsonb('who_it_is_for').$type<string[]>().notNull(),
    included: jsonb('included').$type<string[]>().notNull(),
    processSteps: jsonb('process_steps')
      .$type<Array<{ step: string; title: string; detail: string }>>()
      .notNull(),
    deliverables: jsonb('deliverables').$type<string[]>().notNull(),
    faqs: jsonb('faqs').$type<Array<{ q: string; a: string }>>().notNull(),
    relatedToolId: text('related_tool_id'),
    sortOrder: integer('sort_order').notNull().default(0),
    isActive: boolean('is_active').notNull().default(true),
    updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [index('services_slug_idx').on(table.slug)],
);

export const auditRecords = pgTable(
  'audit_records',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    referenceCode: text('reference_code').notNull().unique(),
    toolType: text('tool_type').notNull(),
    mode: text('mode').notNull(), // 'live_audit' | 'manual_checklist' | 'interactive_demo'
    targetUrl: text('target_url'),
    businessName: text('business_name'),
    score: integer('score'),
    scoreLabel: text('score_label'),
    inputPayload: jsonb('input_payload').$type<Record<string, unknown>>().notNull(),
    findingsPayload: jsonb('findings_payload').$type<Record<string, unknown>>().notNull(),
    limitations: jsonb('limitations').$type<string[]>().notNull(),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    index('audit_records_ref_idx').on(table.referenceCode),
    index('audit_records_tool_idx').on(table.toolType),
  ],
);

export const leads = pgTable(
  'leads',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    referenceCode: text('reference_code').notNull().unique(),
    fullName: text('full_name').notNull(),
    businessName: text('business_name').notNull(),
    mobile: text('mobile').notNull(),
    whatsapp: text('whatsapp'),
    email: text('email'),
    websiteUrl: text('website_url'),
    city: text('city'),
    country: text('country').notNull().default('India'),
    interestedService: text('interested_service').notNull(),
    monthlyBudget: text('monthly_budget'),
    requirement: text('requirement'),
    leadSource: text('lead_source').notNull().default('website'),
    toolType: text('tool_type'),
    auditId: uuid('audit_id').references(() => auditRecords.id, { onDelete: 'set null' }),
    auditReference: text('audit_reference'),
    utmSource: text('utm_source'),
    utmMedium: text('utm_medium'),
    utmCampaign: text('utm_campaign'),
    referrer: text('referrer'),
    consentContact: boolean('consent_contact').notNull().default(false),
    consentMarketing: boolean('consent_marketing').notNull().default(false),
    consentTimestamp: timestamp('consent_timestamp', { withTimezone: true }),
    status: text('status').notNull().default('New'),
    assignedTo: uuid('assigned_to').references(() => adminUsers.id, { onDelete: 'set null' }),
    followUpDate: text('follow_up_date'),
    followUpStatus: text('follow_up_status').default('Pending'),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    index('leads_status_idx').on(table.status),
    index('leads_created_idx').on(table.createdAt),
    index('leads_service_idx').on(table.interestedService),
  ],
);

export const leadNotes = pgTable(
  'lead_notes',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    leadId: uuid('lead_id')
      .references(() => leads.id, { onDelete: 'cascade' })
      .notNull(),
    authorId: uuid('author_id').references(() => adminUsers.id, { onDelete: 'set null' }),
    authorEmail: text('author_email').notNull(),
    noteText: text('note_text').notNull(),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [index('lead_notes_lead_idx').on(table.leadId)],
);

export const notifications = pgTable(
  'notifications',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    type: text('type').notNull(), // 'new_lead' | 'status_change' | 'audit_request'
    title: text('title').notNull(),
    message: text('message').notNull(),
    leadId: uuid('lead_id').references(() => leads.id, { onDelete: 'cascade' }),
    isRead: boolean('is_read').notNull().default(false),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [index('notifications_read_idx').on(table.isRead)],
);

export const activityLogs = pgTable(
  'activity_logs',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    actorUid: text('actor_uid'),
    actorEmail: text('actor_email').notNull(),
    action: text('action').notNull(),
    entityType: text('entity_type').notNull(),
    entityId: text('entity_id'),
    metadata: jsonb('metadata').$type<Record<string, unknown>>(),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [index('activity_logs_created_idx').on(table.createdAt)],
);

export const leadsRelations = relations(leads, ({ one, many }) => ({
  audit: one(auditRecords, {
    fields: [leads.auditId],
    references: [auditRecords.id],
  }),
  assignee: one(adminUsers, {
    fields: [leads.assignedTo],
    references: [adminUsers.id],
  }),
  notes: many(leadNotes),
}));

export const leadNotesRelations = relations(leadNotes, ({ one }) => ({
  lead: one(leads, {
    fields: [leadNotes.leadId],
    references: [leads.id],
  }),
  author: one(adminUsers, {
    fields: [leadNotes.authorId],
    references: [adminUsers.id],
  }),
}));

export type AdminUser = typeof adminUsers.$inferSelect;
export type ServiceRecord = typeof services.$inferSelect;
export type AuditRecord = typeof auditRecords.$inferSelect;
export type LeadRecord = typeof leads.$inferSelect;
export type LeadNoteRecord = typeof leadNotes.$inferSelect;
export type NotificationRecord = typeof notifications.$inferSelect;
export type ActivityLogRecord = typeof activityLogs.$inferSelect;
