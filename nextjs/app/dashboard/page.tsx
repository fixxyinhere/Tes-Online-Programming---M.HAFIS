'use client';

import { useEffect, useState, useCallback } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import Navbar from '@/components/Navbar';
import Pagination from '@/components/Pagination';
import { postsApi, getCookie, type Post, type PaginationMeta } from '@/lib/api';
import axios from 'axios';

export default function DashboardPage() {
  const router = useRouter();

  const [posts, setPosts] = useState<Post[]>([]);
  const [meta, setMeta] = useState<PaginationMeta | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  // Ambil data user dari cookie
  const userData = getCookie('user_data');
  const user = userData ? JSON.parse(userData) : null;

  // Fetch posts dari API
  const fetchPosts = useCallback(async (page: number) => {
    setLoading(true);
    try {
      const response = await postsApi.getAll(page, 5);
      setPosts(response.data.data);
      setMeta(response.data.meta);
    } catch (err) {
      if (axios.isAxiosError(err) && err.response?.status === 401) {
        router.push('/login');
      }
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    fetchPosts(currentPage);
  }, [currentPage, fetchPosts]);

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDeleteConfirm = async () => {
    if (!deleteId) return;
    setDeleteLoading(true);
    try {
      await postsApi.delete(deleteId);
      // Refresh halaman, jika tidak ada post di halaman ini, kembali ke halaman sebelumnya
      const newPage = posts.length === 1 && currentPage > 1 ? currentPage - 1 : currentPage;
      setCurrentPage(newPage);
      await fetchPosts(newPage);
    } catch {
      alert('Gagal menghapus post.');
    } finally {
      setDeleteLoading(false);
      setDeleteId(null);
    }
  };

  // Format tanggal ke format Indonesia
  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  // Potong konten panjang
  const truncate = (text: string, max = 150) =>
    text.length > max ? text.substring(0, max) + '...' : text;

  return (
    <div className="min-h-screen bg-base-200">
      <Navbar userName={user?.name} />

      <div className="container mx-auto px-4 py-8 max-w-4xl">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
          <div>
            <h1 className="text-2xl font-bold">📋 Semua Post</h1>
            {meta && (
              <p className="text-base-content/60 text-sm mt-1">
                Total {meta.total} post
                {meta.total > 0 && ` • Halaman ${meta.current_page} dari ${meta.last_page}`}
              </p>
            )}
          </div>
          <Link href="/posts/create" className="btn btn-primary">
            ✏️ Buat Post Baru
          </Link>
        </div>

        {/* Loading state */}
        {loading ? (
          <div className="flex justify-center py-20">
            <span className="loading loading-spinner loading-lg text-primary"></span>
          </div>
        ) : posts.length === 0 ? (
          // Empty state
          <div className="card bg-base-100 shadow">
            <div className="card-body items-center text-center py-16">
              <div className="text-6xl mb-4">📝</div>
              <h2 className="card-title">Belum ada post</h2>
              <p className="text-base-content/60">
                Jadilah yang pertama membuat post!
              </p>
              <div className="card-actions mt-4">
                <Link href="/posts/create" className="btn btn-primary">
                  Buat Post Pertama
                </Link>
              </div>
            </div>
          </div>
        ) : (
          // Daftar post
          <div className="space-y-4">
            {posts.map((post) => (
              <div key={post.id} className="card bg-base-100 shadow hover:shadow-md transition-shadow">
                <div className="card-body">
                  <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
                    {/* Konten post */}
                    <div className="flex-1 min-w-0">
                      <Link href={`/posts/${post.id}`}>
                        <h2 className="card-title text-lg hover:text-primary transition-colors cursor-pointer line-clamp-2">
                          {post.title}
                        </h2>
                      </Link>
                      <p className="text-base-content/70 text-sm mt-2 leading-relaxed">
                        {truncate(post.content)}
                      </p>
                      <div className="flex flex-wrap items-center gap-3 mt-3 text-xs text-base-content/50">
                        <span className="flex items-center gap-1">
                          👤 {post.user?.name || 'Unknown'}
                        </span>
                        <span>•</span>
                        <span className="flex items-center gap-1">
                          🕐 {formatDate(post.created_at)}
                        </span>
                      </div>
                    </div>

                    {/* Tombol aksi */}
                    <div className="flex gap-2 flex-shrink-0">
                      <Link
                        href={`/posts/${post.id}`}
                        className="btn btn-ghost btn-sm"
                      >
                        👁️ Detail
                      </Link>
                      {/* Tampilkan edit/delete hanya untuk post milik sendiri */}
                      {user && post.user_id === user.id && (
                        <>
                          <Link
                            href={`/posts/edit/${post.id}`}
                            className="btn btn-info btn-sm"
                          >
                            ✏️
                          </Link>
                          <button
                            className="btn btn-error btn-sm"
                            onClick={() => setDeleteId(post.id)}
                          >
                            🗑️
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))}

            {/* Pagination */}
            {meta && (
              <Pagination
                currentPage={meta.current_page}
                lastPage={meta.last_page}
                onPageChange={handlePageChange}
              />
            )}
          </div>
        )}
      </div>

      {/* Modal konfirmasi hapus */}
      {deleteId && (
        <div className="modal modal-open">
          <div className="modal-box">
            <h3 className="font-bold text-lg">⚠️ Hapus Post</h3>
            <p className="py-4">
              Apakah Anda yakin ingin menghapus post ini? Tindakan ini tidak dapat dibatalkan.
            </p>
            <div className="modal-action">
              <button
                className="btn btn-ghost"
                onClick={() => setDeleteId(null)}
                disabled={deleteLoading}
              >
                Batal
              </button>
              <button
                className="btn btn-error"
                onClick={handleDeleteConfirm}
                disabled={deleteLoading}
              >
                {deleteLoading ? (
                  <span className="loading loading-spinner loading-sm"></span>
                ) : (
                  'Hapus'
                )}
              </button>
            </div>
          </div>
          <div className="modal-backdrop" onClick={() => setDeleteId(null)}></div>
        </div>
      )}
    </div>
  );
}
