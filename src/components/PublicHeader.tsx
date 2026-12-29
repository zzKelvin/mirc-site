"use client";

import { useState } from "react";
import Link from "next/link";
import { Menu, X, UserPlus, Lock } from "lucide-react";

interface PublicHeaderProps {
  churchName: string;
  shortName: string;
  logoUrl?: string | null;
}

export function PublicHeader({
  churchName,
  shortName,
  logoUrl,
}: PublicHeaderProps) {
  const [open, setOpen] = useState(false);

  const navLinks = [
    { href: "/#inicio", label: "Início" },
    { href: "/#sobre", label: "Sobre Nós" },
    { href: "/#programacao", label: "Cultos" },
    { href: "/#localizacao", label: "Localização" },
  ];

  return (
    <header className="sticky top-0 z-50 border-b border-slate-200/80 bg-white/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center gap-3">
          {logoUrl ? (
            <img
              src={logoUrl}
              alt={churchName}
              className="h-11 w-11 rounded-full object-cover ring-2 ring-[#C89B3C]/50"
            />
          ) : (
            <div className="flex h-11 w-11 items-center justify-center rounded-full bg-slate-900 text-sm font-bold text-[#D4AF37]">
              {shortName}
            </div>
          )}
          <div className="leading-tight">
            <span className="block text-sm font-bold tracking-tight text-slate-900 sm:text-base">
              {churchName}
            </span>
            <span className="block text-xs font-medium text-[#1F8A4C]">
              {shortName} • Fé, Esperança e Recomeço
            </span>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden items-center gap-7 md:flex">
          {navLinks.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="text-sm font-medium text-slate-700 transition-colors hover:text-[#1F8A4C]"
            >
              {item.label}
            </Link>
          ))}
          <Link
            href="/cadastro"
            className="inline-flex items-center gap-2 rounded-full bg-[#1F8A4C] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-all hover:bg-[#186e3c] hover:shadow"
          >
            <UserPlus className="h-4 w-4" />
            Quero fazer parte
          </Link>
          <Link
            href="/admin"
            title="Área Administrativa"
            className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 px-3.5 py-2 text-xs font-medium text-slate-600 transition-colors hover:border-slate-300 hover:bg-slate-50"
          >
            <Lock className="h-3.5 w-3.5" />
            Admin
          </Link>
        </nav>

        {/* Mobile menu button */}
        <button
          type="button"
          onClick={() => setOpen(!open)}
          aria-label="Abrir menu"
          className="rounded-lg p-2 text-slate-700 hover:bg-slate-100 md:hidden"
        >
          {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {/* Mobile Nav */}
      {open && (
        <div className="border-t border-slate-100 bg-white px-4 pb-5 pt-3 md:hidden">
          <div className="flex flex-col gap-3">
            {navLinks.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                className="rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                {item.label}
              </Link>
            ))}
            <Link
              href="/cadastro"
              onClick={() => setOpen(false)}
              className="mt-1 inline-flex items-center justify-center gap-2 rounded-xl bg-[#1F8A4C] px-4 py-3 text-sm font-semibold text-white"
            >
              <UserPlus className="h-4 w-4" />
              Quero fazer parte
            </Link>
            <Link
              href="/admin"
              onClick={() => setOpen(false)}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-700"
            >
              <Lock className="h-4 w-4" />
              Painel Administrativo
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
