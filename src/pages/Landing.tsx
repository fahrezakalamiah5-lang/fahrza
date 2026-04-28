import { Link, Navigate } from 'react-router-dom';
import { BookOpen, Monitor, Award, Users, ShieldCheck, Clock } from 'lucide-react';
import { useAuthStore } from '../store/auth';

export default function Landing() {
  const { user } = useAuthStore();

  if (user) {
    return <Navigate to="/app" replace />;
  }

  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <header className="bg-white border-b border-slate-100 flex items-center justify-between px-6 lg:px-12 py-4">
        <div className="flex items-center space-x-2">
          <BookOpen className="w-8 h-8 text-primary" />
          <span className="font-bold text-xl tracking-tight text-slate-900">CBT Prima Unggul</span>
        </div>
        <Link 
          to="/login"
          className="px-5 py-2 text-sm font-medium text-white bg-primary hover:bg-primary-hover rounded-full transition-colors"
        >
          Masuk / Login
        </Link>
      </header>

      {/* Hero */}
      <main>
        <div className="max-w-7xl mx-auto px-6 lg:px-12 py-20 lg:py-32 grid lg:grid-cols-2 gap-12 items-center">
          <div>
            <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-sm font-medium mb-6">
              <ShieldCheck className="w-4 h-4" />
              <span>Sistem Ujian Terpadu</span>
            </div>
            <h1 className="text-4xl lg:text-6xl font-bold text-slate-900 tracking-tight leading-tight mb-6">
              Platform Ujian Online <span className="text-primary">SMK Prima Unggul</span>
            </h1>
            <p className="text-lg text-slate-600 mb-8 max-w-xl">
              Melaksanakan ujian sekolah dengan mudah, cepat, dan aman. Platform CBT (Computer Based Test) 
              dirancang khusus untuk memfasilitasi kebutuhan evaluasi pembelajaran di lingkungan sekolah.
            </p>
            <Link 
              to="/login"
              className="px-8 py-4 text-base font-semibold text-white bg-primary hover:bg-primary-hover rounded-full transition-colors inline-block"
            >
              Mulai Mengerjakan Ujian
            </Link>
          </div>
          
          {/* Features Grid */}
          <div className="grid sm:grid-cols-2 gap-6">
            {[
              { icon: Users, title: 'Multi Role Access', desc: 'Akses khusus untuk Admin, Guru, dan Siswa' },
              { icon: BookOpen, title: 'Bank Soal', desc: 'Manajemen soal yang mudah dan terstruktur' },
              { icon: Clock, title: 'Timer Otomatis', desc: 'Ujian berjalan dengan waktu yang presisi' },
              { icon: Award, title: 'Hasil Realtime', desc: 'Nilai ujian keluar otomatis setalah selesai' },
            ].map((f, i) => (
              <div key={i} className="bg-slate-50 border border-slate-100 p-6 rounded-2xl">
                <f.icon className="w-10 h-10 text-primary mb-4" />
                <h3 className="font-semibold text-slate-900 mb-2">{f.title}</h3>
                <p className="text-sm text-slate-600">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Jurusan Section */}
        <div className="bg-slate-50 border-t border-slate-100 py-20">
          <div className="max-w-7xl mx-auto px-6 lg:px-12">
            <h2 className="text-2xl font-bold text-center text-slate-900 mb-12">Program Keahlian</h2>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 text-center">
              {[
                { id: 'TKJ', name: 'Teknik Komputer & Jaringan' },
                { id: 'DKV', name: 'Desain Komunikasi Visual' },
                { id: 'AK', name: 'Akuntansi' },
                { id: 'BC', name: 'Broadcasting' },
                { id: 'MPLB', name: 'Manajemen Perkantoran' },
                { id: 'BD', name: 'Bisnis Digital' },
              ].map((j) => (
                <div key={j.id} className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex flex-col items-center justify-center">
                  <Monitor className="w-8 h-8 text-primary mb-3" />
                  <span className="font-bold text-slate-900 mb-1">{j.id}</span>
                  <span className="text-xs text-slate-500">{j.name}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
