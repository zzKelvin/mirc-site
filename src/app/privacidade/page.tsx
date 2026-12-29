import Link from "next/link";
import { ArrowLeft, ShieldCheck } from "lucide-react";
import { PublicHeader } from "@/components/PublicHeader";

export default function PrivacyPolicyPage() {
  return (
    <div className="min-h-screen bg-[#FAF9F6]">
      <PublicHeader
        churchName="Ministério Recomeçar em Cristo"
        shortName="MIRC"
        logoUrl="/images/logo.png"
      />
      <main className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
        <Link
          href="/"
          className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-slate-900"
        >
          <ArrowLeft className="h-4 w-4" />
          Voltar para o início
        </Link>

        <div className="rounded-3xl border border-slate-200 bg-white p-8 shadow-sm sm:p-10">
          <div className="flex items-center gap-3 text-[#1F8A4C]">
            <ShieldCheck className="h-7 w-7" />
            <h1 className="font-serif text-2xl font-bold text-slate-900 sm:text-3xl">
              Política de Privacidade e LGPD
            </h1>
          </div>

          <div className="mt-6 space-y-5 text-sm leading-relaxed text-slate-700">
            <p>
              O <strong>Ministério Recomeçar em Cristo (MIRC)</strong> valoriza
              a privacidade e a proteção dos dados pessoais de seus membros,
              visitantes e colaboradores, em total conformidade com a{" "}
              <strong>Lei Geral de Proteção de Dados (Lei nº 13.709/2018)</strong>.
            </p>

            <h2 className="text-base font-bold text-slate-900">
              1. Dados Coletados e Finalidade
            </h2>
            <p>
              Coletamos nome completo, telefone/WhatsApp, endereço, bairro,
              cidade, data de nascimento (opcional), fotografia (opcional) e
              observações exclusivamente para:
            </p>
            <ul className="list-disc space-y-1 pl-5">
              <li>Cadastro e organização da secretaria da igreja;</li>
              <li>Acompanhamento pastoral e comunicação com os membros;</li>
              <li>Controle interno de frequência aos cultos e reuniões.</li>
            </ul>

            <h2 className="text-base font-bold text-slate-900">
              2. Sigilo e Segurança
            </h2>
            <p>
              Os dados pessoais, fotografias, observações administrativas e
              registros de frequência não são exibidos publicamente e são
              acessíveis apenas por usuários autorizados da administração da
              igreja, mediante autenticação segura e registro de auditoria.
            </p>

            <h2 className="text-base font-bold text-slate-900">
              3. Direitos do Titular (Correção e Exclusão)
            </h2>
            <p>
              A qualquer momento, você pode solicitar a confirmação, correção,
              atualização ou exclusão definitiva dos seus dados pessoais
              entrando em contato com a secretaria da igreja pelo WhatsApp ou
              presencialmente na Rua Emílio Moura, 17 — Parque São Pedro.
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}
