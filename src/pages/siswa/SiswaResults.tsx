import { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';
import { useAuthStore } from '../../store/auth';

export default function SiswaResults() {
  const { user } = useAuthStore();
  const [results, setResults] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchResults();
  }, []);

  const fetchResults = async () => {
    if (!user) return;
    setLoading(true);
    
    const { data } = await supabase
      .from('results')
      .select('*, exams(title, duration)')
      .eq('user_id', user.id)
      .order('finished_at', { ascending: false });

    if (data) setResults(data);
    setLoading(false);
  };

  if (loading) return <div>Loading...</div>;

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-6">
      <div className="flex justify-between items-center mb-5">
        <h2 className="m-0 text-lg font-semibold text-slate-900">Hasil Ujian</h2>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr>
              <th className="text-left px-4 py-3 bg-[#F8FAFC] text-slate-500 text-xs uppercase tracking-[0.05em] border-b border-slate-200 font-semibold">Judul Ujian</th>
              <th className="text-left px-4 py-3 bg-[#F8FAFC] text-slate-500 text-xs uppercase tracking-[0.05em] border-b border-slate-200 font-semibold">Tanggal Selesai</th>
              <th className="text-left px-4 py-3 bg-[#F8FAFC] text-slate-500 text-xs uppercase tracking-[0.05em] border-b border-slate-200 font-semibold">Nilai</th>
            </tr>
          </thead>
          <tbody>
            {results.map(res => (
              <tr key={res.id}>
                <td className="px-4 py-4 border-b border-slate-100 text-slate-900 text-sm font-semibold">{res.exams?.title}</td>
                <td className="px-4 py-4 border-b border-slate-100 text-slate-900 text-sm">
                  {new Date(res.finished_at).toLocaleString('id-ID')}
                </td>
                <td className="px-4 py-4 border-b border-slate-100 text-slate-900 text-sm">
                  <span className={`px-2.5 py-1 text-xs font-semibold rounded-full ${
                    res.score >= 70 ? 'bg-[#DCFCE7] text-[#166534]' : 'bg-red-50 text-red-600'
                  }`}>
                    {res.score}
                  </span>
                </td>
              </tr>
            ))}
            {results.length === 0 && (
              <tr>
                <td colSpan={3} className="px-6 py-8 text-center text-slate-500 text-sm">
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
