'use client';
import { useState, useEffect } from 'react';
import { toast } from 'sonner';
import {
  useProfile,
  useUpdateProfile,
  useChangePassword,
  useResendEmailVerification,
  useSendPhoneOtp,
  useVerifyPhoneOtp,
} from '@/hooks/use-profile';
import { LoadingCard } from './shared/loading-card';
import type { User } from 'next-auth';

export function ProfileTab({ user: sessionUser }: { user: User | undefined }) {
  const { data: profile, isLoading } = useProfile();
  const updateProfile = useUpdateProfile();
  const changePassword = useChangePassword();

  const [fullName, setFullName] = useState('');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [phoneInput, setPhoneInput] = useState('');
  const [otpToken, setOtpToken] = useState('');
  const [showOtpModal, setShowOtpModal] = useState(false);

  const resendEmail = useResendEmailVerification();
  const sendOtp = useSendPhoneOtp();
  const verifyOtp = useVerifyPhoneOtp();

  // Properly sync state when profile loads using useEffect
  useEffect(() => {
    if (profile) {
      setFullName(profile.fullName || sessionUser?.name || '');
      if (profile.phoneNumber) setPhoneInput(profile.phoneNumber);
    }
  }, [profile, sessionUser?.name]);

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim()) return toast.error('El nombre no puede estar vacío');
    updateProfile.mutate({ fullName });
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentPassword) return toast.error('Ingresa tu contraseña actual');
    if (newPassword.length < 8) return toast.error('La nueva contraseña debe tener al menos 8 caracteres');
    if (newPassword !== confirmPassword) return toast.error('Las contraseñas no coinciden');

    changePassword.mutate(
      { currentPassword, newPassword },
      {
        onSuccess: () => {
          setCurrentPassword('');
          setNewPassword('');
          setConfirmPassword('');
        },
      }
    );
  };

  const handleSendOtp = () => {
    if (!phoneInput) return toast.error('Ingresa un número de celular');
    sendOtp.mutate(phoneInput, {
      onSuccess: () => setShowOtpModal(true),
    });
  };

  const handleVerifyOtp = () => {
    if (otpToken.length !== 6) return toast.error('El código debe tener 6 dígitos');
    verifyOtp.mutate(
      { phone: phoneInput, token: otpToken },
      { onSuccess: () => setShowOtpModal(false) }
    );
  };

  if (isLoading) return <LoadingCard />;

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start w-full">
      {/* Datos Personales */}
      <div className="bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-xl p-6 shadow-sm">
        <h3 className="text-lg font-bold text-[var(--text-primary)] mb-5">Perfil de Usuario</h3>
        <form onSubmit={handleUpdateProfile} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-[var(--text-primary)] mb-1">Nombre completo</label>
            <input
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full px-4 py-2.5 bg-[var(--bg-input)] border border-[var(--border-default)] rounded-lg text-sm text-[var(--text-primary)] outline-none focus:border-[var(--brand-500)]"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-[var(--text-primary)] mb-1">Correo electrónico</label>
            <input
              type="text"
              value={profile?.email || sessionUser?.email || ''}
              disabled
              className="w-full px-4 py-2.5 bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-lg text-sm text-[var(--text-secondary)] cursor-not-allowed opacity-70"
            />
            <p className="text-[10px] text-[var(--text-muted)] mt-1">El correo electrónico no se puede cambiar.</p>
          </div>
          <div>
            <label className="block text-sm font-medium text-[var(--text-primary)] mb-1">Rol</label>
            <input
              type="text"
              value={profile?.role || (sessionUser as User & { role?: string })?.role || ''}
              disabled
              className="w-full px-4 py-2.5 bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-lg text-sm text-[var(--text-secondary)] cursor-not-allowed opacity-70"
            />
          </div>
          <button
            type="submit"
            disabled={updateProfile.isPending || fullName === profile?.fullName}
            className="w-full mt-2 px-4 py-2.5 bg-[var(--brand-600)] hover:bg-[var(--brand-500)] text-white text-sm rounded-lg font-medium transition-colors disabled:opacity-50 shadow-md"
          >
            {updateProfile.isPending ? 'Guardando...' : 'Guardar cambios'}
          </button>
        </form>

        {/* Verificaciones */}
        <div className="mt-8 pt-6 border-t border-[var(--border-subtle)]">
          <h4 className="text-sm font-bold text-[var(--text-primary)] mb-4">Verificaciones de Seguridad</h4>
          
          <div className="space-y-4">
            {/* Email Verification */}
            <div className="flex items-center justify-between p-3 rounded-lg border border-[var(--border-default)] bg-[var(--bg-surface)]">
              <div>
                <div className="text-sm font-medium text-[var(--text-primary)]">Correo electrónico</div>
                <div className="text-xs text-[var(--text-muted)]">{profile?.email}</div>
              </div>
              {profile?.emailVerified ? (
                <span className="px-2 py-1 text-[10px] font-bold bg-emerald-500/15 text-emerald-500 rounded border border-emerald-500/30">
                  Verificado
                </span>
              ) : (
                <button
                  onClick={() => resendEmail.mutate()}
                  disabled={resendEmail.isPending}
                  className="px-3 py-1.5 text-xs font-medium bg-[var(--bg-hover)] hover:bg-[var(--border-default)] rounded text-[var(--text-primary)] transition-colors disabled:opacity-50"
                >
                  {resendEmail.isPending ? 'Enviando...' : 'Reenviar confirmación'}
                </button>
              )}
            </div>

            {/* Phone Verification */}
            <div className="p-3 rounded-lg border border-[var(--border-default)] bg-[var(--bg-surface)] space-y-3">
              <div className="flex items-center justify-between">
                <label className="text-sm font-medium text-[var(--text-primary)]">Celular</label>
                {profile?.phoneVerified && (
                  <span className="px-2 py-1 text-[10px] font-bold bg-emerald-500/15 text-emerald-500 rounded border border-emerald-500/30">
                    Verificado
                  </span>
                )}
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="+573001234567"
                  value={phoneInput}
                  onChange={(e) => setPhoneInput(e.target.value)}
                  disabled={profile?.phoneVerified}
                  className="flex-1 px-3 py-2 bg-[var(--bg-input)] border border-[var(--border-default)] rounded-lg text-sm text-[var(--text-primary)] outline-none focus:border-[var(--brand-500)] disabled:opacity-70 disabled:cursor-not-allowed"
                />
                {!profile?.phoneVerified && (
                  <button
                    onClick={handleSendOtp}
                    disabled={sendOtp.isPending || !phoneInput}
                    className="px-4 py-2 bg-[var(--brand-600)] hover:bg-[var(--brand-500)] text-white text-sm rounded-lg font-medium transition-colors disabled:opacity-50"
                  >
                    Verificar
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Cambiar Contraseña */}
      <div className="bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-xl p-6 shadow-sm">
        <h3 className="text-lg font-bold text-[var(--text-primary)] mb-5">Cambiar Contraseña</h3>
        <form onSubmit={handleChangePassword} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-[var(--text-primary)] mb-1">Contraseña actual</label>
            <input
              type="password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              className="w-full px-4 py-2.5 bg-[var(--bg-input)] border border-[var(--border-default)] rounded-lg text-sm text-[var(--text-primary)] outline-none focus:border-[var(--brand-500)]"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-[var(--text-primary)] mb-1">Nueva contraseña</label>
            <input
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="w-full px-4 py-2.5 bg-[var(--bg-input)] border border-[var(--border-default)] rounded-lg text-sm text-[var(--text-primary)] outline-none focus:border-[var(--brand-500)]"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-[var(--text-primary)] mb-1">Confirmar nueva contraseña</label>
            <input
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="w-full px-4 py-2.5 bg-[var(--bg-input)] border border-[var(--border-default)] rounded-lg text-sm text-[var(--text-primary)] outline-none focus:border-[var(--brand-500)]"
            />
          </div>
          <button
            type="submit"
            disabled={changePassword.isPending || !currentPassword || !newPassword || !confirmPassword}
            className="w-full mt-2 px-4 py-2.5 bg-[var(--bg-surface)] hover:bg-[var(--bg-hover)] border border-[var(--border-default)] text-[var(--text-primary)] text-sm rounded-lg font-medium transition-colors disabled:opacity-50 shadow-sm"
          >
            {changePassword.isPending ? 'Actualizando...' : 'Actualizar contraseña'}
          </button>
        </form>
      </div>

      {/* OTP Modal */}
      {showOtpModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm animate-fade-in">
          <div className="bg-[var(--bg-card)] border border-[var(--border-default)] rounded-2xl shadow-2xl w-full max-w-sm mx-4 p-6">
            <h3 className="text-lg font-bold text-[var(--text-primary)] mb-2">Verificar celular</h3>
            <p className="text-sm text-[var(--text-muted)] mb-6">
              Ingresa el código de 6 dígitos que enviamos por SMS al <strong>{phoneInput}</strong>.
            </p>
            <div className="space-y-4">
              <input
                type="text"
                maxLength={6}
                value={otpToken}
                onChange={(e) => setOtpToken(e.target.value.replace(/\D/g, ''))}
                placeholder="000000"
                className="w-full px-4 py-3 text-center tracking-widest text-2xl font-mono bg-[var(--bg-input)] border border-[var(--border-default)] rounded-lg text-[var(--text-primary)] outline-none focus:border-[var(--brand-500)]"
                autoFocus
              />
              <div className="flex gap-3 pt-2">
                <button
                  onClick={() => setShowOtpModal(false)}
                  className="flex-1 px-4 py-2.5 bg-[var(--bg-surface)] hover:bg-[var(--bg-hover)] border border-[var(--border-default)] text-[var(--text-secondary)] text-sm rounded-lg font-medium transition-colors"
                >
                  Cancelar
                </button>
                <button
                  onClick={handleVerifyOtp}
                  disabled={verifyOtp.isPending || otpToken.length !== 6}
                  className="flex-1 px-4 py-2.5 bg-[var(--brand-600)] hover:bg-[var(--brand-500)] text-white text-sm rounded-lg font-medium transition-colors disabled:opacity-50 shadow-md"
                >
                  {verifyOtp.isPending ? 'Validando...' : 'Confirmar'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
