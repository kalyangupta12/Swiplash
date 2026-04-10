'use client';

import { useState } from 'react';
import { Bell, Send } from 'lucide-react';
import { api } from '@/lib/api';
import { CATEGORY_LABELS } from '@swiplash/types';

export default function AdminNotificationsPage() {
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [category, setCategory] = useState<string>('');
  const [sending, setSending] = useState(false);
  const [result, setResult] = useState<{ sent: number; failed: number } | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !body.trim()) return;
    setSending(true);
    setResult(null);
    setError(null);
    try {
      const payload: Record<string, string> = { title: title.trim(), body: body.trim() };
      if (category) payload.category = category;
      const { data } = await api.post('/admin/notifications/send', payload);
      setResult(data.data);
    } catch {
      setError('Failed to send notification. Please try again.');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <div className="p-2 rounded-xl bg-orange-100 dark:bg-orange-900/30">
          <Bell className="w-5 h-5 text-orange-500" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-[var(--text-primary)]">Push Notifications</h1>
          <p className="text-sm text-[var(--text-secondary)]">Blast a notification to all subscribed users</p>
        </div>
      </div>

      <div className="card p-6 max-w-xl">
        <form onSubmit={handleSend} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-[var(--text-primary)] mb-1.5">
              Title
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Breaking: Something important happened"
              className="w-full rounded-xl border border-[var(--separator)] bg-[var(--bg-secondary)] text-[var(--text-primary)] px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-apple-blue"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-[var(--text-primary)] mb-1.5">
              Message
            </label>
            <textarea
              value={body}
              onChange={(e) => setBody(e.target.value)}
              placeholder="Short summary of the news…"
              rows={3}
              className="w-full rounded-xl border border-[var(--separator)] bg-[var(--bg-secondary)] text-[var(--text-primary)] px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-apple-blue resize-none"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-[var(--text-primary)] mb-1.5">
              Category <span className="text-[var(--text-tertiary)]">(optional — sends only to subscribers)</span>
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full rounded-xl border border-[var(--separator)] bg-[var(--bg-secondary)] text-[var(--text-primary)] px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-apple-blue"
            >
              <option value="">All users</option>
              {Object.entries(CATEGORY_LABELS).map(([key, label]) => (
                <option key={key} value={key}>{label}</option>
              ))}
            </select>
          </div>

          {error && (
            <p className="text-sm text-red-500 rounded-xl bg-red-50 dark:bg-red-900/20 px-4 py-2.5">
              {error}
            </p>
          )}

          {result && (
            <div className="rounded-xl bg-green-50 dark:bg-green-900/20 px-4 py-2.5 text-sm text-green-700 dark:text-green-400">
              Sent: <strong>{result.sent}</strong> &nbsp;·&nbsp; Failed: <strong>{result.failed}</strong>
            </div>
          )}

          <button
            type="submit"
            disabled={sending}
            className="btn-primary w-full disabled:opacity-60"
          >
            <Send className="w-4 h-4" />
            {sending ? 'Sending…' : 'Send Notification'}
          </button>
        </form>
      </div>
    </div>
  );
}
