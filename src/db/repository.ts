import { and, count, desc, eq, ilike, or, sql } from 'drizzle-orm';
import { db } from './index.ts';
import {
  activityLogs,
  adminUsers,
  auditRecords,
  leadNotes,
  leads,
  notifications,
  services,
  type AdminUser,
  type AuditRecord,
  type LeadRecord,
} from './schema.ts';
import { DEFAULT_SERVICES } from '../data/defaultServices.ts';
import { formatReferenceCode } from '../lib/validation.ts';

function getAllowlistedEmails(): Set<string> {
  const raw = process.env['ADMIN_ALLOWED_EMAILS'] ?? '';
  return new Set(
    raw
      .split(',')
      .map((s) => s.trim().toLowerCase())
      .filter(Boolean),
  );
}

/**
 * Resolves whether a verified Firebase Auth user is authorized as an administrator.
 * Never grants admin access to arbitrary public accounts.
 */
export async function resolveAdminAccess(identity: {
  uid: string;
  email: string;
  displayName: string | null;
}): Promise<{
  id: string;
  uid: string;
  email: string;
  displayName: string | null;
  role: string;
} | null> {
  const email = identity.email.trim().toLowerCase();
  const allowlist = getAllowlistedEmails();

  try {
    const existing = await db
      .select()
      .from(adminUsers)
      .where(or(eq(adminUsers.uid, identity.uid), eq(adminUsers.email, email)))
      .limit(1);

    if (existing.length > 0) {
      const record = existing[0];
      if (!record.isActive) {
        return null;
      }
      // Link Firebase UID on first login if admin was pre-provisioned by email
      if (!record.uid || record.uid !== identity.uid || (identity.displayName && record.displayName !== identity.displayName)) {
        const [updated] = await db
          .update(adminUsers)
          .set({
            uid: identity.uid,
            displayName: identity.displayName ?? record.displayName,
            updatedAt: new Date(),
          })
          .where(eq(adminUsers.id, record.id))
          .returning();
        return {
          id: updated.id,
          uid: updated.uid ?? identity.uid,
          email: updated.email,
          displayName: updated.displayName,
          role: updated.role,
        };
      }
      return {
        id: record.id,
        uid: record.uid,
        email: record.email,
        displayName: record.displayName,
        role: record.role,
      };
    }

    // Only auto-create an admin row if explicitly present in server-side ADMIN_ALLOWED_EMAILS
    if (allowlist.has(email)) {
      const [inserted] = await db
        .insert(adminUsers)
        .values({
          uid: identity.uid,
          email,
          displayName: identity.displayName,
          role: 'admin',
          isActive: true,
        })
        .onConflictDoUpdate({
          target: adminUsers.email,
          set: {
            uid: identity.uid,
            displayName: identity.displayName,
            updatedAt: new Date(),
          },
        })
        .returning();

      return {
        id: inserted.id,
        uid: inserted.uid ?? identity.uid,
        email: inserted.email,
        displayName: inserted.displayName,
        role: inserted.role,
      };
    }

    return null;
  } catch (error) {
    console.error('Database admin access check failed:', error);
    throw new Error('Database query failed. Please try again later.', { cause: error });
  }
}

export async function listActiveServices() {
  try {
    const rows = await db
      .select()
      .from(services)
      .where(eq(services.isActive, true))
      .orderBy(services.sortOrder);

    if (rows.length === 0) {
      return DEFAULT_SERVICES.map((s, idx) => ({
        id: `default-${idx}`,
        ...s,
        isActive: true,
        updatedAt: new Date(),
      }));
    }
    return rows;
  } catch (error) {
    console.error('Database service list failed:', error);
    throw new Error('Database query failed. Please try again later.', { cause: error });
  }
}

export async function listAllServicesAdmin() {
  try {
    return await db.select().from(services).orderBy(services.sortOrder);
  } catch (error) {
    console.error('Database admin service list failed:', error);
    throw new Error('Database query failed. Please try again later.', { cause: error });
  }
}

