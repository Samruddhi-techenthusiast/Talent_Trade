import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { User, Mail, Lock, Eye, EyeOff, ArrowRight, CheckCircle2, ArrowLeftRight } from "lucide-react";
import { toast } from "react-toastify";
import { useAuth } from "../context/AuthContext";

// ── Password strength indicator ────────────────────────────────────────────────
function PasswordStrength({ password }) {
  if (!password) return null;

  const checks = [
    { label: "At least 8 characters", pass: password.length >= 8 },
    { label: "Contains a number",      pass: /\d/.test(password) },
    { label: "Contains a letter",      pass: /[a-zA-Z]/.test(password) },
  ];

  const passed = checks.filter((c) => c.pass).length;
  const color  =
      passed === 3 ? "bg-teal-500" :
          passed === 2 ? "bg-ember-400" : "bg-red-400";

  return (
      <div className="mt-2 space-y-1.5">
        <div className="flex gap-1">
          {[1, 2, 3].map((i) => (
              <div
                  key={i}
                  className={`h-1 flex-1 rounded-full transition-colors duration-300
              ${i <= passed ? color : "bg-primary-100"}`}
              />
          ))}
        </div>
        <div className="space-y-1">
          {checks.map((c) => (
              <p
                  key={c.label}
                  className={`flex items-center gap-1.5 text-xs transition-colors
              ${c.pass ? "text-teal-600" : "text-ink/35"}`}
              >
                <CheckCircle2 className={`h-3 w-3 flex-shrink-0 ${c.pass ? "text-teal-500" : "text-ink/25"}`} />
                {c.label}
              </p>
          ))}
        </div>
      </div>
  );
}

