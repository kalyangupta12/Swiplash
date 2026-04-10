'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { SignInButton, SignUpButton, UserButton, useUser } from '@clerk/nextjs';
import { Moon, Sun, Zap } from 'lucide-react';
import { useTheme } from './ThemeProvider';
import { cn } from '@/lib/utils';

export function Navbar() {
  const pathname = usePathname();
  const { isSignedIn } = useUser();
  const { resolvedTheme, setTheme } = useTheme();

  const navLinks = [
    { href: '/', label: 'Home' },
    { href: '/category/crypto', label: 'Crypto' },
    { href: '/category/technology', label: 'Tech' },
    { href: '/category/world', label: 'World' },
    ...(isSignedIn ? [{ href: '/bookmarks', label: 'Bookmarks' }] : []),
  ];

  return (
    <header className="fixed top-0 inset-x-0 z-50 h-16 backdrop-blur-xl bg-white/80 dark:bg-black/80 border-b border-black/[0.06] dark:border-white/[0.08]">
      <div className="max-w-6xl mx-auto h-full px-4 flex items-center justify-between gap-4">
        {/* Logo */}
        <Link
          href="/"
          className="flex items-center gap-2 font-bold text-lg text-apple-blue shrink-0"
        >
          <Zap size={20} className="fill-apple-blue" />
          Swiplash
        </Link>

        {/* Nav links */}
        <nav className="hidden md:flex items-center gap-1">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={cn(
                'px-3 py-1.5 rounded-xl text-sm font-medium transition-colors',
                pathname === link.href
                  ? 'bg-apple-blue/10 text-apple-blue'
                  : 'text-[var(--text-secondary)] hover:bg-apple-gray-6 dark:hover:bg-[#2c2c2e]'
              )}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        {/* Right side */}
        <div className="flex items-center gap-2">
          {/* Theme toggle */}
          <button
            onClick={() => setTheme(resolvedTheme === 'dark' ? 'light' : 'dark')}
            className="p-2 rounded-xl text-[var(--text-secondary)] hover:bg-apple-gray-6 dark:hover:bg-[#2c2c2e] transition-colors"
            aria-label="Toggle theme"
          >
            {resolvedTheme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
          </button>

          {/* Auth */}
          {isSignedIn ? (
            <UserButton />
          ) : (
            <div className="flex items-center gap-2">
              <SignInButton mode="modal">
                <button className="btn-secondary text-sm py-1.5 px-4">Sign in</button>
              </SignInButton>
              <SignUpButton mode="modal">
                <button className="btn-primary text-sm py-1.5 px-4">Get started</button>
              </SignUpButton>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
