-- ============================================================================
-- MINISTÉRIO RECOMEÇAR EM CRISTO (MIRC)
-- Schema PostgreSQL + Row Level Security (RLS) para Supabase
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 1. Usuários Administrativos
CREATE TABLE IF NOT EXISTS public.users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  auth_uid UUID UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  role TEXT NOT NULL DEFAULT 'SECRETARIO' CHECK (role IN ('ADMIN', 'SECRETARIO')),
  active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 2. Membros
CREATE TABLE IF NOT EXISTS public.members (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name TEXT NOT NULL,
  phone TEXT NOT NULL,
  address TEXT DEFAULT '',
  neighborhood TEXT DEFAULT '',
  city TEXT DEFAULT '',
  birth_date DATE,
  photo_url TEXT,
  observations TEXT,
  status TEXT NOT NULL DEFAULT 'ATIVO' CHECK (status IN ('ATIVO', 'INATIVO', 'AGUARDANDO_APROVACAO', 'AFASTADO')),
  registration_date TIMESTAMPTZ NOT NULL DEFAULT now(),
  lgpd_accepted BOOLEAN NOT NULL DEFAULT false,
  lgpd_accepted_at TIMESTAMPTZ,
  reviewed_by UUID REFERENCES public.users(id) ON DELETE SET NULL,
  reviewed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_members_status ON public.members(status);
CREATE INDEX IF NOT EXISTS idx_members_full_name ON public.members(full_name);

-- 3. Programação Semanal de Cultos
CREATE TABLE IF NOT EXISTS public.service_schedules (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  day_of_week TEXT NOT NULL,
  start_time TEXT NOT NULL,
  description TEXT,
  sort_order INTEGER NOT NULL DEFAULT 0,
  active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 4. Cultos / Reuniões Específicos
CREATE TABLE IF NOT EXISTS public.services (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  description TEXT,
  service_date TIMESTAMPTZ NOT NULL,
  start_time TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'REALIZADO' CHECK (status IN ('REALIZADO', 'AGENDADO', 'CANCELADO')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 5. Controle de Frequência
CREATE TABLE IF NOT EXISTS public.attendance (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  member_id UUID NOT NULL REFERENCES public.members(id) ON DELETE CASCADE,
  service_id UUID NOT NULL REFERENCES public.services(id) ON DELETE CASCADE,
  present BOOLEAN NOT NULL DEFAULT false,
  registered_by UUID REFERENCES public.users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(member_id, service_id)
);

-- 6. Configurações do Site Institucional
CREATE TABLE IF NOT EXISTS public.site_settings (
  id TEXT PRIMARY KEY DEFAULT 'default',
  church_name TEXT NOT NULL,
  short_name TEXT NOT NULL,
  logo_url TEXT,
  hero_image_url TEXT,
  welcome_title TEXT NOT NULL,
  welcome_text TEXT NOT NULL,
  about_text TEXT NOT NULL,
  mission TEXT NOT NULL,
  vision TEXT NOT NULL,
  values TEXT NOT NULL,
  purpose TEXT NOT NULL,
  address TEXT NOT NULL,
  neighborhood TEXT NOT NULL,
  city TEXT NOT NULL,
  state TEXT NOT NULL,
  cep TEXT NOT NULL,
  phone TEXT NOT NULL,
  whatsapp TEXT NOT NULL,
  pastor_name TEXT NOT NULL,
  pastor_instagram TEXT NOT NULL,
  instagram_url TEXT NOT NULL,
  tiktok_url TEXT NOT NULL,
  youtube_url TEXT,
  facebook_url TEXT,
  additional_info TEXT,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 7. Configurações de Alertas de Ausência
CREATE TABLE IF NOT EXISTS public.attendance_settings (
  id TEXT PRIMARY KEY DEFAULT 'default',
  normal_max_absences INTEGER NOT NULL DEFAULT 1,
  attention_threshold INTEGER NOT NULL DEFAULT 2,
  warning_threshold INTEGER NOT NULL DEFAULT 3,
  critical_threshold INTEGER NOT NULL DEFAULT 4,
  normal_color TEXT NOT NULL DEFAULT '#16A34A',
  attention_color TEXT NOT NULL DEFAULT '#EAB308',
  warning_color TEXT NOT NULL DEFAULT '#F97316',
  critical_color TEXT NOT NULL DEFAULT '#DC2626',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 8. Modelos de Mensagem WhatsApp
CREATE TABLE IF NOT EXISTS public.message_templates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  category TEXT NOT NULL,
  message TEXT NOT NULL,
  active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 9. Logs de Auditoria
CREATE TABLE IF NOT EXISTS public.audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES public.users(id) ON DELETE SET NULL,
  user_name TEXT,
  action TEXT NOT NULL,
  entity TEXT NOT NULL,
  entity_id TEXT,
  details TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ============================================================================
-- ROW LEVEL SECURITY (RLS)
-- ============================================================================
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.service_schedules ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.services ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.attendance ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.site_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.attendance_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.message_templates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;

-- Site settings e programação de cultos são públicos para leitura
CREATE POLICY "Public read site_settings" ON public.site_settings FOR SELECT USING (true);
CREATE POLICY "Public read service_schedules" ON public.service_schedules FOR SELECT USING (active = true);

-- Formulário público pode APENAS inserir membro com status AGUARDANDO_APROVACAO
CREATE POLICY "Public insert pending member" ON public.members
  FOR INSERT WITH CHECK (status = 'AGUARDANDO_APROVACAO' AND lgpd_accepted = true);

-- Usuários autenticados (Admin/Secretário ativos) podem ler e gerenciar dados
CREATE POLICY "Authenticated staff read members" ON public.members
  FOR SELECT USING (
    EXISTS (SELECT 1 FROM public.users u WHERE u.auth_uid = auth.uid() AND u.active = true)
  );
CREATE POLICY "Authenticated staff manage members" ON public.members
  FOR ALL USING (
    EXISTS (SELECT 1 FROM public.users u WHERE u.auth_uid = auth.uid() AND u.active = true)
  );
