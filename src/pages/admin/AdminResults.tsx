import React, { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';

export default function AdminResults() {
  const [results, setResults] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchResults();
  }, []);

  const fetchResults = async () => {
    setLoading(true);
    const { data } = await supabase
      .from('results')
      .select('*, exams(title), users(name)')
      .order('finished_at', { ascending: false });
    
    if (data) setResults(data);
    setLoading(false);
  };

  if (loading) return <div className="p-6 text-sm text-slate-500 font-medium">Loading...</div>;

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-6">
      <div className="flex justify-between items-center mb-5">
        <h2 className="m-0 text-lg font-semibold text-slate-900">Rekap Hasil Ujian</h2>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr>
              <th className="text-left px-4 py-3 bg-[#F8FAFC] text-slate-500 text-xs uppercase tracking-[0.05em] border-b border-slate-200 font-semibold">Nama Siswa</th>
              <th className="text-left px-4 py-3 bg-[#F8FAFC] text-slate-500 text-xs uppercase tracking-[0.05em] border-b border-slate-200 font-semibold">Judul Ujian</th>
              <th className="text-left px-4 py-3 bg-[#F8FAFC] text-slate-500 text-xs uppercase tracking-[0.05em] border-b border-slate-200 font-semibold">Tanggal Selesai</th>
              <th className="text-right px-4 py-3 bg-[#F8FAFC] text-slate-500 text-xs uppercase tracking-[0.05em] border-b border-slate-200 font-semibold">Nilai</th>
            </tr>
          </thead>
          <tbody>
            {results.map(res => (
              <tr key={res.id} className="group hover:bg-slate-50 transition-colors">
                <td className="px-4 py-4 border-b border-slate-100 text-slate-900 text-sm font-semibold">{res.users?.name || 'Tidak diketahui'}</td>
                <td className="px-4 py-4 border-b border-slate-100 text-slate-600 text-sm">{res.exams?.title}</td>
                <td className="px-4 py-4 border-b border-slate-100 text-slate-600 text-sm">
                  {new Date(res.finished_at).toLocaleString('id-ID')}
                </td>
                <td className="px-4 py-4 border-b border-slate-100 text-right">
                  <span className={`px-2.5 py-1 text-xs font-semibold rounded-full inline-block ${
                    res.score >= 70 ? 'bg-[#DCFCE7] text-[#166534]' : 'bg-red-50 text-red-600'
                  }`}>
                    {res.score}
                  </span>
                </td>
              </tr>
            ))}
            {results.length === 0 && (
              <tr>
                <td colSpan={4} className="px-6 py-8 text-center text-slate-500 text-sm">
                  Belum ada hasil ujian.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
