import type { Locale } from "./locales.js";

interface UiStrings {
  siteDescription: string;
  skipLink: string;
  languageLabel: string;
  languageName: string;
  navLabel: string;
  menuOpen: string;
  menuClose: string;
  themeToDark: string;
  themeToLight: string;
  heroContact: string;
  heroCv: string;
  sourceCode: string;
  decisionRecords: string;
  contactIntro: string;
  aboutHeading: string;
  aboutTitle: string;
  experienceHeading: string;
  experiencePresent: string;
  responsibilitiesHeading: string;
  impactHeading: string;
  projectsHeading: string;
  projectsLead: string;
  projectStars: string;
  projectUpdated: string;
  projectRepositoryLink: string;
  projectHomepageLink: string;
  projectBackLink: string;
  projectOpenRepository: string;
  projectOpenSite: string;
  projectOpenPackage: string;
  projectDecisionLink: string;
  projectNext: string;
  navContact: string;
  navBuild: string;
  buildHeading: string;
  /** `{commits}` and `{repositories}` are replaced with the totals. */
  buildIntro: string;
  buildIntroOne: string;
  buildGridLabel: string;
  buildEmptyDay: string;
  buildLess: string;
  buildMore: string;
  contactHeading: string;
  contactName: string;
  contactEmail: string;
  contactMessage: string;
  contactSubmit: string;
  contactLoading: string;
  contactSuccess: string;
  contactInvalid: string;
  contactSpam: string;
  contactError: string;
  contactPrivacy: string;
  analyticsPrivacy: string;
  cvTitle: string;
  educationHeading: string;
}

const es: UiStrings = {
  siteDescription: "Web personal y portfolio de Javier Plaza Sisqués.",
  skipLink: "Saltar al contenido",
  languageLabel: "Idioma",
  languageName: "Español",
  navLabel: "Principal",
  menuOpen: "Abrir menú",
  menuClose: "Cerrar menú",
  themeToDark: "Cambiar a tema oscuro",
  themeToLight: "Cambiar a tema claro",
  heroContact: "Escríbeme",
  heroCv: "Descargar CV (PDF)",
  sourceCode: "Código fuente de esta web",
  decisionRecords: "Decisiones documentadas (ADR)",
  contactIntro: "Por correo, por LinkedIn o con este formulario.",
  aboutHeading: "Sobre mí",
  aboutTitle: "La IA escribe código, yo diseño el sistema",
  experienceHeading: "Experiencia",
  experiencePresent: "hoy",
  responsibilitiesHeading: "Responsabilidades",
  impactHeading: "Impacto",
  projectsHeading: "Proyectos",
  projectsLead: "Lo que construyo fuera del trabajo.",
  projectStars: "estrellas",
  projectUpdated: "actualizado el",
  projectRepositoryLink: "Repositorio",
  projectHomepageLink: "Sitio web",
  projectBackLink: "Todos los proyectos",
  projectOpenRepository: "Ver el repositorio",
  projectOpenSite: "Abrir la web",
  projectOpenPackage: "Ver en npm",
  projectDecisionLink: "Leer la decisión",
  projectNext: "Siguiente proyecto",
  navContact: "Contacto",
  navBuild: "Qué construyo",
  buildHeading: "Qué construyo cada día",
  buildIntro:
    "Mis commits públicos del último año: {commits} en {repositories} repositorios. Pulsa un día para ver en qué trabajé.",
  buildIntroOne:
    "Mis commits públicos del último año: {commits} en {repositories} repositorio. Pulsa un día para ver en qué trabajé.",
  buildGridLabel: "Días del último año",
  buildEmptyDay: "Sin commits públicos",
  buildLess: "Menos",
  buildMore: "Más",
  contactHeading: "Escríbeme",
  contactName: "Nombre",
  contactEmail: "Correo electrónico",
  contactMessage: "Mensaje",
  contactSubmit: "Enviar mensaje",
  contactLoading: "Enviando tu mensaje…",
  contactSuccess:
    "Tu mensaje se ha enviado. Te responderé a la dirección indicada.",
  contactInvalid: "Revisa los campos marcados.",
  contactSpam: "No se ha podido comprobar que eres humano. Inténtalo de nuevo.",
  contactError: "No se ha podido enviar el mensaje. Inténtalo de nuevo.",
  cvTitle: "Javier Plaza Sisqués · CV",
  educationHeading: "Formación",
  contactPrivacy:
    "Al enviar este formulario compartes tu nombre, tu correo electrónico y tu mensaje. Solo se usan para responder a tu consulta: se envían por correo y no se almacenan en ningún sitio. Cloudflare Turnstile comprueba que el envío no es spam.",
  analyticsPrivacy:
    "Este sitio mide sus visitas con Cloudflare Web Analytics, que no usa cookies.",
};

const en: UiStrings = {
  siteDescription: "Personal website and portfolio of Javier Plaza Sisqués.",
  skipLink: "Skip to content",
  languageLabel: "Language",
  languageName: "English",
  navLabel: "Main",
  menuOpen: "Open menu",
  menuClose: "Close menu",
  themeToDark: "Switch to dark theme",
  themeToLight: "Switch to light theme",
  heroContact: "Write to me",
  heroCv: "Download CV (PDF)",
  sourceCode: "Source code of this site",
  decisionRecords: "Documented decisions (ADRs)",
  contactIntro: "By email, on LinkedIn or with this form.",
  aboutHeading: "About me",
  aboutTitle: "AI writes code, I design the system",
  experienceHeading: "Experience",
  experiencePresent: "today",
  responsibilitiesHeading: "Responsibilities",
  impactHeading: "Impact",
  projectsHeading: "Projects",
  projectsLead: "What I build outside work.",
  projectStars: "stars",
  projectUpdated: "updated",
  projectRepositoryLink: "Repository",
  projectHomepageLink: "Website",
  projectBackLink: "All projects",
  projectOpenRepository: "View the repository",
  projectOpenSite: "Open the website",
  projectOpenPackage: "View on npm",
  projectDecisionLink: "Read the decision",
  projectNext: "Next project",
  navContact: "Contact",
  navBuild: "What I build",
  buildHeading: "What I build each day",
  buildIntro:
    "My public commits of the last year: {commits} in {repositories} repositories. Pick a day to see what I worked on.",
  buildIntroOne:
    "My public commits of the last year: {commits} in {repositories} repository. Pick a day to see what I worked on.",
  buildGridLabel: "Days of the last year",
  buildEmptyDay: "No public commits",
  buildLess: "Less",
  buildMore: "More",
  contactHeading: "Write to me",
  contactName: "Name",
  contactEmail: "Email address",
  contactMessage: "Message",
  contactSubmit: "Send message",
  contactLoading: "Sending your message…",
  contactSuccess:
    "Your message has been sent. I will reply to the address provided.",
  contactInvalid: "Please check the highlighted fields.",
  contactSpam: "We could not verify that you are human. Please try again.",
  contactError: "The message could not be sent. Please try again.",
  cvTitle: "Javier Plaza Sisqués · CV",
  educationHeading: "Education",
  contactPrivacy:
    "When you submit this form you share your name, your email address and your message. They are only used to reply to your inquiry: they are sent by email and not stored anywhere. Cloudflare Turnstile checks that the submission is not spam.",
  analyticsPrivacy:
    "This site measures its visits with Cloudflare Web Analytics, which uses no cookies.",
};

export const ui: Record<Locale, UiStrings> = { es, en };

export type UiKey = keyof UiStrings;

export function t(locale: Locale, key: UiKey): string {
  return ui[locale][key];
}
