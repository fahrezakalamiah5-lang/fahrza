import { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';
import { Trash2, UserCog } from 'lucide-react';
import type { UserProfile } from '../../store/auth';

export default function AdminUsers() {
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    setLoading(true);
    const { data } = await supabase.from('users').select('*').order('created_at', { ascending: false });
    if (data) setUsers(data as UserProfile[]);
    setLoading(false);
  };

  const handleUpdateRole = async (id: string, newRole: string) => {
    await supabase.from('users').update({ role: newRole }).eq('id', id);
    fetchUsers();
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm("Yakin hapus user ini? (Ini hanya menghapus dari tabel profile)")) return;
    await supabase.from('users').delete().eq('id', id);
    fetchUsers();
  };

  if (loading) return <div>Loading users...</div>;

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-6">
      <div className="flex justify-between items-center mb-5">
        <h2 className="m-0 text-lg font-semibold text-slate-900">Manajemen User</h2>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr>
              <th className="text-left px-4 py-3 bg-[#F8FAFC] text-slate-500 text-xs uppercase tracking-[0.05em] border-b border-slate-200 font-semibold">Nama Lengkap</th>
              <th className="text-left px-4 py-3 bg-[#F8FAFC] text-slate-500 text-xs uppercase tracking-[0.05em] border-b border-slate-200 font-semibold">Email</th>
              <th className="text-left px-4 py-3 bg-[#F8FAFC] text-slate-500 text-xs uppercase tracking-[0.05em] border-b border-slate-200 font-semibold">Role</th>
              <th className="text-right px-4 py-3 bg-[#F8FAFC] text-slate-500 text-xs uppercase tracking-[0.05em] border-b border-slate-200 font-semibold">Aksi</th>
            </tr>
          </thead>
          <tbody>
            {users.map(u => (
              <tr key={u.id}>
                <td className="px-4 py-4 border-b border-slate-100 text-slate-900 text-sm font-semibold">{u.name}</td>
                <td className="px-4 py-4 border-b border-slate-100 text-slate-900 text-sm">{u.email}</td>
                <td className="px-4 py-4 border-b border-slate-100 text-slate-900 text-sm">
                  <select 
                    value={u.role}
                    onChange={(e) => handleUpdateRole(u.id, e.target.value)}
                    className="border border-slate-200 rounded-md px-2 py-1 text-sm bg-slate-50 focus:outline-none focus:ring-1 focus:ring-primary"
                  >
                    <option value="siswa">Siswa</option>
                    <option value="guru">Guru</option>
                    <option value="admin">Admin</option>
                  </select>
                </td>
                <td className="px-4 py-4 border-b border-slate-100 text-sm text-right">
                  <button onClick={() => handleDelete(u.id)} className="text-red-600 hover:text-red-800 text-sm font-semibold">
                    Hapus
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
