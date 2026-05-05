'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { authApi, setCookie } from '@/lib/api';
import axios from 'axios';

export default function RegisterPage() {
  const router = useRouter();

  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    password_confirmation: '',
  });
  const [errors, setErrors] = useState<Record<string, string[]>>({});
  const [generalError, setGeneralError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    if (errors[e.target.name]) {
      setErrors({ ...errors, [e.target.name]: [] });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrors({});
    setGeneralError('');

    // Validasi client-side sederhana
    if (form.password !== form.password_confirmation) {
      setErrors({ password_confirmation: ['Konfirmasi password tidak cocok.'] });
      setLoading(false);
      return;
    }

    try {
      const response = await authApi.register(form);
      const { token, user } = response.data.data;

      // Simpan token dan data user di cookie
      setCookie('auth_token', token, 7);
      setCookie('user_data', JSON.stringify(user), 7);

      router.push('/dashboard');
    } catch (err: unknown) {
      if (axios.isAxiosError(err)) {
        if (err.response?.status === 422) {
          setErrors(err.response.data.errors || {});
        } else {
          setGeneralError('Terjadi kesalahan. Silakan coba lagi.');
        }
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-base-200 px-4">
      <div className="card w-full max-w-md bg-base-100 shadow-xl">
        <div className="card-body">
          {/* Header */}
          <div className="text-center mb-4">
            <h1 className="text-3xl font-bold text-primary">🦅 Garuda App</h1>
            <p className="text-base-content/60 mt-1">Buat akun baru</p>
          </div>

          {/* Error umum */}
          {generalError && (
            <div className="alert alert-error">
              <span>{generalError}</span>
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Nama */}
            <div className="form-control">
              <label className="label">
                <span className="label-text font-medium">Nama Lengkap</span>
              </label>
              <input
                type="text"
                name="name"
                value={form.name}
                onChange={handleChange}
                placeholder="Nama Anda"
                className={`input input-bordered w-full ${errors.name ? 'input-error' : ''}`}
                required
              />
              {errors.name && (
                <label className="label">
                  <span className="label-text-alt text-error">{errors.name[0]}</span>
                </label>
              )}
            </div>

            {/* Email */}
            <div className="form-control">
              <label className="label">
                <span className="label-text font-medium">Email</span>
              </label>
              <input
                type="email"
                name="email"
                value={form.email}
                onChange={handleChange}
                placeholder="email@contoh.com"
                className={`input input-bordered w-full ${errors.email ? 'input-error' : ''}`}
                required
              />
              {errors.email && (
                <label className="label">
                  <span className="label-text-alt text-error">{errors.email[0]}</span>
                </label>
              )}
            </div>

            {/* Password */}
            <div className="form-control">
              <label className="label">
                <span className="label-text font-medium">Password</span>
              </label>
              <input
                type="password"
                name="password"
                value={form.password}
                onChange={handleChange}
                placeholder="Minimal 8 karakter"
                className={`input input-bordered w-full ${errors.password ? 'input-error' : ''}`}
                required
              />
              {errors.password && (
                <label className="label">
                  <span className="label-text-alt text-error">{errors.password[0]}</span>
                </label>
              )}
            </div>

            {/* Konfirmasi Password */}
            <div className="form-control">
              <label className="label">
                <span className="label-text font-medium">Konfirmasi Password</span>
              </label>
              <input
                type="password"
                name="password_confirmation"
                value={form.password_confirmation}
                onChange={handleChange}
                placeholder="Ulangi password"
                className={`input input-bordered w-full ${errors.password_confirmation ? 'input-error' : ''}`}
                required
              />
              {errors.password_confirmation && (
                <label className="label">
                  <span className="label-text-alt text-error">{errors.password_confirmation[0]}</span>
                </label>
              )}
            </div>

            {/* Submit */}
            <div className="form-control mt-6">
              <button
                type="submit"
                className="btn btn-primary w-full"
                disabled={loading}
              >
                {loading ? (
                  <>
                    <span className="loading loading-spinner loading-sm"></span>
                    Memproses...
                  </>
                ) : (
                  'Daftar'
                )}
              </button>
            </div>
          </form>

          {/* Link ke login */}
          <div className="divider">ATAU</div>
          <p className="text-center text-sm">
            Sudah punya akun?{' '}
            <Link href="/login" className="link link-primary font-medium">
              Masuk di sini
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
