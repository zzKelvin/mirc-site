-- Execute este script no SQL Editor do Supabase para atualizar as tabelas existentes

ALTER TABLE "Member"
  ADD COLUMN IF NOT EXISTS "ministryInterest" TEXT,
  ADD COLUMN IF NOT EXISTS "isBaptized" BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS "baptismDenom" TEXT,
  ADD COLUMN IF NOT EXISTS "wantsBaptism" BOOLEAN,
  ADD COLUMN IF NOT EXISTS "acceptedJesus" BOOLEAN;

ALTER TABLE "SiteSettings"
  ADD COLUMN IF NOT EXISTS "mapsUrl" TEXT;

-- Atualiza o endereço oficial da igreja no registro já existente (se houver)
UPDATE "SiteSettings"
SET
  "address" = 'R. Emílio Moura, 66',
  "neighborhood" = 'Tarumã',
  "city" = 'Manaus',
  "state" = 'AM',
  "cep" = '69021-320',
  "mapsUrl" = 'https://maps.app.goo.gl/rJRKsCZrGMVduVLa8'
WHERE "id" = 'default';
