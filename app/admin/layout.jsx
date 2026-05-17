'use client';

import { usePathname, useRouter } from 'next/navigation';
import { signOut } from 'next-auth/react';

export default function AdminLayout({ children }) {
  const pathname = usePathname();
  const router = useRouter();

  if (pathname === '/admin/login') return children;

  const navItems = [
    { label: 'الأسعار', href: '/admin/prices' },
    { label: 'العروض', href: '/admin/sales' },
  ];

  return (
    <div dir="rtl" style={{
      minHeight: '100vh', background: 'var(--bg)',
      fontFamily: 'var(--font-sans)',
    }}>
      <nav style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        flexWrap: 'wrap', gap: 8,
        padding: '10px 14px',
        background: 'var(--bg-elev)',
        borderBottom: '1px solid var(--line)',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <span className="display" style={{ fontSize: 16, fontWeight: 600, color: 'var(--primary)' }}>
            بيت المونة
          </span>
          <div style={{ display: 'flex', gap: 4 }}>
            {navItems.map((item) => (
              <button
                key={item.href}
                onClick={() => router.push(item.href)}
                style={{
                  padding: '6px 14px', borderRadius: 99, border: 'none',
                  background: pathname === item.href ? 'var(--primary)' : 'transparent',
                  color: pathname === item.href ? 'var(--primary-ink)' : 'var(--ink)',
                  fontSize: 13, fontWeight: 500,
                  fontFamily: 'var(--font-sans)', cursor: 'pointer',
                }}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>
        <button
          onClick={() => signOut({ callbackUrl: '/admin/login' })}
          style={{
            padding: '6px 14px', borderRadius: 99,
            border: '1px solid var(--line-strong)', background: 'none',
            color: 'var(--ink-soft)', fontSize: 12, fontWeight: 500,
            fontFamily: 'var(--font-sans)', cursor: 'pointer',
          }}
        >
          خروج
        </button>
      </nav>
      <main style={{ padding: 16, maxWidth: 900, margin: '0 auto' }}>
        {children}
      </main>
    </div>
  );
}
