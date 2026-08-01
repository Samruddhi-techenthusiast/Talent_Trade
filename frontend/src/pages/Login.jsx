import { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { Mail, Lock, Eye, EyeOff, ArrowRight, ArrowLeftRight } from "lucide-react";
import { toast } from "react-toastify";
import { useAuth } from "../context/AuthContext";

export default function Login() {
  const { login }    = useAuth();
  const navigate     = useNavigate();
  const location     = useLocation();
  const redirectTo   = location.state?.from?.pathname || "/dashboard";

  const [values, setValues]     = useState({ email: "", password: "" });
  const [errors, setErrors]     = useState({});
  const [loading, setLoading]   = useState(false);
  const [showPwd, setShowPwd]   = useState(false);
  const [notVerified, setNotVerified] = useState(false);

  function validate() {
    const e = {};
    if (!values.email.trim())
      e.email = "Email is required.";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email))
      e.email = "Enter a valid email address.";
    if (!values.password)
      e.password = "Password is required.";
    return e;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }

    setLoading(true);
    setNotVerified(false);
    try {
      const user = await login(values.email.trim(), values.password);
      toast.success(`Welcome back, ${user.fullName.split(" ")[0]}.`);
      navigate(redirectTo, { replace: true });
    } catch (err) {
      const msg = err.response?.data?.message || "Invalid email or password.";
      if (msg.toLowerCase().includes("verify")) {
        setNotVerified(true);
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
    setNotVerified(false);
  };

  return (
      <div className="min-h-screen bg-gradient-to-br from-primary-700 via-primary-800 to-ink flex items-center justify-center p-4 relative overflow-hidden">
        <div className="pointer-events-none absolute inset-0 bg-grid-fade [background-size:24px_24px] opacity-40" aria-hidden />

        <div className="relative w-full max-w-md">

          {/* Brand */}
          <div className="text-center mb-8">
            <div className="relative inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-white shadow-xl mb-4">
              <ArrowLeftRight className="h-6 w-6 text-primary-600" strokeWidth={2.5} />
              <span className="absolute -bottom-1 -right-1 h-3 w-3 rounded-full bg-ember-500 ring-2 ring-white" />
            </div>
            <h1 className="font-display text-2xl font-bold text-white tracking-tight">Welcome back</h1>
            <p className="text-primary-200 mt-1 text-sm">Sign in to your Talent Trade account</p>
          </div>

          {/* Card */}
          <div className="rounded-3xl bg-white p-8 shadow-modal">

            {notVerified && (
                <div className="mb-5 rounded-xl bg-ember-50 border border-ember-200 px-4 py-3">
                  <p className="text-sm font-medium text-ember-800">
                    Please verify your email address before logging in.
                  </p>
                  <Link
                      to="/resend-verification"
                      className="mt-1 inline-flex items-center gap-1 text-sm text-ember-700
                  underline underline-offset-2 hover:text-ember-900 transition-colors"
                  >
                    Resend verification email
                    <ArrowRight className="h-3 w-3" strokeWidth={2.5} />
                  </Link>
                </div>
            )}

            <form onSubmit={handleSubmit} noValidate className="space-y-5">

              {/* Email */}
              <div>
                <label className="mb-1.5 block text-sm font-medium text-ink/75">
                  Email address
                </label>
                <div className="relative">
                  <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5">
                    <Mail className="h-4 w-4 text-ink/35" strokeWidth={2} />
                  </div>
                  <input
                      type="email"
                      value={values.email}
                      onChange={set("email")}
                      placeholder="you@example.com"
                      autoComplete="email"
                      autoFocus
                      className={`w-full rounded-xl border pl-10 pr-4 py-2.5 text-sm
                    text-ink placeholder:text-ink/35 transition-colors
                    focus:outline-none focus:ring-2 focus:ring-primary-500/25 focus:border-primary-500
                    ${errors.email ? "border-red-400 bg-red-50" : "border-border bg-white"}`}
                  />
                </div>
                {errors.email && (
                    <p className="mt-1.5 text-xs text-red-500">{errors.email}</p>
                )}
              </div>

              {/* Password */}
              <div>
                <div className="mb-1.5 flex items-center justify-between">
                  <label className="text-sm font-medium text-ink/75">Password</label>
                  <Link
                      to="/forgot-password"
                      className="text-xs font-medium text-primary-600 hover:text-primary-700
                    hover:underline transition-colors"
                  >
                    Forgot password?
                  </Link>
                </div>
                <div className="relative">
                  <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5">
                    <Lock className="h-4 w-4 text-ink/35" strokeWidth={2} />
                  </div>
                  <input
                      type={showPwd ? "text" : "password"}
                      value={values.password}
                      onChange={set("password")}
                      placeholder="••••••••"
                      autoComplete="current-password"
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
                    {showPwd
                        ? <EyeOff className="h-4 w-4" strokeWidth={2} />
                        : <Eye   className="h-4 w-4" strokeWidth={2} />
                    }
                  </button>
                </div>
                {errors.password && (
                    <p className="mt-1.5 text-xs text-red-500">{errors.password}</p>
                )}
              </div>

              {/* Submit */}
              <button
                  type="submit"
                  disabled={loading}
                  className="flex w-full items-center justify-center gap-2 rounded-full
                bg-ember-500 px-4 py-3 text-sm font-semibold text-white
                hover:bg-ember-600 disabled:opacity-60 transition-colors mt-1 shadow-ember-glow active:scale-[0.98]"
              >
                {loading ? (
                    <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                ) : (
                    <ArrowRight className="h-4 w-4" strokeWidth={2.5} />
                )}
                {loading ? "Signing in…" : "Sign in"}
              </button>
            </form>

            {/* Footer */}
            <p className="mt-6 text-center text-sm text-ink/50">
              Don't have an account?{" "}
              <Link
                  to="/register"
                  className="font-semibold text-primary-600 hover:text-primary-700 hover:underline transition-colors"
              >
                Create one
              </Link>
            </p>
          </div>
        </div>
      </div>
  );
}
