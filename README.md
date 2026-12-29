# Sistema Web Institucional e Administrativo — Ministério Recomeçar em Cristo (MIRC)

Sistema desenvolvido em **Next.js (App Router) + TypeScript + Tailwind CSS + Prisma ORM**, preparado para **Supabase (PostgreSQL + Storage)** e hospedagem na **Vercel**.

## Publicação Gratuita (Supabase + Vercel)

### 1. Configurar o Banco de Dados e Fotos no Supabase
1. Crie um projeto gratuito em [supabase.com](https://supabase.com).
2. No menu **Project Settings → Database → Connection String**, copie:
   - **Transaction pooler (porta 6543)** → use como `DATABASE_URL` (com `?pgbouncer=true`).
   - **Direct connection (porta 5432)** → use como `DIRECT_URL`.
3. No menu **Storage**, crie um bucket público chamado `mirc-uploads`.
4. No menu **Project Settings → API**, copie a **Project URL** (`SUPABASE_URL`) e a **service_role key** (`SUPABASE_SERVICE_ROLE_KEY`).
5. No seu computador, dentro de `mirc-app/`, preencha o `.env` com `DATABASE_URL` e `DIRECT_URL` e execute uma vez para criar as tabelas no Supabase:
   ```bash
   npx prisma db push
   ```

### 2. Publicar na Vercel
1. Acesse [vercel.com](https://vercel.com), entre com sua conta do GitHub e importe o repositório `zzKelvin/mirc-site`.
2. Em **Environment Variables**, adicione:
   - `DATABASE_URL`
   - `DIRECT_URL`
   - `SUPABASE_URL`
   - `SUPABASE_SERVICE_ROLE_KEY`
   - `SUPABASE_STORAGE_BUCKET` = `mirc-uploads`
   - `JWT_SECRET` (uma chave longa e aleatória)
3. Clique em **Deploy**.
