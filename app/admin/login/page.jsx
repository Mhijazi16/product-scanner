'use client';

import { useState } from 'react';
import { signIn } from 'next-auth/react';
import { useRouter } from 'next/navigation';

export default function AdminLogin() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    const result = await signIn('credentials', {
      username,
      password,
      redirect: false,
    });

    setLoading(false);
    if (result?.error) {
      setError('اسم المستخدم أو كلمة المرور غير صحيحة');
    } else {
      router.push('/admin');
    }
  };

  return (
    <div dir="rtl" style={{
      minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
      background: 'var(--bg)', fontFamily: 'var(--font-sans)', padding: 20,
    }}>
      <div style={{ width: '100%', maxWidth: 380 }}>
        <div style={{ textAlign: 'center', marginBottom: 32 }}>
          <div className="display" style={{ fontSize: 26, fontWeight: 600 }}>بيت المونة</div>
          <div style={{ color: 'var(--ink-soft)', fontSize: 14, marginTop: 4 }}>لوحة التحكم</div>
        </div>

        <form onSubmit={handleSubmit} className="card" style={{ padding: 24 }}>
          <div style={{ marginBottom: 16 }}>
            <label style={{ fontSize: 13, fontWeight: 500, display: 'block', marginBottom: 6 }}>
              اسم المستخدم
            </label>
            <input
              type="text"
              value={username}
              onChange={e => setUsername(e.target.value)}
              style={{
                width: '100%', padding: '12px 14px',
                border: '1px solid var(--line-strong)', borderRadius: 'var(--radius-s)',
                fontSize: 16, fontFamily: 'var(--font-sans)',
                background: 'var(--bg)', color: 'var(--ink)',
                outline: 'none', direction: 'ltr',
              }}
            />
          </div>

          <div style={{ marginBottom: 20 }}>
            <label style={{ fontSize: 13, fontWeight: 500, display: 'block', marginBottom: 6 }}>
              كلمة المرور
            </label>
            <input
              type="password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              style={{
                width: '100%', padding: '12px 14px',
                border: '1px solid var(--line-strong)', borderRadius: 'var(--radius-s)',
                fontSize: 16, fontFamily: 'var(--font-sans)',
                background: 'var(--bg)', color: 'var(--ink)',
                outline: 'none', direction: 'ltr',
              }}
            />
          </div>

          {error && (
            <div style={{
              padding: '10px 14px', marginBottom: 16,
              background: '#FEF2F2', border: '1px solid #FECACA',
              borderRadius: 'var(--radius-s)', color: 'var(--warn)',
              fontSize: 13, fontWeight: 500,
            }}>
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="cta"
            style={{ opacity: loading ? 0.7 : 1 }}
          >
            {loading ? 'جاري الدخول...' : 'دخول'}
          </button>
        </form>
      </div>
    </div>
  );
}