export async function seedDefaultServicesIfEmpty() {
  try {
    const [{ total }] = await db.select({ total: count() }).from(services);
    if (Number(total) > 0) return { seeded: false };

    for (const s of DEFAULT_SERVICES) {
      await db
        .insert(services)
        .values({
          slug: s.slug,
          title: s.title,
          shortTitle: s.shortTitle,
          summary: s.summary,
          whoItIsFor: s.whoItIsFor,
          included: s.included,
          processSteps: s.processSteps,
          deliverables: s.deliverables,
          faqs: s.faqs,
          relatedToolId: s.relatedToolId,
          sortOrder: s.sortOrder,
          isActive: true,
        })
        .onConflictDoNothing({ target: services.slug });
    }
    return { seeded: true };
  } catch (error) {
    console.error('Database seed services failed:', error);
    throw new Error('Database query failed. Please try again later.', { cause: error });
  }
}

export async function updateServiceRecord(
  id: string,
  patch: { title?: string; summary?: string; isActive?: boolean },
  actor: { uid: string; email: string },
) {
  try {
    const [updated] = await db
      .update(services)
      .set({
        ...(patch.title !== undefined ? { title: patch.title } : {}),
        ...(patch.summary !== undefined ? { summary: patch.summary } : {}),
        ...(patch.isActive !== undefined ? { isActive: patch.isActive } : {}),
        updatedAt: new Date(),
      })
      .where(eq(services.id, id))
      .returning();

    if (updated) {
      await logActivity({
        actorUid: actor.uid,
        actorEmail: actor.email,
        action: 'service.updated',
        entityType: 'service',
        entityId: updated.id,
        metadata: { slug: updated.slug, patch },
      });
    }
    return updated ?? null;
  } catch (error) {
    console.error('Database service update failed:', error);
    throw new Error('Database query failed. Please try again later.', { cause: error });
  }
}

export async function saveAuditRecord(payload: {
  toolType: string;
  mode: string;
  targetUrl?: string | null;
  businessName?: string | null;
  score?: number | null;
  scoreLabel?: string | null;
  inputPayload: Record<string, unknown>;
  findingsPayload: Record<string, unknown>;
  limitations: string[];
}): Promise<AuditRecord> {
  try {
    const referenceCode = formatReferenceCode('AUD');
    const [row] = await db
      .insert(auditRecords)
      .values({
        referenceCode,
        toolType: payload.toolType,
        mode: payload.mode,
        targetUrl: payload.targetUrl ?? null,
        businessName: payload.businessName ?? null,
        score: payload.score ?? null,
        scoreLabel: payload.scoreLabel ?? null,
        inputPayload: payload.inputPayload,
        findingsPayload: payload.findingsPayload,
        limitations: payload.limitations,
      })
      .returning();
    return row;
  } catch (error) {
    console.error('Database audit save failed:', error);
    throw new Error('Database query failed. Please try again later.', { cause: error });
  }
}

export async function getPublicAuditByReference(referenceCode: string) {
  try {
    const rows = await db
      .select({
        id: auditRecords.id,
        referenceCode: auditRecords.referenceCode,
        toolType: auditRecords.toolType,
        mode: auditRecords.mode,
        targetUrl: auditRecords.targetUrl,
        businessName: auditRecords.businessName,
        score: auditRecords.score,
        scoreLabel: auditRecords.scoreLabel,
        findingsPayload: auditRecords.findingsPayload,
        limitations: auditRecords.limitations,
        createdAt: auditRecords.createdAt,
      })
      .from(auditRecords)
      .where(eq(auditRecords.referenceCode, referenceCode.toUpperCase()))
      .limit(1);
    return rows[0] ?? null;
  } catch (error) {
    console.error('Database audit lookup failed:', error);
    throw new Error('Database query failed. Please try again later.', { cause: error });
  }
}

