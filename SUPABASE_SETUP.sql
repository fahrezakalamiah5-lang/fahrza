-- Jalankan script ini di SQL Editor Supabase Anda
-- CATATAN: Script ini akan mereset data Anda jika Anda menjalankan DROP (diberi komentar di bawah).
-- Jika Anda mengalami error "already exists", blok DROP di bawah ini bisa dihapus komentarnya (dijalankan sekali).

/*
DROP TABLE IF EXISTS public.results CASCADE;
DROP TABLE IF EXISTS public.answers CASCADE;
DROP TABLE IF EXISTS public.exam_questions CASCADE;
DROP TABLE IF EXISTS public.exams CASCADE;
DROP TABLE IF EXISTS public.questions CASCADE;
DROP TABLE IF EXISTS public.users CASCADE;
DROP TYPE IF EXISTS user_role CASCADE;
*/

-- 1. Create Custom Types for Role
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'user_role' AND typnamespace = (SELECT oid FROM pg_namespace WHERE nspname = 'public')) THEN
    CREATE TYPE public.user_role AS ENUM ('admin', 'guru', 'siswa');
  END IF;
END$$;

-- 2. Create Users Table (Extends Supabase Auth)
CREATE TABLE IF NOT EXISTS public.users (
  id UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
  email TEXT,
  name TEXT NOT NULL,
  role public.user_role NOT NULL DEFAULT 'siswa',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Fungsi pembantu untuk role check agar tidak rekursif
-- Menggunakan SECURITY DEFINER agar bypass RLS saat mengecek role
CREATE OR REPLACE FUNCTION public.check_is_admin()
RETURNS boolean AS $$
BEGIN
  RETURN (SELECT role FROM public.users WHERE id = auth.uid()) = 'admin';
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

CREATE OR REPLACE FUNCTION public.check_is_guru_or_admin()
RETURNS boolean AS $$
DECLARE
  my_role public.user_role;
BEGIN
  SELECT role INTO my_role FROM public.users WHERE id = auth.uid();
  RETURN my_role IN ('guru', 'admin');
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

-- Mengaktifkan RLS
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;

-- Policy untuk users: 
-- 1. Semua user yang login bisa melihat profil dasar (penting untuk join/check)
DROP POLICY IF EXISTS "Users are viewable by all logged in users." ON public.users;
CREATE POLICY "Users are viewable by all logged in users." ON public.users
  FOR SELECT USING (auth.uid() IS NOT NULL);

-- 2. User hanya bisa mengupdate dirinya sendiri
DROP POLICY IF EXISTS "Users can update their own profile." ON public.users;
CREATE POLICY "Users can update their own profile." ON public.users
  FOR UPDATE USING (auth.uid() = id);

-- 3. Admin bisa mengelola semua (menggunakan bypass dengan security definer jika perlu, tapi policy ini cukup)
DROP POLICY IF EXISTS "Admin bisa mengelola semua user." ON public.users;
CREATE POLICY "Admin bisa mengelola semua user." ON public.users
  FOR ALL USING ( (SELECT role FROM public.users WHERE id = auth.uid()) = 'admin' );

-- 3. Create Questions Table
CREATE TABLE IF NOT EXISTS public.questions (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  question TEXT NOT NULL,
  option_a TEXT NOT NULL,
  option_b TEXT NOT NULL,
  option_c TEXT NOT NULL,
  option_d TEXT NOT NULL,
  correct_answer CHAR(1) NOT NULL CHECK (correct_answer IN ('A', 'B', 'C', 'D')),
  created_by UUID REFERENCES public.users(id) ON DELETE SET NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

ALTER TABLE public.questions ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Questions viewable by all logged in users." ON public.questions;
CREATE POLICY "Questions viewable by all logged in users." ON public.questions
  FOR SELECT USING (auth.uid() IS NOT NULL);
DROP POLICY IF EXISTS "Guru and Admin can manage questions." ON public.questions;
CREATE POLICY "Guru and Admin can manage questions." ON public.questions
  FOR ALL USING (public.check_is_guru_or_admin());

-- 4. Create Exams Table
CREATE TABLE IF NOT EXISTS public.exams (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT NOT NULL,
  duration INTEGER NOT NULL, -- dalam menit
  created_by UUID REFERENCES public.users(id) ON DELETE SET NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
  status TEXT DEFAULT 'draft' CHECK (status IN ('draft', 'published', 'completed'))
);

ALTER TABLE public.exams ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Exams viewable by all." ON public.exams;
CREATE POLICY "Exams viewable by all." ON public.exams FOR SELECT USING (auth.uid() IS NOT NULL);
DROP POLICY IF EXISTS "Guru and Admin can manage exams." ON public.exams;
CREATE POLICY "Guru and Admin can manage exams." ON public.exams
  FOR ALL USING (public.check_is_guru_or_admin());

-- 5. Create Exam Questions Relation (Many to Many)
CREATE TABLE IF NOT EXISTS public.exam_questions (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  exam_id UUID REFERENCES public.exams(id) ON DELETE CASCADE,
  question_id UUID REFERENCES public.questions(id) ON DELETE CASCADE,
  order_num INTEGER NOT NULL DEFAULT 0,
  UNIQUE(exam_id, question_id)
);

ALTER TABLE public.exam_questions ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Exam questions viewable by all." ON public.exam_questions;
CREATE POLICY "Exam questions viewable by all." ON public.exam_questions FOR SELECT USING (auth.uid() IS NOT NULL);
DROP POLICY IF EXISTS "Guru and Admin can manage exam_questions." ON public.exam_questions;
CREATE POLICY "Guru and Admin can manage exam_questions." ON public.exam_questions
  FOR ALL USING (public.check_is_guru_or_admin());

-- 6. Create Answers Table
CREATE TABLE IF NOT EXISTS public.answers (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES public.users(id) ON DELETE CASCADE,
  exam_id UUID REFERENCES public.exams(id) ON DELETE CASCADE,
  question_id UUID REFERENCES public.questions(id) ON DELETE CASCADE,
  answer CHAR(1) CHECK (answer IN ('A', 'B', 'C', 'D')),
  UNIQUE(user_id, exam_id, question_id)
);

ALTER TABLE public.answers ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can insert their own answers" ON public.answers
  FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update their own answers" ON public.answers
  FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can see their own answers" ON public.answers
  FOR SELECT USING (auth.uid() = user_id);

-- 7. Create Results Table
CREATE TABLE IF NOT EXISTS public.results (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES public.users(id) ON DELETE CASCADE,
  exam_id UUID REFERENCES public.exams(id) ON DELETE CASCADE,
  score NUMERIC(5,2) NOT NULL,
  finished_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
  UNIQUE(user_id, exam_id)
);

ALTER TABLE public.results ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Users can see their own results" ON public.results;
CREATE POLICY "Users can see their own results" ON public.results
  FOR SELECT USING (auth.uid() = user_id OR public.check_is_guru_or_admin());

DROP POLICY IF EXISTS "Users can insert their own results" ON public.results;
CREATE POLICY "Users can insert their own results" ON public.results
  FOR INSERT WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can update their own results" ON public.results;
CREATE POLICY "Users can update their own results" ON public.results
  FOR UPDATE USING (auth.uid() = user_id);

-- Trigger untuk insert otomatis ke tabel public.users saat ada user baru di auth.users signUp
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger AS $$
DECLARE
  assigned_role public.user_role;
  is_empty boolean;
BEGIN
  -- Cek apakah tabel users masih kosong (untuk user pertama otomatis admin)
  SELECT NOT EXISTS (SELECT 1 FROM public.users LIMIT 1) INTO is_empty;
  
  IF is_empty THEN
    assigned_role := 'admin'::public.user_role;
  ELSE
    assigned_role := 'siswa'::public.user_role;
  END IF;

  INSERT INTO public.users (id, email, name, role)
  VALUES (
    new.id, 
    new.email, 
    COALESCE(new.raw_user_meta_data->>'name', split_part(COALESCE(new.email, 'User@email.com'), '@', 1)),
    assigned_role
  );
  RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

-- Drop trigger jika sudah ada sebelumnya untuk mencegah duplikasi
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE PROCEDURE public.handle_new_user();

