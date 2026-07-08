import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { useAuth } from "../context/AuthContext";

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [values, setValues] = useState({ fullName:"", email:"", password:"", confirmPassword:"" });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  function validate() {
    const e = {};
    if (!values.fullName.trim() || values.fullName.trim().length < 2) e.fullName = "Full name must be at least 2 characters.";
    if (!values.email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email)) e.email = "Enter a valid email.";
    if (!values.password || values.password.length < 8) e.password = "Password must be at least 8 characters.";
    if (values.confirmPassword !== values.password) e.confirmPassword = "Passwords don't match.";
    return e;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }
    setLoading(true);
    try {
      const user = await register(values.fullName.trim(), values.email.trim(), values.password);
      toast.success(`Welcome to Talent Trade, ${user.fullName.split(" ")[0]}!`);
      navigate("/dashboard", { replace: true });
    } catch (err) {
      const msg = err.response?.status === 409 ? "An account with this email already exists." : err.response?.data?.message || "Registration failed.";
      toast.error(msg);
    } finally { setLoading(false); }
  }

  const set = k => e => { setValues(p=>({...p,[k]:e.target.value})); setErrors(p=>({...p,[k]:undefined})); };

  return (
    <div className="min-h-screen bg-gradient-to-br from-brand-600 to-brand-700 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-brand-600 font-bold text-xl mb-4">TT</div>
          <h1 className="text-2xl font-bold text-white">Create your account</h1>
          <p className="text-brand-100 mt-1 text-sm">Join thousands of skill traders today</p>
        </div>
        <div className="rounded-2xl bg-white p-8 shadow-2xl">
          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            {[
              { key:"fullName", label:"Full Name", type:"text", placeholder:"Jane Doe", auto:"name" },
              { key:"email", label:"Email", type:"email", placeholder:"you@example.com", auto:"email" },
              { key:"password", label:"Password", type:"password", placeholder:"At least 8 characters", auto:"new-password" },
              { key:"confirmPassword", label:"Confirm Password", type:"password", placeholder:"Re-enter password", auto:"new-password" },
            ].map(({ key, label, type, placeholder, auto }) => (
              <div key={key}>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">{label}</label>
                <input type={type} value={values[key]} onChange={set(key)} placeholder={placeholder} autoComplete={auto}
                  className={`w-full rounded-lg border px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/30 focus:border-brand-500 ${errors[key]?"border-red-400":"border-border"}`} />
                {errors[key] && <p className="mt-1 text-xs text-red-500">{errors[key]}</p>}
              </div>
            ))}
            <button type="submit" disabled={loading}
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-brand-700 disabled:opacity-60 transition-colors mt-2">
              {loading && <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />}
              {loading ? "Creating account…" : "Create account"}
            </button>
          </form>
          <p className="mt-6 text-center text-sm text-slate-500">
            Already have an account?{" "}
            <Link to="/login" className="font-medium text-brand-600 hover:underline">Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
