import React, { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';
import { Plus, Trash2 } from 'lucide-react';
import { useAuthStore } from '../../store/auth';

export default function AdminExams() {
  const { user } = useAuthStore();
  const [exams, setExams] = useState<any[]>([]);
  const [questions, setQuestions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isFormOpen, setIsFormOpen] = useState(false);

  // Form State
  const [title, setTitle] = useState('');
  const [duration, setDuration] = useState(60);
  const [selectedQuestions, setSelectedQuestions] = useState<string[]>([]);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    const [examsRes, questionsRes] = await Promise.all([
      supabase.from('exams').select('*, users(name)').order('created_at', { ascending: false }),
      supabase.from('questions').select('id, question')
    ]);
    if (examsRes.data) setExams(examsRes.data);
    if (questionsRes.data) setQuestions(questionsRes.data);
    setLoading(false);
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSaving) return;
    if (!user || selectedQuestions.length === 0) return alert('Pilih minimal 1 soal');

    setIsSaving(true);
    try {
      // Insert Exam
      const { data: exam, error } = await supabase.from('exams').insert({
        title, duration, created_by: user.id, status: 'published'
      }).select().single();

      if (error || !exam) {
        alert('Gagal membuat ujian: ' + error?.message);
        return;
      }

      // Insert Exam Questions
      const eqData = selectedQuestions.map((qid, idx) => ({
        exam_id: exam.id,
        question_id: qid,
        order_num: idx
      }));

      await supabase.from('exam_questions').insert(eqData);

      setIsFormOpen(false);
      setTitle('');
      setDuration(60);
      setSelectedQuestions([]);
      fetchData();
    } catch (error) {
      console.error(error);
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm("Yakin menghapus ujian ini secara permanen?")) return;
    await supabase.from('exams').delete().eq('id', id);
    fetchData();
  };

  const toggleQuestion = (id: string) => {
    if (selectedQuestions.includes(id)) {
      setSelectedQuestions(selectedQuestions.filter(q => q !== id));
    } else {
      setSelectedQuestions([...selectedQuestions, id]);
    }
  };

  if (loading) return <div className="text-sm text-slate-500 p-6 font-medium">Loading exams...</div>;

  return (
    <div className="space-y-6">
      <div className="bg-white border border-slate-200 rounded-xl p-6">
        <div className="flex justify-between items-center mb-5">
          <h2 className="m-0 text-lg font-semibold text-slate-900">Manajemen Ujian</h2>
          <button onClick={() => setIsFormOpen(!isFormOpen)} className="bg-primary hover:bg-primary-hover text-white px-4 py-2 rounded-lg text-sm font-medium flex items-center transition-colors">
            <Plus className="w-4 h-4 mr-2" />
            Buat Ujian
          </button>
        </div>

        {isFormOpen && (
          <div className="bg-[#F8FAFC] p-5 rounded-xl border border-slate-200 shadow-sm mb-6">
            <h2 className="font-semibold text-slate-900 mb-4">Buat Ujian Baru</h2>
            <form onSubmit={handleCreate} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Judul Ujian</label>
                  <input required type="text" value={title} onChange={e => setTitle(e.target.value)} className="w-full border-slate-200 focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-colors rounded-lg p-2.5 border" placeholder="Contoh: UTS Matematika 2024" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Durasi (Menit)</label>
                  <input required type="number" min="5" value={duration} onChange={e => setDuration(parseInt(e.target.value))} className="w-full border-slate-200 focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-colors rounded-lg p-2.5 border" />
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Pilih Soal ({selectedQuestions.length} terpilih)</label>
                <div className="h-64 overflow-y-auto border border-slate-200 rounded-lg p-3 space-y-2 bg-white">
                  {questions.map(q => (
                    <label key={q.id} className="flex items-start space-x-3 p-3 hover:bg-[#F8FAFC] border border-transparent hover:border-slate-100 transition-colors rounded-lg cursor-pointer">
                      <input type="checkbox" checked={selectedQuestions.includes(q.id)} onChange={() => toggleQuestion(q.id)} className="mt-1" />
                      <span className="text-sm font-medium text-slate-700">{q.question}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div className="flex justify-end space-x-3 pt-2">
                <button type="button" disabled={isSaving} onClick={() => setIsFormOpen(false)} className="px-4 py-2 text-sm font-medium text-slate-600 bg-white border border-slate-200 hover:bg-slate-50 transition-colors rounded-lg disabled:opacity-50">Batal</button>
                <button type="submit" disabled={isSaving} className="px-4 py-2 text-sm font-medium text-white bg-primary hover:bg-primary-hover transition-colors rounded-lg disabled:opacity-50">
                  {isSaving ? 'Menyimpan...' : 'Simpan & Terbitkan'}
                </button>
              </div>
            </form>
          </div>
        )}

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr>
                <th className="text-left px-4 py-3 bg-[#F8FAFC] text-slate-500 text-xs uppercase tracking-[0.05em] border-b border-slate-200 font-semibold">Judul Ujian</th>
                <th className="text-left px-4 py-3 bg-[#F8FAFC] text-slate-500 text-xs uppercase tracking-[0.05em] border-b border-slate-200 font-semibold">Dibuat Oleh</th>
                <th className="text-left px-4 py-3 bg-[#F8FAFC] text-slate-500 text-xs uppercase tracking-[0.05em] border-b border-slate-200 font-semibold">Durasi</th>
                <th className="text-left px-4 py-3 bg-[#F8FAFC] text-slate-500 text-xs uppercase tracking-[0.05em] border-b border-slate-200 font-semibold">Status</th>
                <th className="text-right px-4 py-3 bg-[#F8FAFC] text-slate-500 text-xs uppercase tracking-[0.05em] border-b border-slate-200 font-semibold">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {exams.map(ex => (
                <tr key={ex.id} className="group hover:bg-slate-50 transition-colors">
                  <td className="px-4 py-4 border-b border-slate-100 text-slate-900 text-sm font-semibold">{ex.title}</td>
                  <td className="px-4 py-4 border-b border-slate-100 text-slate-900 text-sm">{ex.users?.name || 'Tidak diketahui'}</td>
                  <td className="px-4 py-4 border-b border-slate-100 text-slate-900 text-sm">{ex.duration} Menit</td>
                  <td className="px-4 py-4 border-b border-slate-100 text-slate-900 text-sm">
                    <span className={`px-2.5 py-1 text-xs font-semibold rounded-full ${
                      ex.status === 'published' ? 'bg-[#DCFCE7] text-[#166534]' : 'bg-slate-100 text-slate-600'
                    }`}>
                      {ex.status === 'published' ? 'Aktif' : ex.status}
                    </span>
                  </td>
                  <td className="px-4 py-4 border-b border-slate-100 text-sm text-right">
                    <button onClick={() => handleDelete(ex.id)} className="text-slate-400 group-hover:text-red-600 transition-colors text-sm font-semibold">
                      Hapus
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
