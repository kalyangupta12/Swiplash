'use client';

import { useState } from 'react';
import useSWR from 'swr';
import { Users, Shield, User } from 'lucide-react';
import { api } from '@/lib/api';

interface AdminUser {
  id: string;
  clerkId: string;
  email: string;
  name: string | null;
  role: 'USER' | 'ADMIN';
  createdAt: string;
}

const fetcher = (url: string): Promise<any> => api.get(url).then((r) => r.data);

export default function AdminUsersPage() {
  const { data, mutate } = useSWR<{ data: AdminUser[] }>('/admin/users', fetcher);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const toggleRole = async (userId: string, currentRole: string) => {
    setUpdatingId(userId);
    const newRole = currentRole === 'ADMIN' ? 'USER' : 'ADMIN';
    try {
      await api.patch(`/admin/users/${userId}/role`, { role: newRole });
      mutate();
    } finally {
      setUpdatingId(null);
    }
  };

  const users: AdminUser[] = data?.data ?? [];

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <div className="p-2 rounded-xl bg-purple-100 dark:bg-purple-900/30">
          <Users className="w-5 h-5 text-purple-500" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-[var(--text-primary)]">Users</h1>
          <p className="text-sm text-[var(--text-secondary)]">{users.length} registered users</p>
        </div>
      </div>

      <div className="card overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-[var(--separator)]">
              <th className="text-left px-5 py-3 text-[var(--text-secondary)] font-medium">User</th>
              <th className="text-left px-5 py-3 text-[var(--text-secondary)] font-medium">Email</th>
              <th className="text-left px-5 py-3 text-[var(--text-secondary)] font-medium">Joined</th>
              <th className="text-left px-5 py-3 text-[var(--text-secondary)] font-medium">Role</th>
              <th className="px-5 py-3" />
            </tr>
          </thead>
          <tbody>
            {users.length === 0 && (
              <tr>
                <td colSpan={5} className="text-center py-10 text-[var(--text-tertiary)]">
                  No users yet
                </td>
              </tr>
            )}
            {users.map((u, i) => (
              <tr
                key={u.id}
                className={i % 2 === 0 ? 'bg-transparent' : 'bg-[var(--bg-secondary)]'}
              >
                <td className="px-5 py-3 font-medium text-[var(--text-primary)]">
                  {u.name ?? 'Anonymous'}
                </td>
                <td className="px-5 py-3 text-[var(--text-secondary)]">{u.email}</td>
                <td className="px-5 py-3 text-[var(--text-tertiary)]">
                  {new Date(u.createdAt).toLocaleDateString()}
                </td>
                <td className="px-5 py-3">
                  {u.role === 'ADMIN' ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300 text-xs font-medium px-2.5 py-1">
                      <Shield className="w-3 h-3" /> Admin
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 rounded-full bg-apple-gray-6 dark:bg-[#2c2c2e] text-[var(--text-secondary)] text-xs font-medium px-2.5 py-1">
                      <User className="w-3 h-3" /> User
                    </span>
                  )}
                </td>
                <td className="px-5 py-3 text-right">
                  <button
                    onClick={() => toggleRole(u.id, u.role)}
                    disabled={updatingId === u.id}
                    className="text-xs font-medium text-apple-blue hover:underline disabled:opacity-50"
                  >
                    {updatingId === u.id
                      ? 'Saving…'
                      : u.role === 'ADMIN'
                      ? 'Demote to User'
                      : 'Make Admin'}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
