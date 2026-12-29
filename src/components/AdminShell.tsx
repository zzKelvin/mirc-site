"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  Users,
  CheckSquare,
  UserX,
  UserCheck,
  CalendarDays,
  BarChart3,
  Palette,
  Shield,
  Settings,
  LogOut,
  Menu,
  X,
  ExternalLink,
} from "lucide-react";

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: "ADMIN" | "SECRETARIO";
}

interface AdminShellProps {
  children: React.ReactNode;
  title?: string;
}

export function AdminShell({ children, title }: AdminShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [user, setUser] = useState<AuthUser | null>(null);
  const [pendingCount, setPendingCount] = useState(0);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [loadingAuth, setLoadingAuth] = useState(true);

  useEffect(() => {
    let active = true;
    async function loadSession() {
      try {
        const res = await fetch("/api/auth/me");
        if (!res.ok) {
          router.replace("/admin/login");
          return;
        }
        const data = await res.json();
        if (active) {
          setUser(data.user);
          setLoadingAuth(false);
        }
        // Fetch pending count for notification badge
        const dashRes = await fetch("/api/dashboard");
        if (dashRes.ok && active) {
          const dash = await dashRes.json();
          setPendingCount(dash.cards?.pendingMembers || 0);
        }
      } catch {
        router.replace("/admin/login");
      }
    }
    loadSession();
    return () => {
      active = false;
    };
  }, [router, pathname]);

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.replace("/admin/login");
  }

  if (loadingAuth) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50">
        <div className="text-center">
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-[#1F8A4C] border-t-transparent" />
          <p className="mt-3 text-sm font-medium text-slate-600">
            Carregando painel...
          </p>
        </div>
      </div>
    );
  }

  const isAdmin = user?.role === "ADMIN";

  const navItems = [
    { href: "/admin", label: "Dashboard", icon: LayoutDashboard, adminOnly: false },
    { href: "/admin/membros", label: "Membros", icon: Users, adminOnly: false },
    {
      href: "/admin/frequencia",
      label: "Controle de Frequência",
      icon: CheckSquare,
      adminOnly: false,
    },
    {
      href: "/admin/ausentes",
      label: "Membros Ausentes",
      icon: UserX,
      adminOnly: false,
    },
    {
      href: "/admin/pendentes",
      label: "Cadastros Pendentes",
      icon: UserCheck,
      badge: pendingCount,
      adminOnly: false,
    },
    {
      href: "/admin/programacao",
      label: "Programação dos Cultos",
      icon: CalendarDays,
      adminOnly: true,
    },
    {
      href: "/admin/relatorios",
      label: "Relatórios",
      icon: BarChart3,
      adminOnly: true,
    },
    {
      href: "/admin/personalizacao",
      label: "Personalização do Site",
      icon: Palette,
      adminOnly: true,
    },
    { href: "/admin/usuarios", label: "Usuários", icon: Shield, adminOnly: true },
    {
      href: "/admin/configuracoes",
      label: "Configurações",
      icon: Settings,
      adminOnly: true,
    },
  ].filter((item) => !item.adminOnly || isAdmin);

  return (
    <div className="flex min-h-screen bg-slate-50">
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-40 bg-slate-900/50 lg:hidden"
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col bg-[#0B1320] text-slate-200 transition-transform duration-200 lg:static lg:translate-x-0 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
          <Link href="/admin" className="flex items-center gap-3">
            <img
              src="/images/logo.png"
              alt="MIRC"
              className="h-9 w-9 rounded-full object-cover ring-1 ring-[#D4AF37]"
            />
            <div className="leading-tight">
              <span className="block text-sm font-bold text-white">MIRC Admin</span>
              <span className="block text-[11px] text-[#D4AF37]">
                {isAdmin ? "Administrador" : "Secretaria"}
              </span>
            </div>
          </Link>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="rounded-lg p-1 text-slate-400 hover:text-white lg:hidden"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active =
              item.href === "/admin"
                ? pathname === "/admin"
                : pathname.startsWith(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setSidebarOpen(false)}
                className={`flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors ${
                  active
                    ? "bg-[#1F8A4C] text-white shadow-sm"
                    : "text-slate-300 hover:bg-white/10 hover:text-white"
                }`}
              >
                <span className="flex items-center gap-3">
                  <Icon className="h-4 w-4 shrink-0" />
                  {item.label}
                </span>
                {item.badge !== undefined && item.badge > 0 && (
                  <span className="rounded-full bg-[#D4AF37] px-2 py-0.5 text-[11px] font-bold text-slate-950">
                    {item.badge}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>

        <div className="border-t border-white/10 p-3">
          <div className="mb-2 rounded-xl bg-white/5 px-3 py-2">
            <p className="truncate text-xs font-semibold text-white">
              {user?.name}
            </p>
            <p className="truncate text-[11px] text-slate-400">{user?.email}</p>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium text-red-300 transition-colors hover:bg-red-500/15 hover:text-red-200"
          >
            <LogOut className="h-4 w-4" />
            Sair
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex items-center justify-between border-b border-slate-200 bg-white px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
            <h1 className="text-lg font-bold text-slate-900 sm:text-xl">
              {title || "Painel Administrativo"}
            </h1>
          </div>

          <Link
            href="/"
            target="_blank"
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            Ver site público
          </Link>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
