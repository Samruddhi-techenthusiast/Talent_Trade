const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export const validators = {
  fullName: v => (!v?.trim() ? "Full name is required." : v.trim().length < 2 ? "At least 2 characters." : null),
  email:    v => (!v?.trim() ? "Email is required." : !EMAIL_RE.test(v.trim()) ? "Enter a valid email." : null),
  password: v => (!v ? "Password is required." : v.length < 8 ? "At least 8 characters." : null),
  confirmPassword: (v, pw) => (!v ? "Confirm your password." : v !== pw ? "Passwords don't match." : null),
};
export function validateForm(values, fieldValidators) {
  const errors = {};
  for (const [f, fn] of Object.entries(fieldValidators)) { const e = fn(values[f]); if (e) errors[f] = e; }
  return errors;
}
