import { useEffect, useState, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { supabase } from '../../lib/supabase';
import { useAuthStore } from '../../store/auth';
import { Clock } from 'lucide-react';

export default function ExamPlayer() {
  const { id: examId } = useParams();
  const { user } = useAuthStore();
  const navigate = useNavigate();

  const [exam, setExam] = useState<any>(null);
  const [questions, setQuestions] = useState<any[]>([]);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [currentIndex, setCurrentIndex] = useState(0);
  
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [timeLeft, setTimeLeft] = useState(0); // in seconds

  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    fetchExamData();
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  const fetchExamData = async () => {
    if (!user || !examId) return;

    // Check if user already took it
    try {
      const { data: existingResults, error: checkError } = await supabase
        .from('results')
        .select('id')
        .eq('exam_id', examId)
        .eq('user_id', user.id)
        .limit(1);

      if (checkError) throw checkError;
      
      if (existingResults && existingResults.length > 0) {
        setFeedback("Anda sudah mengerjakan ujian ini.");
        setTimeout(() => navigate('/app/siswa/results'), 2000);
        return;
      }
    } catch (err) {
      console.error('Error checking existing result:', err);
    }

    try {
      const { data: examData, error: examError } = await supabase
        .from('exams')
        .select('*')
        .eq('id', examId)
        .single();
      
      if (examError) throw examError;
      if (!examData) {
        navigate('/app/siswa/exams');
        return;
      }

      const { data: eqData, error: eqError } = await supabase
        .from('exam_questions')
        .select('questions(*)')
        .eq('exam_id', examId)
        .order('order_num', { ascending: true });
      
      if (eqError) throw eqError;

      if (eqData) {
        setQuestions(eqData.map((eq: any) => eq.questions));
      }

      setExam(examData);
      setTimeLeft(examData.duration * 60);
    } catch (err: any) {
      console.error('Error fetching exam data:', err);
      setFeedback('Gagal memuat data ujian');
      setTimeout(() => navigate('/app/siswa/exams'), 2000);
    } finally {
      setLoading(false);
    }

    // Start Timer
    timerRef.current = window.setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          if (timerRef.current) clearInterval(timerRef.current);
          handleSubmit(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  const handleSelectAnswer = (qId: string, ans: string) => {
    setAnswers(prev => ({ ...prev, [qId]: ans }));
  };

  const handleSubmit = async (isAuto = false) => {
    if (!user || !exam || submitting) return;

    setSubmitting(true);
    setShowConfirm(false);
    if (timerRef.current) clearInterval(timerRef.current);

    try {
      let correctCount = 0;
      const answerInserts = [];

      for (const q of questions) {
        const userAns = answers[q.id] || null;
        if (userAns === q.correct_answer) correctCount++;
        if (userAns) {
          answerInserts.push({
            user_id: user.id,
            exam_id: exam.id,
            question_id: q.id,
            answer: userAns
          });
        }
      }

      const score = questions.length > 0 ? (correctCount / questions.length) * 100 : 0;

      // Upsert answers (optional, skip if empty)
      if (answerInserts.length > 0) {
        try {
          await supabase
            .from('answers')
            .upsert(answerInserts, { onConflict: 'user_id,exam_id,question_id' });
        } catch (ansErr) {
          console.error('Error upserting answers:', ansErr);
        }
      }

      // Upsert result
      const { error: resError } = await supabase.from('results').upsert({
        user_id: user.id,
        exam_id: exam.id,
        score: Number(score.toFixed(2))
      }, { onConflict: 'user_id,exam_id' });

      if (resError) {
        console.error('Error upserting result:', resError);
        setFeedback('Gagal mengirim hasil: ' + (resError.message || 'Cek koneksi/RLS'));
        setSubmitting(false);
        return;
      }

      setFeedback(isAuto ? "Waktu habis! Ujian otomatis dikumpulkan." : "Ujian selesai!");
      setTimeout(() => navigate('/app/siswa/results'), 2000);
    } catch (err: any) {
      console.error('Unexpected error during submit:', err);
      setFeedback('Terjadi kesalahan saat mengirim hasil');
      setSubmitting(false);
    }
  };

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  if (loading) return <div>Menyiapkan ujian...</div>;
  if (questions.length === 0) return <div>Soal belum tersedia untuk ujian ini.</div>;

  const currentQ = questions[currentIndex];

  return (
    <div className="max-w-4xl mx-auto h-[calc(100vh-8rem)] flex flex-col relative">
      {/* Feedback Overlay */}
      {feedback && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="bg-white p-6 rounded-xl shadow-xl max-w-sm w-full mx-4 text-center">
            <p className="text-lg font-semibold text-slate-900">{feedback}</p>
          </div>
        </div>
      )}

      {/* Custom Confirmation Modal */}
      {showConfirm && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/50">
          <div className="bg-white p-6 rounded-xl shadow-xl max-w-md w-full mx-4">
            <h3 className="text-xl font-bold text-slate-900 mb-2">Konfirmasi Selesai</h3>
            <p className="text-slate-600 mb-6">Yakin ingin mengumpulkan hasil ujian Anda sekarang? Tindakan ini tidak dapat dibatalkan.</p>
            <div className="flex justify-end space-x-3">
              <button 
                onClick={() => setShowConfirm(false)}
                className="px-4 py-2 rounded-lg border border-slate-200 text-slate-600 font-semibold hover:bg-slate-50"
              >
                Batal
              </button>
              <button 
                onClick={() => handleSubmit(false)}
                disabled={submitting}
                className="px-4 py-2 rounded-lg bg-primary text-white font-semibold hover:bg-primary-hover disabled:opacity-50"
              >
                Ya, Kumpulkan
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Header Info */}
      <div className="bg-white border text-sm border-slate-200 rounded-xl p-5 mb-5 flex justify-between items-center">
        <div>
          <h2 className="font-bold text-slate-900 text-lg">{exam.title}</h2>
          <p className="text-slate-500">Soal {currentIndex + 1} dari {questions.length}</p>
        </div>
        <div className={`flex items-center font-mono font-bold text-lg px-4 py-2 rounded-lg ${timeLeft < 300 ? 'bg-red-50 text-red-600' : 'bg-[#F8FAFC] text-slate-700'}`}>
          <Clock className="w-5 h-5 mr-2" />
          {formatTime(timeLeft)}
        </div>
      </div>

      <div className="flex flex-1 gap-6 min-h-0">
        {/* Main Area */}
        <div className="flex-1 bg-white border border-slate-200 rounded-xl p-8 overflow-y-auto flex flex-col">
          <div className="flex-1">
            <h3 className="text-lg font-semibold text-slate-900 mb-8 leading-relaxed">
              {currentIndex + 1}. {currentQ.question}
            </h3>
            <div className="space-y-3">
              {['A', 'B', 'C', 'D'].map(opt => {
                const optText = currentQ[`option_${opt.toLowerCase()}`];
                const isSelected = answers[currentQ.id] === opt;
                return (
                  <button
                    key={opt}
                    onClick={() => handleSelectAnswer(currentQ.id, opt)}
                    className={`w-full text-left p-4 rounded-xl border transition-all flex items-center ${
                      isSelected 
                        ? 'border-primary bg-red-50' 
                        : 'border-slate-200 hover:border-slate-300 bg-white'
                    }`}
                  >
                    <span className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm mr-4 ${
                      isSelected ? 'bg-primary text-white' : 'bg-slate-100 text-slate-500'
                    }`}>
                      {opt}
                    </span>
                    <span className={isSelected ? 'text-slate-900 font-medium' : 'text-slate-700'}>
                      {optText}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
          <div className="pt-6 mt-6 border-t border-slate-100 flex justify-between">
            <button 
              disabled={currentIndex === 0} 
              onClick={() => setCurrentIndex(c => c - 1)}
              className="px-6 py-2.5 rounded-lg border border-slate-200 text-slate-600 font-semibold hover:bg-slate-50 disabled:opacity-50"
            >
              Sebelumnya
            </button>
            <button 
              disabled={currentIndex === questions.length - 1} 
              onClick={() => setCurrentIndex(c => c + 1)}
              className="px-6 py-2.5 rounded-lg bg-slate-900 text-white font-semibold hover:bg-slate-800 disabled:opacity-50"
            >
              Selanjutnya
            </button>
          </div>
        </div>

        {/* Sidebar Nav */}
        <div className="w-64 bg-white border border-slate-200 rounded-xl p-5 flex flex-col">
          <h3 className="font-semibold text-sm mb-4 text-slate-900">Navigasi Soal</h3>
          <div className="grid grid-cols-5 gap-2 flex-1 content-start overflow-y-auto pr-2">
            {questions.map((q, idx) => {
              const isAnswered = !!answers[q.id];
              const isCurrent = idx === currentIndex;
              return (
                <button
                  key={q.id}
                  onClick={() => setCurrentIndex(idx)}
                  className={`aspect-square rounded-lg flex items-center justify-center text-sm font-semibold border transition-all ${
                    isCurrent ? 'border-primary text-primary bg-red-50' : 
                    isAnswered ? 'border-slate-400 text-slate-700 bg-slate-50' : 
                    'border-slate-200 text-slate-400 hover:border-slate-300'
                  }`}
                >
                  {idx + 1}
                </button>
              );
            })}
          </div>
          <div className="border-t border-slate-100 pt-5 mt-4">
            <button
              onClick={() => setShowConfirm(true)}
              disabled={submitting}
              className="w-full py-3 bg-primary text-white rounded-lg font-semibold hover:bg-primary-hover transition-colors disabled:opacity-50"
            >
              {submitting ? 'Mengirim...' : 'Kumpulkan Ujian'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
