import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useAuthStore } from './store/auth';
import { useEffect } from 'react';

// Layout & Pages
import MainLayout from './components/MainLayout';
import Landing from './pages/Landing';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';

import AdminUsers from './pages/admin/AdminUsers';
import AdminExams from './pages/admin/AdminExams';
import AdminBankSoal from './pages/admin/AdminBankSoal';
import AdminResults from './pages/admin/AdminResults';

import GuruBankSoal from './pages/guru/GuruBankSoal';
import GuruExams from './pages/guru/GuruExams';

import SiswaExams from './pages/siswa/SiswaExams';
import SiswaResults from './pages/siswa/SiswaResults';
import ExamPlayer from './pages/siswa/ExamPlayer';

export default function App() {
  const { initialize, isLoading } = useAuthStore();

  useEffect(() => {
    initialize();
  }, [initialize]);

  if (isLoading) {
    return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
  }

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/login" element={<Login />} />
        
        {/* Protected Dashboard Area */}
        <Route path="/app" element={<MainLayout />}>
          <Route index element={<Dashboard />} />
          
          {/* Admin Routes */}
          <Route path="admin/users" element={<AdminUsers />} />
          <Route path="admin/bank-soal" element={<AdminBankSoal />} />
          <Route path="admin/exams" element={<AdminExams />} />
          <Route path="admin/results" element={<AdminResults />} />
          
          {/* Guru Routes */}
          <Route path="guru/bank-soal" element={<GuruBankSoal />} />
          <Route path="guru/exams" element={<GuruExams />} />
          
          {/* Siswa Routes */}
          <Route path="siswa/exams" element={<SiswaExams />} />
          <Route path="siswa/exams/:id" element={<ExamPlayer />} />
          <Route path="siswa/results" element={<SiswaResults />} />
        </Route>
        
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
