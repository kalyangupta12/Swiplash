'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { BarChart2, Bell, FileText, Home, Users, Zap } from 'lucide-react';
import { cn } from '@/lib/utils';

const NAV = [
  { href: '/admin', label: 'Dashboard', icon: BarChart2 },
  { href: '/admin/articles', label: 'Articles', icon: FileText },
  { href: '/admin/notifications', label: 'Notifications', icon: Bell },
  { href: '/admin/users', label: 'Users', icon: Users },
];

export function AdminSidebar() {
  const pathname = usePathname();

  return (
    <aside className="fixed left-0 top-0 bottom-0 w-60 bg-white dark:bg-[#1c1c1e] border-r border-black/[0.06] dark:border-white/[0.08] flex flex-col">
      <div className="h-16 flex items-center gap-2 px-5 border-b border-black/[0.06] dark:border-white/[0.08]">
        <Zap size={18} className="text-apple-blue fill-apple-blue" />
        <span className="font-bold text-[var(--text-primary)]">Swiplash</span>
        <span className="text-xs font-medium bg-apple-blue/10 text-apple-blue rounded-full px-2 py-0.5 ml-auto">
          Admin
        </span>
      </div>

      <nav className="flex-1 p-3 space-y-1">
        {NAV.map(({ href, label, icon: Icon }) => (
          <Link
            key={href}
            href={href}
            className={cn(
              'flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors',
              pathname === href
                ? 'bg-apple-blue/10 text-apple-blue'
                : 'text-[var(--text-secondary)] hover:bg-apple-gray-6 dark:hover:bg-[#2c2c2e]'
            )}
          >
            <Icon size={16} />
            {label}
          </Link>
        ))}
      </nav>

      <div className="p-3 border-t border-black/[0.06] dark:border-white/[0.08]">
        <Link
          href="/"
          className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-[var(--text-secondary)] hover:bg-apple-gray-6 dark:hover:bg-[#2c2c2e] transition-colors"
        >
          <Home size={16} /> Back to site
        </Link>
      </div>
    </aside>
  );
}