// ── Main page ──────────────────────────────────────────────────────────────────
export default function Register() {
  const { register } = useAuth();
  const navigate     = useNavigate();

  const [values, setValues]   = useState({
    fullName: "", email: "", password: "", confirmPassword: "",
  });
  const [errors, setErrors]   = useState({});
  const [loading, setLoading] = useState(false);
  const [showPwd, setShowPwd] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  function validate() {
    const e = {};
    if (!values.fullName.trim() || values.fullName.trim().length < 2)
      e.fullName = "Full name must be at least 2 characters.";
    if (!values.email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email))
      e.email = "Enter a valid email address.";
    if (!values.password || values.password.length < 8)
      e.password = "Password must be at least 8 characters.";
    if (values.confirmPassword !== values.password)
      e.confirmPassword = "Passwords do not match.";
    return e;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }

    setLoading(true);
    try {
      const user = await register(
          values.fullName.trim(),
          values.email.trim(),
          values.password,
      );
      toast.success(`Account created. Welcome, ${user.fullName.split(" ")[0]}.`);
      navigate("/dashboard", { replace: true });
    } catch (err) {
      const status = err.response?.status;
      const msg    = err.response?.data?.message || "Registration failed. Please try again.";
      if (status === 409) {
        setErrors({ email: "An account with this email already exists." });
      } else {
        toast.error(msg);
      }
    } finally {
      setLoading(false);
    }
  }

  const set = (k) => (e) => {
    setValues((p) => ({ ...p, [k]: e.target.value }));
    setErrors((p) => ({ ...p, [k]: undefined }));
  };

  // ── Field config ─────────────────────────────────────────────────────────────
  const fields = [
    {
      key:         "fullName",
      label:       "Full name",
      type:        "text",
      placeholder: "Jane Doe",
      autoComplete:"name",
      Icon:        User,
    },
    {
      key:         "email",
      label:       "Email address",
      type:        "email",
      placeholder: "you@example.com",
      autoComplete:"email",
      Icon:        Mail,
    },
  ];

  return (
      <div className="min-h-screen bg-gradient-to-br from-primary-700 via-primary-800 to-ink flex items-center justify-center p-4">
        <div className="w-full max-w-md">

          {/* Brand */}
          <div className="text-center mb-8">
            <div className="relative inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-white shadow-xl mb-4">
              <ArrowLeftRight className="h-6 w-6 text-primary-600" strokeWidth={2.5} />
              <span className="absolute -bottom-1 -right-1 h-3 w-3 rounded-full bg-ember-500 ring-2 ring-white" />
            </div>
            <h1 className="font-display text-2xl font-bold text-white tracking-tight">Create your account</h1>
            <p className="text-primary-200 mt-1 text-sm">Join Talent Trade and start exchanging skills</p>
          </div>

          {/* Card */}
          <div className="rounded-3xl bg-white p-8 shadow-modal">
            <form onSubmit={handleSubmit} noValidate className="space-y-4">

              {/* Text fields: name + email */}
              {fields.map(({ key, label, type, placeholder, autoComplete, Icon }) => (
                  <div key={key}>
                    <label className="mb-1.5 block text-sm font-medium text-ink/75">
                      {label}
                    </label>
                    <div className="relative">
                      <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5">
                        <Icon className="h-4 w-4 text-ink/35" />
                      </div>
                      <input
                          type={type}
                          value={values[key]}
                          onChange={set(key)}
                          placeholder={placeholder}
                          autoComplete={autoComplete}
                          className={`w-full rounded-xl border pl-10 pr-4 py-2.5 text-sm
                      text-ink placeholder:text-ink/35 transition-colors
                      focus:outline-none focus:ring-2 focus:ring-primary-500/25 focus:border-primary-500
                      ${errors[key] ? "border-red-400 bg-red-50" : "border-border bg-white"}`}
                      />
                    </div>
                    {errors[key] && (
                        <p className="mt-1.5 text-xs text-red-500">{errors[key]}</p>
                    )}
                  </div>
              ))}

              {/* Password */}
              <div>
                <label className="mb-1.5 block text-sm font-medium text-ink/75">
                  Password
                </label>
                <div className="relative">
                  <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5">
                    <Lock className="h-4 w-4 text-ink/35" />
                  </div>
                  <input
                      type={showPwd ? "text" : "password"}
                      value={values.password}
                      onChange={set("password")}
                      placeholder="At least 8 characters"
                      autoComplete="new-password"
                      className={`w-full rounded-xl border pl-10 pr-10 py-2.5 text-sm
                    text-ink placeholder:text-ink/35 transition-colors
                    focus:outline-none focus:ring-2 focus:ring-primary-500/25 focus:border-primary-500
                    ${errors.password ? "border-red-400 bg-red-50" : "border-border bg-white"}`}
                  />
                  <button
                      type="button"
                      onClick={() => setShowPwd((v) => !v)}
                      className="absolute inset-y-0 right-0 flex items-center pr-3.5
                    text-ink/35 hover:text-ink/60 transition-colors"
                      aria-label={showPwd ? "Hide password" : "Show password"}
                  >
                    {showPwd ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
                {errors.password
                    ? <p className="mt-1.5 text-xs text-red-500">{errors.password}</p>
                    : <PasswordStrength password={values.password} />
                }
              </div>

              {/* Confirm password */}
              <div>
                <label className="mb-1.5 block text-sm font-medium text-ink/75">
                  Confirm password
                </label>
                <div className="relative">
                  <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5">
                    <Lock className="h-4 w-4 text-ink/35" />
                  </div>
                  <input
                      type={showConfirm ? "text" : "password"}
                      value={values.confirmPassword}
                      onChange={set("confirmPassword")}
                      placeholder="Re-enter your password"
                      autoComplete="new-password"
                      className={`w-full rounded-xl border pl-10 pr-10 py-2.5 text-sm
                    text-ink placeholder:text-ink/35 transition-colors
                    focus:outline-none focus:ring-2 focus:ring-primary-500/25 focus:border-primary-500
                    ${errors.confirmPassword ? "border-red-400 bg-red-50" : "border-border bg-white"}`}
                  />
                  <button
                      type="button"
                      onClick={() => setShowConfirm((v) => !v)}
                      className="absolute inset-y-0 right-0 flex items-center pr-3.5
                    text-ink/35 hover:text-ink/60 transition-colors"
                      aria-label={showConfirm ? "Hide password" : "Show password"}
                  >
                    {showConfirm ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
                {errors.confirmPassword && (
                    <p className="mt-1.5 text-xs text-red-500">{errors.confirmPassword}</p>
                )}
              </div>

              {/* Submit */}
              <button
                  type="submit"
                  disabled={loading}
                  className="flex w-full items-center justify-center gap-2 rounded-full
                bg-ember-500 px-4 py-3 text-sm font-semibold text-white
                hover:bg-ember-600 disabled:opacity-60 transition-colors mt-2 shadow-ember-glow active:scale-[0.98]"
              >
                {loading ? (
                    <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                ) : (
                    <ArrowRight className="h-4 w-4" />
                )}
                {loading ? "Creating account…" : "Create account"}
              </button>
            </form>

            {/* Footer */}
            <p className="mt-6 text-center text-sm text-ink/50">
              Already have an account?{" "}
              <Link
                  to="/login"
                  className="font-semibold text-primary-600 hover:text-primary-700 hover:underline transition-colors"
              >
                Sign in
              </Link>
            </p>
          </div>

          {/* Terms note */}
          <p className="mt-4 text-center text-xs text-primary-300">
            By creating an account you agree to our{" "}
            <span className="underline cursor-pointer hover:text-white transition-colors">
            Terms of Service
          </span>{" "}
            and{" "}
            <span className="underline cursor-pointer hover:text-white transition-colors">
            Privacy Policy
          </span>.
          </p>
        </div>
      </div>
  );
}
