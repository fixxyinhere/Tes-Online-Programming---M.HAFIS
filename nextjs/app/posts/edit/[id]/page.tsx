'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import { postsApi, getCookie } from '@/lib/api';
import axios from 'axios';

export default function EditPostPage() {
  const params = useParams();
  const router = useRouter();
  const postId = Number(params.id);

  const [form, setForm] = useState({ title: '', content: '' });
  const [errors, setErrors] = useState<Record<string, string[]>>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [unauthorized, setUnauthorized] = useState(false);

  const userData = getCookie('user_data');
  const user = userData ? JSON.parse(userData) : null;

  // Load post data
  useEffect(() => {
    const fetchPost = async () => {
      try {
        const response = await postsApi.getOne(postId);
        const post = response.data.data;

        // Cek apakah user adalah pemilik post
        if (user && post.user_id !== user.id) {
          setUnauthorized(true);
          return;
        }

        setForm({ title: post.title, content: post.content });
      } catch (err) {
        if (axios.isAxiosError(err)) {
          if (err.response?.status === 401) {
            router.push('/login');
          } else if (err.response?.status === 404) {
            router.push('/dashboard');
          }
        }
      } finally {
        setLoading(false);
      }
    };

    if (postId) fetchPost();
  }, [postId, router, user?.id]);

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
    setSaving(true);
    setErrors({});

    // Validasi client-side
    const newErrors: Record<string, string[]> = {};
    if (!form.title.trim()) newErrors.title = ['Judul wajib diisi.'];
    if (!form.content.trim()) newErrors.content = ['Konten wajib diisi.'];
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      setSaving(false);
      return;
    }

    try {
      await postsApi.update(postId, form);
      setSuccessMsg('Post berhasil diperbarui!');
      setTimeout(() => router.push(`/posts/${postId}`), 1500);
    } catch (err: unknown) {
      if (axios.isAxiosError(err)) {
        if (err.response?.status === 422) {
          setErrors(err.response.data.errors || {});
        } else if (err.response?.status === 403) {
          setUnauthorized(true);
        } else {
          setErrors({ general: ['Terjadi kesalahan. Silakan coba lagi.'] });
        }
      }
    } finally {
      setSaving(false);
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
            <li><Link href={`/posts/${postId}`}>Detail Post</Link></li>
            <li>Edit Post</li>
          </ul>
        </div>

        {/* Unauthorized state */}
        {unauthorized ? (
          <div className="card bg-base-100 shadow">
            <div className="card-body items-center text-center py-16">
              <div className="text-6xl mb-4">🚫</div>
              <h2 className="card-title">Tidak Diizinkan</h2>
              <p className="text-base-content/60">
                Anda tidak memiliki izin untuk mengedit post ini.
              </p>
              <div className="card-actions mt-4">
                <Link href="/dashboard" className="btn btn-primary">
                  Kembali ke Dashboard
                </Link>
              </div>
            </div>
          </div>
        ) : loading ? (
          <div className="flex justify-center py-20">
            <span className="loading loading-spinner loading-lg text-primary"></span>
          </div>
        ) : (
          <div className="card bg-base-100 shadow-xl">
            <div className="card-body">
              <h1 className="card-title text-2xl mb-4">✏️ Edit Post</h1>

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
                    disabled={saving}
                  >
                    {saving ? (
                      <>
                        <span className="loading loading-spinner loading-sm"></span>
                        Menyimpan...
                      </>
                    ) : (
                      '💾 Perbarui Post'
                    )}
                  </button>
                  <Link href={`/posts/${postId}`} className="btn btn-ghost">
                    Batal
                  </Link>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
