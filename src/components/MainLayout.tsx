import { Outlet, Navigate, Link, useLocation } from 'react-router-dom';
import { useAuthStore } from '../store/auth';
import { LogOut, BookOpen, Users, LayoutDashboard, FileText } from 'lucide-react';
import { cn } from '../lib/utils';

export default function MainLayout() {
  const { user, profile, signOut } = useAuthStore();
  const location = useLocation();

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  // Define navigation based on role
  const navigation = [
    { name: 'Dashboard', href: '/app', icon: LayoutDashboard },
    ...(profile?.role === 'admin' ? [
      { name: 'Manajemen User', href: '/app/admin/users', icon: Users },
      { name: 'Bank Soal', href: '/app/admin/bank-soal', icon: BookOpen },
      { name: 'Manajemen Ujian', href: '/app/admin/exams', icon: FileText },
      { name: 'Rekap Hasil', href: '/app/admin/results', icon: BookOpen },
    ] : []),
    ...(profile?.role === 'guru' ? [
      { name: 'Bank Soal', href: '/app/guru/bank-soal', icon: BookOpen },
      { name: 'Ujian', href: '/app/guru/exams', icon: FileText },
    ] : []),
    ...(profile?.role === 'siswa' ? [
      { name: 'Daftar Ujian', href: '/app/siswa/exams', icon: FileText },
      { name: 'Hasil Ujian', href: '/app/siswa/results', icon: BookOpen },
    ] : []),
  ];

  return (
    <div className="flex h-screen bg-[#F8FAFC]">
      {/* Sidebar */}
      <div className="w-[260px] bg-white border-r border-slate-200 flex flex-col p-6">
        <div className="flex items-center gap-3 pb-8 mb-8 border-b border-slate-100">
          <div className="w-9 h-9 bg-primary rounded-lg flex items-center justify-center text-white font-bold text-lg">
            S
          </div>
          <div>
            <div className="font-bold text-slate-900 text-base leading-none">SMK PRIMA</div>
            <div className="text-xs text-slate-500 mt-1">CBT Dashboard</div>
          </div>
        </div>

        <nav className="flex flex-col gap-1 overflow-y-auto w-full">
          {navigation.map((item) => {
            const isActive = location.pathname === item.href || location.pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                to={item.href}
                className={cn(
                  "flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors",
                  isActive
                    ? "bg-red-50 text-primary"
                    : "text-slate-500 hover:bg-slate-50 hover:text-slate-900"
                )}
              >
                <item.icon className={cn("w-5 h-5", isActive ? "text-primary" : "text-slate-400")} />
                {item.name}
              </Link>
            )
          })}
        </nav>

        <div className="mt-auto pt-5 border-t border-slate-100">
          <div className="text-[11px] text-slate-400 uppercase tracking-widest mb-3">Jurusan Tersedia</div>
          <div className="flex flex-wrap gap-1">
            {['TKJ', 'DKV', 'AK', 'BC', 'MPLB'].map(jur => (
              <span key={jur} className="text-[10px] px-2 py-0.5 bg-slate-100 rounded text-slate-600">
                {jur}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        <header className="h-[72px] bg-white border-b border-slate-200 flex items-center justify-between px-8 w-full">
          <div className="flex flex-col">
            <span className="text-xs text-slate-500">Selamat Datang Kembali</span>
            <span className="font-semibold text-slate-900">{profile?.name || user.email}</span>
          </div>

          <div className="flex items-center gap-4">
            <div className="text-right hidden sm:block">
              <div className="text-sm font-semibold text-slate-900">{profile?.name}</div>
              <div className="text-xs text-primary capitalize">Role: {profile?.role}</div>
            </div>
            <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center border border-slate-200 text-slate-600 font-medium">
              {profile?.name ? profile.name.slice(0, 2).toUpperCase() : 'U'}
            </div>
            <button
              onClick={signOut}
              className="text-slate-400 hover:text-slate-600 p-2 transition-colors ml-2"
              title="Logout"
            >
              <LogOut className="w-5 h-5" />
            </button>
          </div>
        </header>
        <main className="flex-1 overflow-y-auto p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
