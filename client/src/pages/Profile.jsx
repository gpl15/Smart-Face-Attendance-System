import { useState } from 'react';
import { User, Lock, ScanFace, Save } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { updateUserApi, changePasswordApi } from '../services/api';
import FaceRegisterModal from '../components/FaceRegisterModal';

const Profile = () => {
  const { user, refreshUser } = useAuth();
  const [name, setName] = useState(user?.name || '');
  const [imageFile, setImageFile] = useState(null);
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileMsg, setProfileMsg] = useState('');

  const [pwForm, setPwForm] = useState({ currentPassword: '', newPassword: '' });
  const [savingPw, setSavingPw] = useState(false);
  const [pwMsg, setPwMsg] = useState('');
  const [pwError, setPwError] = useState('');

  const [faceModalOpen, setFaceModalOpen] = useState(false);

  const handleProfileSave = async (e) => {
    e.preventDefault();
    setSavingProfile(true);
    setProfileMsg('');
    try {
      const fd = new FormData();
      fd.append('name', name);
      if (imageFile) fd.append('profileImage', imageFile);
      await updateUserApi(user._id, fd);
      await refreshUser();
      setProfileMsg('Profile updated.');
    } finally {
      setSavingProfile(false);
    }
  };

  const handlePasswordSave = async (e) => {
    e.preventDefault();
    setSavingPw(true);
    setPwMsg('');
    setPwError('');
    try {
      await changePasswordApi(user._id, pwForm);
      setPwMsg('Password updated.');
      setPwForm({ currentPassword: '', newPassword: '' });
    } catch (err) {
      setPwError(err.response?.data?.message || 'Failed to update password');
    } finally {
      setSavingPw(false);
    }
  };

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h1 className="font-display text-2xl font-semibold">Profile</h1>
        <p className="text-sm text-graphite-900/60 dark:text-mist-50/60">Manage your account settings.</p>
      </div>

      <div className="glass rounded-2xl p-6">
        <h3 className="mb-4 flex items-center gap-2 font-display text-sm font-semibold">
          <User size={16} /> Account information
        </h3>
        {profileMsg && <p className="mb-3 text-sm text-scan-green">{profileMsg}</p>}
        <form onSubmit={handleProfileSave} className="space-y-4">
          <div>
            <label className="mb-1 block text-xs font-medium text-graphite-900/60 dark:text-mist-50/60">Name</label>
            <input value={name} onChange={(e) => setName(e.target.value)} className="input-field" />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-graphite-900/60 dark:text-mist-50/60">Email</label>
            <input value={user?.email || ''} disabled className="input-field opacity-60" />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-graphite-900/60 dark:text-mist-50/60">Profile image</label>
            <input type="file" accept="image/*" onChange={(e) => setImageFile(e.target.files[0])} className="input-field" />
          </div>
          <button type="submit" disabled={savingProfile} className="btn-primary disabled:opacity-60">
            <Save size={15} /> {savingProfile ? 'Saving…' : 'Save changes'}
          </button>
        </form>
      </div>

      <div className="glass rounded-2xl p-6">
        <h3 className="mb-4 flex items-center gap-2 font-display text-sm font-semibold">
          <ScanFace size={16} /> Face data
        </h3>
        <p className="mb-3 text-sm text-graphite-900/60 dark:text-mist-50/60">
          {user?.faceRegistered
            ? 'Your face is registered and used to mark your attendance automatically.'
            : "You haven't registered your face yet. Register it so the scanner can recognize you."}
        </p>
        <button onClick={() => setFaceModalOpen(true)} className="btn-secondary">
          {user?.faceRegistered ? 'Re-register face' : 'Register my face'}
        </button>
      </div>

      <div className="glass rounded-2xl p-6">
        <h3 className="mb-4 flex items-center gap-2 font-display text-sm font-semibold">
          <Lock size={16} /> Change password
        </h3>
        {pwMsg && <p className="mb-3 text-sm text-scan-green">{pwMsg}</p>}
        {pwError && <p className="mb-3 text-sm text-scan-red">{pwError}</p>}
        <form onSubmit={handlePasswordSave} className="space-y-4">
          <div>
            <label className="mb-1 block text-xs font-medium text-graphite-900/60 dark:text-mist-50/60">Current password</label>
            <input
              type="password"
              required
              value={pwForm.currentPassword}
              onChange={(e) => setPwForm((f) => ({ ...f, currentPassword: e.target.value }))}
              className="input-field"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-graphite-900/60 dark:text-mist-50/60">New password</label>
            <input
              type="password"
              required
              value={pwForm.newPassword}
              onChange={(e) => setPwForm((f) => ({ ...f, newPassword: e.target.value }))}
              className="input-field"
              placeholder="At least 6 characters"
            />
          </div>
          <button type="submit" disabled={savingPw} className="btn-primary disabled:opacity-60">
            {savingPw ? 'Updating…' : 'Update password'}
          </button>
        </form>
      </div>

      <FaceRegisterModal
        open={faceModalOpen}
        targetUser={user}
        onClose={() => setFaceModalOpen(false)}
        onRegistered={refreshUser}
      />
    </div>
  );
};

export default Profile;
