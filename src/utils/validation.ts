export interface AdminLoginValidation {
  valid: boolean;
  emailError: 'required' | 'invalid' | null;
  passwordError: 'required' | 'too_short' | null;
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function validateAdminLoginInput(email: string, password: string): AdminLoginValidation {
  const trimmedEmail = email.trim();
  let emailError: AdminLoginValidation['emailError'] = null;
  let passwordError: AdminLoginValidation['passwordError'] = null;

  if (!trimmedEmail) {
    emailError = 'required';
  } else if (!EMAIL_PATTERN.test(trimmedEmail)) {
    emailError = 'invalid';
  }

  if (!password) {
    passwordError = 'required';
  } else if (password.length < 6) {
    passwordError = 'too_short';
  }

  return {
    valid: emailError === null && passwordError === null,
    emailError,
    passwordError,
  };
}

export function sanitizeSearchQuery(query: string): string {
  return query.trim().slice(0, 120).toLowerCase();
}
