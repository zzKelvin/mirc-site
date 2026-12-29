import Link from "next/link";
import {
  MapPin,
  Clock,
  Calendar,
  Heart,
  Compass,
  Sparkles,
  MessageCircle,
  Navigation,
  Share2,
  UserPlus,
  BookOpen,
  ShieldCheck,
} from "lucide-react";
import { prisma } from "@/lib/prisma";
import { ensureSeeded } from "@/lib/seed";
import { formatWhatsAppLink } from "@/lib/whatsapp";
import { PublicHeader } from "@/components/PublicHeader";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  await ensureSeeded();

  const [settings, schedules] = await Promise.all([
    prisma.siteSettings.findUnique({ where: { id: "default" } }),
    prisma.serviceSchedule.findMany({
      where: { active: true },
      orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
    }),
  ]);

  const churchName = settings?.churchName || "Ministério Recomeçar em Cristo";
  const shortName = settings?.shortName || "MIRC";
  const fullAddress = `${settings?.address || "R. Emílio Moura, 66"}, ${
    settings?.neighborhood || "Tarumã"
  }, ${settings?.city || "Manaus"} - ${settings?.state || "AM"}${
    settings?.cep ? `, CEP ${settings.cep}` : ""
  }`;
  const mapsQuery = encodeURIComponent(
    `${settings?.address || "R. Emílio Moura, 66"}, ${
      settings?.neighborhood || "Tarumã"
    }, ${settings?.city || "Manaus"} - ${settings?.state || "AM"}, ${
      settings?.cep || "69021-320"
    }`
  );
  const mapsUrl =
    settings?.mapsUrl || "https://maps.app.goo.gl/rJRKsCZrGMVduVLa8";
  const mapsEmbedUrl = `https://maps.google.com/maps?q=${mapsQuery}&t=&z=16&ie=UTF8&iwloc=&output=embed`;
  const whatsappHref = formatWhatsAppLink(
    settings?.whatsapp || "5592999990000",
    `Olá! Gostaria de conhecer mais sobre o ${churchName}.`
  );

  return (
    <div className="flex min-h-screen flex-col">
      <PublicHeader
        churchName={churchName}
        shortName={shortName}
        logoUrl={settings?.logoUrl}
      />

      {/* 1. HERO SECTION */}
      <section
        id="inicio"
        className="relative overflow-hidden bg-[#0B1320] text-white"
      >
        {settings?.heroImageUrl && (
          <img
            src={settings.heroImageUrl}
            alt={churchName}
            className="absolute inset-0 h-full w-full object-cover opacity-45"
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-br from-[#0B1320]/90 via-[#0B1320]/75 to-[#1F8A4C]/40" />

        <div className="relative mx-auto max-w-7xl px-4 py-20 sm:px-6 sm:py-28 lg:px-8">
          <div className="grid items-center gap-12 lg:grid-cols-12">
            <div className="animate-fade-in-up lg:col-span-7">
              <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-[#D4AF37]/40 bg-[#D4AF37]/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-wider text-[#F3D578]">
                <Sparkles className="h-3.5 w-3.5" />
                Bem-vindo à família {shortName}
              </div>

              <h1 className="font-serif text-3xl font-bold leading-tight tracking-tight text-white sm:text-5xl lg:text-6xl">
                {churchName}
              </h1>

              <p className="mt-4 text-lg font-medium text-[#E2E8F0] sm:text-xl">
                {settings?.welcomeTitle ||
                  "Um lugar de fé, acolhimento e novos começos em Cristo"}
              </p>

              <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-300">
                {settings?.welcomeText}
              </p>

              <div className="mt-8 flex flex-wrap gap-3.5">
                <Link
                  href="/cadastro"
                  className="inline-flex items-center gap-2 rounded-full bg-[#1F8A4C] px-7 py-3.5 text-sm font-bold text-white shadow-lg shadow-[#1F8A4C]/25 transition-all hover:bg-[#19733e]"
                >
                  <UserPlus className="h-4 w-4" />
                  Quero fazer parte
                </Link>
                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full bg-white/10 px-6 py-3.5 text-sm font-semibold text-white ring-1 ring-white/25 backdrop-blur-sm transition-all hover:bg-white/20"
                >
                  <MessageCircle className="h-4 w-4 text-[#4ADE80]" />
                  Falar no WhatsApp
                </a>
                <a
                  href={mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full border border-[#D4AF37]/50 bg-[#D4AF37]/10 px-6 py-3.5 text-sm font-semibold text-[#F3D578] transition-all hover:bg-[#D4AF37]/20"
                >
                  <MapPin className="h-4 w-4" />
                  Ver no Google Maps
                </a>
              </div>
            </div>

            {/* Quick Info Card */}
            <div className="lg:col-span-5">
              <div className="rounded-3xl border border-white/15 bg-white/10 p-6 backdrop-blur-md sm:p-8">
                <div className="flex items-center gap-4 border-b border-white/15 pb-5">
                  {settings?.logoUrl && (
                    <img
                      src={settings.logoUrl}
                      alt={churchName}
                      className="h-16 w-16 rounded-full object-cover ring-2 ring-[#D4AF37]"
                    />
                  )}
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#F3D578]">
                      Nossos Encontros
                    </p>
                    <h2 className="text-xl font-bold text-white">
                      Horários dos Cultos
                    </h2>
                  </div>
                </div>

                <div className="mt-5 space-y-3">
                  {schedules.slice(0, 4).map((sch) => (
                    <div
                      key={sch.id}
                      className="flex items-center justify-between rounded-xl bg-white/10 px-4 py-3"
                    >
                      <div>
                        <p className="text-sm font-semibold text-white">
                          {sch.title}
                        </p>
                        <p className="text-xs text-slate-300">{sch.dayOfWeek}</p>
                      </div>
                      <span className="rounded-full bg-[#1F8A4C] px-3 py-1 text-xs font-bold text-white">
                        {sch.startTime}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="mt-5 flex items-start gap-2.5 border-t border-white/15 pt-4 text-xs text-slate-200">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#F3D578]" />
                  <span>{fullAddress}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. MISSÃO, VISÃO, VALORES E SOBRE NÓS */}
      <section id="sobre" className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-3xl text-center">
          <span className="text-xs font-bold uppercase tracking-widest text-[#1F8A4C]">
            Conheça Nossa Igreja
          </span>
          <h2 className="mt-2 font-serif text-3xl font-bold text-slate-900 sm:text-4xl">
            Sobre Nós
          </h2>
          <p className="mt-4 text-base leading-relaxed text-slate-600">
            {settings?.aboutText}
          </p>
        </div>

        <div className="mt-14 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm transition-shadow hover:shadow-md">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#1F8A4C]/10 text-[#1F8A4C]">
              <Compass className="h-6 w-6" />
            </div>
            <h3 className="mt-4 text-lg font-bold text-slate-900">Missão</h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              {settings?.mission}
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm transition-shadow hover:shadow-md">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#C89B3C]/15 text-[#9A7422]">
              <BookOpen className="h-6 w-6" />
            </div>
            <h3 className="mt-4 text-lg font-bold text-slate-900">Visão</h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              {settings?.vision}
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm transition-shadow hover:shadow-md">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#1F8A4C]/10 text-[#1F8A4C]">
              <Heart className="h-6 w-6" />
            </div>
            <h3 className="mt-4 text-lg font-bold text-slate-900">Valores</h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              {settings?.values}
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm transition-shadow hover:shadow-md">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#C89B3C]/15 text-[#9A7422]">
              <Sparkles className="h-6 w-6" />
            </div>
            <h3 className="mt-4 text-lg font-bold text-slate-900">
              Propósito Ministerial
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              {settings?.purpose}
            </p>
          </div>
        </div>
      </section>

      {/* 3. PROGRAMAÇÃO DOS CULTOS */}
      <section
        id="programacao"
        className="border-y border-slate-200/80 bg-white py-20"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-[#1F8A4C]">
                Agenda Semanal
              </span>
              <h2 className="mt-2 font-serif text-3xl font-bold text-slate-900 sm:text-4xl">
                Programação dos Cultos
              </h2>
              <p className="mt-2 text-slate-600">
                Participe conosco! Você e sua família são sempre bem-vindos.
              </p>
            </div>
            <Link
              href="/cadastro"
              className="inline-flex items-center gap-2 rounded-full bg-slate-900 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-slate-800"
            >
              <UserPlus className="h-4 w-4" />
              Cadastro de Membro
            </Link>
          </div>

          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {schedules.map((item) => (
              <div
                key={item.id}
                className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-[#FAF9F6] p-6 transition-all hover:-translate-y-0.5 hover:border-[#1F8A4C]/40 hover:shadow-md"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-[#1F8A4C]/10 px-3 py-1 text-xs font-semibold text-[#1F8A4C]">
                      <Calendar className="h-3.5 w-3.5" />
                      {item.dayOfWeek}
                    </span>
                    <span className="inline-flex items-center gap-1 text-sm font-bold text-slate-900">
                      <Clock className="h-4 w-4 text-[#C89B3C]" />
                      {item.startTime}
                    </span>
                  </div>
                  <h3 className="mt-4 text-lg font-bold text-slate-900">
                    {item.title}
                  </h3>
                  {item.description && (
                    <p className="mt-2 text-sm leading-relaxed text-slate-600">
                      {item.description}
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. ENDEREÇO E LOCALIZAÇÃO */}
      <section
        id="localizacao"
        className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8"
      >
        <div className="grid items-center gap-10 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <span className="text-xs font-bold uppercase tracking-widest text-[#1F8A4C]">
              Onde Estamos
            </span>
            <h2 className="mt-2 font-serif text-3xl font-bold text-slate-900 sm:text-4xl">
              Venha nos visitar
            </h2>
            <p className="mt-3 text-slate-600">
              {settings?.additionalInfo ||
                "Será uma alegria receber você e sua família em nossa igreja."}
            </p>

            <div className="mt-6 space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="flex items-start gap-3">
                <MapPin className="mt-1 h-5 w-5 shrink-0 text-[#1F8A4C]" />
                <div className="text-sm text-slate-700">
                  <p className="font-bold text-slate-900">{settings?.address}</p>
                  <p>Bairro: {settings?.neighborhood}</p>
                  <p>
                    {settings?.city} - {settings?.state}
                  </p>
                  {settings?.cep && <p>CEP: {settings.cep}</p>}
                </div>
              </div>

              {settings?.pastorInstagram && (
                <div className="border-t border-slate-100 pt-3 text-sm text-slate-600">
                  <span className="font-semibold text-slate-900">
                    Liderança Pastoral:
                  </span>{" "}
                  {settings.pastorName} ({settings.pastorInstagram})
                </div>
              )}

              <div className="flex flex-wrap gap-3 pt-2">
                <a
                  href={mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-xl bg-[#1F8A4C] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#186e3c]"
                >
                  <Navigation className="h-4 w-4" />
                  Como chegar
                </a>
                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-5 py-2.5 text-sm font-semibold text-slate-800 transition-colors hover:bg-slate-100"
                >
                  <MessageCircle className="h-4 w-4 text-[#1F8A4C]" />
                  WhatsApp
                </a>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
              <iframe
                title="Localização do Ministério Recomeçar em Cristo"
                src={mapsEmbedUrl}
                className="h-[380px] w-full border-0"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>
          </div>
        </div>
      </section>

      {/* 5. CTA FINAL */}
      <section className="bg-slate-900 py-16 text-white">
        <div className="mx-auto flex max-w-5xl flex-col items-center justify-between gap-6 px-4 text-center sm:px-6 md:flex-row md:text-left">
          <div>
            <h2 className="font-serif text-2xl font-bold sm:text-3xl">
              Quer fazer parte da nossa família?
            </h2>
            <p className="mt-2 text-slate-300">
              Faça seu pré-cadastro de membro online em poucos minutos.
            </p>
          </div>
          <Link
            href="/cadastro"
            className="inline-flex shrink-0 items-center gap-2 rounded-full bg-[#D4AF37] px-7 py-3.5 text-sm font-bold text-slate-950 transition-colors hover:bg-[#c39d28]"
          >
            <UserPlus className="h-4 w-4" />
            Quero fazer parte
          </Link>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="border-t border-slate-200 bg-white py-10">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-6 px-4 sm:flex-row sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            {settings?.logoUrl && (
              <img
                src={settings.logoUrl}
                alt={churchName}
                className="h-9 w-9 rounded-full object-cover"
              />
            )}
            <div className="text-sm text-slate-600">
              <p className="font-bold text-slate-900">{churchName}</p>
              <p className="text-xs">{fullAddress}</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-5 text-sm text-slate-600">
            {settings?.instagramUrl && (
              <a
                href={settings.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 hover:text-[#1F8A4C]"
              >
                <Share2 className="h-4 w-4" />
                Instagram
              </a>
            )}
            {settings?.tiktokUrl && (
              <a
                href={settings.tiktokUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-[#1F8A4C]"
              >
                TikTok
              </a>
            )}
            <Link
              href="/privacidade"
              className="inline-flex items-center gap-1 hover:text-[#1F8A4C]"
            >
              <ShieldCheck className="h-4 w-4" />
              Privacidade (LGPD)
            </Link>
            <Link href="/admin" className="hover:text-slate-900">
              Painel Admin
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
