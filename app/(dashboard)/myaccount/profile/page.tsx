"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { useAuth } from "@/context/AuthContext";
import api from "@/lib/api/api";

// ——— Sub-componente

function Row({ label, value, onEdit }: { label: string; value: string; onEdit: () => void }) {
  return (
    <div className="py-5 border-b border-gray-200 flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-0">
      <span className="text-sm font-medium text-[#1a1a1a] sm:w-44 shrink-0">{label}</span>
      <span className="flex-1 text-sm text-[#1a1a1a]">{value}</span>
      <button
        onClick={onEdit}
        className="text-sm text-blue-600 hover:text-blue-800 hover:underline sm:ml-4 shrink-0 text-left"
      >
        Bearbeiten
      </button>
    </div>
  );
}

function ActionButtons({
  onSave,
  onCancel,
  loading,
}: {
  onSave: () => void;
  onCancel: () => void;
  loading: boolean;
}) {
  return (
    <div className="flex justify-end mt-3">
      <button
        onClick={onSave}
        disabled={loading}
        className="px-5 py-2 bg-blue-600 hover:bg-blue-800 disabled:opacity-60 text-white text-sm font-semibold rounded transition-colors"
      >
        {loading ? "Wird gespeichert..." : "Speichern"}
      </button>
    </div>
  );
}

// ——— Page

