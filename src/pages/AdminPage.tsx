import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import {
  Bell,
  Copy,
  Database,
  Download,
  ExternalLink,
  FileText,
  History,
  LayoutDashboard,
  Lock,
  LogOut,
  MessageCircle,
  Search,
  Settings,
  Users,
  Check,
  AlertCircle,
} from 'lucide-react';
import { auth, authFetch, logOut, signInWithGoogle } from '../lib/firebase.ts';
import { LEAD_STATUSES } from '../data/defaultServices.ts';

interface AdminProfile {
  id: string;
  uid: string;
  email: string;
  displayName: string | null;
  role: string;
}

interface LeadRow {
  id: string;
  referenceCode: string;
  fullName: string;
  businessName: string;
  mobile: string;
  whatsapp: string | null;
  email: string | null;
  websiteUrl: string | null;
  city: string | null;
  country: string;
  interestedService: string;
  monthlyBudget: string | null;
  requirement: string | null;
  leadSource: string;
  toolType: string | null;
  auditReference: string | null;
  utmSource: string | null;
  utmMedium: string | null;
  utmCampaign: string | null;
  referrer: string | null;
  consentContact: boolean;
  consentMarketing: boolean;
  status: string;
  assignedTo: string | null;
  followUpDate: string | null;
  followUpStatus: string | null;
  createdAt: string;
  updatedAt: string;
}

interface LeadNote {
  id: string;
  authorEmail: string;
  noteText: string;
  createdAt: string;
}

interface AuditRow {
  id: string;
  referenceCode: string;
  toolType: string;
  mode: string;
  targetUrl: string | null;
  businessName: string | null;
  score: number | null;
  scoreLabel: string | null;
  createdAt: string;
}

interface NotificationRow {
  id: string;
  type: string;
  title: string;
  message: string;
  isRead: boolean;
  createdAt: string;
}

interface ServiceRow {
  id: string;
  slug: string;
  shortTitle: string;
  title: string;
  summary: string;
  isActive: boolean;
}

interface ActivityRow {
  id: string;
  actorEmail: string;
  action: string;
  entityType: string;
  entityId: string | null;
  metadata: Record<string, unknown> | null;
  createdAt: string;
}

interface TeamMember {
  id: string;
  email: string;
  displayName: string | null;
  role: string;
  isActive: boolean;
}

type AdminTab =
  | 'overview'
  | 'leads'
  | 'audits'
  | 'notifications'
  | 'services'
  | 'activity'
  | 'migration';

interface AdminPageProps {
  navigate: (to: string) => void;
}

