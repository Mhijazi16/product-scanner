'use client';

import { usePathname, useRouter } from 'next/navigation';
import { ScanIcon, HistoryIcon, TagIcon } from './Icons';

export default function Dock() {
  const pathname = usePathname();
  const router = useRouter();

  return (
    <div style={{
      position: 'fixed', bottom: `calc(28px + var(--safe-bottom))`, left: '50%',
      transform: 'translateX(-50%)',
      display: 'flex', gap: 4, padding: 5,
      borderRadius: 99,
      background: 'color-mix(in oklab, var(--bg-elev) 88%, transparent)',
      border: '0.5px solid var(--line)',
      boxShadow: '0 12px 28px rgba(0,0,0,0.10), 0 2px 6px rgba(0,0,0,0.04)',
      backdropFilter: 'blur(20px) saturate(180%)',
      WebkitBackdropFilter: 'blur(20px) saturate(180%)',
      zIndex: 60, direction: 'rtl',
    }}>
      <DockItem
        icon={<ScanIcon animate={pathname === '/'} />}
        label="مسح"
        active={pathname === '/'}
        onClick={() => router.push('/')}
      />
      <DockItem
        icon={<TagIcon />}
        label="عروض"
        active={pathname === '/sales'}
        onClick={() => router.push('/sales')}
      />
      <DockItem
        icon={<HistoryIcon animate={pathname === '/history'} />}
        label="السجل"
        active={pathname === '/history'}
        onClick={() => router.push('/history')}
      />
    </div>
  );
}

function DockItem({ icon, label, active, onClick }) {
  return (
    <button onClick={onClick} style={{
      display: 'flex', alignItems: 'center', gap: 8,
      padding: '11px 18px 11px 20px',
      borderRadius: 99, border: 'none',
      background: active ? 'var(--primary)' : 'transparent',
      color: active ? 'var(--primary-ink)' : 'var(--ink)',
      fontSize: 14, fontWeight: 500,
      fontFamily: 'var(--font-sans)',
      cursor: 'pointer',
      transition: 'background 0.25s ease, color 0.25s ease',
    }}>
      {icon}
      <span>{label}</span>
    </button>
  );
}
