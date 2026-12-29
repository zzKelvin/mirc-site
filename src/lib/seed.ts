import { prisma } from "./prisma";
import { hashPassword } from "./auth";

let seedPromise: Promise<void> | null = null;

export async function ensureSeeded(): Promise<void> {
  if (!seedPromise) {
    seedPromise = runSeed().catch((err) => {
      seedPromise = null;
      console.error("Seed error:", err);
    });
  }
  return seedPromise;
}

async function runSeed() {
  // 1. Default Admin & Secretary Users
  const userCount = await prisma.user.count();
  if (userCount === 0) {
    const adminPass = process.env.ADMIN_INITIAL_PASSWORD || "Mirc@2026!";
    const secPass = process.env.SECRETARIO_INITIAL_PASSWORD || "Sec@2026!";
    const adminHash = await hashPassword(adminPass);
    const secHash = await hashPassword(secPass);

    await prisma.user.createMany({
      data: [
        {
          name: "Administrador Principal",
          email: "admin@mirc.org.br",
          passwordHash: adminHash,
          role: "ADMIN",
          active: true,
        },
        {
          name: "Secretaria MIRC",
          email: "secretaria@mirc.org.br",
          passwordHash: secHash,
          role: "SECRETARIO",
          active: true,
        },
      ],
    });
  }

  // 2. Site Settings (MIRC real data from Instagram)
  const existingSettings = await prisma.siteSettings.findUnique({
    where: { id: "default" },
  });
  if (!existingSettings) {
    await prisma.siteSettings.create({
      data: {
        id: "default",
        churchName: "Ministério Recomeçar em Cristo",
        shortName: "MIRC",
        logoUrl: "/images/logo.png",
        heroImageUrl: "/images/hero-church.svg",
        welcomeTitle: "Um lugar de fé, acolhimento e novos começos em Cristo",
        welcomeText:
          "Seja muito bem-vindo ao Ministério Recomeçar em Cristo! Somos uma família cristã comprometida com o Evangelho, com a restauração de vidas e com o amor ao próximo.",
        aboutText:
          "O Ministério Recomeçar em Cristo (MIRC) nasceu com o propósito de anunciar a graça transformadora de Jesus Cristo e oferecer um ambiente acolhedor onde cada pessoa encontra esperança, comunhão e direção espiritual para recomeçar.",
        mission:
          "Proclamar o Evangelho de Jesus Cristo com amor e verdade, discipulando vidas e fortalecendo famílias para viverem o propósito de Deus.",
        vision:
          "Ser uma igreja acolhedora e relevante na comunidade, formando discípulos comprometidos com a Palavra, a comunhão e o serviço cristão.",
        values:
          "Fé na Palavra de Deus • Acolhimento e Amor • Restauração e Recomeço • Comunhão Fraterna • Integridade e Serviço",
        purpose:
          "Conduzir cada pessoa a um encontro genuíno com Cristo, promovendo cura espiritual, crescimento na fé e participação ativa no Corpo de Cristo.",
        address: "R. Emílio Moura, 66",
        neighborhood: "Tarumã",
        city: "Manaus",
        state: "AM",
        cep: "69021-320",
        mapsUrl: "https://maps.app.goo.gl/rJRKsCZrGMVduVLa8",
        phone: "(92) 99999-0000",
        whatsapp: "5592999990000",
        pastorName: "Pr. Lennon Souza",
        pastorInstagram: "@pr.souza.lennon",
        instagramUrl: "https://www.instagram.com/ministeriorecomecaremcristo/",
        tiktokUrl: "https://www.tiktok.com/@mirc.oficial?_t=ZM-8tfK7oYQzY5&_r=1",
        youtubeUrl: "",
        facebookUrl: "",
        additionalInfo:
          "Venha nos visitar com sua família! Será uma alegria receber você em um de nossos cultos ou GPM's.",
      },
    });
  }

  // 3. Attendance Settings
  const existingAttSettings = await prisma.attendanceSettings.findUnique({
    where: { id: "default" },
  });
  if (!existingAttSettings) {
    await prisma.attendanceSettings.create({
      data: {
        id: "default",
        normalMaxAbsences: 1,
        attentionThreshold: 2,
        warningThreshold: 3,
        criticalThreshold: 4,
        normalColor: "#16A34A",
        attentionColor: "#EAB308",
        warningColor: "#F97316",
        criticalColor: "#DC2626",
      },
    });
  }

  // 4. Service Schedule (Public weekly program from MIRC Instagram)
  const scheduleCount = await prisma.serviceSchedule.count();
  if (scheduleCount === 0) {
    await prisma.serviceSchedule.createMany({
      data: [
        {
          title: "Culto de Quarta-feira",
          dayOfWeek: "Quarta-feira",
          startTime: "19:00",
          description: "Culto de ensino da Palavra, oração e edificação espiritual.",
          sortOrder: 1,
          active: true,
        },
        {
          title: "GPM's (Grupos Pequenos)",
          dayOfWeek: "Quinta, Sexta e Sábado",
          startTime: "19:30",
          description: "Encontros nos lares para comunhão, discipulado e oração.",
          sortOrder: 2,
          active: true,
        },
        {
          title: "Culto de Sábado",
          dayOfWeek: "Sábado",
          startTime: "19:00",
          description: "Reunião de louvor, Palavra e comunhão para toda a igreja.",
          sortOrder: 3,
          active: true,
        },
        {
          title: "Culto de Celebração (Domingo)",
          dayOfWeek: "Domingo",
          startTime: "18:15",
          description: "Culto principal da família com adoração e ministração da Palavra.",
          sortOrder: 4,
          active: true,
        },
      ],
    });
  }

  // 5. WhatsApp Message Templates
  const templateCount = await prisma.messageTemplate.count();
  if (templateCount === 0) {
    await prisma.messageTemplate.createMany({
      data: [
        {
          name: "Saudação Fraterna",
          category: "SAUDACAO",
          message:
            "A paz do Senhor, [NOME]! Tudo bem? Passando para desejar uma semana abençoada e dizer que nossa igreja está orando por você e sua família!",
          active: true,
        },
        {
          name: "Ausência Recente",
          category: "AUSENCIA_RECENTE",
          message:
            "Olá, [NOME]! Tudo bem?\n\nSentimos sua falta em nossos últimos cultos e gostaríamos de saber se está tudo bem com você.\n\nVocê é muito importante para nossa família Ministério Recomeçar em Cristo!\n\nEsperamos encontrar você novamente em breve.",
          active: true,
        },
        {
          name: "Ausência Prolongada",
          category: "AUSENCIA_PROLONGADA",
          message:
            "Olá, [NOME]! A paz do Senhor!\n\nTemos sentido muito a sua falta no Ministério Recomeçar em Cristo. Gostaria de saber como você está e se podemos orar por alguma necessidade sua ou da sua família.\n\nAs portas da nossa igreja estão sempre abertas para você. Conte conosco!",
          active: true,
        },
        {
          name: "Feliz Aniversário",
          category: "ANIVERSARIO",
          message:
            "Parabéns, [NOME]! 🎉\n\nO Ministério Recomeçar em Cristo deseja a você um feliz aniversário, repleto da graça, saúde, paz e bênçãos do Senhor sobre a sua vida!",
          active: true,
        },
        {
          name: "Boas-vindas a Novos Membros",
          category: "BOAS_VINDAS",
          message:
            "Seja muito bem-vindo(a), [NOME]! 🙏\n\nÉ uma grande alegria receber você oficialmente na família Ministério Recomeçar em Cristo. Que este seja um tempo de muita fé, comunhão e crescimento espiritual!",
          active: true,
        },
      ],
    });
  }

  // 6. Seed initial members, services, and attendances if empty
  const memberCount = await prisma.member.count();
  if (memberCount === 0) {
    const now = new Date();
    const daysAgo = (d: number) => {
      const dt = new Date(now);
      dt.setDate(dt.getDate() - d);
      dt.setHours(19, 0, 0, 0);
      return dt;
    };

    const m1 = await prisma.member.create({
      data: {
        fullName: "Maria Oliveira Santos",
        phone: "(92) 99123-4567",
        address: "Rua das Flores, 45",
        neighborhood: "Parque São Pedro",
        city: "Manaus",
        status: "ATIVO",
        birthDate: new Date("1992-01-05T12:00:00"),
        ministryInterest: "Ministério de Louvor",
        isBaptized: true,
        baptismDenom: "MIRC",
        registrationDate: daysAgo(90),
        lgpdAccepted: true,
        lgpdAcceptedAt: daysAgo(90),
        observations: "Participa do ministério de louvor.",
      },
    });
    const m2 = await prisma.member.create({
      data: {
        fullName: "João da Silva Pereira",
        phone: "(92) 99234-5678",
        address: "Av. Torquato Tapajós, 1200",
        neighborhood: "Parque São Pedro",
        city: "Manaus",
        status: "ATIVO",
        birthDate: new Date("1988-05-14T12:00:00"),
        ministryInterest: "Ministério de Boas-Vindas",
        isBaptized: true,
        baptismDenom: "Assembleia de Deus",
        registrationDate: daysAgo(80),
        lgpdAccepted: true,
        lgpdAcceptedAt: daysAgo(80),
        observations: "Membro frequente nos cultos de domingo.",
      },
    });
    const m3 = await prisma.member.create({
      data: {
        fullName: "Pedro Henrique Costa",
        phone: "(92) 99345-6789",
        address: "Rua Emílio Moura, 88",
        neighborhood: "Parque São Pedro",
        city: "Manaus",
        status: "ATIVO",
        birthDate: new Date("1999-09-22T12:00:00"),
        ministryInterest: "Ministério de Mídia",
        isBaptized: false,
        wantsBaptism: true,
        acceptedJesus: true,
        registrationDate: daysAgo(70),
        lgpdAccepted: true,
        lgpdAcceptedAt: daysAgo(70),
      },
    });
    const m4 = await prisma.member.create({
      data: {
        fullName: "Ana Clara Ferreira",
        phone: "(92) 99456-7890",
        address: "Rua São José, 12",
        neighborhood: "Tarumã",
        city: "Manaus",
        status: "ATIVO",
        birthDate: new Date("1996-12-30T12:00:00"),
        ministryInterest: "Ministério de Dança",
        isBaptized: false,
        wantsBaptism: false,
        acceptedJesus: true,
        registrationDate: daysAgo(60),
        lgpdAccepted: true,
        lgpdAcceptedAt: daysAgo(60),
      },
    });
    const m5 = await prisma.member.create({
      data: {
        fullName: "Lucas Gabriel Almeida",
        phone: "(92) 99567-8901",
        address: "Rua Esperança, 33",
        neighborhood: "Parque São Pedro",
        city: "Manaus",
        status: "AGUARDANDO_APROVACAO",
        registrationDate: daysAgo(1),
        lgpdAccepted: true,
        lgpdAcceptedAt: daysAgo(1),
        observations: "Visitou o culto de domingo e deseja se tornar membro.",
      },
    });
    await prisma.member.create({
      data: {
        fullName: "Carla Beatriz Souza",
        phone: "(92) 99678-9012",
        address: "Rua Nova, 10",
        neighborhood: "Campos Elíseos",
        city: "Manaus",
        status: "INATIVO",
        registrationDate: daysAgo(120),
        lgpdAccepted: true,
        lgpdAcceptedAt: daysAgo(120),
        observations: "Mudou-se de cidade.",
      },
    });

    // Create 5 past services
    const s1 = await prisma.service.create({
      data: {
        title: "Culto de Celebração",
        serviceDate: daysAgo(21),
        startTime: "18:15",
        status: "REALIZADO",
      },
    });
    const s2 = await prisma.service.create({
      data: {
        title: "Culto de Quarta-feira",
        serviceDate: daysAgo(17),
        startTime: "19:00",
        status: "REALIZADO",
      },
    });
    const s3 = await prisma.service.create({
      data: {
        title: "Culto de Celebração",
        serviceDate: daysAgo(14),
        startTime: "18:15",
        status: "REALIZADO",
      },
    });
    const s4 = await prisma.service.create({
      data: {
        title: "Culto de Sábado",
        serviceDate: daysAgo(8),
        startTime: "19:00",
        status: "REALIZADO",
      },
    });
    const s5 = await prisma.service.create({
      data: {
        title: "Culto de Celebração",
        serviceDate: daysAgo(2),
        startTime: "18:15",
        status: "REALIZADO",
      },
    });

    // Attendance records:
    // m1 (Maria): present at all 5 -> 0 consecutive absences (Frequente)
    // m2 (João): present at s1, s2, absent at s3, s4, s5 -> 3 consecutive absences (Ausência preocupante)
    // m3 (Pedro): present at s1, absent at s2, s3, s4, s5 -> 4 consecutive absences (Ausência prolongada)
    // m4 (Ana): present at s1, s2, s3, absent at s4, s5 -> 2 consecutive absences (Atenção)
    const attendanceData = [
      { memberId: m1.id, serviceId: s1.id, present: true },
      { memberId: m1.id, serviceId: s2.id, present: true },
      { memberId: m1.id, serviceId: s3.id, present: true },
      { memberId: m1.id, serviceId: s4.id, present: true },
      { memberId: m1.id, serviceId: s5.id, present: true },

      { memberId: m2.id, serviceId: s1.id, present: true },
      { memberId: m2.id, serviceId: s2.id, present: true },
      { memberId: m2.id, serviceId: s3.id, present: false },
      { memberId: m2.id, serviceId: s4.id, present: false },
      { memberId: m2.id, serviceId: s5.id, present: false },

      { memberId: m3.id, serviceId: s1.id, present: true },
      { memberId: m3.id, serviceId: s2.id, present: false },
      { memberId: m3.id, serviceId: s3.id, present: false },
      { memberId: m3.id, serviceId: s4.id, present: false },
      { memberId: m3.id, serviceId: s5.id, present: false },

      { memberId: m4.id, serviceId: s1.id, present: true },
      { memberId: m4.id, serviceId: s2.id, present: true },
      { memberId: m4.id, serviceId: s3.id, present: true },
      { memberId: m4.id, serviceId: s4.id, present: false },
      { memberId: m4.id, serviceId: s5.id, present: false },
    ];

    await prisma.attendance.createMany({ data: attendanceData });
  }
}
