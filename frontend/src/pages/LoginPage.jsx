import React, { useState } from "react";
import { Navigate, useNavigate, Link } from "react-router-dom";
import { Eye, EyeOff, Lock, Mail, ShoppingCart, ShieldCheck, ArrowRight } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { getApiErrorMessage } from "../api/client";

export default function LoginPage() {
  const { isAuthenticated, login } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  if (isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    const trimmedEmail = email.trim();
    if (!trimmedEmail || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(trimmedEmail)) {
      setError("Please enter a valid admin email address.");
      return;
    }
    if (!password || password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }

    setSubmitting(true);
    try {
      await login(trimmedEmail, password, rememberMe);
      showToast("Welcome back! Signed in successfully.", "success");
      navigate("/", { replace: true });
    } catch (err) {
      setError(getApiErrorMessage(err, "Invalid email or password."));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-surface flex items-center justify-center p-4 sm:p-6">
      <div className="grid w-full max-w-4xl overflow-hidden rounded-3xl bg-white shadow-2xl border border-slate-100 md:grid-cols-2">
        {/* Left Gradient Brand Panel */}
        <div className="relative flex flex-col justify-between bg-gradient-to-br from-navy via-primary to-[#1E7BFF] p-8 sm:p-10 text-white">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/15 backdrop-blur">
              <ShoppingCart className="h-5 w-5 text-white" />
            </div>
            <span className="text-lg font-bold tracking-tight">
              StorePro <span className="text-accent">AI</span>
            </span>
          </div>

          <div className="my-10 md:my-0">
            <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs font-medium text-blue-50">
              <ShieldCheck className="h-3.5 w-3.5 text-accent" />
              Mid-Term FYP Build · v0.25
            </div>
            <h1 className="text-3xl font-extrabold leading-tight tracking-tight">
              AI E-Commerce Management System
            </h1>
            <p className="mt-3 text-sm text-blue-100/90 leading-relaxed">
              Manage your product catalog, track real-time inventory thresholds,
              and prepare for Phase 2 multi-agent store automation.
            </p>
            <div className="mt-6 flex flex-wrap gap-2 text-xs font-medium text-blue-50">
              <span className="rounded-lg bg-white/10 px-2.5 py-1">Manage</span>
              <span className="rounded-lg bg-white/10 px-2.5 py-1">Track Stock</span>
              <span className="rounded-lg bg-white/10 px-2.5 py-1">Low-Stock Alerts</span>
            </div>
          </div>

          <div className="text-xs text-blue-100/75">
            Manage · Analyze · Grow — Powered by FastAPI & MySQL
          </div>
        </div>

        {/* Right Login Form */}
        <div className="flex flex-col justify-center p-8 sm:p-10">
          <div className="mb-7">
            <h2 className="text-2xl font-bold text-navy">Welcome Back!</h2>
            <p className="mt-1 text-sm text-slate-500">
              Sign in with your administrator credentials.
            </p>
          </div>

          {error && (
            <div className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            <div>
              <label htmlFor="email" className="label-text">
                Email Address
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  id="email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@storepro.ai"
                  className="input-field pl-10"
                />
              </div>
            </div>

            <div>
              <label htmlFor="password" className="label-text">
                Password
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="input-field pl-10 pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between pt-1">
              <label className="flex cursor-pointer items-center gap-2 text-sm text-slate-600">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="h-4 w-4 rounded border-slate-300 text-primary focus:ring-primary"
                />
                Remember Me
              </label>
              <span className="text-xs font-medium text-slate-400">
                Password reset: Phase 2
              </span>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="btn-primary w-full py-3 mt-2 text-sm"
            >
              {submitting ? "Signing in..." : "Login"}
              {!submitting && <ArrowRight className="h-4 w-4" />}
            </button>
          </form>

          <p className="mt-5 text-center text-sm text-slate-500">
            Don&apos;t have an account?{" "}
            <Link to="/signup" className="font-semibold text-primary hover:underline">
              Sign up
            </Link>
          </p>

          {/* Local Demo Helper */}
          <div className="mt-5 rounded-xl border border-blue-100 bg-surface p-3.5 text-xs text-slate-600">
            <div className="font-semibold text-navy mb-1">Seeded Default Admin (Dev/Defense)</div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span>
                Email: <code className="rounded bg-white px-1.5 py-0.5 border border-slate-200">admin@storepro.ai</code>
              </span>
              <span>
                Pass: <code className="rounded bg-white px-1.5 py-0.5 border border-slate-200">Admin@123</code>
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