export function AdminPage({ navigate }: AdminPageProps) {
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [admin, setAdmin] = useState<AdminProfile | null>(null);
  const [authError, setAuthError] = useState<string | null>(null);
  const [verifying, setVerifying] = useState(false);

  const [tab, setTab] = useState<AdminTab>('overview');
  const [dashboard, setDashboard] = useState<{
    totalLeads: number;
    totalAudits: number;
    unreadNotifications: number;
    byStatus: Record<string, number>;
    recentLeads: LeadRow[];
  } | null>(null);

  const [leads, setLeads] = useState<LeadRow[]>([]);
  const [leadSearch, setLeadSearch] = useState('');
  const [leadStatusFilter, setLeadStatusFilter] = useState('All');
  const [selectedLeadId, setSelectedLeadId] = useState<string | null>(null);
  const [selectedLeadDetail, setSelectedLeadDetail] = useState<{
    lead: LeadRow;
    notes: LeadNote[];
    audit: AuditRow | null;
  } | null>(null);
  const [noteInput, setNoteInput] = useState('');
  const [team, setTeam] = useState<TeamMember[]>([]);
  const [audits, setAudits] = useState<AuditRow[]>([]);
  const [notifications, setNotifications] = useState<NotificationRow[]>([]);
  const [servicesList, setServicesList] = useState<ServiceRow[]>([]);
  const [activityLogs, setActivityLogs] = useState<ActivityRow[]>([]);
  const [banner, setBanner] = useState<string | null>(null);
  const [dataError, setDataError] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (user) => {
      setFirebaseUser(user);
      setAuthReady(true);
      if (!user) {
        setAdmin(null);
      }
    });
    return () => unsub();
  }, []);

  const verifyAdminSession = useCallback(async () => {
    if (!firebaseUser) return;
    setVerifying(true);
    setAuthError(null);
    try {
      const res = await authFetch('/api/admin/me');
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setAdmin(null);
        setAuthError(data?.error || 'Your Google account is not authorized for admin access.');
        return;
      }
      setAdmin(data.admin as AdminProfile);
    } catch {
      setAdmin(null);
      setAuthError('Unable to reach the authentication server. Please retry.');
    } finally {
      setVerifying(false);
    }
  }, [firebaseUser]);

  useEffect(() => {
    if (firebaseUser) {
      void verifyAdminSession();
    }
  }, [firebaseUser, verifyAdminSession]);

  const loadDashboard = useCallback(async () => {
    setDataError(null);
    try {
      const [dashRes, teamRes] = await Promise.all([
        authFetch('/api/admin/dashboard'),
        authFetch('/api/admin/team'),
      ]);
      if (!dashRes.ok) throw new Error('Unable to load overview.');
      setDashboard(await dashRes.json());
      if (teamRes.ok) {
        const t = await teamRes.json();
        setTeam(t.members ?? []);
      }
    } catch (err) {
      setDataError(err instanceof Error ? err.message : 'Unable to load dashboard.');
    }
  }, []);

  const loadLeads = useCallback(async () => {
    setDataError(null);
    try {
      const params = new URLSearchParams();
      if (leadSearch.trim()) params.set('search', leadSearch.trim());
      if (leadStatusFilter !== 'All') params.set('status', leadStatusFilter);
      const res = await authFetch(`/api/admin/leads?${params.toString()}`);
      if (!res.ok) throw new Error('Unable to load leads.');
      const data = await res.json();
      setLeads(data.leads ?? []);
    } catch (err) {
      setDataError(err instanceof Error ? err.message : 'Unable to fetch leads.');
    }
  }, [leadSearch, leadStatusFilter]);

  const loadLeadDetail = useCallback(async (id: string) => {
    try {
      const res = await authFetch(`/api/admin/leads/${id}`);
      if (!res.ok) throw new Error('Unable to load lead details.');
      const data = await res.json();
      setSelectedLeadDetail(data);
    } catch (err) {
      setDataError(err instanceof Error ? err.message : 'Failed to load lead details.');
    }
  }, []);

  const loadTabContent = useCallback(async () => {
    if (!admin) return;
    if (tab === 'overview') await loadDashboard();
    if (tab === 'leads') await loadLeads();
    if (tab === 'audits') {
      const res = await authFetch('/api/admin/audits');
      if (res.ok) {
        const d = await res.json();
        setAudits(d.audits ?? []);
      }
    }
    if (tab === 'notifications') {
      const res = await authFetch('/api/admin/notifications');
      if (res.ok) {
        const d = await res.json();
        setNotifications(d.notifications ?? []);
      }
    }
    if (tab === 'services') {
      const res = await authFetch('/api/admin/services');
      if (res.ok) {
        const d = await res.json();
        setServicesList(d.services ?? []);
      }
    }
    if (tab === 'activity') {
      const res = await authFetch('/api/admin/activity');
      if (res.ok) {
        const d = await res.json();
        setActivityLogs(d.logs ?? []);
      }
    }
  }, [admin, tab, loadDashboard, loadLeads]);

  useEffect(() => {
    void loadTabContent();
  }, [loadTabContent]);

  useEffect(() => {
    if (selectedLeadId && admin) {
      void loadLeadDetail(selectedLeadId);
    }
  }, [selectedLeadId, admin, loadLeadDetail]);

  const handleSignIn = async () => {
    setAuthError(null);
    try {
      await signInWithGoogle();
    } catch (err) {
      setAuthError(
        err instanceof Error ? err.message : 'Google Sign-In was cancelled or blocked.',
      );
    }
  };

  const handleUpdateLead = async (
    id: string,
    patch: Partial<Pick<LeadRow, 'status' | 'assignedTo' | 'followUpDate' | 'followUpStatus'>>,
  ) => {
    const res = await authFetch(`/api/admin/leads/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(patch),
    });
    if (!res.ok) {
      setDataError('Failed to update lead.');
      return;
    }
    setBanner('Lead updated.');
    setTimeout(() => setBanner(null), 2000);
    await Promise.all([loadLeads(), loadLeadDetail(id), loadDashboard()]);
  };

  const handleAddNote = async (e: FormEvent) => {
    e.preventDefault();
    if (!selectedLeadId || !noteInput.trim()) return;
    const res = await authFetch(`/api/admin/leads/${selectedLeadId}/notes`, {
      method: 'POST',
      body: JSON.stringify({ noteText: noteInput.trim() }),
    });
    if (!res.ok) {
      setDataError('Unable to save note.');
      return;
    }
    setNoteInput('');
    await loadLeadDetail(selectedLeadId);
  };

  const handleDownloadAuthorized = async (endpoint: string, filename: string) => {
    try {
      const res = await authFetch(endpoint);
      if (!res.ok) throw new Error('Export failed.');
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } catch {
      setDataError('Unable to export file right now.');
    }
  };

  const handleServiceSave = async (service: ServiceRow) => {
    const res = await authFetch(`/api/admin/services/${service.id}`, {
      method: 'PATCH',
      body: JSON.stringify({
        title: service.title,
        summary: service.summary,
        isActive: service.isActive,
      }),
    });
    if (!res.ok) {
      setDataError('Could not save service update.');
      return;
    }
    setBanner(`Saved changes to ${service.shortTitle}.`);
    setTimeout(() => setBanner(null), 2200);
  };

  const handleMarkNotificationsRead = async () => {
    const res = await authFetch('/api/admin/notifications/read-all', { method: 'POST' });
    if (res.ok) {
      await Promise.all([loadTabContent(), loadDashboard()]);
    }
  };

  const copyContact = async (lead: LeadRow) => {
    const text = `${lead.fullName} (${lead.businessName})\nPhone: ${lead.mobile}\nWhatsApp: ${lead.whatsapp || lead.mobile}\nEmail: ${lead.email || 'N/A'}\nService: ${lead.interestedService}\nRef: ${lead.referenceCode}`;
    await navigator.clipboard.writeText(text);
    setCopiedId(lead.id);
    setTimeout(() => setCopiedId(null), 1500);
  };

  if (!authReady || verifying) {
    return (
      <div className="max-w-lg mx-auto px-5 py-24 text-center text-sm text-[#5A575E]">
        Checking administrator session…
      </div>
    );
  }

  if (!firebaseUser || !admin) {
    return (
      <div className="max-w-md mx-auto px-5 py-20">
        <div className="bg-white border border-[#E4DAC9] rounded-sm p-8 space-y-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-sm bg-[#F5EBF0] flex items-center justify-center text-[#681F43]">
              <Lock className="w-5 h-5" />
            </div>
            <div>
              <h1 className="font-display text-2xl font-semibold text-[#242326]">
                Admin Sign-In
              </h1>
              <p className="text-xs text-[#5A575E]">GI DIGITAL internal CRM workspace</p>
            </div>
          </div>

          <p className="text-sm text-[#5A575E] leading-relaxed">
            Sign in with an authorized Google account to manage leads, Growth Lab audits, follow-up
            notes, and services. Public accounts cannot self-register as administrators.
          </p>

          {authError && (
            <div
              role="alert"
              className="flex items-start gap-2.5 p-3.5 text-sm text-[#681F43] bg-[#F5EBF0] border border-[#681F43]/30 rounded-sm"
            >
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{authError}</span>
            </div>
          )}

          {!firebaseUser ? (
            <button
              type="button"
              onClick={handleSignIn}
              className="w-full py-3 px-4 text-sm font-semibold text-[#FAF6F0] bg-[#681F43] hover:bg-[#43162F] rounded-sm transition-colors"
            >
              Sign in with Google
            </button>
          ) : (
            <div className="space-y-3">
              <div className="text-xs text-[#5A575E] bg-[#FAF6F0] p-3 rounded-sm border border-[#E4DAC9]">
                Signed in as <strong className="text-[#242326]">{firebaseUser.email}</strong>
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => void verifyAdminSession()}
                  className="flex-1 py-2.5 text-sm font-semibold bg-[#681F43] text-[#FAF6F0] rounded-sm"
                >
                  Retry Verification
                </button>
                <button
                  type="button"
                  onClick={() => void logOut()}
                  className="px-4 py-2.5 text-sm font-medium border border-[#D8CCB8] rounded-sm"
                >
                  Sign Out
                </button>
              </div>
            </div>
          )}

          <p className="text-xs text-[#5A575E] pt-3 border-t border-[#E4DAC9]">
            Access is restricted to pre-authorized GI DIGITAL team accounts. Contact your workspace
            owner if you need team access.
          </p>
        </div>
      </div>
    );
  }

  const navItems: Array<{ id: AdminTab; label: string; icon: typeof LayoutDashboard }> = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'leads', label: 'Leads CRM', icon: Users },
    { id: 'audits', label: 'Audits', icon: FileText },
    { id: 'notifications', label: 'Notifications', icon: Bell },
    { id: 'services', label: 'Services CMS', icon: Settings },
    { id: 'activity', label: 'Activity Log', icon: History },
    { id: 'migration', label: 'Export & Migration', icon: Database },
  ];

  return (
    <div className="max-w-7xl mx-auto px-5 sm:px-8 py-8">
      <div className="flex flex-col lg:flex-row gap-8 items-start">
        {/* Sidebar */}
        <aside className="w-full lg:w-60 shrink-0 bg-white border border-[#E4DAC9] rounded-sm p-4 space-y-5">
          <div className="px-2 pb-3 border-b border-[#E4DAC9]">
            <div className="text-xs font-semibold text-[#9F7541]">{admin.role}</div>
            <div className="text-sm font-semibold text-[#242326] truncate mt-0.5">
              {admin.email}
            </div>
          </div>

          <nav className="space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = tab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setTab(item.id)}
                  className={`w-full flex items-center justify-between px-3 py-2.5 text-sm font-medium rounded-sm transition-colors ${
                    active
                      ? 'bg-[#681F43] text-[#FAF6F0]'
                      : 'text-[#242326] hover:bg-[#FAF6F0]'
                  }`}
                >
                  <span className="inline-flex items-center gap-2.5">
                    <Icon className="w-4 h-4" />
                    {item.label}
                  </span>
                  {item.id === 'notifications' && (dashboard?.unreadNotifications ?? 0) > 0 && (
                    <span className="font-mono-tabular text-xs">
                      {dashboard?.unreadNotifications}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          <button
            type="button"
            onClick={() => void logOut()}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 text-xs font-semibold border border-[#D8CCB8] rounded-sm text-[#43162F] hover:bg-[#FAF6F0]"
          >
            <LogOut className="w-3.5 h-3.5" />
            Sign Out
          </button>
        </aside>

        {/* Main Workspace */}
        <section className="flex-1 min-w-0 w-full space-y-6">
          {banner && (
            <div className="px-4 py-2.5 text-sm bg-[#F5EBF0] text-[#681F43] border border-[#E4DAC9] rounded-sm">
              {banner}
            </div>
          )}
          {dataError && (
            <div role="alert" className="px-4 py-2.5 text-sm bg-[#F5EBF0] text-[#681F43] border border-[#681F43]/30 rounded-sm">
              {dataError}
            </div>
          )}

          {/* OVERVIEW */}
          {tab === 'overview' && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <h1 className="font-display text-3xl font-semibold text-[#242326]">
                  CRM Overview
                </h1>
                <button
                  type="button"
                  onClick={() =>
                    void handleDownloadAuthorized(
                      '/api/admin/leads/export.csv',
                      'gi-digital-leads.csv',
                    )
                  }
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold bg-[#43162F] text-[#FAF6F0] rounded-sm"
                >
                  <Download className="w-3.5 h-3.5" />
                  Export Leads CSV
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="bg-white border border-[#E4DAC9] rounded-sm p-5">
                  <div className="text-xs text-[#5A575E]">Total Enquiries</div>
                  <div className="font-mono-tabular text-3xl font-semibold text-[#242326] mt-1">
                    {dashboard?.totalLeads ?? 0}
                  </div>
                </div>
                <div className="bg-white border border-[#E4DAC9] rounded-sm p-5">
                  <div className="text-xs text-[#5A575E]">Saved Growth Lab Audits</div>
                  <div className="font-mono-tabular text-3xl font-semibold text-[#242326] mt-1">
                    {dashboard?.totalAudits ?? 0}
                  </div>
                </div>
                <div className="bg-white border border-[#E4DAC9] rounded-sm p-5">
                  <div className="text-xs text-[#5A575E]">Unread Notifications</div>
                  <div className="font-mono-tabular text-3xl font-semibold text-[#681F43] mt-1">
                    {dashboard?.unreadNotifications ?? 0}
                  </div>
                </div>
              </div>

              <div className="bg-white border border-[#E4DAC9] rounded-sm p-6 space-y-4">
                <h2 className="text-sm font-semibold text-[#242326]">Pipeline by Status</h2>
                <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
                  {LEAD_STATUSES.map((st) => (
                    <div key={st} className="p-3 bg-[#FAF6F0] rounded-sm">
                      <div className="text-[11px] text-[#5A575E] truncate">{st}</div>
                      <div className="font-mono-tabular text-xl font-semibold text-[#242326]">
                        {dashboard?.byStatus[st] ?? 0}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-white border border-[#E4DAC9] rounded-sm p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-sm font-semibold text-[#242326]">Recent Enquiries</h2>
                  <button
                    type="button"
                    onClick={() => setTab('leads')}
                    className="text-xs font-semibold text-[#681F43] underline underline-offset-4"
                  >
                    Open full CRM
                  </button>
                </div>
                {dashboard?.recentLeads?.length ? (
                  <div className="divide-y divide-[#E4DAC9]">
                    {dashboard.recentLeads.map((lead) => (
                      <div
                        key={lead.id}
                        className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-sm"
                      >
                        <div>
                          <div className="font-semibold text-[#242326]">
                            {lead.businessName} · {lead.fullName}
                          </div>
                          <div className="text-xs text-[#5A575E]">
                            {lead.interestedService} · {lead.referenceCode}
                          </div>
                        </div>
                        <div className="flex items-center gap-3 text-xs">
                          <span className="font-mono-tabular text-[#681F43]">{lead.status}</span>
                          <button
                            type="button"
                            onClick={() => {
                              setTab('leads');
                              setSelectedLeadId(lead.id);
                            }}
                            className="font-semibold text-[#43162F] underline"
                          >
                            Review
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-[#5A575E] py-4">
                    No enquiries recorded yet. Submit a test enquiry from the Contact or Growth Lab
                    page to see real database records appear here.
                  </p>
                )}
              </div>
            </div>
          )}

          {/* LEADS CRM */}
          {tab === 'leads' && (
            <div className="space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <h1 className="font-display text-3xl font-semibold text-[#242326]">Leads CRM</h1>
                <button
                  type="button"
                  onClick={() =>
                    void handleDownloadAuthorized(
                      '/api/admin/leads/export.csv',
                      'gi-digital-leads.csv',
                    )
                  }
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold bg-[#43162F] text-[#FAF6F0] rounded-sm self-start"
                >
                  <Download className="w-3.5 h-3.5" />
                  Export CSV
                </button>
              </div>

              <div className="flex flex-col sm:flex-row gap-3">
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-[#5A575E] absolute left-3 top-3" />
                  <input
                    type="text"
                    value={leadSearch}
                    onChange={(e) => setLeadSearch(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') void loadLeads();
                    }}
                    placeholder="Search name, business, phone, city, ref…"
                    className="w-full pl-9 pr-3 py-2.5 text-sm bg-white border border-[#D8CCB8] rounded-sm"
                  />
                </div>
                <select
                  value={leadStatusFilter}
                  onChange={(e) => setLeadStatusFilter(e.target.value)}
                  className="px-3 py-2.5 text-sm bg-white border border-[#D8CCB8] rounded-sm"
                >
                  <option value="All">All Statuses</option>
                  {LEAD_STATUSES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={() => void loadLeads()}
                  className="px-4 py-2.5 text-sm font-semibold bg-[#681F43] text-[#FAF6F0] rounded-sm"
                >
                  Filter
                </button>
              </div>

              <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
                <div className="xl:col-span-7 bg-white border border-[#E4DAC9] rounded-sm overflow-x-auto">
                  {leads.length === 0 ? (
                    <p className="p-8 text-sm text-[#5A575E]">
                      No matching leads found in PostgreSQL.
                    </p>
                  ) : (
                    <table className="w-full text-sm text-left">
                      <thead className="bg-[#FAF6F0] border-b border-[#E4DAC9] text-xs text-[#5A575E]">
                        <tr>
                          <th className="py-3 px-4 font-semibold">Lead</th>
                          <th className="py-3 px-4 font-semibold">Service</th>
                          <th className="py-3 px-4 font-semibold">Status</th>
                          <th className="py-3 px-4 font-semibold text-right">Date</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#E4DAC9]">
                        {leads.map((lead) => (
                          <tr
                            key={lead.id}
                            onClick={() => setSelectedLeadId(lead.id)}
                            className={`cursor-pointer hover:bg-[#FAF6F0] ${
                              selectedLeadId === lead.id ? 'bg-[#F5EBF0]/60' : ''
                            }`}
                          >
                            <td className="py-3 px-4">
                              <div className="font-semibold text-[#242326]">{lead.businessName}</div>
                              <div className="text-xs text-[#5A575E]">
                                {lead.fullName} · {lead.referenceCode}
                              </div>
                            </td>
                            <td className="py-3 px-4 text-xs text-[#242326]">
                              {lead.interestedService}
                            </td>
                            <td className="py-3 px-4 text-xs font-medium text-[#681F43]">
                              {lead.status}
                            </td>
                            <td className="py-3 px-4 text-xs text-right font-mono-tabular text-[#5A575E]">
                              {new Date(lead.createdAt).toLocaleDateString()}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}
                </div>

                {/* Detail panel */}
                <div className="xl:col-span-5 bg-white border border-[#E4DAC9] rounded-sm p-6 space-y-5">
                  {!selectedLeadDetail ? (
                    <p className="text-sm text-[#5A575E]">
                      Select any lead row to inspect details, update status, assign a team member,
                      or record follow-up notes.
                    </p>
                  ) : (
                    <>
                      <div className="flex items-start justify-between gap-3 border-b border-[#E4DAC9] pb-4">
                        <div>
                          <div className="text-xs font-mono-tabular text-[#9F7541]">
                            {selectedLeadDetail.lead.referenceCode}
                          </div>
                          <h2 className="font-display text-xl font-semibold text-[#242326]">
                            {selectedLeadDetail.lead.businessName}
                          </h2>
                          <div className="text-sm text-[#5A575E]">
                            {selectedLeadDetail.lead.fullName}
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => void copyContact(selectedLeadDetail.lead)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium border border-[#D8CCB8] rounded-sm hover:bg-[#FAF6F0]"
                        >
                          {copiedId === selectedLeadDetail.lead.id ? (
                            <Check className="w-3.5 h-3.5" />
                          ) : (
                            <Copy className="w-3.5 h-3.5" />
                          )}
                          Copy
                        </button>
                      </div>

                      <div className="text-xs space-y-1.5 text-[#242326]">
                        <div>
                          Mobile: <span className="font-mono-tabular">{selectedLeadDetail.lead.mobile}</span>
                        </div>
                        {selectedLeadDetail.lead.email && (
                          <div>Email: {selectedLeadDetail.lead.email}</div>
                        )}
                        {selectedLeadDetail.lead.websiteUrl && (
                          <div>Website: {selectedLeadDetail.lead.websiteUrl}</div>
                        )}
                        <div>
                          Location: {[selectedLeadDetail.lead.city, selectedLeadDetail.lead.country].filter(Boolean).join(', ')}
                        </div>
                        <div>Service: {selectedLeadDetail.lead.interestedService}</div>
                        {selectedLeadDetail.lead.monthlyBudget && (
                          <div>Budget: {selectedLeadDetail.lead.monthlyBudget}</div>
                        )}
                        <div>
                          Consent: Contact {selectedLeadDetail.lead.consentContact ? 'Yes' : 'No'} ·
                          Marketing {selectedLeadDetail.lead.consentMarketing ? 'Yes' : 'No'}
                        </div>
                        {selectedLeadDetail.lead.requirement && (
                          <div className="pt-2 text-[#5A575E] leading-relaxed">
                            “{selectedLeadDetail.lead.requirement}”
                          </div>
                        )}
                      </div>

                      <div className="flex flex-wrap gap-2">
                        <a
                          href={`https://wa.me/${(
                            selectedLeadDetail.lead.whatsapp || selectedLeadDetail.lead.mobile
                          ).replace(/\D+/g, '')}?text=${encodeURIComponent(
                            `Hello ${selectedLeadDetail.lead.fullName}, this is GI DIGITAL following up on your enquiry (${selectedLeadDetail.lead.referenceCode}).`,
                          )}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-[#43162F] text-[#FAF6F0] rounded-sm"
                        >
                          <MessageCircle className="w-3.5 h-3.5 text-[#C79A62]" />
                          WhatsApp
                        </a>
                        {selectedLeadDetail.lead.auditReference && (
                          <button
                            type="button"
                            onClick={() =>
                              navigate(`/reports/${selectedLeadDetail.lead.auditReference}`)
                            }
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold border border-[#D8CCB8] rounded-sm text-[#43162F]"
                          >
                            <ExternalLink className="w-3.5 h-3.5" />
                            View Linked Audit
                          </button>
                        )}
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-3 border-t border-[#E4DAC9]">
                        <div>
                          <label className="block text-xs font-semibold text-[#43162F] mb-1">
                            Status
                          </label>
                          <select
                            value={selectedLeadDetail.lead.status}
                            onChange={(e) =>
                              void handleUpdateLead(selectedLeadDetail.lead.id, {
                                status: e.target.value,
                              })
                            }
                            className="w-full px-2.5 py-2 text-xs bg-[#FAF6F0] border border-[#D8CCB8] rounded-sm"
                          >
                            {LEAD_STATUSES.map((s) => (
                              <option key={s} value={s}>
                                {s}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div>
                          <label className="block text-xs font-semibold text-[#43162F] mb-1">
                            Assign To
                          </label>
                          <select
                            value={selectedLeadDetail.lead.assignedTo ?? ''}
                            onChange={(e) =>
                              void handleUpdateLead(selectedLeadDetail.lead.id, {
                                assignedTo: e.target.value || null,
                              })
                            }
                            className="w-full px-2.5 py-2 text-xs bg-[#FAF6F0] border border-[#D8CCB8] rounded-sm"
                          >
                            <option value="">Unassigned</option>
                            {team.map((m) => (
                              <option key={m.id} value={m.id}>
                                {m.displayName || m.email}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div className="sm:col-span-2">
                          <label className="block text-xs font-semibold text-[#43162F] mb-1">
                            Follow-Up Date
                          </label>
                          <input
                            type="date"
                            value={selectedLeadDetail.lead.followUpDate ?? ''}
                            onChange={(e) =>
                              void handleUpdateLead(selectedLeadDetail.lead.id, {
                                followUpDate: e.target.value || null,
                                followUpStatus: e.target.value ? 'Scheduled' : 'Pending',
                              })
                            }
                            className="w-full px-2.5 py-2 text-xs bg-[#FAF6F0] border border-[#D8CCB8] rounded-sm"
                          />
                        </div>
                      </div>

                      <div className="space-y-3 pt-3 border-t border-[#E4DAC9]">
                        <h3 className="text-xs font-semibold text-[#242326]">Internal Notes</h3>
                        <form onSubmit={handleAddNote} className="flex gap-2">
                          <input
                            type="text"
                            value={noteInput}
                            onChange={(e) => setNoteInput(e.target.value)}
                            placeholder="Add follow-up summary…"
                            className="flex-1 px-3 py-2 text-xs bg-[#FAF6F0] border border-[#D8CCB8] rounded-sm"
                          />
                          <button
                            type="submit"
                            className="px-3 py-2 text-xs font-semibold bg-[#681F43] text-[#FAF6F0] rounded-sm"
                          >
                            Save
                          </button>
                        </form>
                        <div className="space-y-2 max-h-52 overflow-y-auto">
                          {selectedLeadDetail.notes.length === 0 ? (
                            <p className="text-xs text-[#5A575E]">No notes added yet.</p>
                          ) : (
                            selectedLeadDetail.notes.map((n) => (
                              <div
                                key={n.id}
                                className="p-2.5 bg-[#FAF6F0] rounded-sm text-xs space-y-1"
                              >
                                <div className="text-[#242326]">{n.noteText}</div>
                                <div className="text-[11px] text-[#5A575E]">
                                  {n.authorEmail} · {new Date(n.createdAt).toLocaleString()}
                                </div>
                              </div>
                            ))
                          )}
                        </div>
                      </div>
                    </>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* AUDITS */}
          {tab === 'audits' && (
            <div className="space-y-4">
              <h1 className="font-display text-3xl font-semibold text-[#242326]">
                Growth Lab Audits
              </h1>
              <div className="bg-white border border-[#E4DAC9] rounded-sm overflow-x-auto">
                {audits.length === 0 ? (
                  <p className="p-8 text-sm text-[#5A575E]">No audit snapshots stored yet.</p>
                ) : (
                  <table className="w-full text-sm text-left">
                    <thead className="bg-[#FAF6F0] border-b border-[#E4DAC9] text-xs text-[#5A575E]">
                      <tr>
                        <th className="py-3 px-4 font-semibold">Ref</th>
                        <th className="py-3 px-4 font-semibold">Tool</th>
                        <th className="py-3 px-4 font-semibold">Target</th>
                        <th className="py-3 px-4 font-semibold">Result</th>
                        <th className="py-3 px-4 font-semibold text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E4DAC9]">
                      {audits.map((a) => (
                        <tr key={a.id}>
                          <td className="py-3 px-4 font-mono-tabular text-xs">{a.referenceCode}</td>
                          <td className="py-3 px-4 text-xs">{a.toolType.replace(/_/g, ' ')}</td>
                          <td className="py-3 px-4 text-xs truncate max-w-[200px]">
                            {a.targetUrl || a.businessName || '—'}
                          </td>
                          <td className="py-3 px-4 text-xs">
                            {a.score !== null ? `${a.score}/100` : a.scoreLabel || 'Saved'}
                          </td>
                          <td className="py-3 px-4 text-right">
                            <button
                              type="button"
                              onClick={() => navigate(`/reports/${a.referenceCode}`)}
                              className="text-xs font-semibold text-[#681F43] underline"
                            >
                              Open Report
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            </div>
          )}

          {/* NOTIFICATIONS */}
          {tab === 'notifications' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h1 className="font-display text-3xl font-semibold text-[#242326]">
                  Notifications
                </h1>
                <button
                  type="button"
                  onClick={() => void handleMarkNotificationsRead()}
                  className="text-xs font-semibold text-[#681F43] underline"
                >
                  Mark all read
                </button>
              </div>
              <div className="bg-white border border-[#E4DAC9] rounded-sm divide-y divide-[#E4DAC9]">
                {notifications.length === 0 ? (
                  <p className="p-8 text-sm text-[#5A575E]">No notifications yet.</p>
                ) : (
                  notifications.map((n) => (
                    <div key={n.id} className={`p-4 ${n.isRead ? '' : 'bg-[#F5EBF0]/50'}`}>
                      <div className="flex items-center justify-between gap-4">
                        <div className="text-sm font-semibold text-[#242326]">{n.title}</div>
                        <span className="text-[11px] font-mono-tabular text-[#5A575E]">
                          {new Date(n.createdAt).toLocaleString()}
                        </span>
                      </div>
                      <p className="text-xs text-[#5A575E] mt-1">{n.message}</p>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {/* SERVICES CMS */}
          {tab === 'services' && (
            <div className="space-y-4">
              <h1 className="font-display text-3xl font-semibold text-[#242326]">
                Services Content Manager
              </h1>
              <div className="space-y-4">
                {servicesList.map((svc, idx) => (
                  <div
                    key={svc.id}
                    className="bg-white border border-[#E4DAC9] rounded-sm p-5 space-y-3"
                  >
                    <div className="flex items-center justify-between gap-4">
                      <span className="text-xs font-mono-tabular text-[#9F7541]">{svc.slug}</span>
                      <label className="inline-flex items-center gap-2 text-xs">
                        <input
                          type="checkbox"
                          checked={svc.isActive}
                          onChange={(e) => {
                            const next = [...servicesList];
                            next[idx] = { ...svc, isActive: e.target.checked };
                            setServicesList(next);
                          }}
                          className="accent-[#681F43]"
                        />
                        Active on public site
                      </label>
                    </div>
                    <input
                      type="text"
                      value={svc.title}
                      onChange={(e) => {
                        const next = [...servicesList];
                        next[idx] = { ...svc, title: e.target.value };
                        setServicesList(next);
                      }}
                      className="w-full px-3 py-2 text-sm font-semibold bg-[#FAF6F0] border border-[#D8CCB8] rounded-sm"
                    />
                    <textarea
                      rows={2}
                      value={svc.summary}
                      onChange={(e) => {
                        const next = [...servicesList];
                        next[idx] = { ...svc, summary: e.target.value };
                        setServicesList(next);
                      }}
                      className="w-full px-3 py-2 text-sm bg-[#FAF6F0] border border-[#D8CCB8] rounded-sm"
                    />
                    <button
                      type="button"
                      onClick={() => void handleServiceSave(servicesList[idx])}
                      className="px-4 py-2 text-xs font-semibold bg-[#681F43] text-[#FAF6F0] rounded-sm"
                    >
                      Save Changes
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ACTIVITY LOG */}
          {tab === 'activity' && (
            <div className="space-y-4">
              <h1 className="font-display text-3xl font-semibold text-[#242326]">
                Activity Log
              </h1>
              <div className="bg-white border border-[#E4DAC9] rounded-sm divide-y divide-[#E4DAC9]">
                {activityLogs.length === 0 ? (
                  <p className="p-8 text-sm text-[#5A575E]">No administrative actions recorded yet.</p>
                ) : (
                  activityLogs.map((log) => (
                    <div key={log.id} className="p-4 flex flex-wrap justify-between gap-2 text-xs">
                      <div>
                        <span className="font-semibold text-[#681F43]">{log.action}</span> ·{' '}
                        <span className="text-[#242326]">{log.actorEmail}</span> ·{' '}
                        <span className="text-[#5A575E]">{log.entityType}</span>
                      </div>
                      <span className="font-mono-tabular text-[#5A575E]">
                        {new Date(log.createdAt).toLocaleString()}
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {/* EXPORT & MIGRATION */}
          {tab === 'migration' && (
            <div className="bg-white border border-[#E4DAC9] rounded-sm p-6 sm:p-8 space-y-6">
              <h1 className="font-display text-3xl font-semibold text-[#242326]">
                Data Export &amp; Future Supabase Migration
              </h1>
              <p className="text-sm text-[#5A575E] leading-relaxed max-w-2xl">
                This application uses Cloud SQL for PostgreSQL via Drizzle ORM behind a modular
                repository layer (<code className="font-mono-tabular">src/db/repository.ts</code>),
                with UUID keys and explicit foreign keys so migrating later to Supabase PostgreSQL
                requires zero UI rewrites.
              </p>

              <div className="flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() =>
                    void handleDownloadAuthorized(
                      '/api/admin/leads/export.csv',
                      'gi-digital-leads.csv',
                    )
                  }
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold bg-[#681F43] text-[#FAF6F0] rounded-sm"
                >
                  <Download className="w-4 h-4" />
                  Export Leads CSV
                </button>
                <button
                  type="button"
                  onClick={() =>
                    void handleDownloadAuthorized(
                      '/api/admin/export/snapshot.json',
                      'gi-digital-postgres-export.json',
                    )
                  }
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold border border-[#D8CCB8] bg-[#FAF6F0] text-[#43162F] rounded-sm"
                >
                  <Database className="w-4 h-4" />
                  Export Full JSON Snapshot
                </button>
              </div>

              <div className="pt-4 border-t border-[#E4DAC9] text-xs text-[#5A575E] space-y-1.5">
                <div>
                  Full migration steps and security pre-launch checklist are saved in{' '}
                  <code className="font-mono-tabular text-[#242326]">MIGRATION_TO_SUPABASE.md</code>.
                </div>
                <div>
                  Email delivery is intentionally optional in this free-first release; enquiries
                  are tracked directly inside Notifications &amp; Leads CRM above.
                </div>
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
