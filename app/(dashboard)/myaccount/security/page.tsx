"use client";

import { useState, useCallback } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { useAuth } from "@/context/AuthContext";
import api from "@/lib/api/api";

type PasswordTab = "current" | "email" | "sms";
type TwoFAStep = "idle" | "verify";

// ——— Icons
const LockIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="11" width="18" height="11" rx="2" /><path d="M7 11V7a5 5 0 0 1 10 0v4" />
  </svg>
);

const MailIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
    <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" /><polyline points="22,6 12,13 2,6" />
  </svg>
);

const PhoneIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
    <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.69 13a19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 3.56 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L7.91 9.91a16 16 0 0 0 6.17 6.17l.87-.87a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z" />
  </svg>
);

const EyeIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" /><circle cx="12" cy="12" r="3" />
  </svg>
);

const EyeOffIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" /><line x1="1" y1="1" x2="23" y2="23" />
  </svg>
);

const XIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
  </svg>
);

const CheckCircleIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="#16a34a" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
    <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" /><polyline points="22 4 12 14.01 9 11.01" />
  </svg>
);

const ArrowLeftIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="15 18 9 12 15 6" />
  </svg>
);

const RefreshIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="23 4 23 10 17 10" /><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10" />
  </svg>
);

// ——— Password Field cu show/hide
function PasswordField({
  label,
  name,
  value,
  onChange,
  placeholder,
}: {
  label: string;
  name: string;
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  placeholder?: string;
}) {
  const [show, setShow] = useState(false);
  return (
    <div>
      <label className="block text-sm font-medium text-[#1a1a1a] mb-1.5">{label}</label>
      <div className="relative">
        <input
          type={show ? "text" : "password"}
          name={name}
          value={value}
          onChange={onChange}
          placeholder={placeholder || "••••••••"}
          className="w-full border border-gray-300 rounded-lg px-3.5 py-2.5 pr-10 text-sm text-[#1a1a1a] focus:outline-none focus:ring-2 focus:ring-gray-900 focus:border-transparent transition placeholder-gray-400"
        />
        <button
          type="button"
          onClick={() => setShow((s) => !s)}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-[#1a1a1a]"
        >
          {show ? <EyeOffIcon /> : <EyeIcon />}
        </button>
      </div>
    </div>
  );
}

// ——— Option Card — selectarea metodei
const OPTIONS: { key: PasswordTab; label: string; desc: string; icon: React.ReactNode }[] = [
  {
    key: "current",
    label: "Parolă curentă",
    desc: "Schimbați parola folosind parola actuală",
    icon: <LockIcon />,
  },
  {
    key: "email",
    label: "Prin email",
    desc: "Primiți un link de resetare pe adresa dvs. de email",
    icon: <MailIcon />,
  },
  {
    key: "sms",
    label: "Prin SMS",
    desc: "Primiți un cod OTP pe numărul de telefon înregistrat",
    icon: <PhoneIcon />,
  },
];

// ——— Password Modal
function PasswordModal({ onClose }: { onClose: () => void }) {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<PasswordTab | null>(null);

  // Tab 1 — Parolă curentă
  const [currentForm, setCurrentForm] = useState({ current_password: "", new_password: "", confirm_new_password: "" });
  const [currentLoading, setCurrentLoading] = useState(false);
  const handleCurrentChange = (e: React.ChangeEvent<HTMLInputElement>) => setCurrentForm((p) => ({ ...p, [e.target.name]: e.target.value }));
  const handleCurrentSave = async () => {
    if (currentForm.new_password !== currentForm.confirm_new_password) { toast.error("Parolele noi nu coincid."); return; }
    setCurrentLoading(true);
    try { await api.changePassword(currentForm); toast.success("Parola a fost schimbată cu succes."); onClose(); }
    catch (err: any) { toast.error(err?.message || "Eroare la schimbarea parolei."); }
    finally { setCurrentLoading(false); }
  };

  // Tab 2 — Email
  const [emailLoading, setEmailLoading] = useState(false);
  const [emailSent, setEmailSent] = useState(false);
  const handleEmailReset = async () => {
    if (!user?.email) return;
    setEmailLoading(true);
    try { await api.forgotPassword(user.email); setEmailSent(true); }
    catch (err: any) { toast.error(err?.message || "Eroare la trimiterea email-ului."); }
    finally { setEmailLoading(false); }
  };

  // Tab 3 — SMS
  const [smsStep, setSmsStep] = useState<"request" | "verify">("request");
  const [otpCode, setOtpCode] = useState("");
  const [smsForm, setSmsForm] = useState({ new_password: "", confirm_new_password: "" });
  const [smsLoading, setSmsLoading] = useState(false);
  const [resendLoading, setResendLoading] = useState(false);
  const handleSmsChange = (e: React.ChangeEvent<HTMLInputElement>) => setSmsForm((p) => ({ ...p, [e.target.name]: e.target.value }));
  const handleSendOtp = async () => {
    if (!user?.phone_number) { toast.error("Nu ai un număr de telefon asociat contului."); return; }
    setSmsLoading(true);
    try { await api.resendResetOtp(user.phone_number); setSmsStep("verify"); toast.success("Codul OTP a fost trimis."); }
    catch (err: any) { toast.error(err?.message || "Eroare la trimiterea OTP."); }
    finally { setSmsLoading(false); }
  };
  const handleResendOtp = async () => {
    if (!user?.phone_number) return;
    setResendLoading(true);
    try { await api.resendResetOtp(user.phone_number); toast.success("Codul a fost retrimis."); }
    catch (err: any) { toast.error(err?.message || "Eroare."); }
    finally { setResendLoading(false); }
  };
  const handleSmsReset = async () => {
    if (smsForm.new_password !== smsForm.confirm_new_password) { toast.error("Parolele nu coincid."); return; }
    if (!user?.phone_number) return;
    setSmsLoading(true);
    try { await api.resetPassword({ otp: otpCode, identifier: user.phone_number, new_password: smsForm.new_password, confirm_new_password: smsForm.confirm_new_password }); toast.success("Parola a fost resetată cu succes."); onClose(); }
    catch (err: any) { toast.error(err?.message || "Eroare la resetarea parolei."); }
    finally { setSmsLoading(false); }
  };

  const goBack = () => {
    setActiveTab(null);
    setSmsStep("request");
    setOtpCode("");
    setEmailSent(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 sm:px-4">
      <div className="bg-white w-full sm:max-w-md sm:rounded-2xl rounded-t-2xl overflow-hidden max-h-screen overflow-y-auto">

        {/* Drag handle - mobile only */}
        <div className="flex justify-center pt-3 pb-1 sm:hidden">
          <div className="w-10 h-1 bg-gray-300 rounded-full" />
        </div>

        {/* Header */}
        <div className="flex items-center justify-between px-6 pt-6 pb-4">
          <div className="flex items-center gap-3">
            {activeTab && (
              <button onClick={goBack} className="text-gray-400 hover:text-[#1a1a1a] transition-colors mr-1">
                <ArrowLeftIcon />
              </button>
            )}
            <div>
              <h2 className="text-base font-semibold text-[#1a1a1a]">
                {!activeTab && "Schimbați parola"}
                {activeTab === "current" && "Schimbați parola"}
                {activeTab === "email" && "Resetare prin email"}
                {activeTab === "sms" && (smsStep === "request" ? "Resetare prin SMS" : "Introduceți codul OTP")}
              </h2>
              {!activeTab && <p className="text-xs text-[#1a1a1a] mt-0.5">Alegeți o metodă de resetare</p>}
            </div>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-[#1a1a1a] transition-colors p-1 rounded-lg hover:bg-gray-100">
            <XIcon />
          </button>
        </div>

        <div className="px-6 pb-6 space-y-3">

          {/* Step 0 — Selectare metodă */}
          {!activeTab && OPTIONS.map((opt) => (
            <button
              key={opt.key}
              onClick={() => setActiveTab(opt.key)}
              className="w-full flex items-center gap-4 p-4 border border-gray-200 rounded-xl hover:border-gray-900 hover:bg-gray-50 transition-all text-left group"
            >
              <div className="w-10 h-10 rounded-xl bg-gray-100 group-hover:bg-gray-200 flex items-center justify-center text-[#1a1a1a] shrink-0 transition-colors">
                {opt.icon}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-[#1a1a1a]">{opt.label}</p>
                <p className="text-xs text-[#1a1a1a] mt-0.5">{opt.desc}</p>
              </div>
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-gray-300 group-hover:text-[#1a1a1a] shrink-0 transition-colors">
                <polyline points="9 18 15 12 9 6" />
              </svg>
            </button>
          ))}

          {/* Tab 1 — Parolă curentă */}
          {activeTab === "current" && (
            <div className="space-y-4 pt-1">
              <PasswordField label="Parola curentă" name="current_password" value={currentForm.current_password} onChange={handleCurrentChange} />
              <PasswordField label="Parola nouă" name="new_password" value={currentForm.new_password} onChange={handleCurrentChange} placeholder="Minim 8 caractere" />
              <PasswordField label="Confirmați parola nouă" name="confirm_new_password" value={currentForm.confirm_new_password} onChange={handleCurrentChange} />
              <div className="flex gap-3 pt-2">
                <button onClick={goBack} className="flex-1 px-4 py-2.5 border border-gray-300 bg-white text-sm font-medium text-[#1a1a1a] rounded-lg hover:bg-gray-50 transition-colors">
                  Înapoi
                </button>
                <button onClick={handleCurrentSave} disabled={currentLoading} className="flex-1 px-4 py-2.5 bg-[#008060] hover:bg-[#006e52] disabled:opacity-60 text-white text-sm font-medium rounded-lg transition-colors">
                  {currentLoading ? "Se salvează..." : "Salvează parola"}
                </button>
              </div>
            </div>
          )}

          {/* Tab 2 — Email */}
          {activeTab === "email" && (
            !emailSent ? (
              <div className="space-y-4 pt-1">
                <div className="flex items-start gap-3 p-4 bg-blue-50 rounded-xl border border-blue-100">
                  <MailIcon />
                  <div>
                    <p className="text-sm font-medium text-[#1a1a1a]">Link trimis la:</p>
                    <p className="text-sm text-blue-700 font-semibold mt-0.5">{user?.email}</p>
                  </div>
                </div>
                <p className="text-xs text-[#1a1a1a]">
                  Veți primi un email cu un link securizat pentru resetarea parolei. Link-ul este valabil 1 oră.
                </p>
                <div className="flex gap-3 pt-1">
                  <button onClick={goBack} className="flex-1 px-4 py-2.5 border border-gray-300 bg-white text-sm font-medium text-[#1a1a1a] rounded-lg hover:bg-gray-50 transition-colors">
                    Înapoi
                  </button>
                  <button onClick={handleEmailReset} disabled={emailLoading} className="flex-1 px-4 py-2.5 bg-[#008060] hover:bg-[#006e52] disabled:opacity-60 text-white text-sm font-medium rounded-lg transition-colors">
                    {emailLoading ? "Se trimite..." : "Trimiteți link-ul"}
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-center text-center py-6 space-y-3">
                <CheckCircleIcon />
                <div>
                  <p className="text-sm font-semibold text-[#1a1a1a]">Email trimis cu succes!</p>
                  <p className="text-xs text-[#1a1a1a] mt-1">Verificați inbox-ul la <span className="font-medium">{user?.email}</span>.<br />Nu uitați să verificați și folderul Spam.</p>
                </div>
                <button onClick={onClose} className="mt-2 px-6 py-2.5 bg-[#008060] hover:bg-[#006e52] text-white text-sm font-medium rounded-lg transition-colors">
                  Închide
                </button>
              </div>
            )
          )}

          {/* Tab 3 — SMS */}
          {activeTab === "sms" && smsStep === "request" && (
            <div className="space-y-4 pt-1">
              <div className="flex items-start gap-3 p-4 bg-gray-50 rounded-xl border border-gray-200">
                <PhoneIcon />
                <div>
                  <p className="text-sm font-medium text-[#1a1a1a]">Cod trimis la:</p>
                  <p className="text-sm font-semibold text-[#1a1a1a] mt-0.5">{user?.phone_number || "—"}</p>
                </div>
              </div>
              <p className="text-xs text-[#1a1a1a]">
                Veți primi un SMS cu un cod de verificare. Codul este valabil 10 minute.
              </p>
              <div className="flex gap-3 pt-1">
                <button onClick={goBack} className="flex-1 px-4 py-2.5 border border-gray-300 bg-white text-sm font-medium text-[#1a1a1a] rounded-lg hover:bg-gray-50 transition-colors">
                  Înapoi
                </button>
                <button onClick={handleSendOtp} disabled={smsLoading} className="flex-1 px-4 py-2.5 bg-[#008060] hover:bg-[#006e52] disabled:opacity-60 text-white text-sm font-medium rounded-lg transition-colors">
                  {smsLoading ? "Se trimite..." : "Trimiteți codul"}
                </button>
              </div>
            </div>
          )}

          {activeTab === "sms" && smsStep === "verify" && (
            <div className="space-y-4 pt-1">
              {/* OTP input */}
              <div>
                <label className="block text-sm font-medium text-[#1a1a1a] mb-1.5">Cod OTP</label>
                <input
                  type="text"
                  value={otpCode}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => setOtpCode(e.target.value)}
                  placeholder="000000"
                  maxLength={6}
                  className="w-full border border-gray-300 rounded-lg px-3.5 py-2.5 text-center text-2xl font-semibold tracking-[0.5em] text-[#1a1a1a] focus:outline-none focus:ring-2 focus:ring-gray-900 focus:border-transparent transition placeholder-gray-300"
                />
                <button
                  onClick={handleResendOtp}
                  disabled={resendLoading}
                  className="flex items-center gap-1.5 text-xs text-blue-600 hover:text-blue-800 hover:underline mt-2 disabled:opacity-50"
                >
                  <RefreshIcon />
                  {resendLoading ? "Se retrimite..." : "Retrimite codul"}
                </button>
              </div>
              <PasswordField label="Parola nouă" name="new_password" value={smsForm.new_password} onChange={handleSmsChange} placeholder="Minim 8 caractere" />
              <PasswordField label="Confirmați parola nouă" name="confirm_new_password" value={smsForm.confirm_new_password} onChange={handleSmsChange} />
              <div className="flex gap-3 pt-1">
                <button onClick={() => setSmsStep("request")} className="flex-1 px-4 py-2.5 border border-gray-300 bg-white text-sm font-medium text-[#1a1a1a] rounded-lg hover:bg-gray-50 transition-colors">
                  Înapoi
                </button>
                <button onClick={handleSmsReset} disabled={smsLoading} className="flex-1 px-4 py-2.5 bg-[#008060] hover:bg-[#006e52] disabled:opacity-60 text-white text-sm font-medium rounded-lg transition-colors">
                  {smsLoading ? "Se procesează..." : "Resetați parola"}
                </button>
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  );
}

// ——— 2FA Verify Modal
function TwoFAVerifyModal({ verificationToken, onClose, onSuccess }: { verificationToken: string; onClose: () => void; onSuccess: () => void }) {
  const [otp, setOtp] = useState("");
  const [loading, setLoading] = useState(false);

  const handleVerify = async () => {
    if (!otp || otp.length < 4) { toast.error("Introduceți codul OTP primit."); return; }
    setLoading(true);
    try { await api.verifyOtp(verificationToken, otp); toast.success("Autentificarea în doi pași a fost activată."); onSuccess(); }
    catch (err: any) { toast.error(err?.message || "Cod OTP invalid sau expirat."); }
    finally { setLoading(false); }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 sm:px-4">
      <div className="bg-white w-full sm:max-w-sm sm:rounded-2xl rounded-t-2xl overflow-hidden">
        <div className="flex items-center justify-between px-6 pt-6 pb-4">
          <h2 className="text-base font-semibold text-[#1a1a1a]">Verificați codul OTP</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-[#1a1a1a] p-1 rounded-lg hover:bg-gray-100 transition-colors">
            <XIcon />
          </button>
        </div>
        <div className="px-6 pb-6 space-y-4">
          <p className="text-sm text-[#1a1a1a]">Introduceți codul primit prin SMS pentru a activa 2FA.</p>
          <div>
            <label className="block text-sm font-medium text-[#1a1a1a] mb-1.5">Cod OTP</label>
            <input
              type="text"
              value={otp}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => setOtp(e.target.value)}
              placeholder="000000"
              maxLength={6}
              className="w-full border border-gray-300 rounded-lg px-3.5 py-2.5 text-center text-2xl font-semibold tracking-[0.5em] text-[#1a1a1a] focus:outline-none focus:ring-2 focus:ring-gray-900 focus:border-transparent transition placeholder-gray-300"
            />
          </div>
          <div className="flex gap-3">
            <button onClick={onClose} className="flex-1 px-4 py-2.5 border border-gray-300 bg-white text-sm font-medium text-[#1a1a1a] rounded-lg hover:bg-gray-50 transition-colors">
              Anulează
            </button>
            <button onClick={handleVerify} disabled={loading} className="flex-1 px-4 py-2.5 bg-[#008060] hover:bg-[#006e52] disabled:opacity-60 text-white text-sm font-medium rounded-lg transition-colors">
              {loading ? "Se verifică..." : "Activați 2FA"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// ——— Main Page
export default function SecurityPage() {
  const { user, refreshUser } = useAuth();
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [twoFAStep, setTwoFAStep] = useState<TwoFAStep>("idle");
  const [verificationToken, setVerificationToken] = useState("");
  const [twoFaLoading, setTwoFaLoading] = useState(false);

  const handle2FAToggle = useCallback(async () => {
    if (user?.is_2fa_enabled) {
      setTwoFaLoading(true);
      try { await api.toggle2FA({ enable: false }); await refreshUser(); toast.success("Autentificarea în doi pași a fost dezactivată."); }
      catch (err: any) { toast.error(err?.message || "Eroare la dezactivarea 2FA."); }
      finally { setTwoFaLoading(false); }
    } else {
      if (!user?.phone_number) { toast.error("Trebuie să ai un număr de telefon pentru a activa 2FA."); return; }
      setTwoFaLoading(true);
      try {
        const res: any = await api.toggle2FA({ enable: true, phone_number: user.phone_number });
        if (res?.verification_token) { setVerificationToken(res.verification_token); setTwoFAStep("verify"); }
      }
      catch (err: any) { toast.error(err?.message || "Eroare la activarea 2FA."); }
      finally { setTwoFaLoading(false); }
    }
  }, [user, refreshUser]);

  const handle2FAVerifySuccess = useCallback(async () => {
    setTwoFAStep("idle");
    setVerificationToken("");
    await refreshUser();
  }, [refreshUser]);

  const handle2FAVerifyClose = useCallback(() => {
    setTwoFAStep("idle");
    setVerificationToken("");
  }, []);

  return (
    <div className="min-h-screen bg-white">
      <div className="max-w-2xl mx-auto px-4 sm:px-6">

        {/* Back */}
        <div className="mb-6">
          <Link href="/myaccount" className="inline-flex items-center gap-1.5 text-sm text-blue-600 hover:text-blue-800 hover:underline">
            <ArrowLeftIcon />
            Înapoi la contul meu
          </Link>
        </div>

        {/* Header */}
        <div className="mb-2">
          <h1 className="text-3xl font-bold text-[#1a1a1a] leading-tight">Setări de securitate</h1>
          <p className="text-sm text-[#1a1a1a] mt-1">Gestionați parola și securitatea contului dvs.</p>
        </div>

        <hr className="border-gray-200 mb-0" />

        {/* Parolă */}
        <div className="py-5 border-b border-gray-200 flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-0">
          <span className="text-sm font-medium text-[#1a1a1a] sm:w-44 shrink-0">Parolă</span>
          <div className="flex-1">
            <span className="text-sm text-[#1a1a1a] tracking-widest">••••••••</span>
            <p className="text-xs text-[#1a1a1a] mt-1">Folosiți o parolă puternică pe care nu o utilizați în altă parte.</p>
          </div>
          <button onClick={() => setShowPasswordModal(true)} className="text-sm text-blue-600 hover:text-blue-800 hover:underline sm:ml-4 shrink-0 self-start">
            Schimbați
          </button>
        </div>

        {/* 2FA */}
        <div className="py-5 border-b border-gray-200 flex flex-col sm:flex-row sm:items-start gap-2 sm:gap-0">
          <span className="text-sm font-medium text-[#1a1a1a] sm:w-44 shrink-0 sm:pt-1">Autentificare în doi pași</span>
          <div className="flex-1">
            <p className="text-xs text-[#1a1a1a] mt-1">
              {user?.is_2fa_enabled
                ? `Activ — codurile OTP sunt trimise pe ${user.phone_number}`
                : "Adaugă un nivel suplimentar de securitate folosind numărul tău de telefon."}
            </p>
            {!user?.phone_number && !user?.is_2fa_enabled && (
              <p className="text-xs text-orange-500 mt-1">
                ⚠ Trebuie să adaugi un număr de telefon din{" "}
                <Link href="/myaccount/profile" className="underline">Detalii personale</Link>{" "}
                pentru a activa 2FA.
              </p>
            )}
          </div>
          <div className="sm:ml-4 shrink-0 self-start sm:pt-0.5">
            <button
              onClick={handle2FAToggle}
              disabled={twoFaLoading || (!user?.is_2fa_enabled && !user?.phone_number)}
              className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors disabled:opacity-50 ${user?.is_2fa_enabled ? "bg-gray-900" : "bg-gray-200"}`}
            >
              <span className={`inline-block h-4 w-4 rounded-full bg-white transition-transform ${user?.is_2fa_enabled ? "translate-x-6" : "translate-x-1"}`} />
            </button>
          </div>
        </div>

      </div>

      {showPasswordModal && <PasswordModal onClose={() => setShowPasswordModal(false)} />}
      {twoFAStep === "verify" && verificationToken && (
        <TwoFAVerifyModal verificationToken={verificationToken} onClose={handle2FAVerifyClose} onSuccess={handle2FAVerifySuccess} />
      )}
    </div>
  );
}