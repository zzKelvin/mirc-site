# Sistema Web Institucional e Administrativo — Ministério Recomeçar em Cristo (MIRC)

Sistema completo desenvolvido em **Next.js (App Router) + TypeScript + Tailwind CSS + Prisma ORM**, com área pública institucional, formulário público de cadastro (LGPD) e painel administrativo completo com controle de frequência, cálculo automático de ausências consecutivas, alertas configuráveis, integração WhatsApp, relatórios (Excel/PDF) e controle de permissões.

## Como executar localmente

```bash
cd mirc-app
npm install
npx prisma db push
npm run dev
```

Acesse:
- **Site Institucional Público:** `http://localhost:3000`
- **Formulário Público ("Quero fazer parte"):** `http://localhost:3000/cadastro`
- **Painel Administrativo:** `http://localhost:3000/admin`

### Credenciais iniciais (seed automático)
- **Administrador Principal:** `admin@mirc.org.br` / `Mirc@2026!`
- **Secretário / Colaborador:** `secretaria@mirc.org.br` / `Sec@2026!`

## Migração para Supabase (PostgreSQL) em Produção

1. Crie um projeto no [Supabase](https://supabase.com).
2. Execute o script `supabase/schema.sql` no **SQL Editor** do Supabase (inclui todas as tabelas e políticas de Row Level Security - RLS).
3. Altere `provider = "postgresql"` em `prisma/schema.prisma` e configure `DATABASE_URL` no `.env` com a string de conexão do Supabase PostgreSQL.
4. Defina uma chave forte em `JWT_SECRET` nas variáveis de ambiente de produção.