export async function createLead(input: {
  fullName: string;
  businessName: string;
  mobile: string;
  whatsapp?: string;
  email?: string;
  websiteUrl?: string;
  city?: string;
  country?: string;
  interestedService: string;
  monthlyBudget?: string;
  requirement?: string;
  leadSource?: string;
  toolType?: string;
  auditReference?: string;
  utmSource?: string;
  utmMedium?: string;
  utmCampaign?: string;
  referrer?: string;
  consentContact: boolean;
  consentMarketing: boolean;
}): Promise<LeadRecord> {
  try {
    let auditId: string | null = null;
    if (input.auditReference) {
      const found = await db
        .select({ id: auditRecords.id })
        .from(auditRecords)
        .where(eq(auditRecords.referenceCode, input.auditReference.toUpperCase()))
        .limit(1);
      auditId = found[0]?.id ?? null;
    }

    const referenceCode = formatReferenceCode('GI');
    const [lead] = await db
      .insert(leads)
      .values({
        referenceCode,
        fullName: input.fullName,
        businessName: input.businessName,
        mobile: input.mobile,
        whatsapp: input.whatsapp || null,
        email: input.email || null,
        websiteUrl: input.websiteUrl || null,
        city: input.city || null,
        country: input.country || 'India',
        interestedService: input.interestedService,
        monthlyBudget: input.monthlyBudget || null,
        requirement: input.requirement || null,
        leadSource: input.leadSource || 'website',
        toolType: input.toolType || null,
        auditId,
        auditReference: input.auditReference ? input.auditReference.toUpperCase() : null,
        utmSource: input.utmSource || null,
        utmMedium: input.utmMedium || null,
        utmCampaign: input.utmCampaign || null,
        referrer: input.referrer || null,
        consentContact: input.consentContact,
        consentMarketing: input.consentMarketing,
        consentTimestamp: new Date(),
        status: 'New',
        followUpStatus: 'Pending',
      })
      .returning();

    await db.insert(notifications).values({
      type: input.auditReference ? 'audit_request' : 'new_lead',
      title: `New enquiry from ${input.businessName}`,
      message: `${input.fullName} requested ${input.interestedService} (${referenceCode}).`,
      leadId: lead.id,
      isRead: false,
    });

    await db.insert(activityLogs).values({
      actorUid: null,
      actorEmail: 'public-form',
      action: 'lead.created',
      entityType: 'lead',
      entityId: lead.id,
      metadata: {
        referenceCode,
        source: input.leadSource || 'website',
        toolType: input.toolType || null,
      },
    });

    return lead;
  } catch (error) {
    console.error('Database lead insert failed:', error);
    throw new Error('Could not save your enquiry right now. Please retry.', { cause: error });
  }
}

export async function getAdminDashboardStats() {
  try {
    const [{ totalLeads }] = await db.select({ totalLeads: count() }).from(leads);
    const [{ totalAudits }] = await db.select({ totalAudits: count() }).from(auditRecords);
    const [{ unreadNotifications }] = await db
      .select({ unreadNotifications: count() })
      .from(notifications)
      .where(eq(notifications.isRead, false));

    const statusRows = await db
      .select({
        status: leads.status,
        count: count(),
      })
      .from(leads)
      .groupBy(leads.status);

    const recentLeads = await db
      .select()
      .from(leads)
      .orderBy(desc(leads.createdAt))
      .limit(6);

    const byStatus: Record<string, number> = {};
    for (const r of statusRows) {
      byStatus[r.status] = Number(r.count);
    }

    return {
      totalLeads: Number(totalLeads),
      totalAudits: Number(totalAudits),
      unreadNotifications: Number(unreadNotifications),
      byStatus,
      recentLeads,
    };
  } catch (error) {
    console.error('Database dashboard stats failed:', error);
    throw new Error('Database query failed. Please try again later.', { cause: error });
  }
}

