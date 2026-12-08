import { MobileOtpField } from '../../components/MobileOtpField';
import type { MobileOtpChallenge } from '../../services/authService';
import toast from 'react-hot-toast';
import { isAxiosError } from 'axios';
import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { KeyRound, X } from 'lucide-react';
import { Input } from '../../components/Input';
import { Button } from '../../components/Button';
import { login, reset } from '../../store/authSlice';
import type { AppDispatch, RootState } from '../../store';
import authService from '../../services/authService';

export const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [formError, setFormError] = useState<string>('');
  const [forgotOpen, setForgotOpen] = useState(false);
  const [forgotStep, setForgotStep] = useState<'email' | 'otp' | 'password'>('email');
  const [forgotEmail, setForgotEmail] = useState('');
  const [resetOtp, setResetOtp] = useState('');
  const [resetToken, setResetToken] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [resetError, setResetError] = useState('');
  const [resetNotice, setResetNotice] = useState('');
  const [isResetLoading, setIsResetLoading] = useState(false);

  const navigate = useNavigate();
  const dispatch = useDispatch<AppDispatch>();

  const { user, isLoading } = useSelector((state: RootState) => state.auth);
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || user) return;
    dialog.showModal();
    return () => dialog.close();
  }, [user]);

  useEffect(() => {
    if (!user) return;
    const registrationStep = user.caPortfolio?.registrationStep;
    const destination = user.role === 'candidate'
      ? (registrationStep === 2 || registrationStep === 3
        ? '/register'
        : user.isReturningCandidate ? '/candidate/openings' : '/candidate/dashboard')
      : user.role === 'employer' ? '/employer/dashboard'
      : user.role === 'admin' || user.role === 'employee' ? '/admin/dashboard'
      : '/';
    dispatch(reset());
    navigate(destination, { replace: true });
  }, [user, navigate, dispatch]);

  const [fieldErrors, setFieldErrors] = useState<{ [key: string]: string }>({});

  const [mobileOtp, setMobileOtp] = useState<MobileOtpChallenge>();
  const [mobileOtpCode, setMobileOtpCode] = useState('');

  const submitLogin = async (resend = false) => {
    if (isLoading) return;
    if (mobileOtp && !resend && mobileOtpCode.length !== 6) {
      setFormError('Enter the 6-digit OTP sent to your mobile number.');
      return;
    }

    setFormError('');
    const result = await dispatch(login({
      email: email.trim(),
      password,
      ...(mobileOtp && !resend && { otpChallenge: mobileOtp.challenge, otpCode: mobileOtpCode }),
    }));
    if (login.rejected.match(result)) {
      setFormError((result.payload as string) || 'Could not log in. Please try again.');
    } else if (login.fulfilled.match(result) && result.payload.otpRequired === true) {
      setMobileOtp(result.payload as MobileOtpChallenge);
      setMobileOtpCode('');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isLoading) return;
    setFormError('');
    const newErrors: { [key: string]: string } = {};

    if (!email.trim()) {
      newErrors.email = 'Please fill this field: Email address';
    }
    if (!password) {
      newErrors.password = 'Please fill this field: Password';
    }

    if (Object.keys(newErrors).length > 0) {
      setFieldErrors(newErrors);
      return;
    }

    setFieldErrors({});
    await submitLogin();
  };

  const closeForgotPassword = () => {
    setForgotOpen(false);
    setForgotStep('email');
    setForgotEmail('');
    setResetOtp('');
    setResetToken('');
    setNewPassword('');
    setConfirmPassword('');
    setResetError('');
    setResetNotice('');
  };

  const handleForgotPassword = (e: React.MouseEvent) => {
    e.preventDefault();
    setMobileOtp(undefined);
    setMobileOtpCode('');
    setForgotEmail(email.trim());
    setForgotStep('email');
    setResetError('');
    setResetNotice('');
    setForgotOpen(true);
  };

  const sendPasswordResetCode = async () => {
    const trimmedEmail = forgotEmail.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setResetError('Please enter a valid email address.');
      return;
    }

    setIsResetLoading(true);
    setResetError('');
    try {
      const response = await authService.requestPasswordResetOtp(trimmedEmail);
      setForgotEmail(trimmedEmail);
      setForgotStep('otp');
      setResetOtp('');
      setResetNotice(response.message);
    } catch (error) {
      const message = isAxiosError<{ message?: string }>(error)
        ? error.response?.data?.message
        : undefined;
      setResetError(message || 'Unable to send a verification code. Please try again.');
    } finally {
      setIsResetLoading(false);
    }
  };

  const verifyPasswordResetCode = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!/^\d{4}$/.test(resetOtp)) {
      setResetError('Enter the 4-digit verification code from your email.');
      return;
    }

    setIsResetLoading(true);
    setResetError('');
    try {
      const response = await authService.verifyPasswordResetOtp(forgotEmail, resetOtp);
      setResetToken(response.resetToken);
      setForgotStep('password');
      setResetNotice('Code verified. Choose a new password for your account.');
    } catch (error) {
      const message = isAxiosError<{ message?: string }>(error)
        ? error.response?.data?.message
        : undefined;
      setResetError(message || 'Unable to verify this code. Please try again.');
    } finally {
      setIsResetLoading(false);
    }
  };

  const submitNewPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword.length < 6) {
      setResetError('Password must be at least 6 characters long.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setResetError('Passwords do not match.');
      return;
    }

    setIsResetLoading(true);
    setResetError('');
    try {
      const response = await authService.resetPassword(forgotEmail, resetToken, newPassword);
      setEmail(forgotEmail);
      setPassword('');
      closeForgotPassword();
      toast.success(response.message);
    } catch (error) {
      const message = isAxiosError<{ message?: string }>(error)
        ? error.response?.data?.message
        : undefined;
      setResetError(message || 'Unable to reset your password. Please try again.');
    } finally {
      setIsResetLoading(false);
    }
  };

  const closeLogin = () => {
    if (!isLoading && !isResetLoading) navigate('/', { replace: true });
  };

  if (user) return null;

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={forgotOpen ? 'forgot-password-title' : 'login-title'}
      onCancel={(event) => {
        event.preventDefault();
        if (isResetLoading) return;
        if (forgotOpen) closeForgotPassword();
        else closeLogin();
      }}
      onClick={(event) => { if (event.currentTarget === event.target) closeLogin(); }}
      className="m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-sm overflow-y-auto rounded-2xl border border-slate-200 bg-white p-0 text-slate-900 shadow-2xl backdrop:bg-slate-950/50"
    >
      <button
        type="button"
        aria-label="Close login"
        disabled={isLoading || isResetLoading}
        onClick={closeLogin}
        className="absolute right-3 top-3 rounded-full p-2 text-slate-600 hover:bg-slate-100 disabled:opacity-50"
      >
        <X size={18} aria-hidden="true" />
      </button>
      {!forgotOpen ? (
      <section className="p-6 sm:p-8">
        <h1 id="login-title" className="mb-6 text-center text-2xl font-bold text-slate-900">Log in</h1>
        <form onSubmit={handleSubmit} noValidate>
          {formError && (
            <p role="alert" className="mb-4 rounded-lg bg-rose-50 p-3 text-sm text-rose-800">{formError}</p>
          )}
          <Input
            id="login-email"
            label="Email"
            name="email"
            type="email"
            autoComplete="username"
            autoFocus
            value={email}
            readOnly={Boolean(mobileOtp)}
            error={fieldErrors.email}
            onChange={(event) => setEmail(event.target.value)}
            required
          />
          <Input
            id="login-password"
            label="Password"
            name="password"
            type="password"
            autoComplete="current-password"
            value={password}
            readOnly={Boolean(mobileOtp)}
            error={fieldErrors.password}
            onChange={(event) => setPassword(event.target.value)}
            required
          />
          {mobileOtp && (
            <MobileOtpField
              value={mobileOtpCode}
              onChange={setMobileOtpCode}
              phoneLastFour={mobileOtp.phoneLastFour}
              disabled={isLoading}
              onResend={() => void submitLogin(true)}
            />
          )}
          {mobileOtp && (
            <button
              type="button"
              disabled={isLoading}
              onClick={() => {
                setMobileOtp(undefined);
                setMobileOtpCode('');
                setFormError('');
              }}
              className="mb-3 text-sm font-semibold text-blue-700 hover:underline"
            >
              Use different login details
            </button>
          )}
          <Button type="submit" variant="secondary" isLoading={isLoading} disabled={isLoading} className="min-h-11 w-full">
            {isLoading ? 'Please wait…' : mobileOtp ? 'Verify and log in' : 'Log in'}
          </Button>
        </form>
        <button type="button" onClick={handleForgotPassword} className="mt-4 block w-full text-center text-xs font-semibold text-blue-700 hover:underline">
          Forgot your password?
        </button>
      </section>

      ) : (
          <section className="p-6 sm:p-8">
            <div className="mb-5 flex items-start justify-between gap-4">
              <div className="pr-7">
                <div className="mb-2 flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                  <KeyRound size={20} />
                </div>
                <h2 id="forgot-password-title" className="text-xl font-bold text-slate-900">
                  {forgotStep === 'email' && 'Forgot your password?'}
                  {forgotStep === 'otp' && 'Check your email'}
                  {forgotStep === 'password' && 'Set a new password'}
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  {forgotStep === 'email' && 'Enter your registered email to receive a 4-digit code.'}
                  {forgotStep === 'otp' && `Enter the 4-digit code sent to ${forgotEmail}.`}
                  {forgotStep === 'password' && 'Choose a new password for your account.'}
                </p>
              </div>
            </div>

            {resetNotice && (
              <p className="mb-4 rounded-lg bg-blue-50 px-3 py-2 text-sm text-blue-800">{resetNotice}</p>
            )}
            {resetError && (
              <p role="alert" className="mb-4 rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700">
                {resetError}
              </p>
            )}

            {forgotStep === 'email' && (
              <form
                className="space-y-4"
                onSubmit={(e) => {
                  e.preventDefault();
                  void sendPasswordResetCode();
                }}
              >
                <label className="block text-sm font-semibold text-slate-700" htmlFor="reset-email">
                  Email address
                </label>
                <input
                  id="reset-email"
                  type="email"
                  autoComplete="email"
                  required
                  value={forgotEmail}
                  onChange={(e) => setForgotEmail(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
                  placeholder="you@example.com"
                />
                <button
                  type="submit"
                  disabled={isResetLoading}
                  className="w-full rounded-xl bg-blue-600 px-4 py-3 text-sm font-bold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {isResetLoading ? 'Sending code...' : 'Send verification code'}
                </button>
              </form>
            )}

            {forgotStep === 'otp' && (
              <form className="space-y-4" onSubmit={verifyPasswordResetCode}>
                <label className="block text-sm font-semibold text-slate-700" htmlFor="reset-otp">
                  4-digit verification code
                </label>
                <input
                  id="reset-otp"
                  type="text"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  pattern="[0-9]{4}"
                  maxLength={4}
                  required
                  value={resetOtp}
                  onChange={(e) => setResetOtp(e.target.value.replace(/\D/g, '').slice(0, 4))}
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-3 text-center text-lg tracking-[0.5em] outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
                  placeholder="0000"
                />
                <button
                  type="submit"
                  disabled={isResetLoading}
                  className="w-full rounded-xl bg-blue-600 px-4 py-3 text-sm font-bold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {isResetLoading ? 'Verifying code...' : 'Verify code'}
                </button>
                <div className="flex items-center justify-between text-sm">
                  <button
                    type="button"
                    onClick={() => {
                      setForgotStep('email');
                      setResetError('');
                      setResetNotice('');
                    }}
                    className="font-semibold text-slate-500 hover:text-slate-700"
                  >
                    Change email
                  </button>
                  <button
                    type="button"
                    disabled={isResetLoading}
                    onClick={() => void sendPasswordResetCode()}
                    className="font-semibold text-blue-600 hover:text-blue-700 disabled:opacity-60"
                  >
                    Resend code
                  </button>
                </div>
              </form>
            )}

            {forgotStep === 'password' && (
              <form className="space-y-4" onSubmit={submitNewPassword}>
                <div>
                  <label className="mb-1.5 block text-sm font-semibold text-slate-700" htmlFor="new-password">
                    New password
                  </label>
                  <input
                    id="new-password"
                    type="password"
                    autoComplete="new-password"
                    minLength={6}
                    required
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-sm font-semibold text-slate-700" htmlFor="confirm-new-password">
                    Confirm new password
                  </label>
                  <input
                    id="confirm-new-password"
                    type="password"
                    autoComplete="new-password"
                    minLength={6}
                    required
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
                  />
                </div>
                <button
                  type="submit"
                  disabled={isResetLoading}
                  className="w-full rounded-xl bg-blue-600 px-4 py-3 text-sm font-bold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {isResetLoading ? 'Resetting password...' : 'Reset password'}
                </button>
              </form>
            )}
            <button type="button" onClick={closeForgotPassword} disabled={isResetLoading} className="mt-4 text-xs font-semibold text-blue-700 hover:underline">
              Back to log in
            </button>
          </section>
      )}
    </dialog>
  );
};
