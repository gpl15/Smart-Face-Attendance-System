import { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import { createUserApi, updateUserApi } from '../services/api';

const emptyForm = { name: '', email: '', password: '', role: 'student', department: '', rollNumber: '' };

const UserFormModal = ({ open, onClose, editingUser, onSaved }) => {
  const [form, setForm] = useState(emptyForm);
  const [imageFile, setImageFile] = useState(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (editingUser) {
      setForm({
        name: editingUser.name || '',
        email: editingUser.email || '',
        password: '',
        role: editingUser.role || 'student',
        department: editingUser.department || '',
        rollNumber: editingUser.rollNumber || '',
      });
    } else {
      setForm(emptyForm);
    }
    setImageFile(null);
    setError('');
  }, [editingUser, open]);

  if (!open) return null;

  const handleChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      if (editingUser) {
        const fd = new FormData();
        fd.append('name', form.name);
        fd.append('department', form.department);
        fd.append('rollNumber', form.rollNumber);
        fd.append('role', form.role);
        if (imageFile) fd.append('profileImage', imageFile);
        const updated = await updateUserApi(editingUser._id, fd);
        onSaved(updated);
      } else {
        const created = await createUserApi(form);
        onSaved(created);
      }
      onClose();
    } catch (err) {
      setError(err.response?.data?.message || 'Something went wrong');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm">
      <div className="w-full max-w-lg rounded-2xl glass p-6 animate-popIn">
        <div className="mb-5 flex items-center justify-between">
          <h3 className="font-display text-lg font-semibold">{editingUser ? 'Edit user' : 'Add new user'}</h3>
          <button onClick={onClose} className="rounded-lg p-1.5 hover:bg-graphite-900/5 dark:hover:bg-white/10">
            <X size={18} />
          </button>
        </div>

        {error && <div className="mb-4 rounded-lg bg-scan-red/10 px-3.5 py-2.5 text-sm text-scan-red">{error}</div>}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-1 block text-xs font-medium text-graphite-900/60 dark:text-mist-50/60">Name</label>
            <input name="name" value={form.name} onChange={handleChange} className="input-field" required />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-graphite-900/60 dark:text-mist-50/60">Email</label>
            <input
              type="email"
              name="email"
              value={form.email}
              onChange={handleChange}
              className="input-field"
              disabled={!!editingUser}
              required
            />
          </div>

          {!editingUser && (
            <div>
              <label className="mb-1 block text-xs font-medium text-graphite-900/60 dark:text-mist-50/60">
                Temporary password
              </label>
              <input
                type="password"
                name="password"
                value={form.password}
                onChange={handleChange}
                className="input-field"
                placeholder="At least 6 characters"
                required
              />
            </div>
          )}

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-medium text-graphite-900/60 dark:text-mist-50/60">Role</label>
              <select name="role" value={form.role} onChange={handleChange} className="input-field">
                <option value="student">Student</option>
                <option value="employee">Employee</option>
                <option value="teacher">Teacher</option>
                <option value="admin">Admin</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-graphite-900/60 dark:text-mist-50/60">
                Roll no. / ID
              </label>
              <input name="rollNumber" value={form.rollNumber} onChange={handleChange} className="input-field" />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-graphite-900/60 dark:text-mist-50/60">
              Department / Class
            </label>
            <input name="department" value={form.department} onChange={handleChange} className="input-field" />
          </div>

          {editingUser && (
            <div>
              <label className="mb-1 block text-xs font-medium text-graphite-900/60 dark:text-mist-50/60">
                Profile image
              </label>
              <input
                type="file"
                accept="image/*"
                onChange={(e) => setImageFile(e.target.files[0])}
                className="input-field"
              />
            </div>
          )}

          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={onClose} className="btn-secondary">
              Cancel
            </button>
            <button type="submit" disabled={saving} className="btn-primary disabled:opacity-60">
              {saving ? 'Saving…' : editingUser ? 'Save changes' : 'Add user'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default UserFormModal;
