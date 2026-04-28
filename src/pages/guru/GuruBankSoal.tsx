import React, { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';
import { Plus, Trash2 } from 'lucide-react';
import { useAuthStore } from '../../store/auth';

export default function GuruBankSoal() {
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
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-slate-900">Bank Soal</h1>
        <button onClick={() => setIsFormOpen(!isFormOpen)} className="bg-primary text-white px-4 py-2 rounded-lg text-sm font-medium flex items-center">
          <Plus className="w-4 h-4 mr-2" />
          Tambah Soal
        </button>
      </div>

      {isFormOpen && (
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm mb-6">
          <h2 className="font-semibold text-lg mb-4">Buat Soal Baru</h2>
          <form onSubmit={handleCreate} className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-1">Pertanyaan</label>
              <textarea required value={form.question} onChange={e => setForm({...form, question: e.target.value})} className="w-full border-slate-300 rounded-lg p-2 border" rows={3}/>
            </div>
            <div className="grid grid-cols-2 gap-4">
              {['A', 'B', 'C', 'D'].map(opt => (
                <div key={opt}>
                  <label className="block text-sm font-medium mb-1">Pilihan {opt}</label>
                  <input required type="text" value={(form as any)[`option_${opt.toLowerCase()}`]} onChange={e => setForm({...form, [`option_${opt.toLowerCase()}`]: e.target.value})} className="w-full border-slate-300 rounded-lg p-2 border" />
                </div>
              ))}
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Jawaban Benar</label>
              <select value={form.correct_answer} onChange={e => setForm({...form, correct_answer: e.target.value})} className="border-slate-300 rounded-lg p-2 border">
                <option value="A">A</option><option value="B">B</option><option value="C">C</option><option value="D">D</option>
              </select>
            </div>
            <div className="flex justify-end space-x-2">
              <button type="button" onClick={() => setIsFormOpen(false)} className="px-4 py-2 text-slate-600 bg-slate-100 rounded-lg">Batal</button>
              <button type="submit" className="px-4 py-2 text-white bg-primary rounded-lg">Simpan</button>
            </div>
          </form>
        </div>
      )}

      <div className="space-y-4">
        {loading ? <p>Loading...</p> : questions.map((q, i) => (
          <div key={q.id} className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm relative">
            <button onClick={() => handleDelete(q.id)} className="absolute top-4 right-4 text-red-500 hover:text-red-700">
              <Trash2 className="w-4 h-4" />
            </button>
            <p className="font-medium text-slate-900 mb-3">{i+1}. {q.question}</p>
            <ul className="text-sm text-slate-600 space-y-1">
              <li className={q.correct_answer === 'A' ? 'font-bold text-green-600' : ''}>A. {q.option_a}</li>
              <li className={q.correct_answer === 'B' ? 'font-bold text-green-600' : ''}>B. {q.option_b}</li>
              <li className={q.correct_answer === 'C' ? 'font-bold text-green-600' : ''}>C. {q.option_c}</li>
              <li className={q.correct_answer === 'D' ? 'font-bold text-green-600' : ''}>D. {q.option_d}</li>
            </ul>
          </div>
        ))}
        {!loading && questions.length === 0 && <div className="text-center py-8 text-slate-500">Belum ada soal.</div>}
      </div>
    </div>
  );
}
