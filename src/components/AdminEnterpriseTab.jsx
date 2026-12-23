import React, { useEffect, useMemo, useState } from 'react';
import {
  BellRing,
  Check,
  Copy,
  Download,
  History,
  Image as ImageIcon,
  Mail,
  MessageCircle,
  RefreshCw,
  RotateCcw,
  Save,
  Send,
  ShieldAlert,
} from 'lucide-react';
import { COVER_PRESETS, getStoredToken } from '../data/blogData';
import { useSiteContent } from '../context/SiteContentContext';
import { fetchAdminLeads } from '../utils/tracker';

export const AdminMediaTab = ({ blogs = [] }) => {
  const { siteContent } = useSiteContent();
  const [copiedUrl, setCopiedUrl] = useState('');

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

  return (
    <div className="glass-card rounded-3xl p-5 sm:p-6 border border-white/10 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <ImageIcon className="w-5 h-5 text-cyan-400" />
          <div>
            <h2 className="font-display text-lg font-bold text-white">
              Media Library ({mediaLibrary.length})
            </h2>
            <p className="text-xs text-slate-400">
              All blog cover photos, founder images, and presets — click Copy to reuse any URL.
            </p>
          </div>
        </div>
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
  );
};

export const AdminActivityTab = ({ blogs = [], showNotice }) => {
  const { siteContent, saveSiteContentSection, resetAllSiteContent } = useSiteContent();
  const [confirmReset, setConfirmReset] = useState(false);
  const [resetting, setResetting] = useState(false);
  const [webhookUrl, setWebhookUrl] = useState(siteContent.settings?.webhookUrl || '');
  const [alertEmail, setAlertEmail] = useState(siteContent.settings?.alertEmail || '');
  const [autoReplyEnabled, setAutoReplyEnabled] = useState(
    siteContent.settings?.autoReplyEnabled !== false
  );
  const [autoReplySubject, setAutoReplySubject] = useState(
    siteContent.settings?.autoReplySubject || ''
  );
  const [autoReplyMessage, setAutoReplyMessage] = useState(
    siteContent.settings?.autoReplyMessage || ''
  );
  const [whatsappNumber, setWhatsappNumber] = useState(
    siteContent.settings?.whatsappNumber || ''
  );
  const [whatsappPrefill, setWhatsappPrefill] = useState(
    siteContent.settings?.whatsappPrefill || ''
  );
  const [whatsappAutoOpen, setWhatsappAutoOpen] = useState(
    Boolean(siteContent.settings?.whatsappAutoOpen)
  );
  const [savingWebhook, setSavingWebhook] = useState(false);
  const [savingComm, setSavingComm] = useState(false);
  const [testingWebhook, setTestingWebhook] = useState(false);
  const [auditLogs, setAuditLogs] = useState([]);
  const [loadingAudit, setLoadingAudit] = useState(true);

  useEffect(() => {
    const s = siteContent.settings || {};
    setWebhookUrl(s.webhookUrl || '');
    setAlertEmail(s.alertEmail || '');
    setAutoReplyEnabled(s.autoReplyEnabled !== false);
    setAutoReplySubject(s.autoReplySubject || '');
    setAutoReplyMessage(s.autoReplyMessage || '');
    setWhatsappNumber(s.whatsappNumber || '');
    setWhatsappPrefill(s.whatsappPrefill || '');
    setWhatsappAutoOpen(Boolean(s.whatsappAutoOpen));
  }, [siteContent.settings]);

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

  const handleSaveComm = async (e) => {
    e.preventDefault();
    setSavingComm(true);
    const nextSettings = {
      ...(siteContent.settings || {}),
      alertEmail: alertEmail.trim(),
      autoReplyEnabled,
      autoReplySubject: autoReplySubject.trim(),
      autoReplyMessage,
      whatsappNumber: whatsappNumber.trim(),
      whatsappPrefill: whatsappPrefill.trim(),
      whatsappAutoOpen,
    };
    const res = await saveSiteContentSection('settings', nextSettings);
    setSavingComm(false);
    if (res.ok) showNotice('success', 'WhatsApp & Email Auto-Reply settings saved!');
    else showNotice('error', res.error || 'Could not save settings.');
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

  const handleConfirmReset = async () => {
    setResetting(true);
    await resetAllSiteContent();
    setResetting(false);
    setConfirmReset(false);
    loadAudit();
    showNotice('success', 'Website CMS pages, SEO & settings restored to factory defaults.');
  };

  return (
    <div className="space-y-6">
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

      {/* WhatsApp Direct Redirect + Email Auto-Reply */}
      <form
        onSubmit={handleSaveComm}
        className="glass-card rounded-3xl p-5 sm:p-6 border border-emerald-500/20 space-y-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <MessageCircle className="w-5 h-5 text-emerald-400" />
            <div>
              <h2 className="font-display text-lg font-bold text-white">
                WhatsApp Redirect &amp; Email Auto-Reply
              </h2>
              <p className="text-xs text-slate-400">
                When someone submits Contact or Free Growth Plan, open/offer WhatsApp chat and send an automatic thank-you email (via Resend API or Webhook).
              </p>
            </div>
          </div>
          <button
            type="submit"
            disabled={savingComm}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 text-xs font-semibold text-white cursor-pointer shrink-0"
          >
            <Save className="w-3.5 h-3.5" />
            {savingComm ? 'Saving...' : 'Save Settings'}
          </button>
        </div>

        <div className="grid lg:grid-cols-2 gap-6">
          <div className="space-y-3 rounded-2xl bg-[#05070B]/60 border border-white/10 p-4">
            <div className="text-xs font-mono uppercase tracking-wider text-emerald-400 flex items-center gap-1.5">
              <MessageCircle className="w-3.5 h-3.5" /> WhatsApp Connect
            </div>
            <div className="space-y-1.5">
              <label className="text-xs text-slate-300">WhatsApp Number (with country code, e.g., 9198XXXXXXXX)</label>
              <input
                type="text"
                value={whatsappNumber}
                onChange={(e) => setWhatsappNumber(e.target.value)}
                placeholder="9198XXXXXXXX"
                className="w-full bg-[#070B14] border border-white/15 focus:border-emerald-400 rounded-xl px-3 py-2 text-xs font-mono text-white outline-none"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs text-slate-300">Pre-filled Greeting Message</label>
              <input
                type="text"
                value={whatsappPrefill}
                onChange={(e) => setWhatsappPrefill(e.target.value)}
                placeholder="Hi Avinash, I'm interested in discussing a project."
                className="w-full bg-[#070B14] border border-white/15 focus:border-emerald-400 rounded-xl px-3 py-2 text-xs text-slate-200 outline-none"
              />
            </div>
            <label className="inline-flex items-center gap-2 text-xs text-slate-200 cursor-pointer pt-1">
              <input
                type="checkbox"
                checked={whatsappAutoOpen}
                onChange={(e) => setWhatsappAutoOpen(e.target.checked)}
                className="w-4 h-4 accent-emerald-400"
              />
              Auto-open WhatsApp immediately after form submit (in addition to button)
            </label>
          </div>

          <div className="space-y-3 rounded-2xl bg-[#05070B]/60 border border-white/10 p-4">
            <div className="text-xs font-mono uppercase tracking-wider text-cyan-400 flex items-center gap-1.5">
              <Mail className="w-3.5 h-3.5" /> Email Auto-Reply &amp; Alert
            </div>
            <div className="space-y-1.5">
              <label className="text-xs text-slate-300">Admin Alert Email (receives instant lead alerts if RESEND_API_KEY is set)</label>
              <input
                type="email"
                value={alertEmail}
                onChange={(e) => setAlertEmail(e.target.value)}
                placeholder="avinash@infotivesolutions.com"
                className="w-full bg-[#070B14] border border-white/15 focus:border-cyan-400 rounded-xl px-3 py-2 text-xs text-white outline-none"
              />
            </div>
            <label className="inline-flex items-center gap-2 text-xs text-slate-200 cursor-pointer">
              <input
                type="checkbox"
                checked={autoReplyEnabled}
                onChange={(e) => setAutoReplyEnabled(e.target.checked)}
                className="w-4 h-4 accent-cyan-400"
              />
              Enable automatic thank-you reply to visitor
            </label>
            <input
              type="text"
              value={autoReplySubject}
              onChange={(e) => setAutoReplySubject(e.target.value)}
              placeholder="Auto-reply Email Subject"
              className="w-full bg-[#070B14] border border-white/15 focus:border-cyan-400 rounded-xl px-3 py-2 text-xs text-white outline-none"
            />
            <textarea
              rows={3}
              value={autoReplyMessage}
              onChange={(e) => setAutoReplyMessage(e.target.value)}
              placeholder="Thank-you message (use {{name}} for visitor name)..."
              className="w-full bg-[#070B14] border border-white/15 focus:border-cyan-400 rounded-xl px-3 py-2 text-xs text-slate-200 outline-none"
            />
          </div>
        </div>
      </form>

      {/* Reset Website CMS & Settings (Danger Zone) */}
      <div className="glass-card rounded-3xl p-5 sm:p-6 border border-rose-500/25 bg-rose-500/[0.03] space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-2 max-w-3xl">
            <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-rose-300">
              <RotateCcw className="w-4 h-4" />
              Reset Website Content &amp; Settings
            </div>
            <h2 className="font-display text-lg font-bold text-white">
              Restore Site Edits to Factory Defaults
            </h2>
            <p className="text-xs text-slate-300 leading-relaxed">
              Use this only if you want to undo custom website edits and return to original portfolio defaults. Take a Full JSON Backup above first.
            </p>
            <div className="grid sm:grid-cols-2 gap-2.5 pt-1 text-[11px]">
              <div className="rounded-xl bg-[#05070B]/60 border border-rose-500/20 px-3 py-2 text-rose-200/90 space-y-0.5">
                <div className="font-mono uppercase text-[10px] text-rose-300 font-semibold">
                  Will Reset:
                </div>
                <p>• Home, About, Ventures, Portfolio &amp; AI Lab edits</p>
                <p>• Custom Pages (/p/...), Page Visibility &amp; SEO tags</p>
                <p>• Chatbot FAQs, Webhook, Auto-Reply &amp; WhatsApp settings</p>
              </div>
              <div className="rounded-xl bg-[#05070B]/60 border border-emerald-500/20 px-3 py-2 text-emerald-200/90 space-y-0.5">
                <div className="font-mono uppercase text-[10px] text-emerald-300 font-semibold">
                  Stays Safe (Not Deleted):
                </div>
                <p>• All Published, Scheduled &amp; Draft Blogs</p>
                <p>• All Form Leads &amp; Visitor Analytics history</p>
                <p>• Admin &amp; Team User login accounts</p>
              </div>
            </div>
          </div>

          <div className="shrink-0">
            {!confirmReset ? (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-rose-500/15 border border-rose-500/35 hover:bg-rose-500/25 text-xs font-semibold text-rose-200 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Reset Site Settings
              </button>
            ) : (
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  disabled={resetting}
                  onClick={handleConfirmReset}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-xs font-semibold text-white cursor-pointer disabled:opacity-50"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  {resetting ? 'Resetting...' : 'Yes, Reset All CMS'}
                </button>
                <button
                  type="button"
                  disabled={resetting}
                  onClick={() => setConfirmReset(false)}
                  className="px-3.5 py-2.5 rounded-xl bg-white/[0.06] border border-white/15 text-xs text-slate-200 hover:text-white cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="glass-card rounded-3xl p-5 sm:p-6 border border-white/10 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <History className="w-4 h-4 text-cyan-400" />
            <h2 className="font-display text-lg font-bold text-white">Admin Activity Audit Log</h2>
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
              No server audit events yet. Saving pages, updating lead status, and testing webhooks are logged here.
            </span>
          </div>
        ) : (
          <>
            <div className="md:hidden space-y-2.5">
              {auditLogs.map((log) => (
                <div key={log._id} className="rounded-2xl bg-[#05070B]/60 border border-white/10 p-3.5 space-y-1 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-cyan-300 font-semibold">{log.action}</span>
                    <span className="text-[10px] font-mono text-slate-400">
                      {log.actorName} ({log.actorRole})
                    </span>
                  </div>
                  <div className="text-slate-300 break-words">{log.target || '—'}</div>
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
