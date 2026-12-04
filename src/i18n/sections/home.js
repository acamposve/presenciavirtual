export const home = {
  es: {
    heroTitle: 'Ingeniería de software e IA para empresas',
    heroSubtitle:
      'Diseñamos y construimos sistemas inteligentes que automatizan procesos, integran información y convierten operaciones complejas en soluciones digitales escalables.',
    ctaServices: 'Ver soluciones',
    ctaContact: 'Hablemos de tu proyecto',
    servicesTitle: 'Qué ofrecemos',
    servicesSubtitle: 'Soluciones integrales de infraestructura, desarrollo e inteligencia artificial.',
    services: [
      {
        icon: '🌐',
        title: 'Registro de dominios',
        desc: 'Tu identidad en internet. Encontrá el dominio para tu marca en segundos.',
        link: '/domains',
        linkLabel: 'Buscar dominio →',
      },
      {
        icon: '⚡',
        title: 'Hosting web',
        desc: 'Alojamiento confiable, rápido y seguro con soporte cercano y en tu idioma.',
        // /hosting publishes no prices yet, so this card does not promise plans:
        // it carries the same "coming soon" badge as that page and sends the
        // interest to the contact form with the topic pre-selected. Remove the
        // badge and the query string once hostingPlans.js has real prices.
        badge: 'Próximamente',
        link: '/contact?topic=hosting',
        linkLabel: 'Consultar disponibilidad →',
      },
      {
        icon: '💻',
        title: 'Desarrollo web',
        desc: 'Sitios corporativos, tiendas online y aplicaciones web diseñadas a medida.',
        link: '/web-development',
        linkLabel: 'Ver desarrollo web →',
      },
      {
        icon: '🤖',
        title: 'Consultoría de IA',
        desc: 'Auditorías, hojas de ruta y pilotos para adoptar IA con retorno medible.',
        link: '/ai-consulting',
        linkLabel: 'Ver consultoría de IA →',
      },
      {
        icon: '🏗️',
        title: 'Modernización de software',
        desc: 'Modernizamos sistemas heredados por etapas, sin detener tu operación.',
        link: '/software-modernization',
        linkLabel: 'Ver modernización de software →',
      },
    ],
    whenTitle: '¿Cuándo llamarnos?',
    whenSubtitle: 'Presencia Virtual puede ayudarte si...',
    whenItems: [
      {
        trigger: 'Tu empresa todavía depende de procesos manuales.',
        solution: 'Podemos automatizarlos.',
      },
      {
        trigger: 'Tenés información repartida entre varios sistemas.',
        solution: 'Podemos integrarla.',
      },
      {
        trigger: 'Tus empleados pierden tiempo buscando información.',
        solution: 'Podemos crear sistemas inteligentes de consulta.',
      },
      {
        trigger: 'Tenés documentos que alguien debe revisar manualmente.',
        solution: 'Podemos automatizar la extracción y el análisis.',
      },
      {
        trigger: 'Tenés un sistema antiguo que ya no escala.',
        solution: 'Podemos modernizarlo.',
      },
      {
        trigger: 'Querés incorporar IA pero no sabés por dónde empezar.',
        solution: 'Podemos diseñar la arquitectura y construir el primer producto.',
      },
    ],
    diffTitle: 'IA sobre lo que ya tenés',
    diffSubtitle:
      'No hace falta reconstruir todo para ser una empresa inteligente. La mayoría de tus datos ya existen — en tu ERP, tus contratos, tus emails. Construimos la capa de IA que los conecta.',
    diffDiagram: {
      source: 'ERP',
      sourceItems: ['Facturas', 'Contratos', 'Clientes', 'Inventario', 'Emails'],
      layer: 'Capa de IA',
      layerItems: ['Clasificación', 'Extracción', 'Búsqueda', 'Agentes', 'Automatización'],
      output: 'Acciones de negocio',
    },
    ctaTitle: '¿Listo para llevar tu sistema al siguiente nivel?',
    ctaText: 'Contanos en qué estás trabajando y veamos juntos cómo mejorarlo.',
    ctaButton: 'Hablemos de tu proyecto',
  },
  en: {
    heroTitle: 'Software engineering & AI for businesses',
    heroSubtitle:
      'We design and build intelligent systems that automate processes, integrate information, and turn complex operations into scalable digital solutions.',
    ctaServices: 'View solutions',
    ctaContact: "Let's talk about your project",
    servicesTitle: 'What we offer',
    servicesSubtitle: 'Comprehensive infrastructure, development, and artificial intelligence solutions.',
    services: [
      {
        icon: '🌐',
        title: 'Domain registration',
        desc: 'Your online identity. Find the domain for your brand in seconds.',
        link: '/domains',
        linkLabel: 'Search domain →',
      },
      {
        icon: '⚡',
        title: 'Web hosting',
        desc: 'Reliable, fast, and secure hosting with close support in your language.',
        badge: 'Coming soon',
        link: '/contact?topic=hosting',
        linkLabel: 'Ask about availability →',
      },
      {
        icon: '💻',
        title: 'Web development',
        desc: 'Corporate sites, online stores, and custom-built web applications.',
        link: '/web-development',
        linkLabel: 'View web development →',
      },
      {
        icon: '🤖',
        title: 'AI consulting',
        desc: 'Audits, roadmaps, and pilots to adopt AI with measurable return.',
        link: '/ai-consulting',
        linkLabel: 'View AI consulting →',
      },
      {
        icon: '🏗️',
        title: 'Software modernization',
        desc: 'We modernize legacy systems in phases, without halting your operation.',
        link: '/software-modernization',
        linkLabel: 'View software modernization →',
      },
    ],
    whenTitle: 'When to call us',
    whenSubtitle: 'Presencia Virtual can help if...',
    whenItems: [
      {
        trigger: 'Your company still relies on manual processes.',
        solution: 'We can automate them.',
      },
      {
        trigger: 'Your information is scattered across several systems.',
        solution: 'We can integrate it.',
      },
      {
        trigger: 'Your team wastes time searching for information.',
        solution: 'We can build intelligent systems to query it.',
      },
      {
        trigger: 'You have documents that someone has to review manually.',
        solution: 'We can automate extraction and analysis.',
      },
      {
        trigger: "You have an old system that doesn't scale anymore.",
        solution: 'We can modernize it.',
      },
      {
        trigger: "You want to adopt AI but don't know where to start.",
        solution: 'We can design the architecture and build the first product.',
      },
    ],
    diffTitle: 'AI on top of what you already have',
    diffSubtitle:
      "You don't need to rebuild everything to become an intelligent company. Most of your data already exists — in your ERP, your contracts, your emails. We build the AI layer that connects it.",
    diffDiagram: {
      source: 'ERP',
      sourceItems: ['Invoices', 'Contracts', 'Customers', 'Inventory', 'Emails'],
      layer: 'AI Layer',
      layerItems: ['Classification', 'Extraction', 'Search', 'Agents', 'Automation'],
      output: 'Business actions',
    },
    ctaTitle: 'Ready to take your system to the next level?',
    ctaText: "Tell us what you're working on and let's see together how to improve it.",
    ctaButton: "Let's talk about your project",
  },
}
