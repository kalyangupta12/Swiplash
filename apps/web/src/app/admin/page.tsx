'use client';

import useSWR from 'swr';
import { api } from '@/lib/api';
import type { StatsDTO } from '@swiplash/types';
import { BarChart2, Bell, FileText, Users } from 'lucide-react';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const fetcher = (url: string): Promise<any> => api.get(url).then((r) => r.data);

export default function AdminDashboard() {
  const { data, isLoading } = useSWR<{ data: StatsDTO }>('/admin/stats', fetcher);
  const stats = data?.data;

  const cards = [
    { label: 'Total Users', value: stats?.totalUsers ?? 0, icon: Users, color: 'text-blue-500' },
    { label: 'Published Articles', value: stats?.totalArticles ?? 0, icon: FileText, color: 'text-green-500' },
    { label: 'Pending Review', value: stats?.pendingArticles ?? 0, icon: BarChart2, color: 'text-orange-500' },
    { label: 'Push Notifications', value: stats?.totalNotificationsSent ?? 0, icon: Bell, color: 'text-purple-500' },
  ];

  return (
    <div className="animate-fade-in">
      <h1 className="text-2xl font-bold text-[var(--text-primary)] mb-6">Dashboard</h1>

      {isLoading ? (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="card p-5 h-28 animate-pulse bg-apple-gray-5 dark:bg-[#2c2c2e]" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {cards.map(({ label, value, icon: Icon, color }) => (
            <div key={label} className="card p-5">
              <div className={`mb-3 ${color}`}>
                <Icon size={22} />
              </div>
              <div className="text-2xl font-bold text-[var(--text-primary)]">
                {value.toLocaleString()}
              </div>
              <div className="text-sm text-[var(--text-secondary)] mt-0.5">{label}</div>
            </div>
          ))}
        </div>
      )}

      <FetchLogs />
    </div>
  );
}

function FetchLogs() {
  const { data, isLoading } = useSWR<{ data: Array<{ id: string; source: string; fetched: number; saved: number; errors: number; ranAt: string }> }>(
    '/admin/fetch-logs',
    fetcher
  );

  const logs = data?.data ?? [];

  return (
    <div>
      <h2 className="text-lg font-semibold text-[var(--text-primary)] mb-3">Recent Fetch Logs</h2>
      <div className="card overflow-hidden">
        {isLoading ? (
          <div className="p-4 text-[var(--text-secondary)] text-sm">Loading…</div>
        ) : logs.length === 0 ? (
          <div className="p-4 text-[var(--text-secondary)] text-sm">No logs yet</div>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-black/[0.06] dark:border-white/[0.08]">
                {['Source', 'Fetched', 'Saved', 'Errors', 'Time'].map((h) => (
                  <th key={h} className="text-left px-4 py-3 text-xs font-semibold text-[var(--text-secondary)] uppercase tracking-wider">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {logs.map((log, i) => (
                <tr key={log.id} className={i % 2 === 0 ? '' : 'bg-apple-gray-6/50 dark:bg-[#2c2c2e]/50'}>
                  <td className="px-4 py-3 font-medium capitalize">{log.source}</td>
                  <td className="px-4 py-3 text-[var(--text-secondary)]">{log.fetched}</td>
                  <td className="px-4 py-3 text-green-600 dark:text-green-400">{log.saved}</td>
                  <td className="px-4 py-3 text-red-600 dark:text-red-400">{log.errors > 0 ? log.errors : '—'}</td>
                  <td className="px-4 py-3 text-[var(--text-secondary)]">
                    {new Date(log.ranAt).toLocaleTimeString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
