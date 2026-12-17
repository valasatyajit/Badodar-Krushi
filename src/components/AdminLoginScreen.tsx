import { FormEvent, useState } from 'react';
import {
  GoogleAuthProvider,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  User,
} from 'firebase/auth';
import { ArrowLeft, Eye, EyeOff, Globe, Lock, ShieldAlert } from 'lucide-react';
import { auth } from '../firebase/firebaseClient';
import { ensureAuthorizedAdminProfile } from '../firebase/contentService';
import { UI_TEXT } from '../i18n/translations';
import { Language } from '../types/agriculture';
import { validateAdminLoginInput } from '../utils/validation';

interface AdminLoginScreenProps {
  language: Language;
  onToggleLanguage: () => void;
  onBackToWelcome: () => void;
  onOpenViewer: () => void;
  onLoginSuccess: (user: User) => void;
}

export function AdminLoginScreen({
  language,
  onToggleLanguage,
  onBackToWelcome,
  onOpenViewer,
  onLoginSuccess,
}: AdminLoginScreenProps) {
  const t = UI_TEXT[language];

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [emailError, setEmailError] = useState<string | null>(null);
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [authError, setAuthError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const completeAuthorization = async (user: User) => {
    const isAuthorized = await ensureAuthorizedAdminProfile(user);
    if (!isAuthorized) {
      const uid = user.uid;
      await signOut(auth);
      setAuthError(`${t.authUnauthorizedUid} (UID: ${uid}) — ${t.authSetupHint}`);
      return;
    }
    onLoginSuccess(user);
  };

  const handleGoogleSignIn = async () => {
    setAuthError(null);
    setEmailError(null);
    setPasswordError(null);
    setSubmitting(true);
    try {
      const provider = new GoogleAuthProvider();
      provider.setCustomParameters({ prompt: 'select_account' });
      const credential = await signInWithPopup(auth, provider);
      await completeAuthorization(credential.user);
    } catch (err: unknown) {
      const code = (err as { code?: string })?.code || '';
      if (code === 'auth/popup-closed-by-user' || code === 'auth/popup-blocked') {
        setAuthError(t.googlePopupBlocked);
      } else {
        setAuthError(err instanceof Error ? err.message : t.authInvalidCreds);
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setAuthError(null);

    const validation = validateAdminLoginInput(email, password);
    setEmailError(
      validation.emailError === 'required'
        ? t.emailRequired
        : validation.emailError === 'invalid'
        ? t.emailInvalid
        : null
    );
    setPasswordError(
      validation.passwordError === 'required'
        ? t.passwordRequired
        : validation.passwordError === 'too_short'
        ? t.passwordShort
        : null
    );

    if (!validation.valid) {
      return;
    }

    setSubmitting(true);
    try {
      const credential = await signInWithEmailAndPassword(auth, email.trim(), password);
      await completeAuthorization(credential.user);
    } catch (err: unknown) {
      const code = (err as { code?: string })?.code || '';
      if (
        code === 'auth/invalid-credential' ||
        code === 'auth/wrong-password' ||
        code === 'auth/user-not-found' ||
        code === 'auth/invalid-email'
      ) {
        setAuthError(t.authInvalidCreds);
      } else if (code === 'auth/too-many-requests') {
        setAuthError(t.authTooMany);
      } else if (
        code === 'auth/configuration-not-found' ||
        code === 'auth/operation-not-allowed'
      ) {
        setAuthError(t.authNotEnabled);
      } else if (err instanceof Error && err.message.includes('Missing or insufficient permissions')) {
        const uid = auth.currentUser?.uid;
        await signOut(auth).catch(() => undefined);
        setAuthError(
          `${t.authUnauthorizedUid}${uid ? ` (UID: ${uid})` : ''} — ${t.authSetupHint}`
        );
      } else {
        setAuthError(err instanceof Error ? err.message : t.authInvalidCreds);
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FAFBF8] text-[#132419] flex flex-col">
      <header className="w-full border-b border-[#DCE4D8] bg-white">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between gap-6">
          <button
            type="button"
            onClick={onBackToWelcome}
            className="inline-flex items-center gap-2 text-sm font-medium text-[#14532D] hover:underline whitespace-nowrap shrink-0 min-h-[40px]"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            {t.backToWelcome}
          </button>

          <button
            type="button"
            onClick={onToggleLanguage}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-medium text-[#14532D] bg-[#F2F6F0] hover:bg-[#E4EDE0] border border-[#DCE4D8] rounded-lg transition-colors whitespace-nowrap shrink-0 min-h-[40px]"
          >
            <Globe className="w-4 h-4" aria-hidden="true" />
            {t.langSwitchLabel}
          </button>
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center p-4 sm:p-6">
        <div className="w-full max-w-md bg-white border border-[#DCE4D8] rounded-xl p-6 sm:p-8 space-y-5">
          <div className="space-y-2">
            <div className="w-11 h-11 rounded-lg bg-[#FEF9C3] border border-[#EAB308]/30 flex items-center justify-center">
              <Lock className="w-5 h-5 text-[#854D0E]" aria-hidden="true" />
            </div>
            <h1 className="text-2xl font-bold text-[#132419]">{t.adminLoginTitle}</h1>
            <p className="text-sm text-[#4B5E51] leading-relaxed">{t.adminLoginSubtitle}</p>
          </div>

          <button
            type="button"
            onClick={handleGoogleSignIn}
            disabled={submitting}
            className="w-full py-3 px-4 text-sm font-semibold text-white bg-[#166534] hover:bg-[#14532D] disabled:opacity-60 rounded-lg transition-colors min-h-[44px]"
          >
            {submitting ? t.signingIn : t.googleLoginBtn}
          </button>

          <div className="relative flex items-center py-1">
            <div className="flex-grow border-t border-[#E5ECE2]" />
            <span className="shrink mx-3 text-xs text-[#5F7365]">{t.orEmailLogin}</span>
            <div className="flex-grow border-t border-[#E5ECE2]" />
          </div>

          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            <div>
              <label htmlFor="admin-email" className="block text-xs font-semibold text-[#2E4A36] mb-1.5">
                {t.adminEmailLabel}
              </label>
              <input
                id="admin-email"
                name="email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (emailError) setEmailError(null);
                }}
                placeholder="admin.badodar@gmail.com"
                className="w-full px-3.5 py-2.5 text-sm border border-[#CBD5C7] rounded-lg bg-white text-[#132419] focus:outline-none focus:ring-2 focus:ring-[#166534]"
              />
              {emailError && (
                <p role="alert" className="mt-1.5 text-xs font-medium text-[#B91C1C]">
                  {emailError}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="admin-password" className="block text-xs font-semibold text-[#2E4A36] mb-1.5">
                {t.adminPasswordLabel}
              </label>
              <div className="relative">
                <input
                  id="admin-password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (passwordError) setPasswordError(null);
                  }}
                  className="w-full px-3.5 py-2.5 pr-11 text-sm border border-[#CBD5C7] rounded-lg bg-white text-[#132419] focus:outline-none focus:ring-2 focus:ring-[#166534]"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? t.hidePassword : t.showPassword}
                  className="absolute inset-y-0 right-0 px-3 flex items-center text-[#4B5E51] hover:text-[#132419]"
                >
                  {showPassword ? (
                    <EyeOff className="w-4 h-4" aria-hidden="true" />
                  ) : (
                    <Eye className="w-4 h-4" aria-hidden="true" />
                  )}
                </button>
              </div>
              {passwordError && (
                <p role="alert" className="mt-1.5 text-xs font-medium text-[#B91C1C]">
                  {passwordError}
                </p>
              )}
            </div>

            {authError && (
              <div
                role="alert"
                className="p-3.5 rounded-lg bg-[#FEF2F2] border border-[#FECACA] text-xs text-[#991B1B] flex items-start gap-2.5 leading-relaxed"
              >
                <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5 text-[#DC2626]" aria-hidden="true" />
                <span className="break-words">{authError}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-2.5 px-4 text-sm font-semibold text-[#14532D] bg-[#F2F6F0] hover:bg-[#E4EDE0] border border-[#CBD5C7] disabled:opacity-60 rounded-lg transition-colors min-h-[44px]"
            >
              {submitting ? t.signingIn : t.adminLoginSubmit}
            </button>
          </form>

          <p className="text-xs text-[#4B5E51] leading-relaxed">{t.phase1AuthNote}</p>

          <div className="pt-4 border-t border-[#E5ECE2] flex items-center justify-between gap-4 text-xs">
            <span className="text-[#4B5E51]">
              {language === 'gu' ? 'માત્ર અધિકૃત એડમિન માટે' : 'Authorized Admin only'}
            </span>
            <button
              type="button"
              onClick={onOpenViewer}
              className="font-medium text-[#166534] hover:underline whitespace-nowrap"
            >
              {t.goToViewer} →
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}
