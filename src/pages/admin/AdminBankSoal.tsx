import React, { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';
import { Plus, Trash2 } from 'lucide-react';
import { useAuthStore } from '../../store/auth';

export default function AdminBankSoal() {
  const { user } = useAuthStore();
  const [questions, setQuestions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isFormOpen, setIsFormOpen] = useState(false);

  // Form State
  const [form, setForm] = useState({
    question: '', option_a: '', option_b: '', option_c: '', option_d: '', correct_answer: 'A'
  });

  useEffect(() => {
    fetchQuestions();
  }, []);

  const fetchQuestions = async () => {
    setLoading(true);
    const { data } = await supabase.from('questions').select('*').order('created_at', { ascending: false });
    if (data) setQuestions(data);
    setLoading(false);
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    await supabase.from('questions').insert({ ...form, created_by: user.id });
    setIsFormOpen(false);
    setForm({ question: '', option_a: '', option_b: '', option_c: '', option_d: '', correct_answer: 'A' });
    fetchQuestions();
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm("Hapus soal ini?")) return;
    await supabase.from('questions').delete().eq('id', id);
    fetchQuestions();
  };

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-6">
      <div className="flex justify-between items-center mb-5">
        <h2 className="m-0 text-lg font-semibold text-slate-900">Bank Soal</h2>
        <button onClick={() => setIsFormOpen(!isFormOpen)} className="bg-primary hover:bg-primary-hover text-white px-4 py-2 rounded-lg text-sm font-medium flex items-center transition-colors">
          <Plus className="w-4 h-4 mr-2" />
          Tambah Soal
        </button>
      </div>

      {isFormOpen && (
        <div className="bg-[#F8FAFC] p-5 rounded-xl border border-slate-200 shadow-sm mb-6">
          <h2 className="font-semibold text-slate-900 mb-4">Buat Soal Baru</h2>
          <form onSubmit={handleCreate} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Pertanyaan</label>
              <textarea required value={form.question} onChange={e => setForm({...form, question: e.target.value})} className="w-full border-slate-200 focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-colors rounded-lg p-3 border" rows={3}/>
            </div>
            <div className="grid grid-cols-2 gap-4">
              {['A', 'B', 'C', 'D'].map(opt => (
                <div key={opt}>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Pilihan {opt}</label>
                  <input required type="text" value={(form as any)[`option_${opt.toLowerCase()}`]} onChange={e => setForm({...form, [`option_${opt.toLowerCase()}`]: e.target.value})} className="w-full border-slate-200 focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-colors rounded-lg p-2.5 border" />
                </div>
              ))}
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Jawaban Benar</label>
              <select value={form.correct_answer} onChange={e => setForm({...form, correct_answer: e.target.value})} className="border-slate-200 focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-colors rounded-lg p-2.5 border bg-white">
                <option value="A">A</option><option value="B">B</option><option value="C">C</option><option value="D">D</option>
              </select>
            </div>
            <div className="flex justify-end space-x-3 pt-2">
              <button type="button" onClick={() => setIsFormOpen(false)} className="px-4 py-2 text-sm font-medium text-slate-600 bg-white border border-slate-200 hover:bg-slate-50 transition-colors rounded-lg">Batal</button>
              <button type="submit" className="px-4 py-2 text-sm font-medium text-white bg-primary hover:bg-primary-hover transition-colors rounded-lg">Simpan Soal</button>
            </div>
          </form>
        </div>
      )}

      <div className="space-y-4">
        {loading ? <p className="text-sm font-medium text-slate-500">Loading...</p> : questions.map((q, i) => (
          <div key={q.id} className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm relative group">
            <button onClick={() => handleDelete(q.id)} className="absolute top-4 right-4 text-slate-400 hover:text-red-600 transition-colors opacity-0 group-hover:opacity-100">
              <Trash2 className="w-4 h-4" />
            </button>
            <p className="font-semibold text-slate-900 mb-3 text-sm">{i+1}. {q.question}</p>
            <ul className="text-sm text-slate-600 space-y-1.5 ml-4">
              <li className={q.correct_answer === 'A' ? 'font-bold text-primary flex items-center' : ''}>{q.correct_answer === 'A' && <span className="w-1.5 h-1.5 rounded-full bg-primary inline-block mr-2" /> }A. {q.option_a}</li>
              <li className={q.correct_answer === 'B' ? 'font-bold text-primary flex items-center' : ''}>{q.correct_answer === 'B' && <span className="w-1.5 h-1.5 rounded-full bg-primary inline-block mr-2" /> }B. {q.option_b}</li>
              <li className={q.correct_answer === 'C' ? 'font-bold text-primary flex items-center' : ''}>{q.correct_answer === 'C' && <span className="w-1.5 h-1.5 rounded-full bg-primary inline-block mr-2" /> }C. {q.option_c}</li>
              <li className={q.correct_answer === 'D' ? 'font-bold text-primary flex items-center' : ''}>{q.correct_answer === 'D' && <span className="w-1.5 h-1.5 rounded-full bg-primary inline-block mr-2" /> }D. {q.option_d}</li>
            </ul>
          </div>
        ))}
        {!loading && questions.length === 0 && <div className="text-center py-8 text-sm text-slate-500 font-medium">Belum ada soal dibuat.</div>}
      </div>
    </div>
  );
}
