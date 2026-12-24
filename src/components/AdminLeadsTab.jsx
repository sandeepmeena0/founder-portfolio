import React, { useEffect, useState, useCallback } from 'react';
import {
  Download,
  ExternalLink,
  Globe,
  Inbox,
  Mail,
  MonitorSmartphone,
  RefreshCw,
  Search,
  Trash2,
} from 'lucide-react';
import { fetchAdminLeads, updateAdminLead, deleteAdminLead } from '../utils/tracker';

const FORM_TYPES = [
  'All',
  'Contact Call',
  'Home Call',
  'Free Growth Plan',
  'SEO Checker',
  'Who Hosts',
  'Accessibility Checker',
];

const STATUS_OPTIONS = ['new', 'contacted', 'qualified', 'converted', 'archived'];

const STATUS_BADGE = {
  new: 'bg-cyan-500/15 border-cyan-400/30 text-cyan-300',
  contacted: 'bg-blue-500/15 border-blue-400/30 text-blue-300',
  qualified: 'bg-amber-500/15 border-amber-400/30 text-amber-300',
  converted: 'bg-emerald-500/15 border-emerald-400/30 text-emerald-300',
  archived: 'bg-white/[0.05] border-white/15 text-slate-400',
};

export const AdminLeadsTab = () => {
  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [actionError, setActionError] = useState('');
  const [formFilter, setFormFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [notesDraft, setNotesDraft] = useState({});

  const load = useCallback(async (force = false) => {
    setLoading(true);
    setActionError('');
    const list = await fetchAdminLeads(force);
    setLoadError(Boolean(list?.serverError));
    setLeads(Array.isArray(list) ? list : []);
    setLoading(false);
  }, []);

  useEffect(() => {
    load(false);
  }, [load]);

  const handleStatusChange = async (id, nextStatus) => {
    setActionError('');
    const res = await updateAdminLead(id, { status: nextStatus });
    if (res && res.ok === false) {
      setActionError(res.error || 'Could not update lead status on server.');
      return;
    }
    setLeads((prev) => prev.map((l) => (l._id === id ? { ...l, status: nextStatus } : l)));
  };

  const handleSaveNotes = async (id) => {
    setActionError('');
    const currentLead = leads.find((l) => l._id === id);
    const note = notesDraft[id] !== undefined ? notesDraft[id] : currentLead?.adminNotes || '';
    const res = await updateAdminLead(id, { adminNotes: note });
    if (res && res.ok === false) {
      setActionError(res.error || 'Could not save notes on server.');
      return;
    }
    setLeads((prev) => prev.map((l) => (l._id === id ? { ...l, adminNotes: note } : l)));
  };

  const handleDelete = async (id) => {
    setActionError('');
    const res = await deleteAdminLead(id);
    if (res && res.ok === false) {
      setActionError(res.error || 'Could not delete lead on server.');
      return;
    }
    setLeads((prev) => prev.filter((l) => l._id !== id));
  };

  const filtered = leads.filter((l) => {
    if (formFilter !== 'All' && l.formType !== formFilter) return false;
    if (statusFilter !== 'all' && l.status !== statusFilter) return false;
    if (search.trim()) {
      const q = search.toLowerCase();
      const hay = [
        l.name,
        l.email,
        l.company,
        l.targetUrl,
        l.formType,
        l.country,
        l.city,
        JSON.stringify(l.payload || {}),
      ]
        .join(' ')
        .toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  const exportCsv = () => {
    const esc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
    const headers = [
      'Date',
      'Form Type',
      'Source Page',
      'Entry Page',
      'Pages Viewed',
      'Visit #',
      'Status',
      'Name',
      'Email',
      'Company',
      'Target URL',
      'Location',
      'Timezone',
      'Device',
      'Screen',
      'Source',
      'Campaign / Ad',
      'Details',
      'Admin Notes',
    ];
    const rows = filtered.map((l) => [
      l.createdAt ? new Date(l.createdAt).toLocaleString('en-IN') : '',
      l.formType,
      l.sourcePage,
      l.landingPage || '',
      l.pagesVisited || 1,
      l.visitCount || 1,
      l.status,
      l.name,
      l.email,
      l.company,
      l.targetUrl,
      [l.city, l.country].filter(Boolean).join(', '),
      l.timezone || '',
      `${l.deviceType || ''} ${l.browser || ''} ${l.os || ''}`.trim(),
      l.screenResolution || '',
      l.referrer || 'Direct',
      [l.adPlatform, l.utmSource, l.utmCampaign].filter(Boolean).join(' / '),
      JSON.stringify(l.payload || {}),
      l.adminNotes || '',
    ]);
    const csv = [headers.map(esc).join(','), ...rows.map((r) => r.map(esc).join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `leads-submissions-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-5">
      {/* Filter Bar */}
      <div className="glass-card rounded-2xl p-3.5 sm:p-4 border border-white/10 space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center gap-3">
          <div className="relative flex-1 min-w-0">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search leads by name, email, domain, country, or message..."
              className="w-full bg-[#05070B] border border-white/10 focus:border-cyan-400 rounded-xl pl-10 pr-4 py-2 text-sm text-white placeholder:text-slate-500 outline-none"
            />
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-3 py-2 rounded-xl bg-[#05070B] border border-white/10 text-xs text-slate-200 outline-none cursor-pointer"
            >
              <option value="all">All Statuses</option>
              {STATUS_OPTIONS.map((st) => (
                <option key={st} value={st}>
                  {st.charAt(0).toUpperCase() + st.slice(1)}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={() => load(true)}
              disabled={loading}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 text-cyan-400 ${loading ? 'animate-spin' : ''}`} />
              Refresh
            </button>
            <button
              type="button"
              onClick={exportCsv}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-cyan-500/15 border border-cyan-500/30 text-xs font-semibold text-cyan-300 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              Export CSV
            </button>
          </div>
        </div>

        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar sm:flex-wrap pb-1">
          {FORM_TYPES.map((ft) => (
            <button
              key={ft}
              type="button"
              onClick={() => setFormFilter(ft)}
              className={`shrink-0 whitespace-nowrap px-3 py-1.5 rounded-full text-xs font-medium cursor-pointer transition-colors ${
                formFilter === ft
                  ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-400/40'
                  : 'bg-white/[0.03] text-slate-400 border border-white/10 hover:text-white'
              }`}
            >
              {ft}
            </button>
          ))}
        </div>
      </div>

      {/* Submissions List */}
      {(loadError || actionError) && (
        <div className="rounded-2xl px-4 py-3 border border-rose-500/30 bg-rose-500/10 flex flex-wrap items-center justify-between gap-2 text-xs text-rose-200">
          <span>
            {actionError || 'Backend server is currently unreachable. Showing no fake offline leads — click Refresh to retry.'}
          </span>
          <button
            type="button"
            onClick={() => load(true)}
            className="px-3 py-1 rounded-lg bg-rose-500/20 border border-rose-400/30 text-white font-semibold cursor-pointer"
          >
            Retry
          </button>
        </div>
      )}
      {loading ? (
        <div className="glass-card rounded-3xl p-10 text-center text-sm text-slate-400">
          Loading form submissions...
        </div>
      ) : filtered.length === 0 ? (
        <div className="glass-card rounded-3xl p-10 text-center space-y-2 border border-white/10">
          <Inbox className="w-9 h-9 text-slate-500 mx-auto" />
          <p className="text-white font-semibold text-sm">No form submissions match this filter yet</p>
          <p className="text-xs text-slate-400">
            Every Contact Call, Free Growth Plan, SEO Check, Who Hosts lookup, and Accessibility Check is recorded here automatically.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((lead) => {
            const payloadEntries = Object.entries(lead.payload || {}).filter(
              ([, v]) => v !== '' && v !== null && v !== undefined
            );
            return (
              <div
                key={lead._id}
                className="glass-card rounded-2xl p-4 sm:p-5 border border-white/10 space-y-3"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono">
                      <span className="px-2.5 py-0.5 rounded-full bg-cyan-500/15 border border-cyan-400/30 text-cyan-300">
                        {lead.formType}
                      </span>
                      <span
                        className={`px-2.5 py-0.5 rounded-full border capitalize ${
                          STATUS_BADGE[lead.status] || STATUS_BADGE.new
                        }`}
                      >
                        {lead.status || 'new'}
                      </span>
                      <span className="text-slate-400">Page: {lead.sourcePage || '/'}</span>
                      <span className="text-slate-500">
                        {lead.createdAt ? new Date(lead.createdAt).toLocaleString('en-IN') : ''}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-white font-semibold">
                      {lead.name && <span>{lead.name}</span>}
                      {lead.email && (
                        <a
                          href={`mailto:${lead.email}`}
                          className="inline-flex items-center gap-1 text-xs font-mono text-cyan-300 hover:underline break-all"
                        >
                          <Mail className="w-3.5 h-3.5" /> {lead.email}
                        </a>
                      )}
                      {lead.company && (
                        <span className="text-xs text-slate-300 font-normal">({lead.company})</span>
                      )}
                      {lead.targetUrl && (
                        <span className="inline-flex items-center gap-1 text-xs font-mono text-emerald-300 break-all">
                          <ExternalLink className="w-3.5 h-3.5" /> {lead.targetUrl}
                        </span>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] font-mono text-slate-400">
                      <span className="inline-flex items-center gap-1">
                        <Globe className="w-3 h-3 text-cyan-400" />
                        {[lead.city, lead.country].filter(Boolean).join(', ') || 'Unknown'}
                        {lead.timezone ? ` (${lead.timezone})` : ''}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <MonitorSmartphone className="w-3 h-3 text-cyan-400" />
                        {lead.deviceType || 'Desktop'} • {lead.browser || 'Browser'}
                        {lead.os && lead.os !== 'Other' ? ` • ${lead.os}` : ''}
                        {lead.screenResolution ? ` • ${lead.screenResolution}` : ''}
                      </span>
                      <span>Source: {lead.adPlatform || lead.utmSource || lead.referrer || 'Direct'}</span>
                      {(lead.landingPage || Number(lead.pagesVisited) > 1 || Number(lead.visitCount) > 1) && (
                        <span className="text-indigo-300">
                          {lead.isReturning || Number(lead.visitCount) > 1
                            ? `Visit #${lead.visitCount || 2}`
                            : 'First Visit'}
                          {lead.landingPage ? ` • Started on: ${lead.landingPage}` : ''}
                          {lead.pagesVisited ? ` • ${lead.pagesVisited} pages viewed` : ''}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <select
                      value={lead.status || 'new'}
                      onChange={(e) => handleStatusChange(lead._id, e.target.value)}
                      className="px-2.5 py-1.5 rounded-lg bg-[#05070B] border border-white/15 text-xs text-white outline-none cursor-pointer"
                    >
                      {STATUS_OPTIONS.map((st) => (
                        <option key={st} value={st}>
                          {st.charAt(0).toUpperCase() + st.slice(1)}
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      onClick={() => handleDelete(lead._id)}
                      className="p-2 rounded-lg bg-rose-500/10 border border-rose-500/20 hover:bg-rose-500/20 text-rose-300 cursor-pointer"
                      title="Delete submission"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {payloadEntries.length > 0 && (
                  <div className="rounded-xl bg-[#05070B]/70 border border-white/10 p-3 grid sm:grid-cols-2 gap-2 text-xs">
                    {payloadEntries.map(([k, v]) => (
                      <div key={k} className="min-w-0">
                        <span className="font-mono text-[10px] uppercase text-slate-400">{k}: </span>
                        <span className="text-slate-200 break-words">
                          {typeof v === 'object' ? JSON.stringify(v) : String(v)}
                        </span>
                      </div>
                    ))}
                  </div>
                )}

                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    type="text"
                    value={notesDraft[lead._id] !== undefined ? notesDraft[lead._id] : lead.adminNotes || ''}
                    onChange={(e) =>
                      setNotesDraft((prev) => ({ ...prev, [lead._id]: e.target.value }))
                    }
                    placeholder="Add private admin notes (e.g., Called on WhatsApp, sent proposal)..."
                    className="flex-1 min-w-0 bg-[#05070B] border border-white/10 focus:border-cyan-400 rounded-xl px-3 py-1.5 text-xs text-white placeholder:text-slate-500 outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => handleSaveNotes(lead._id)}
                    className="px-3.5 py-1.5 rounded-xl bg-white/[0.05] border border-white/15 hover:border-cyan-400/40 text-xs font-semibold text-cyan-300 cursor-pointer shrink-0"
                  >
                    Save Note
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
