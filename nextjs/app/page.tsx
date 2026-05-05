import { redirect } from 'next/navigation';

// Halaman root redirect ke /dashboard
// Middleware akan redirect ke /login jika belum auth
export default function RootPage() {
  redirect('/dashboard');
}
