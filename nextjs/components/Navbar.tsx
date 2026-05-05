'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { authApi, deleteCookie, getCookie } from '@/lib/api';

interface NavbarProps {
  userName?: string;
}

export default function Navbar({ userName }: NavbarProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const handleLogout = async () => {
    setLoading(true);
    try {
      await authApi.logout();
    } catch {
      // Abaikan error jaringan saat logout
    } finally {
      // Hapus semua data sesi
      deleteCookie('auth_token');
      deleteCookie('user_data');
      router.push('/login');
    }
    setLoading(false);
  };

  return (
    <div className="navbar bg-base-100 shadow-md">
      {/* Logo / Brand */}
      <div className="navbar-start">
        <Link href="/dashboard" className="btn btn-ghost text-xl font-bold text-primary">
          🦅 Garuda App
        </Link>
      </div>

      {/* Menu tengah (desktop) */}
      <div className="navbar-center hidden lg:flex">
        <ul className="menu menu-horizontal px-1 gap-1">
          <li>
            <Link href="/dashboard" className="font-medium">
              Dashboard
            </Link>
          </li>
          <li>
            <Link href="/posts/create" className="font-medium">
              + Buat Post
            </Link>
          </li>
        </ul>
      </div>

      {/* User menu kanan */}
      <div className="navbar-end">
        <div className="dropdown dropdown-end">
          <div tabIndex={0} role="button" className="btn btn-ghost gap-2">
            <div className="avatar placeholder">
              <div className="bg-primary text-primary-content rounded-full w-8">
                <span className="text-sm font-bold">
                  {userName ? userName[0].toUpperCase() : 'U'}
                </span>
              </div>
            </div>
            <span className="hidden md:inline text-sm font-medium">
              {userName || 'User'}
            </span>
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
          </div>
          <ul
            tabIndex={0}
            className="menu menu-sm dropdown-content mt-3 z-[1] p-2 shadow bg-base-100 rounded-box w-52"
          >
            <li>
              <Link href="/dashboard">📋 Dashboard</Link>
            </li>
            <li>
              <Link href="/posts/create">✏️ Buat Post</Link>
            </li>
            <li className="divider my-1"></li>
            <li>
              <button
                onClick={handleLogout}
                disabled={loading}
                className="text-error"
              >
                {loading ? '...' : '🚪 Logout'}
              </button>
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
}
