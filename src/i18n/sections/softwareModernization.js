export const softwareModernization = {
  es: {
    title: 'Modernización de software',
    subtitle:
      'Transformamos sistemas heredados, monolitos rígidos y arquitecturas acopladas en plataformas modulares, seguras y preparadas para integrar inteligencia artificial.',
    eyebrow: 'Arquitectura y Evolución de Sistemas',
    painPointsTitle: 'Señales de que tu sistema necesita evolucionar',
    painPoints: [
      {
        icon: '📉',
        title: 'Deuda técnica acumulada',
        desc: 'Cada cambio pequeño toma semanas y genera regresiones inesperadas en producción.',
      },
      {
        icon: '🚧',
        title: 'Cuellos de botella en escalabilidad',
        desc: 'La arquitectura actual no soporta nuevos volúmenes de usuarios, integraciones o modelos de negocio.',
      },
      {
        icon: '🔒',
        title: 'Sistemas cerrados sin APIs',
        desc: 'Tus datos y procesos clave están atrapados en software que no puede conectarse con herramientas modernas ni flujos de IA.',
      },
      {
        icon: '⚠️',
        title: 'Riesgos de soporte y seguridad',
        desc: 'Dependencia de versiones obsoletas, falta de documentación técnica o conocimiento concentrado en pocas personas.',
      },
    ],
    methodologyTitle: 'Metodología de modernización incremental',
    methodology: [
      {
        title: 'Auditoría de Arquitectura y Riesgos',
        desc: 'Mapeamos dependencias, cuellos de botella, calidad del código y superficie de seguridad para definir un plan de transición sin sorpresas.',
      },
      {
        title: 'Desacoplamiento Progresivo',
        desc: 'Aplicamos patrones como Strangler Fig para extraer módulos críticos y migrar hacia servicios limpios mientras el sistema actual sigue operando.',
      },
      {
        title: 'Modernización de Datos y APIs',
        desc: 'Exponemos lógica de negocio mediante APIs bien definidas y ordenamos el acceso a datos para habilitar integraciones externas.',
      },
      {
        title: 'Preparación para IA y Automatización',
        desc: 'Dejamos la infraestructura lista para incorporar agentes, búsqueda semántica y automatización de procesos sobre tus propios datos.',
      },
    ],
    // Casos de estudio: placeholder a propósito. Ningún caso ni métrica fue
    // confirmado, así que `items` queda vacío y la página muestra
    // `casesPending` en lugar de tarjetas vacías. Llenar `items` (en ambos
    // idiomas, misma cantidad) hace que las tarjetas aparezcan solas.
    cases: { title: 'Casos de estudio', subtitle: '', items: [] },
    casesPending: 'Casos documentados y métricas de implementación: a confirmar.',
    engagementTitle: 'Modalidades de trabajo',
    engagementText:
      'Diagnóstico inicial, acompañamiento de arquitectura o ejecución por etapas — alcance y honorarios a confirmar según evaluación técnica.',
    ctaTitle: '¿Tu software actual frena el crecimiento de tu empresa?',
    ctaText:
      'Conversemos sobre el estado de tu plataforma y definamos una hoja de ruta realista para modernizarla por etapas.',
    ctaButton: 'Consultar por modernización',
  },
  en: {
    title: 'Software modernization',
    subtitle:
      'We transform legacy systems, rigid monoliths, and tightly coupled architectures into modular, secure platforms ready for AI integration.',
    eyebrow: 'Systems Architecture & Evolution',
    painPointsTitle: 'Signs your software needs modernization',
    painPoints: [
      {
        icon: '📉',
        title: 'Compounding technical debt',
        desc: 'Minor updates take weeks to ship and trigger unexpected regressions in production.',
      },
      {
        icon: '🚧',
        title: 'Scalability bottlenecks',
        desc: 'Your current architecture struggles to support new user loads, integrations, or business models.',
      },
      {
        icon: '🔒',
        title: 'Siloed systems without APIs',
        desc: 'Core business logic and data remain trapped in software that cannot connect with modern tools or AI workflows.',
      },
      {
        icon: '⚠️',
        title: 'Support and security exposure',
        desc: 'Reliance on outdated runtimes, missing technical documentation, or critical knowledge concentrated in a few individuals.',
      },
    ],
    methodologyTitle: 'Incremental modernization methodology',
    methodology: [
      {
        title: 'Architecture & Risk Audit',
        desc: 'We map dependencies, bottlenecks, codebase health, and security posture to establish a predictable transition plan.',
      },
      {
        title: 'Progressive Decoupling',
        desc: 'We apply patterns such as Strangler Fig to extract critical modules into clean services while your existing system stays online.',
      },
      {
        title: 'Data & API Modernization',
        desc: 'We expose core business logic through well-structured APIs and streamline data access for reliable third-party integrations.',
      },
      {
        title: 'AI-Readiness & Automation',
        desc: 'We prepare your infrastructure to integrate AI agents, semantic search, and workflow automation on top of your own data.',
      },
    ],
    // Case studies are placeholders on purpose: no implementation or benchmark
    // has been confirmed, so `items` stays empty and the page shows
    // `casesPending` instead of empty cards. Fill `items` (both languages,
    // same length) and the cards render on their own.
    cases: { title: 'Case studies', subtitle: '', items: [] },
    casesPending: 'Documented implementations and benchmarks: to be confirmed.',
    engagementTitle: 'Engagement models',
    engagementText:
      'Initial architecture audit, advisory, or phased execution — scope and pricing to be confirmed following technical review.',
    ctaTitle: 'Is legacy software holding your business back?',
    ctaText:
      "Let's review your current platform and define a realistic, phased roadmap to modernize it safely.",
    ctaButton: 'Discuss software modernization',
  },
}