export async function listLeadsAdmin(filters: {
  search?: string;
  status?: string;
  service?: string;
  limit?: number;
}) {
  try {
    const conditions = [];
    if (filters.status && filters.status !== 'All') {
      conditions.push(eq(leads.status, filters.status));
    }
    if (filters.service && filters.service !== 'All') {
      conditions.push(eq(leads.interestedService, filters.service));
    }
    if (filters.search && filters.search.trim()) {
      const pattern = `%${filters.search.trim()}%`;
      conditions.push(
        or(
          ilike(leads.fullName, pattern),
          ilike(leads.businessName, pattern),
          ilike(leads.email, pattern),
          ilike(leads.mobile, pattern),
          ilike(leads.referenceCode, pattern),
          ilike(leads.city, pattern),
        ),
      );
    }

    const whereClause = conditions.length > 0 ? and(...conditions) : undefined;
    return await db
      .select()
      .from(leads)
      .where(whereClause)
      .orderBy(desc(leads.createdAt))
      .limit(Math.min(filters.limit ?? 200, 500));
  } catch (error) {
    console.error('Database lead list failed:', error);
    throw new Error('Database query failed. Please try again later.', { cause: error });
  }
}

export async function getLeadDetailAdmin(leadId: string) {
  try {
    const [lead] = await db.select().from(leads).where(eq(leads.id, leadId)).limit(1);
    if (!lead) return null;

    const notes = await db
      .select()
      .from(leadNotes)
      .where(eq(leadNotes.leadId, leadId))
      .orderBy(desc(leadNotes.createdAt));

    let audit: AuditRecord | null = null;
    if (lead.auditId) {
      const [a] = await db
        .select()
        .from(auditRecords)
        .where(eq(auditRecords.id, lead.auditId))
        .limit(1);
      audit = a ?? null;
    }

    return { lead, notes, audit };
  } catch (error) {
    console.error('Database lead detail failed:', error);
    throw new Error('Database query failed. Please try again later.', { cause: error });
  }
}

export async function updateLeadAdmin(
  leadId: string,
  patch: {
    status?: string;
    assignedTo?: string | null;
    followUpDate?: string | null;
    followUpStatus?: string;
  },
  actor: { uid: string; email: string },
) {
  try {
    const [updated] = await db
      .update(leads)
      .set({
        ...(patch.status !== undefined ? { status: patch.status } : {}),
        ...(patch.assignedTo !== undefined ? { assignedTo: patch.assignedTo } : {}),
        ...(patch.followUpDate !== undefined ? { followUpDate: patch.followUpDate } : {}),
        ...(patch.followUpStatus !== undefined ? { followUpStatus: patch.followUpStatus } : {}),
        updatedAt: new Date(),
      })
      .where(eq(leads.id, leadId))
      .returning();

    if (!updated) return null;

    await logActivity({
      actorUid: actor.uid,
      actorEmail: actor.email,
      action: 'lead.updated',
      entityType: 'lead',
      entityId: updated.id,
      metadata: { referenceCode: updated.referenceCode, patch },
    });

    if (patch.status) {
      await db.insert(notifications).values({
        type: 'status_change',
        title: `Lead moved to ${patch.status}`,
        message: `${updated.businessName} (${updated.referenceCode}) updated by ${actor.email}.`,
        leadId: updated.id,
        isRead: true,
      });
    }

    return updated;
  } catch (error) {
    console.error('Database lead update failed:', error);
    throw new Error('Database query failed. Please try again later.', { cause: error });
  }
}

export async function addLeadNoteAdmin(
  leadId: string,
  noteText: string,
  actor: { id: string; uid: string; email: string },
) {
  try {
    const [note] = await db
      .insert(leadNotes)
      .values({
        leadId,
        authorId: actor.id,
        authorEmail: actor.email,
        noteText,
      })
      .returning();

    await db
      .update(leads)
      .set({ updatedAt: new Date() })
      .where(eq(leads.id, leadId));

    await logActivity({
      actorUid: actor.uid,
      actorEmail: actor.email,
      action: 'lead.note_added',
      entityType: 'lead',
      entityId: leadId,
      metadata: { noteId: note.id },
    });

    return note;
  } catch (error) {
    console.error('Database note insert failed:', error);
    throw new Error('Database query failed. Please try again later.', { cause: error });
  }
}

export async function listTeamMembersAdmin(): Promise<
  Array<Pick<AdminUser, 'id' | 'email' | 'displayName' | 'role' | 'isActive'>>
