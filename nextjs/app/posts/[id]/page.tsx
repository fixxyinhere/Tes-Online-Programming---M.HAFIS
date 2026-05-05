'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import { postsApi, getCookie, type Post } from '@/lib/api';
import axios from 'axios';

export default function PostDetailPage() {
  const params = useParams();
  const router = useRouter();
  const postId = Number(params.id);

  const [post, setPost] = useState<Post | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  const userData = getCookie('user_data');
  const user = userData ? JSON.parse(userData) : null;

  useEffect(() => {
    const fetchPost = async () => {
      try {
        const response = await postsApi.getOne(postId);
        setPost(response.data.data);
      } catch (err) {
        if (axios.isAxiosError(err)) {
          if (err.response?.status === 404) {
            setNotFound(true);
          } else if (err.response?.status === 401) {
            router.push('/login');
          }
        }
      } finally {
        setLoading(false);
      }
    };

    if (postId) fetchPost();
  }, [postId, router]);

  const handleDelete = async () => {
    setDeleteLoading(true);
    try {
      await postsApi.delete(postId);
      router.push('/dashboard');
    } catch {
      alert('Gagal menghapus post.');
      setDeleteLoading(false);
    }
  };

  const formatDate = (dateStr: string) =>
    new Date(dateStr).toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });

  const isOwner = user && post && post.user_id === user.id;

  return (
    <div className="min-h-screen bg-base-200">
      <Navbar userName={user?.name} />

      <div className="container mx-auto px-4 py-8 max-w-3xl">
        {/* Breadcrumb */}
        <div className="breadcrumbs text-sm mb-6">
          <ul>
            <li><Link href="/dashboard">Dashboard</Link></li>
            <li>Detail Post</li>
          </ul>
        </div>

        {/* Loading state */}
        {loading ? (
          <div className="flex justify-center py-20">
            <span className="loading loading-spinner loading-lg text-primary"></span>
          </div>
        ) : notFound ? (
          // Not found state
          <div className="card bg-base-100 shadow">
            <div className="card-body items-center text-center py-16">
              <div className="text-6xl mb-4">🔍</div>
              <h2 className="card-title">Post Tidak Ditemukan</h2>
              <p className="text-base-content/60">
                Post yang Anda cari tidak ada atau telah dihapus.
              </p>
              <div className="card-actions mt-4">
                <Link href="/dashboard" className="btn btn-primary">
                  Kembali ke Dashboard
                </Link>
              </div>
            </div>
          </div>
        ) : post ? (
          <div className="card bg-base-100 shadow-xl">
            <div className="card-body">
              {/* Badge pemilik */}
              {isOwner && (
                <div className="flex justify-end">
                  <span className="badge badge-primary badge-sm">Post Anda</span>
                </div>
              )}

              {/* Judul */}
              <h1 className="text-2xl sm:text-3xl font-bold leading-tight mt-2">
                {post.title}
              </h1>

              {/* Meta info */}
              <div className="flex flex-wrap items-center gap-3 text-sm text-base-content/60 mt-3 pb-4 border-b border-base-200">
                <span className="flex items-center gap-2">
                  <div className="avatar placeholder">
                    <div className="bg-primary text-primary-content rounded-full w-6">
                      <span className="text-xs">{post.user?.name[0].toUpperCase()}</span>
                    </div>
                  </div>
                  {post.user?.name || 'Unknown'}
                </span>
                <span>•</span>
                <span>🕐 {formatDate(post.created_at)}</span>
                {post.updated_at !== post.created_at && (
                  <>
                    <span>•</span>
                    <span>✏️ Diedit {formatDate(post.updated_at)}</span>
                  </>
                )}
              </div>

              {/* Konten */}
              <div className="prose max-w-none mt-4">
                <p className="whitespace-pre-wrap leading-relaxed text-base-content/80">
                  {post.content}
                </p>
              </div>

              {/* Aksi */}
              <div className="card-actions justify-between mt-6 pt-4 border-t border-base-200">
                <Link href="/dashboard" className="btn btn-ghost btn-sm">
                  ← Kembali
                </Link>
                {isOwner && (
                  <div className="flex gap-2">
                    <Link
                      href={`/posts/edit/${post.id}`}
                      className="btn btn-info btn-sm"
                    >
                      ✏️ Edit
                    </Link>
                    <button
                      className="btn btn-error btn-sm"
                      onClick={() => setShowDeleteModal(true)}
                    >
                      🗑️ Hapus
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        ) : null}
      </div>

      {/* Modal hapus */}
      {showDeleteModal && (
        <div className="modal modal-open">
          <div className="modal-box">
            <h3 className="font-bold text-lg">⚠️ Hapus Post</h3>
            <p className="py-4">
              Apakah Anda yakin ingin menghapus post ini? Tindakan ini tidak dapat dibatalkan.
            </p>
            <div className="modal-action">
              <button
                className="btn btn-ghost"
                onClick={() => setShowDeleteModal(false)}
                disabled={deleteLoading}
              >
                Batal
              </button>
              <button
                className="btn btn-error"
                onClick={handleDelete}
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
          <div className="modal-backdrop" onClick={() => setShowDeleteModal(false)}></div>
        </div>
      )}
    </div>
  );
}
