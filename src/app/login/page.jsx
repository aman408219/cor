"use client";
/** login/page.jsx - Premium split-screen login in the app's OWN green theme.
 *  Dark-green brand panel (logo + tagline) on the left, light-green sign-in panel on the right. */
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ShieldCheck, Clock3, ScrollText, ArrowRight, Eye, EyeOff, Loader2 } from "lucide-react";
import toast from "react-hot-toast";
import { useAuth } from "@/hooks/useAuth";
import { ENV } from "@/config/env";
import { DEVELOPER } from "@/config/constants";
import { homeForRole } from "@/config/navigation";

const ACCENT = "#16C784"; // app's primary green

function Field({ label, error, type = "text", value, onChange, placeholder, trailing, hint, autoComplete }) {
  return (
    <div>
      <label className="block text-[11px] font-semibold uppercase tracking-[0.18em] text-[#5E7A6E]">{label}</label>
      <div className="relative mt-1.5">
        <input
          type={type}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          autoComplete={autoComplete}
          suppressHydrationWarning
          className="w-full rounded-xl border border-[#E4F0E9] bg-white px-4 py-3 text-[15px] text-[#0B2B26] outline-none transition placeholder:text-[#9db3a7] focus:border-[#16C784] focus:ring-2 focus:ring-[#16C784]/20 disabled:opacity-60"
        />
        {trailing && (
          <button type="button" onClick={trailing.onClick} aria-label={trailing.label}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-[#5E7A6E] transition hover:text-[#0B2B26]">
            {trailing.icon}
          </button>
        )}
      </div>
      {error ? <p role="alert" className="mt-1.5 text-[13px] text-[#d63030]">{error}</p>
        : hint ? <p className="mt-1.5 text-[13px] text-[#5E7A6E]">{hint}</p> : null}
    </div>
  );
}

export default function LoginPage() {
  const { hydrated, isAuthenticated, homePath, signIn } = useAuth();
  const router = useRouter();
  const [form, setForm] = useState({ loginId: "", password: "" });
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPw, setShowPw] = useState(false);

  // Already signed in? Go straight to the right home page.
  useEffect(() => { if (hydrated && isAuthenticated) router.replace(homePath); }, [hydrated, isAuthenticated, homePath, router]);

  const set = (field) => (e) => { setForm((f) => ({ ...f, [field]: e.target.value })); setErrors((x) => ({ ...x, [field]: "" })); setFormError(""); };

  const submit = async (e) => {
    e.preventDefault();
    const next = {};
    if (!form.loginId.trim()) next.loginId = "Enter your User ID.";
    if (!form.password) next.password = "Enter your password.";
    setErrors(next);
    if (Object.keys(next).length) return;

    setLoading(true);
    try {
      const user = await signIn(form.loginId, form.password);
      toast.success(`Welcome, ${user.name}.`);
      router.replace(homeForRole(user.role));
    } catch (err) {
      setFormError(err.message);
      setLoading(false);
    }
  };

  return (
    <main className="grid min-h-screen w-full grid-cols-1 lg:grid-cols-2">
      {/* LEFT — dark-green brand panel (matches the app's sidebar) */}
      <section className="relative hidden overflow-hidden bg-hero px-12 py-12 lg:flex lg:flex-col lg:justify-between xl:px-16">
        {/* decorative glows + texture */}
        <div aria-hidden className="pointer-events-none absolute inset-0">
          <div className="absolute inset-0 opacity-[0.12]" style={{ backgroundImage: "repeating-linear-gradient(135deg, rgba(255,255,255,0.05) 0 1px, transparent 1px 22px)" }} />
          <div className="absolute -top-24 -right-20 h-72 w-72 rounded-full blur-3xl" style={{ background: "radial-gradient(circle, rgba(22,199,132,0.35), transparent 70%)" }} />
          <div className="absolute bottom-8 -left-16 h-64 w-64 rounded-full blur-3xl" style={{ background: "radial-gradient(circle, rgba(61,220,132,0.20), transparent 70%)" }} />
        </div>

        {/* top: logo (replaces the old app/company text) */}
        <div className="relative">
          <div className="inline-flex items-center gap-3">
            <div className="rounded-2xl bg-white p-2.5 shadow-[0_8px_30px_rgba(5,31,32,0.35)]">
              <img src="/assets/emperium-logo.png" alt="Emperium" className="h-14 w-14 object-contain" />
            </div>
            <span className="mt-6 h-px w-16 bg-[#3DDC84]/70" aria-hidden />
          </div>
        </div>

        {/* middle: tagline */}
        <div className="relative max-w-lg">
          <p className="text-xs font-semibold uppercase tracking-[0.38em] text-[#3DDC84]">{ENV.companyName}</p>
          <h1 className="mt-5 font-serif text-4xl font-semibold leading-[1.08] text-white xl:text-[3.4rem] xl:leading-[1.05]">
            Whoever registers first <span className="italic text-[#3DDC84]">owns the client.</span>
          </h1>
          <p className="mt-5 max-w-md text-[15px] leading-relaxed text-white/60">
            A timestamped registry for {ENV.companyName} and its brokers & agents — centralized client
            ownership, one phone number, one owner, every action logged.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            {[Clock3, ShieldCheck, ScrollText].map((Icon, i) => (
              <span key={i} className="inline-flex items-center gap-1.5 rounded-pill border border-white/15 bg-white/5 px-3 py-1.5 text-[13px] text-white/80">
                <Icon className="h-3.5 w-3.5 text-[#3DDC84]" />
                {["Timestamped", "One owner", "All logged"][i]}
              </span>
            ))}
          </div>
        </div>

        {/* bottom: security line */}
        <div className="relative flex flex-wrap items-center gap-x-5 gap-y-2 text-[13px] text-white/50">
          <span className="inline-flex items-center gap-2"><ShieldCheck className="h-4 w-4 text-[#3DDC84]" />Timestamped ownership</span>
          <span className="inline-flex items-center gap-2"><ShieldCheck className="h-4 w-4 text-[#3DDC84]" />Duplicate protection</span>
          <span className="inline-flex items-center gap-2"><ShieldCheck className="h-4 w-4 text-[#3DDC84]" />Every action logged</span>
        </div>
      </section>

      {/* RIGHT — sign-in panel (light green, matches the app) */}
      <section className="flex items-center justify-center bg-[#F4FBF7] p-6 sm:p-10">
        <div className="w-full max-w-[400px]">
          {/* mobile logo */}
          <div className="mb-8 flex justify-center lg:hidden">
            <div className="rounded-2xl bg-white p-2.5 shadow-[0_8px_30px_rgba(11,43,38,0.12)]">
              <img src="/assets/emperium-logo.png" alt="Emperium" className="h-14 w-14 object-contain" />
            </div>
          </div>

          <p className="text-[11px] font-semibold uppercase tracking-[0.3em] text-[#0E9E6E]">Welcome back</p>
          <h2 className="mt-3 font-serif text-3xl font-semibold text-[#0B2B26]">Sign in to your account</h2>
          <p className="mt-2 text-[15px] text-[#5E7A6E]">{ENV.appName} · Admin, Agent &amp; Broker access.</p>

          <form onSubmit={submit} noValidate className="mt-8 space-y-5">
            {formError && (
              <p role="alert" className="rounded-xl border border-[#f0b8b0] bg-[#fbeae4] px-4 py-3 text-[14px] text-[#b5381a]">{formError}</p>
            )}

            <Field
              label="User ID"
              type="text"
              value={form.loginId}
              onChange={set("loginId")}
              placeholder="e.g. admin"
              error={errors.loginId}
              autoComplete="username"
            />

            <Field
              label="Password"
              type={showPw ? "text" : "password"}
              value={form.password}
              onChange={set("password")}
              placeholder="••••••••"
              error={errors.password}
              hint={!errors.password ? "Use the password issued to you." : undefined}
              autoComplete="current-password"
              trailing={{ onClick: () => setShowPw((s) => !s), label: showPw ? "Hide password" : "Show password", icon: showPw ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" /> }}
            />

            <button
              type="submit"
              disabled={loading}
              className="group flex w-full items-center justify-center gap-2 rounded-full px-5 py-3.5 text-[15px] font-semibold text-[#05231B] transition-all duration-300 ease-out active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
              style={{ background: ACCENT }}
            >
              {loading ? (<><Loader2 className="h-4 w-4 animate-spin" />Signing in…</>) : (<>Sign in<ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5" /></>)}
            </button>
          </form>

          <p className="mt-6 text-center text-[13px] leading-relaxed text-[#5E7A6E]">
            Accounts are created by {ENV.companyName}. Contact your Admin for access.
          </p>

          <p className="mt-8 text-center text-[12px] text-[#8ba69b]">
            Designed and developed by{" "}
            <a href={DEVELOPER.url} target="_blank" rel="noopener noreferrer" className="font-medium text-[#0E9E6E] underline-offset-4 hover:underline">{DEVELOPER.name}</a>
          </p>
        </div>
      </section>
    </main>
  );
}
