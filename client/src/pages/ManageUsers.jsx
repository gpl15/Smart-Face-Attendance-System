import { useEffect, useState } from 'react';
import { Plus, Search, Pencil, Trash2, ScanFace, CheckCircle2 } from 'lucide-react';
import { fetchUsers, deleteUserApi } from '../services/api';
import UserFormModal from '../components/UserFormModal';
import FaceRegisterModal from '../components/FaceRegisterModal';
import Loader from '../components/Loader';

const roleStyles = {
  admin: 'bg-scan-magenta/15 text-scan-magenta',
  teacher: 'bg-scan-blue/15 text-scan-blue',
  student: 'bg-scan-cyan/15 text-scan-blue dark:text-scan-cyan',
  employee: 'bg-scan-green/15 text-scan-green',
};

const ManageUsers = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [faceModalUser, setFaceModalUser] = useState(null);

  const load = async () => {
    setLoading(true);
    try {
      const data = await fetchUsers({ search, role: roleFilter });
      setUsers(data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const handle = setTimeout(load, 300);
    return () => clearTimeout(handle);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search, roleFilter]);

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this user? This cannot be undone.')) return;
    await deleteUserApi(id);
    setUsers((prev) => prev.filter((u) => u._id !== id));
  };

  const handleSaved = (saved) => {
    setUsers((prev) => {
      const exists = prev.some((u) => u._id === saved._id);
      return exists ? prev.map((u) => (u._id === saved._id ? saved : u)) : [saved, ...prev];
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-semibold">Manage Users</h1>
          <p className="text-sm text-graphite-900/60 dark:text-mist-50/60">
            Add students, employees, and teachers, and register their face data.
          </p>
        </div>
        <button
          onClick={() => {
            setEditingUser(null);
            setModalOpen(true);
          }}
          className="btn-primary"
        >
          <Plus size={16} /> Add user
        </button>
      </div>

      <div className="glass flex flex-col gap-3 rounded-2xl p-4 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-graphite-900/40 dark:text-mist-50/40" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, email, roll no…"
            className="input-field pl-9"
          />
        </div>
        <select value={roleFilter} onChange={(e) => setRoleFilter(e.target.value)} className="input-field sm:w-48">
          <option value="">All roles</option>
          <option value="student">Student</option>
          <option value="employee">Employee</option>
          <option value="teacher">Teacher</option>
          <option value="admin">Admin</option>
        </select>
      </div>

      {loading ? (
        <Loader />
      ) : (
        <div className="glass overflow-hidden rounded-2xl">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-graphite-900/10 dark:border-white/10 text-xs uppercase tracking-wide text-graphite-900/50 dark:text-mist-50/50">
                  <th className="px-4 py-3 font-medium">Name</th>
                  <th className="px-4 py-3 font-medium">Role</th>
                  <th className="px-4 py-3 font-medium">Department</th>
                  <th className="px-4 py-3 font-medium">Face data</th>
                  <th className="px-4 py-3 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u._id} className="border-b border-graphite-900/5 last:border-0 dark:border-white/5">
                    <td className="px-4 py-3">
                      <p className="font-medium">{u.name}</p>
                      <p className="text-xs text-graphite-900/50 dark:text-mist-50/50">{u.email}</p>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`badge capitalize ${roleStyles[u.role]}`}>{u.role}</span>
                    </td>
                    <td className="px-4 py-3 text-xs">{u.department || '—'}</td>
                    <td className="px-4 py-3">
                      {u.faceRegistered ? (
                        <span className="badge bg-scan-green/15 text-scan-green">
                          <CheckCircle2 size={12} /> Registered
                        </span>
                      ) : (
                        <span className="badge bg-graphite-900/5 dark:bg-white/10 text-graphite-900/50 dark:text-mist-50/50">
                          Not set
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex justify-end gap-1.5">
                        <button
                          onClick={() => setFaceModalUser(u)}
                          title="Register face"
                          className="rounded-lg p-1.5 text-scan-blue hover:bg-scan-blue/10 dark:text-scan-cyan"
                        >
                          <ScanFace size={16} />
                        </button>
                        <button
                          onClick={() => {
                            setEditingUser(u);
                            setModalOpen(true);
                          }}
                          title="Edit"
                          className="rounded-lg p-1.5 hover:bg-graphite-900/5 dark:hover:bg-white/10"
                        >
                          <Pencil size={16} />
                        </button>
                        <button
                          onClick={() => handleDelete(u._id)}
                          title="Delete"
                          className="rounded-lg p-1.5 text-scan-red hover:bg-scan-red/10"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {users.length === 0 && (
              <p className="px-4 py-10 text-center text-sm text-graphite-900/50 dark:text-mist-50/50">No users found.</p>
            )}
          </div>
        </div>
      )}

      <UserFormModal open={modalOpen} onClose={() => setModalOpen(false)} editingUser={editingUser} onSaved={handleSaved} />
      <FaceRegisterModal
        open={!!faceModalUser}
        targetUser={faceModalUser}
        onClose={() => setFaceModalUser(null)}
        onRegistered={() => load()}
      />
    </div>
  );
};

export default ManageUsers;
