'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import { postsApi, getCookie } from '@/lib/api';
import axios from 'axios';

export default function CreatePostPage() {
  const router = useRouter();

  const [form, setForm] = useState({ title: '', content: '' });
  const [errors, setErrors] = useState<Record<string, string[]>>({});
  const [loading, setLoading] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');

  const userData = getCookie('user_data');
  const user = userData ? JSON.parse(userData) : null;

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    if (errors[e.target.name]) {
      setErrors({ ...errors, [e.target.name]: [] });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrors({});

    // Validasi sederhana client-side
    const newErrors: Record<string, string[]> = {};
    if (!form.title.trim()) newErrors.title = ['Judul wajib diisi.'];
    if (!form.content.trim()) newErrors.content = ['Konten wajib diisi.'];
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      setLoading(false);
      return;
    }

    try {
      await postsApi.create(form);
      setSuccessMsg('Post berhasil dibuat!');
      setTimeout(() => router.push('/dashboard'), 1500);
    } catch (err: unknown) {
      if (axios.isAxiosError(err)) {
        if (err.response?.status === 422) {
          setErrors(err.response.data.errors || {});
        } else {
          setErrors({ general: ['Terjadi kesalahan. Silakan coba lagi.'] });
        }
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-base-200">
      <Navbar userName={user?.name} />

      <div className="container mx-auto px-4 py-8 max-w-2xl">
        {/* Breadcrumb */}
        <div className="breadcrumbs text-sm mb-6">
          <ul>
            <li><Link href="/dashboard">Dashboard</Link></li>
            <li>Buat Post Baru</li>
          </ul>
        </div>

        <div className="card bg-base-100 shadow-xl">
          <div className="card-body">
            <h1 className="card-title text-2xl mb-4">✏️ Buat Post Baru</h1>

            {/* Pesan sukses */}
            {successMsg && (
              <div className="alert alert-success mb-4">
                <svg xmlns="http://www.w3.org/2000/svg" className="stroke-current shrink-0 h-6 w-6" fill="none" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <span>{successMsg}</span>
              </div>
            )}

            {/* Error umum */}
            {errors.general && (
              <div className="alert alert-error mb-4">
                <span>{errors.general[0]}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5">
              {/* Judul */}
              <div className="form-control">
                <label className="label">
                  <span className="label-text font-medium">Judul Post</span>
                  <span className="label-text-alt text-error">*</span>
                </label>
                <input
                  type="text"
                  name="title"
                  value={form.title}
                  onChange={handleChange}
                  placeholder="Masukkan judul post..."
                  maxLength={255}
                  className={`input input-bordered w-full ${errors.title ? 'input-error' : ''}`}
                />
                {errors.title && (
                  <label className="label">
                    <span className="label-text-alt text-error">{errors.title[0]}</span>
                  </label>
                )}
                <label className="label">
                  <span className="label-text-alt text-base-content/40">
                    {form.title.length}/255 karakter
                  </span>
                </label>
              </div>

              {/* Konten */}
              <div className="form-control">
                <label className="label">
                  <span className="label-text font-medium">Konten</span>
                  <span className="label-text-alt text-error">*</span>
                </label>
                <textarea
                  name="content"
                  value={form.content}
                  onChange={handleChange}
                  placeholder="Tulis konten post Anda di sini..."
                  rows={10}
                  className={`textarea textarea-bordered w-full leading-relaxed ${errors.content ? 'textarea-error' : ''}`}
                />
                {errors.content && (
                  <label className="label">
                    <span className="label-text-alt text-error">{errors.content[0]}</span>
                  </label>
                )}
              </div>

              {/* Tombol */}
              <div className="flex gap-3 pt-2">
                <button
                  type="submit"
                  className="btn btn-primary flex-1"
                  disabled={loading}
                >
                  {loading ? (
                    <>
                      <span className="loading loading-spinner loading-sm"></span>
                      Menyimpan...
                    </>
                  ) : (
                    '💾 Simpan Post'
                  )}
                </button>
                <Link href="/dashboard" className="btn btn-ghost">
                  Batal
                </Link>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
