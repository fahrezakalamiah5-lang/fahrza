import { useEffect, useState } from 'react';
import { useAuthStore } from '../store/auth';
import { supabase } from '../lib/supabase';
import { Users, BookOpen, FileText, Activity } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function Dashboard() {
  const { profile, user } = useAuthStore();
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState<any>({
    users: 0,
    questions: 0,
    exams: 0,
    results: 0,
    availableExams: 0,
    finishedExams: 0,
  });

  useEffect(() => {
    async function loadStats() {
      if (!profile) return;
      setLoading(true);
      try {
        if (profile.role === 'admin' || profile.role === 'guru') {
          const [u, q, e, r] = await Promise.all([
            supabase.from('users').select('id', { count: 'exact', head: true }),
            supabase.from('questions').select('id', { count: 'exact', head: true }),
            supabase.from('exams').select('id', { count: 'exact', head: true }),
            supabase.from('results').select('id', { count: 'exact', head: true })
          ]);
          setStats({
            users: u.count || 0,
            questions: q.count || 0,
            exams: e.count || 0,
            results: r.count || 0,
          });
        } else if (profile.role === 'siswa') {
          const [avail, finished] = await Promise.all([
            supabase.from('exams').select('id').eq('status', 'published'),
            supabase.from('results').select('exam_id').eq('user_id', user?.id)
          ]);
          
          let availableCount = avail.data?.length || 0;
          let finishedCount = finished.data?.length || 0;
          let activeExams = availableCount - finishedCount;
          setStats({ ...stats, availableExams: Math.max(0, activeExams), finishedExams: finishedCount });
        }
      } catch (error) {
        console.error('Error loading stats:', error);
      } finally {
        setLoading(false);
      }
    }
    loadStats();
  }, [profile, user]);

  if (!profile) return <div className="p-10 text-center text-slate-500 font-medium">Memuat profil...</div>;

  return (
    <div className="space-y-6">
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Selamat datang, {profile?.name}!
          </h1>
          <p className="text-slate-600 mt-1">
            Anda login sebagai <span className="font-semibold capitalize text-primary">{profile?.role}</span>
          </p>
        </div>
        <div className="flex items-center gap-2 bg-[#F8FAFC] px-4 py-2 border border-slate-200 rounded-lg">
          <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></div>
          <span className="text-sm font-medium text-slate-700">Sistem Online</span>
        </div>
      </div>

      {(profile?.role === 'admin' || profile?.role === 'guru') && (
        <>
          <h2 className="text-lg font-semibold text-slate-900 mb-4 mt-8">Ringkasan Sistem</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
            {profile?.role === 'admin' && (
              <Link to="/app/admin/users" className="bg-white border border-slate-200 rounded-xl p-5 flex items-start gap-4 hover:border-primary hover:shadow-md transition-all group outline-none focus:ring-2 focus:ring-primary focus:border-transparent">
                <div className="w-12 h-12 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center shrink-0 group-hover:bg-blue-100 transition-colors">
                  <Users className="w-6 h-6" />
                </div>
                <div className="flex-1">
                  <span className="text-xs text-slate-500 font-medium uppercase tracking-wider">Total User</span>
                  <div className="text-2xl font-bold text-slate-900 mt-1">{stats.users}</div>
                  <div className="text-[11px] text-primary font-medium mt-2 flex items-center">Kelola User <span className="ml-1 group-hover:translate-x-1 transition-transform">→</span></div>
                </div>
              </Link>
            )}
            
            <Link to={profile?.role === 'admin' ? '/app/admin/bank-soal' : '/app/guru/bank-soal'} className="bg-white border border-slate-200 rounded-xl p-5 flex items-start gap-4 hover:border-primary hover:shadow-md transition-all group outline-none focus:ring-2 focus:ring-primary focus:border-transparent">
              <div className="w-12 h-12 rounded-lg bg-red-50 text-primary flex items-center justify-center shrink-0 group-hover:bg-red-100 transition-colors">
                <BookOpen className="w-6 h-6" />
              </div>
              <div className="flex-1">
                <span className="text-xs text-slate-500 font-medium uppercase tracking-wider">Bank Soal</span>
                <div className="text-2xl font-bold text-slate-900 mt-1">{stats.questions}</div>
                <div className="text-[11px] text-primary font-medium mt-2 flex items-center">Kelola Soal <span className="ml-1 group-hover:translate-x-1 transition-transform">→</span></div>
              </div>
            </Link>

            <Link to={profile?.role === 'admin' ? '/app/admin/exams' : '/app/guru/exams'} className="bg-white border border-slate-200 rounded-xl p-5 flex items-start gap-4 hover:border-primary hover:shadow-md transition-all group outline-none focus:ring-2 focus:ring-primary focus:border-transparent">
              <div className="w-12 h-12 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center shrink-0 group-hover:bg-amber-100 transition-colors">
                <FileText className="w-6 h-6" />
              </div>
              <div className="flex-1">
                <span className="text-xs text-slate-500 font-medium uppercase tracking-wider">Total Ujian</span>
                <div className="text-2xl font-bold text-slate-900 mt-1">{stats.exams}</div>
                <div className="text-[11px] text-primary font-medium mt-2 flex items-center">Kelola Ujian <span className="ml-1 group-hover:translate-x-1 transition-transform">→</span></div>
              </div>
            </Link>

            <Link to={profile?.role === 'admin' ? '/app/admin/results' : '#'} className="bg-white border border-slate-200 rounded-xl p-5 flex items-start gap-4 hover:border-primary hover:shadow-md transition-all group outline-none focus:ring-2 focus:ring-primary focus:border-transparent">
              <div className="w-12 h-12 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0 group-hover:bg-emerald-100 transition-colors">
                <Activity className="w-6 h-6" />
              </div>
              <div className="flex-1">
                <span className="text-xs text-slate-500 font-medium uppercase tracking-wider">Total Hasil</span>
                <div className="text-2xl font-bold text-slate-900 mt-1">{stats.results}</div>
                <div className="text-[11px] text-primary font-medium mt-2 flex items-center">Lihat Rekap <span className="ml-1 group-hover:translate-x-1 transition-transform">→</span></div>
              </div>
            </Link>
          </div>
        </>
      )}

      {profile?.role === 'siswa' && (
        <>
          <h2 className="text-lg font-semibold text-slate-900 mb-4 mt-8">Dashboard Belajar</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 mb-8">
            <Link to="/app/siswa/exams" className="bg-white border border-slate-200 rounded-xl p-5 flex items-start gap-4 hover:border-primary hover:shadow-md transition-all group outline-none focus:ring-2 focus:ring-primary focus:border-transparent">
              <div className="w-12 h-12 rounded-lg bg-red-50 text-primary flex items-center justify-center shrink-0 group-hover:bg-red-100 transition-colors">
                <FileText className="w-6 h-6" />
              </div>
              <div className="flex-1">
                <span className="text-xs text-slate-500 font-medium uppercase tracking-wider">Ujian Tersedia</span>
                <div className="text-2xl font-bold text-slate-900 mt-1">{stats.availableExams}</div>
                <div className="text-[11px] text-primary font-medium mt-2 flex items-center">Mulai Ujian <span className="ml-1 group-hover:translate-x-1 transition-transform">→</span></div>
              </div>
            </Link>

            <Link to="/app/siswa/results" className="bg-white border border-slate-200 rounded-xl p-5 flex items-start gap-4 hover:border-primary hover:shadow-md transition-all group outline-none focus:ring-2 focus:ring-primary focus:border-transparent">
              <div className="w-12 h-12 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0 group-hover:bg-emerald-100 transition-colors">
                <Activity className="w-6 h-6" />
              </div>
              <div className="flex-1">
                <span className="text-xs text-slate-500 font-medium uppercase tracking-wider">Ujian Selesai</span>
                <div className="text-2xl font-bold text-slate-900 mt-1">{stats.finishedExams}</div>
                <div className="text-[11px] text-primary font-medium mt-2 flex items-center">Lihat Hasil <span className="ml-1 group-hover:translate-x-1 transition-transform">→</span></div>
              </div>
            </Link>
          </div>
        </>
      )}
    </div>
  );
}
