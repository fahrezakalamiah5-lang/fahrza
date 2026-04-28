import { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';
import { Play } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuthStore } from '../../store/auth';

export default function SiswaExams() {
  const { user } = useAuthStore();
  const [exams, setExams] = useState<any[]>([]);
  const [completedExams, setCompletedExams] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchExams();
  }, []);

  const fetchExams = async () => {
    if (!user) return;
    setLoading(true);
    
    // Get all published exams
    const { data: examsData } = await supabase
      .from('exams')
      .select('*')
      .eq('status', 'published')
      .order('created_at', { ascending: false });

    // Get exams already taken by this user
    const { data: resultsData } = await supabase
      .from('results')
      .select('exam_id')
      .eq('user_id', user.id);

    if (examsData) setExams(examsData);
    if (resultsData) setCompletedExams(resultsData.map(r => r.exam_id));
    setLoading(false);
  };

  if (loading) return <div>Loading...</div>;

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-slate-900">Daftar Ujian Tersedia</h1>
      
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {exams.map(exam => {
          const isCompleted = completedExams.includes(exam.id);
          
          return (
            <div key={exam.id} className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col h-full">
              <h3 className="font-semibold text-lg text-slate-900 mb-2">{exam.title}</h3>
              <p className="text-sm text-slate-500 mb-6 flex-1">
                Durasi: {exam.duration} Menit
              </p>
              
              {isCompleted ? (
                <div className="bg-[#F8FAFC] text-slate-500 text-center py-2.5 rounded-lg text-sm font-semibold border border-slate-100">
                  Sudah Dikerjakan
                </div>
              ) : (
                <Link 
                  to={`/app/siswa/exams/${exam.id}`}
                  className="bg-primary hover:bg-primary-hover text-white text-center py-2.5 rounded-lg text-sm font-semibold transition-colors flex justify-center items-center"
                >
                  Mulai Ujian
                </Link>
              )}
            </div>
          );
        })}
        {exams.length === 0 && <div className="col-span-full text-center py-10 text-slate-500">Belum ada ujian terjadwal.</div>}
      </div>
    </div>
  );
}
