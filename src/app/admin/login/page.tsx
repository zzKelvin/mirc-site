"use client";

import { useState, FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Lock, Mail, ArrowLeft, KeyRound, Loader2 } from "lucide-react";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // Password recovery state
  const [recoverMode, setRecoverMode] = useState(false);
  const [recoverStep, setRecoverStep] = useState<"request" | "reset">("request");
  const [recoverEmail, setRecoverEmail] = useState("");
  const [recoverCode, setRecoverCode] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [recoverMsg, setRecoverMsg] = useState("");
  const [devCode, setDevCode] = useState("");

  async function handleLogin(e: FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Erro ao entrar.");
      router.push("/admin");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro ao entrar.");
    } finally {
      setLoading(false);
    }
  }

  async function handleRecoverRequest(e: FormEvent) {
    e.preventDefault();
    setError("");
    setRecoverMsg("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/recover", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "request", email: recoverEmail }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Erro ao solicitar código.");
      setRecoverMsg(data.message);
      if (data.devResetCode) setDevCode(data.devResetCode);
      setRecoverStep("reset");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro ao recuperar senha.");
    } finally {
      setLoading(false);
    }
  }

  async function handleRecoverReset(e: FormEvent) {
    e.preventDefault();
    setError("");
    setRecoverMsg("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/recover", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "reset",
          email: recoverEmail,
          code: recoverCode,
          newPassword,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Erro ao redefinir senha.");
      setRecoverMsg(data.message);
      setDevCode("");
      setTimeout(() => {
        setRecoverMode(false);
        setRecoverStep("request");
        setRecoverMsg("");
      }, 2000);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro ao redefinir senha.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen flex-col justify-center bg-[#0B1320] px-4 py-12 sm:px-6 lg:px-8">
      <div className="mx-auto w-full max-w-md">
        <Link
          href="/"
          className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-slate-300 hover:text-white"
        >
          <ArrowLeft className="h-4 w-4" />
          Voltar ao site da igreja
        </Link>

        <div className="rounded-3xl border border-white/10 bg-white p-8 shadow-2xl">
          <div className="flex flex-col items-center text-center">
            <img
              src="/images/logo.png"
              alt="Ministério Recomeçar em Cristo"
              className="h-16 w-16 rounded-full object-cover ring-2 ring-[#C89B3C]"
            />
            <h1 className="mt-4 font-serif text-2xl font-bold text-slate-900">
              {recoverMode ? "Recuperar Senha" : "Painel Administrativo"}
            </h1>
            <p className="mt-1 text-xs text-slate-500">
              Ministério Recomeçar em Cristo • Área Restrita
            </p>
          </div>

          {error && (
            <div className="mt-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-700">
              {error}
            </div>
          )}

          {recoverMsg && (
            <div className="mt-5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-medium text-emerald-800">
              {recoverMsg}
              {devCode && (
                <div className="mt-2 font-mono text-sm font-bold text-emerald-950">
                  Código: {devCode}
                </div>
              )}
            </div>
          )}

          {!recoverMode ? (
            <form onSubmit={handleLogin} className="mt-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wide text-slate-600">
                  E-mail
                </label>
                <div className="relative mt-1.5">
                  <Mail className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="admin@mirc.org.br"
                    className="w-full rounded-xl border border-slate-200 py-2.5 pl-10 pr-4 text-sm focus:border-[#1F8A4C] focus:outline-none focus:ring-2 focus:ring-[#1F8A4C]/20"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wide text-slate-600">
                  Senha
                </label>
                <div className="relative mt-1.5">
                  <Lock className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full rounded-xl border border-slate-200 py-2.5 pl-10 pr-4 text-sm focus:border-[#1F8A4C] focus:outline-none focus:ring-2 focus:ring-[#1F8A4C]/20"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#1F8A4C] py-3 text-sm font-bold text-white transition-colors hover:bg-[#186e3c] disabled:opacity-60"
              >
                {loading && <Loader2 className="h-4 w-4 animate-spin" />}
                Entrar no Sistema
              </button>

              <div className="text-center">
                <button
                  type="button"
                  onClick={() => {
                    setError("");
                    setRecoverMode(true);
                  }}
                  className="text-xs font-medium text-[#1F8A4C] hover:underline"
                >
                  Esqueci minha senha
                </button>
              </div>
            </form>
          ) : recoverStep === "request" ? (
            <form onSubmit={handleRecoverRequest} className="mt-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wide text-slate-600">
                  E-mail cadastrado
                </label>
                <input
                  type="email"
                  required
                  value={recoverEmail}
                  onChange={(e) => setRecoverEmail(e.target.value)}
                  placeholder="seu@email.com"
                  className="mt-1.5 w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm focus:border-[#1F8A4C] focus:outline-none"
                />
              </div>
              <button
                type="submit"
                disabled={loading}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#1F8A4C] py-3 text-sm font-bold text-white hover:bg-[#186e3c]"
              >
                {loading && <Loader2 className="h-4 w-4 animate-spin" />}
                Solicitar código de recuperação
              </button>
              <button
                type="button"
                onClick={() => setRecoverMode(false)}
                className="w-full text-center text-xs font-medium text-slate-500 hover:text-slate-800"
              >
                Voltar ao login
              </button>
            </form>
          ) : (
            <form onSubmit={handleRecoverReset} className="mt-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wide text-slate-600">
                  Código de 6 dígitos
                </label>
                <div className="relative mt-1.5">
                  <KeyRound className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
                  <input
                    type="text"
                    required
                    value={recoverCode}
                    onChange={(e) => setRecoverCode(e.target.value)}
                    placeholder="123456"
                    className="w-full rounded-xl border border-slate-200 py-2.5 pl-10 pr-4 text-sm"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wide text-slate-600">
                  Nova senha (mín. 6 caracteres)
                </label>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm"
                />
              </div>
              <button
                type="submit"
                disabled={loading}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#1F8A4C] py-3 text-sm font-bold text-white hover:bg-[#186e3c]"
              >
                {loading && <Loader2 className="h-4 w-4 animate-spin" />}
                Redefinir senha
              </button>
              <button
                type="button"
                onClick={() => {
                  setRecoverMode(false);
                  setRecoverStep("request");
                }}
                className="w-full text-center text-xs font-medium text-slate-500 hover:text-slate-800"
              >
                Voltar ao login
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
