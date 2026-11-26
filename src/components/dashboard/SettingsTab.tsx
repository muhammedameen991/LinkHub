import React, { useEffect, useState } from 'react';
import { Check, KeyRound, Laptop, ShieldAlert, Trash2 } from 'lucide-react';
import { apiRequest, ApiError } from '../../lib/api';
import type { SessionInfo, UserProfile } from '../../shared/types';

interface SettingsTabProps {
  profile: UserProfile;
  onProfileUpdated: (profile: UserProfile) => void;
  onAccountDeleted: () => void;
}

export function SettingsTab({
  profile,
  onProfileUpdated,
  onAccountDeleted,
}: SettingsTabProps) {
  const [username, setUsername] = useState(profile.username);
  const [email, setEmail] = useState(profile.email || '');
  const [savingAccount, setSavingAccount] = useState(false);
  const [accountMsg, setAccountMsg] = useState('');
  const [accountErr, setAccountErr] = useState('');

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [savingPass, setSavingPass] = useState(false);
  const [passMsg, setPassMsg] = useState('');
  const [passErr, setPassErr] = useState('');

  const [sessions, setSessions] = useState<SessionInfo[]>([]);
  const [loadingSessions, setLoadingSessions] = useState(true);

  const [deletePassword, setDeletePassword] = useState('');
  const [deleteErr, setDeleteErr] = useState('');
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    apiRequest<{ sessions: SessionInfo[] }>('/api/auth/sessions')
      .then((res) => setSessions(res.sessions))
      .catch(() => setSessions([]))
      .finally(() => setLoadingSessions(false));
  }, []);

  const handleSaveAccount = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingAccount(true);
    setAccountMsg('');
    setAccountErr('');
    try {
      const res = await apiRequest<{ profile: UserProfile }>('/api/profile', {
        method: 'PATCH',
        body: {
          username: username.trim().toLowerCase(),
          email: email.trim().toLowerCase(),
        },
      });
      onProfileUpdated(res.profile);
      setAccountMsg('Account details updated.');
    } catch (err) {
      setAccountErr(err instanceof ApiError ? err.message : 'Update failed.');
    } finally {
      setSavingAccount(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingPass(true);
    setPassMsg('');
    setPassErr('');
    try {
      await apiRequest('/api/auth/password', {
        method: 'POST',
        body: { currentPassword, newPassword },
      });
      setCurrentPassword('');
      setNewPassword('');
      setPassMsg('Password changed successfully.');
    } catch (err) {
      setPassErr(err instanceof ApiError ? err.message : 'Failed to update password.');
    } finally {
      setSavingPass(false);
    }
  };

  const handleRevokeSession = async (id: string) => {
    try {
      await apiRequest(`/api/auth/sessions/${id}`, { method: 'DELETE' });
      setSessions((prev) => prev.filter((s) => s.id !== id));
    } catch {
      // Ignore error
    }
  };

  const handleDeleteAccount = async (e: React.FormEvent) => {
    e.preventDefault();
    setDeleteErr('');
    setDeleting(true);
    try {
      await apiRequest('/api/auth/account', {
        method: 'DELETE',
        body: { password: deletePassword },
      });
      onAccountDeleted();
    } catch (err) {
      setDeleteErr(err instanceof ApiError ? err.message : 'Failed to delete account.');
      setDeleting(false);
    }
  };

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h2
          className="text-xl font-bold text-[#8C6239] dark:text-[#E2C16B]"
          style={{ fontFamily: `'Cinzel', Georgia, serif` }}
        >
          Account & Security Settings
        </h2>
        <p className="text-xs text-[#5E4E38] dark:text-[#A79578] mt-1">
          Manage your handle, email address, password, and active browser sessions.
        </p>
      </div>

      {/* Username & Email */}
      <form
        onSubmit={handleSaveAccount}
        className="p-6 rounded-xl bg-[#EFE4CC] dark:bg-[#171512] temple-border-gold space-y-4"
      >
        <h3 className="text-sm font-semibold">Identity & Handle</h3>
        {accountErr && <p className="text-xs text-red-500">{accountErr}</p>}
        {accountMsg && <p className="text-xs text-emerald-500">{accountMsg}</p>}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs text-[#5E4E38] dark:text-[#A79578] mb-1">
              Username
            </label>
            <input
              type="text"
              required
              minLength={3}
              maxLength={24}
              value={username}
              onChange={(e) => setUsername(e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, ''))}
              className="w-full px-3 py-2 rounded-lg text-sm font-mono bg-[#F6EEDB] dark:bg-[#0C0B09] border border-[#8C6239]/25 dark:border-[#C9A44C]/25"
            />
          </div>
          <div>
            <label className="block text-xs text-[#5E4E38] dark:text-[#A79578] mb-1">
              Email Address
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-3 py-2 rounded-lg text-sm bg-[#F6EEDB] dark:bg-[#0C0B09] border border-[#8C6239]/25 dark:border-[#C9A44C]/25"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={savingAccount}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold bg-[#C9A44C] text-[#0C0B09] hover:bg-[#E2C16B] cursor-pointer"
        >
          <Check className="w-3.5 h-3.5" />
          <span>{savingAccount ? 'Saving...' : 'Save Identity'}</span>
        </button>
      </form>

      {/* Password Change */}
      <form
        onSubmit={handleChangePassword}
        className="p-6 rounded-xl bg-[#EFE4CC] dark:bg-[#171512] temple-border-gold space-y-4"
      >
        <div className="flex items-center gap-2">
          <KeyRound className="w-4 h-4 text-[#C9A44C]" />
          <h3 className="text-sm font-semibold">Change Password</h3>
        </div>
        {passErr && <p className="text-xs text-red-500">{passErr}</p>}
        {passMsg && <p className="text-xs text-emerald-500">{passMsg}</p>}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs text-[#5E4E38] dark:text-[#A79578] mb-1">
              Current Password
            </label>
            <input
              type="password"
              required
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              className="w-full px-3 py-2 rounded-lg text-sm bg-[#F6EEDB] dark:bg-[#0C0B09] border border-[#8C6239]/25 dark:border-[#C9A44C]/25"
            />
          </div>
          <div>
            <label className="block text-xs text-[#5E4E38] dark:text-[#A79578] mb-1">
              New Password (min 8 chars)
            </label>
            <input
              type="password"
              required
              minLength={8}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="w-full px-3 py-2 rounded-lg text-sm bg-[#F6EEDB] dark:bg-[#0C0B09] border border-[#8C6239]/25 dark:border-[#C9A44C]/25"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={savingPass}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold bg-[#C9A44C] text-[#0C0B09] hover:bg-[#E2C16B] cursor-pointer"
        >
          <span>{savingPass ? 'Updating...' : 'Update Password'}</span>
        </button>
      </form>

      {/* Active Sessions */}
      <div className="p-6 rounded-xl bg-[#EFE4CC] dark:bg-[#171512] temple-border-gold space-y-4">
        <div className="flex items-center gap-2">
          <Laptop className="w-4 h-4 text-[#C9A44C]" />
          <h3 className="text-sm font-semibold">Active Sessions</h3>
        </div>
        {loadingSessions ? (
          <p className="text-xs text-[#5E4E38] dark:text-[#A79578]">Loading sessions...</p>
        ) : sessions.length === 0 ? (
          <p className="text-xs text-[#5E4E38] dark:text-[#A79578]">No active sessions found.</p>
        ) : (
          <div className="space-y-2.5">
            {sessions.map((s) => (
              <div
                key={s.id}
                className="p-3 rounded-lg bg-[#F6EEDB] dark:bg-[#0C0B09] border border-[#8C6239]/20 dark:border-[#C9A44C]/20 flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <div className="text-xs font-medium truncate">
                    {s.userAgent} {s.current ? '· Current session' : ''}
                  </div>
                  <div className="text-[11px] font-mono text-[#5E4E38] dark:text-[#A79578]">
                    Signed in {new Date(s.createdAt).toLocaleDateString()}
                  </div>
                </div>
                {!s.current && (
                  <button
                    type="button"
                    onClick={() => handleRevokeSession(s.id)}
                    className="px-3 py-1 rounded text-xs text-red-500 hover:bg-red-500/10 cursor-pointer shrink-0"
                  >
                    Revoke
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Delete Account */}
      <form
        onSubmit={handleDeleteAccount}
        className="p-6 rounded-xl bg-red-950/15 border border-red-500/30 space-y-3"
      >
        <div className="flex items-center gap-2 text-red-600 dark:text-red-400">
          <ShieldAlert className="w-4 h-4" />
          <h3 className="text-sm font-semibold">Delete Account</h3>
        </div>
        <p className="text-xs text-[#5E4E38] dark:text-[#A79578]">
          Permanently remove your profile, links, and analytics history. Enter your password to confirm.
        </p>
        {deleteErr && <p className="text-xs text-red-500">{deleteErr}</p>}
        <div className="flex flex-col sm:flex-row gap-3">
          <input
            type="password"
            required
            value={deletePassword}
            onChange={(e) => setDeletePassword(e.target.value)}
            placeholder="Confirm password"
            className="flex-1 px-3 py-2 rounded-lg text-sm bg-[#F6EEDB] dark:bg-[#0C0B09] border border-red-500/35"
          />
          <button
            type="submit"
            disabled={deleting}
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold bg-red-600 text-white hover:bg-red-700 cursor-pointer whitespace-nowrap"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>{deleting ? 'Deleting...' : 'Delete Account'}</span>
          </button>
        </div>
      </form>
    </div>
  );
}