export default function ProfilePage() {
  const { user, refreshUser } = useAuth();

  // ——— Nume
  const [editingInfo, setEditingInfo] = useState(false);
  const [infoForm, setInfoForm] = useState({ first_name: "", last_name: "" });
  const [infoLoading, setInfoLoading] = useState(false);

  useEffect(() => {
    if (user) {
      setInfoForm({ first_name: user.first_name, last_name: user.last_name });
    }
  }, [user]);

  const handleInfoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setInfoForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleInfoSave = async () => {
    setInfoLoading(true);
    try {
      await api.updateProfile(infoForm);
      await refreshUser();
      setEditingInfo(false);
      toast.success("Name wurde erfolgreich aktualisiert.");
    } catch (err: any) {
      toast.error(err?.message || "Fehler beim Speichern des Namens.");
    } finally {
      setInfoLoading(false);
    }
  };

  const handleInfoCancel = () => {
    if (user) setInfoForm({ first_name: user.first_name, last_name: user.last_name });
    setEditingInfo(false);
  };

  // ——— Telefon
  const [editingPhone, setEditingPhone] = useState(false);
  const [phoneForm, setPhoneForm] = useState("");
  const [phoneLoading, setPhoneLoading] = useState(false);

  useEffect(() => {
    if (user) setPhoneForm(user.phone_number || "");
  }, [user]);

  const handlePhoneSave = async () => {
    setPhoneLoading(true);
    try {
      await api.updatePhoneNumber(phoneForm);
      await refreshUser();
      setEditingPhone(false);
      toast.success("Telefonnummer wurde erfolgreich aktualisiert.");
    } catch (err: any) {
      toast.error(err?.message || "Fehler beim Speichern der Telefonnummer.");
    } finally {
      setPhoneLoading(false);
    }
  };

  const handlePhoneCancel = () => {
    if (user) setPhoneForm(user.phone_number || "");
    setEditingPhone(false);
  };

  const initials = user
    ? `${user.first_name[0] || ""}${user.last_name[0] || ""}`
    : "";

  if (!user) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <p className="text-sm text-gray-500">Profil wird geladen...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white">
      <div className="max-w-2xl mx-auto px-4 sm:px-6">

        {/* Back button */}
        <div className="mb-6">
          <Link
            href="/myaccount"
            className="inline-flex items-center gap-1.5 text-sm text-blue-600 hover:text-blue-800 hover:underline"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="15 18 9 12 15 6" />
            </svg>
            Zurück zu meinem Konto
          </Link>
        </div>

        {/* Header */}
        <div className="flex items-start justify-between mb-2">
          <div>
            <h1 className="text-3xl font-bold text-[#1a1a1a] leading-tight">Persönliche Daten</h1>
            <p className="text-sm text-[#1a1a1a] mt-1">
              Aktualisieren Sie Ihre Informationen und erfahren Sie, wie diese verwendet werden.
            </p>
          </div>
          <div className="w-14 h-14 rounded-full bg-yellow-400 flex items-center justify-center shrink-0 ml-4 cursor-pointer relative overflow-hidden group border-2 border-gray-200">
            <span className="text-white text-base font-semibold">{initials}</span>
            <div className="absolute inset-0 bg-black/30 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
              <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
                <circle cx="12" cy="13" r="4" />
              </svg>
            </div>
          </div>
        </div>

        <hr className="border-gray-200 mb-0" />

        {/* ---- Nume ---- */}
        {!editingInfo ? (
          <Row
            label="Name"
            value={`${user.first_name} ${user.last_name}`}
            onEdit={() => setEditingInfo(true)}
          />
        ) : (
          <div className="py-5 border-b border-gray-200">
            <div className="flex flex-col sm:flex-row sm:items-start gap-4">
              <span className="text-sm font-medium text-[#1a1a1a] sm:w-44 shrink-0 pt-6">Name</span>
              <div className="flex-1">
                <div className="flex flex-col sm:flex-row gap-3">
                  <div className="flex-1">
                    <label className="text-xs text-placeholder mb-1 block">
                      Vorname <span className="text-red-600">*</span>
                    </label>
                    <input
                      name="first_name"
                      value={infoForm.first_name}
                      onChange={handleInfoChange}
                      className="w-full border border-blue-500 rounded px-3 py-2 text-sm text-[#1a1a1a] focus:outline-none focus:ring-2 focus:ring-blue-200"
                    />
                  </div>
                  <div className="flex-1">
                    <label className="text-xs text-placeholder mb-1 block">
                      Nachname <span className="text-red-600">*</span>
                    </label>
                    <input
                      name="last_name"
                      value={infoForm.last_name}
                      onChange={handleInfoChange}
                      className="w-full border border-blue-500 rounded px-3 py-2 text-sm text-[#1a1a1a] focus:outline-none focus:ring-2 focus:ring-blue-200"
                    />
                  </div>
                  <div className="flex items-end pb-2 shrink-0">
                    <button
                      onClick={handleInfoCancel}
                      className="text-sm text-blue-600 hover:text-blue-800 hover:underline whitespace-nowrap"
                    >
                      Abbrechen
                    </button>
                  </div>
                </div>
                <ActionButtons onSave={handleInfoSave} onCancel={handleInfoCancel} loading={infoLoading} />
              </div>
            </div>
          </div>
        )}

        {/* ---- Email (read-only) ---- */}
        <div className="py-5 border-b border-gray-200 flex flex-col sm:flex-row sm:items-start gap-2 sm:gap-0">
          <span className="text-sm font-medium text-[#1a1a1a] sm:w-44 shrink-0">E-Mail-Adresse</span>
          <div className="flex-1">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-sm text-[#1a1a1a]">{user.email}</span>
              <span className="text-xs font-semibold text-white bg-green-700 px-2 py-0.5 rounded">Verifiziert</span>
            </div>
            <p className="text-xs text-[#1a1a1a] mt-1">
              Dies ist die E-Mail-Adresse, die Sie zur Anmeldung verwenden. Hier erhalten Sie auch die Bestätigungen Ihrer Termine.
            </p>
          </div>
        </div>

        {/* ---- Telefon ---- */}
        {!editingPhone ? (
          <div className="py-5 border-b border-gray-200 flex flex-col sm:flex-row sm:items-start gap-2 sm:gap-0">
            <span className="text-sm font-medium text-[#1a1a1a] sm:w-44 shrink-0">Telefonnummer</span>
            <div className="flex-1">
              <div className="flex items-center gap-2">
                <span className="text-xl">🇦🇹</span> {/* Schimbat la steagul Austriei */}
                <span className="text-sm text-[#1a1a1a]">{user.phone_number || "—"}</span>
              </div>
              <p className="text-xs text-[#1a1a1a] mt-1">
                Anwälte, bei denen Sie Termine buchen, werden diese Nummer verwenden, falls sie Sie kontaktieren müssen.
              </p>
            </div>
            <button
              onClick={() => setEditingPhone(true)}
              className="text-sm text-blue-600 hover:text-blue-800 hover:underline sm:ml-4 shrink-0 self-start"
            >
              Bearbeiten
            </button>
          </div>
        ) : (
          <div className="py-5 border-b border-gray-200">
            <div className="flex flex-col sm:flex-row sm:items-start gap-4">
              <span className="text-sm font-medium text-[#1a1a1a] sm:w-44 shrink-0 pt-6">Telefonnummer</span>
              <div className="flex-1">
                <div className="flex items-end gap-3">
                  <div className="flex-1">
                    <label className="text-xs text-[#1a1a1a] mb-1 block">
                      Telefon <span className="text-red-600">*</span>
                    </label>
                    <input
                      type="tel"
                      value={phoneForm}
                      onChange={(e: React.ChangeEvent<HTMLInputElement>) => setPhoneForm(e.target.value)}
                      className="w-full border border-blue-500 rounded px-3 py-2 text-sm text-[#1a1a1a] focus:outline-none focus:ring-2 focus:ring-blue-200"
                    />
                  </div>
                  <div className="pb-2 shrink-0">
                    <button
                      onClick={handlePhoneCancel}
                      className="text-sm text-blue-600 hover:text-blue-800 hover:underline whitespace-nowrap"
                    >
                      Abbrechen
                    </button>
                  </div>
                </div>
                <ActionButtons onSave={handlePhoneSave} onCancel={handlePhoneCancel} loading={phoneLoading} />
              </div>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}