> {
  try {
    return await db
      .select({
        id: adminUsers.id,
        email: adminUsers.email,
        displayName: adminUsers.displayName,
        role: adminUsers.role,
        isActive: adminUsers.isActive,
      })
      .from(adminUsers)
      .orderBy(adminUsers.email);
  } catch (error) {
    console.error('Database team list failed:', error);
    throw new Error('Database query failed. Please try again later.', { cause: error });
  }
}

export async function listAuditsAdmin() {
  try {
    return await db
      .select({
        id: auditRecords.id,
        referenceCode: auditRecords.referenceCode,
        toolType: auditRecords.toolType,
        mode: auditRecords.mode,
        targetUrl: auditRecords.targetUrl,
        businessName: auditRecords.businessName,
        score: auditRecords.score,
        scoreLabel: auditRecords.scoreLabel,
        createdAt: auditRecords.createdAt,
      })
      .from(auditRecords)
      .orderBy(desc(auditRecords.createdAt))
      .limit(150);
  } catch (error) {
    console.error('Database audits list failed:', error);
    throw new Error('Database query failed. Please try again later.', { cause: error });
  }
}

export async function listNotificationsAdmin() {
  try {
    return await db
      .select()
      .from(notifications)
      .orderBy(desc(notifications.createdAt))
      .limit(100);
  } catch (error) {
    console.error('Database notifications list failed:', error);
    throw new Error('Database query failed. Please try again later.', { cause: error });
  }
}

export async function markAllNotificationsRead() {
  try {
    await db
      .update(notifications)
      .set({ isRead: true })
      .where(eq(notifications.isRead, false));
  } catch (error) {
    console.error('Database mark notifications failed:', error);
    throw new Error('Database query failed. Please try again later.', { cause: error });
  }
}

export async function listActivityLogsAdmin() {
  try {
    return await db
      .select()
      .from(activityLogs)
      .orderBy(desc(activityLogs.createdAt))
      .limit(150);
  } catch (error) {
    console.error('Database activity log query failed:', error);
    throw new Error('Database query failed. Please try again later.', { cause: error });
  }
}

export async function logActivity(entry: {
  actorUid: string | null;
  actorEmail: string;
  action: string;
  entityType: string;
  entityId?: string | null;
  metadata?: Record<string, unknown>;
}) {
  try {
    await db.insert(activityLogs).values({
      actorUid: entry.actorUid,
      actorEmail: entry.actorEmail,
      action: entry.action,
      entityType: entry.entityType,
      entityId: entry.entityId ?? null,
      metadata: entry.metadata ?? null,
    });
  } catch (error) {
    console.error('Failed to write activity log:', error);
  }
}

export async function exportFullDataSnapshot() {
  try {
    const [allLeads, allNotes, allAudits, allServices, allLogs] = await Promise.all([
      db.select().from(leads).orderBy(desc(leads.createdAt)),
      db.select().from(leadNotes).orderBy(desc(leadNotes.createdAt)),
      db.select().from(auditRecords).orderBy(desc(auditRecords.createdAt)),
      db.select().from(services).orderBy(services.sortOrder),
      db.select().from(activityLogs).orderBy(desc(activityLogs.createdAt)),
    ]);

    return {
      exportedAt: new Date().toISOString(),
      sourceProvider: 'Cloud SQL for PostgreSQL',
      schemaVersion: '1.0.0',
      counts: {
        leads: allLeads.length,
        leadNotes: allNotes.length,
        auditRecords: allAudits.length,
        services: allServices.length,
        activityLogs: allLogs.length,
      },
      data: {
        leads: allLeads,
        lead_notes: allNotes,
        audit_records: allAudits,
        services: allServices,
        activity_logs: allLogs,
      },
    };
  } catch (error) {
    console.error('Database export failed:', error);
    throw new Error('Database export failed. Please try again later.', { cause: error });
  }
}

export async function checkLeadsCountForExport() {
  const [{ total }] = await db
    .select({ total: sql<number>`count(*)::int` })
    .from(leads);
  return total;
}
