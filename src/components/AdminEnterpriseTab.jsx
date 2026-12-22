import React, { useEffect, useMemo, useState } from 'react';
import {
  BellRing,
  Check,
  Copy,
  Download,
  History,
  Image as ImageIcon,
  RefreshCw,
  Send,
  ShieldAlert,
} from 'lucide-react';
import { COVER_PRESETS, getStoredToken } from '../data/blogData';
import { useSiteContent } from '../context/SiteContentContext';
import { fetchAdminLeads } from '../utils/tracker';

export const AdminEnterpriseTab = ({ blogs = [], showNotice }) => {
  const { siteContent, saveSiteContentSection } = useSiteContent();
  const [webhookUrl, setWebhookUrl] = useState(siteContent.settings?.webhookUrl || '');
  const [savingWebhook, setSavingWebhook] = useState(false);
  const [testingWebhook, setTestingWebhook] = useState(false);
  const [auditLogs, setAuditLogs] = useState([]);
  const [loadingAudit, setLoadingAudit] = useState(true);
  const [copiedUrl, setCopiedUrl] = useState('');

  useEffect(() => {
    setWebhookUrl(siteContent.settings?.webhookUrl || '');
  }, [siteContent.settings?.webhookUrl]);

  const loadAudit = async () => {
    setLoadingAudit(true);
    const token = getStoredToken();
    if (token && !token.startsWith('local-')) {
      try {
        const res = await fetch('/api/admin/audit', {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.ok) {
          const data = await res.json();
          setAuditLogs(data.logs || []);
          setLoadingAudit(false);
          return;
        }
      } catch {
        // ignore
      }
    }
    setAuditLogs([]);
    setLoadingAudit(false);
  };

  useEffect(() => {
    loadAudit();
  }, []);

  const handleSaveWebhook = async (e) => {
    e.preventDefault();
    setSavingWebhook(true);
    const nextSettings = { ...(siteContent.settings || {}), webhookUrl: webhookUrl.trim() };
    const res = await saveSiteContentSection('settings', nextSettings);
    setSavingWebhook(false);
    if (res.ok) showNotice('success', 'Instant Lead Webhook saved!');
    else showNotice('error', res.error || 'Could not save webhook.');
  };

  const handleTestWebhook = async () => {
    if (!webhookUrl.trim()) {
      showNotice('error', 'Enter a webhook URL first.');
      return;
    }
    setTestingWebhook(true);
    const token = getStoredToken();
    try {
      const res = await fetch('/api/admin/test-webhook', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({ webhookUrl: webhookUrl.trim() }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        showNotice('success', 'Test alert sent to your webhook!');
        loadAudit();
      } else {
        showNotice('error', data.error || 'Webhook test failed.');
      }
    } catch {
      showNotice('error', 'Could not reach backend to test webhook.');
    } finally {
      setTestingWebhook(false);
    }
  };

  const mediaLibrary = useMemo(() => {
    const map = new Map();
    COVER_PRESETS.forEach((p) => map.set(p.url, { url: p.url, label: `Preset: ${p.label}` }));
    if (siteContent.founder?.image) {
      map.set(siteContent.founder.image, { url: siteContent.founder.image, label: 'Founder Photo' });
    }
    blogs.forEach((b) => {
      if (b.coverImage) {
        map.set(b.coverImage, { url: b.coverImage, label: `Blog: ${b.title}` });
      }
    });
    return Array.from(map.values());
  }, [blogs, siteContent.founder?.image]);

  const handleFullBackup = async () => {
    const leads = await fetchAdminLeads();
    const backup = {
      exportedAt: new Date().toISOString(),
      siteContent,
      blogs,
      leads,
    };
    const blob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `infotive-admin-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showNotice('success', 'Full JSON backup downloaded!');
  };

  return (
    <div className="space-y-6">
      {/* 1. Instant Lead Webhook Alerts + Full Backup */}
      <div className="grid lg:grid-cols-12 gap-6 min-w-0">
        <div className="lg:col-span-8 min-w-0 glass-card rounded-3xl p-5 sm:p-6 border border-cyan-500/20 space-y-4">
          <div className="flex items-center gap-2.5">
            <BellRing className="w-5 h-5 text-cyan-400" />
            <div>
              <h2 className="font-display text-lg font-bold text-white">
                Instant Lead Webhook Alerts
              </h2>
              <p className="text-xs text-slate-400">
                Paste a Discord, Slack, or n8n Webhook URL to get notified immediately whenever any visitor submits a form.
              </p>
            </div>
          </div>

          <form onSubmit={handleSaveWebhook} className="flex flex-col sm:flex-row gap-2.5">
            <input
              type="url"
              value={webhookUrl}
              onChange={(e) => setWebhookUrl(e.target.value)}
              placeholder="https://hooks.slack.com/services/... or https://n8n.yourdomain.com/webhook/..."
              className="flex-1 min-w-0 bg-[#05070B] border border-white/15 focus:border-cyan-400 rounded-xl px-3.5 py-2.5 text-xs font-mono text-cyan-300 placeholder:text-slate-500 outline-none"
            />
            <button
              type="submit"
              disabled={savingWebhook}
              className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 text-xs font-semibold text-white cursor-pointer shrink-0"
            >
              {savingWebhook ? 'Saving...' : 'Save Webhook'}
            </button>
            <button
              type="button"
              disabled={testingWebhook}
              onClick={handleTestWebhook}
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-white/[0.05] border border-white/15 hover:border-cyan-400/40 text-xs font-semibold text-cyan-300 cursor-pointer shrink-0"
            >
              <Send className="w-3.5 h-3.5" />
              {testingWebhook ? 'Testing...' : 'Test Alert'}
            </button>
          </form>
        </div>

        <div className="lg:col-span-4 min-w-0 glass-card rounded-3xl p-5 sm:p-6 border border-white/10 flex flex-col justify-between gap-4">
          <div>
            <h2 className="font-display text-lg font-bold text-white">Full Site Backup</h2>
            <p className="text-xs text-slate-400 mt-1">
              Download all Blogs, Leads, and CMS Settings in one portable JSON snapshot.
            </p>
          </div>
          <button
            type="button"
            onClick={handleFullBackup}
            className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-xl bg-cyan-500/15 border border-cyan-500/30 hover:bg-cyan-500/25 text-xs font-semibold text-cyan-300 cursor-pointer"
          >
            <Download className="w-4 h-4" />
            Download Full JSON Backup
          </button>
        </div>
      </div>

      {/* 2. Media Library */}
      <div className="glass-card rounded-3xl p-5 sm:p-6 border border-white/10 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ImageIcon className="w-4 h-4 text-cyan-400" />
            <h2 className="font-display text-lg font-bold text-white">
              Media Library ({mediaLibrary.length})
            </h2>
          </div>
          <span className="text-xs font-mono text-slate-400">Click Copy URL to reuse anywhere</span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
          {mediaLibrary.map((m, idx) => (
            <div
              key={idx}
              className="rounded-2xl overflow-hidden border border-white/10 bg-[#05070B]/70 flex flex-col"
            >
              <div className="aspect-[16/10] w-full overflow-hidden bg-[#070B14]">
                <img
                  src={m.url}
                  alt={m.label}
                  loading="lazy"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="p-2.5 flex items-center justify-between gap-2">
                <span className="text-[10px] font-mono text-slate-300 truncate">{m.label}</span>
                <button
                  type="button"
                  onClick={async () => {
                    try {
                      await navigator.clipboard.writeText(m.url);
                      setCopiedUrl(m.url);
                      setTimeout(() => setCopiedUrl(''), 1500);
                    } catch {
                      // ignore
                    }
                  }}
                  className="p-1.5 rounded-lg bg-white/[0.05] hover:bg-cyan-500/20 text-cyan-300 cursor-pointer shrink-0"
                  title="Copy URL"
                >
                  {copiedUrl === m.url ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 3. Activity Audit Log */}
      <div className="glass-card rounded-3xl p-5 sm:p-6 border border-white/10 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <History className="w-4 h-4 text-cyan-400" />
            <h2 className="font-display text-lg font-bold text-white">Activity Audit Log</h2>
          </div>
          <button
            type="button"
            onClick={loadAudit}
            disabled={loadingAudit}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 text-cyan-400 ${loadingAudit ? 'animate-spin' : ''}`} />
            Refresh
          </button>
        </div>

        {auditLogs.length === 0 ? (
          <div className="py-6 text-center text-xs text-slate-400 flex flex-col items-center gap-2">
            <ShieldAlert className="w-6 h-6 text-slate-500" />
            <span>
              No server audit events yet. Actions like saving CMS sections, updating lead status, and testing webhooks are logged here.
            </span>
          </div>
        ) : (
          <>
            <div className="md:hidden space-y-2.5">
              {auditLogs.map((log) => (
                <div
                  key={log._id}
                  className="rounded-2xl bg-[#05070B]/60 border border-white/10 p-3.5 space-y-1 text-xs"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-cyan-300 font-semibold">{log.action}</span>
                    <span className="text-[10px] font-mono text-slate-400">
                      {log.actorName} ({log.actorRole})
                    </span>
                  </div>
                  <div className="text-slate-300 break-words">{log.target || '—'}</div>
                  {log.details && <div className="text-slate-400 break-words">{log.details}</div>}
                  <div className="text-[10px] font-mono text-slate-500">
                    {log.createdAt ? new Date(log.createdAt).toLocaleString('en-IN') : '—'}
                  </div>
                </div>
              ))}
            </div>
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-[540px]">
              <thead>
                <tr className="border-b border-white/10 text-[11px] font-mono uppercase text-slate-400">
                  <th className="py-2 pr-3">Actor</th>
                  <th className="py-2 px-3">Action</th>
                  <th className="py-2 px-3">Target</th>
                  <th className="py-2 px-3">Details</th>
                  <th className="py-2 pl-3">Time</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5 text-xs">
                {auditLogs.map((log) => (
                  <tr key={log._id} className="hover:bg-white/[0.02]">
                    <td className="py-2.5 pr-3 text-white font-medium">
                      {log.actorName} <span className="text-[10px] font-mono text-cyan-400">({log.actorRole})</span>
                    </td>
                    <td className="py-2.5 px-3 text-cyan-300 font-mono">{log.action}</td>
                    <td className="py-2.5 px-3 text-slate-300">{log.target || '—'}</td>
                    <td className="py-2.5 px-3 text-slate-400">{log.details || '—'}</td>
                    <td className="py-2.5 pl-3 text-slate-400 font-mono">
                      {log.createdAt ? new Date(log.createdAt).toLocaleString('en-IN') : '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            </div>
          </>
        )}
      </div>
    </div>
  );
};
