export const SITE_CONFIG = {
  primaryName: "Kamel Shah",
  fullName: "Mohammed Gous Ali Shah",
  name: "Kamel Shah",
  alias: "Kamel Shah",
  legalName: "Mohammed Gous Ali Shah",
  roles: [
    "Frontend Developer (React)",
    "Agentic AI Developer",
    "IT & Technical Support"
  ],
  tagline: "Frontend Developer (React) · Agentic AI Developer · IT & Technical Support",
  descriptor: "Frontend Developer · React & TypeScript",
  email: "kamelshah2003@gmail.com",
  phone: "+91 7588571899",
  whatsapp: "+917588571899",
  whatsappMessage: "Hello Kamel, I visited your portfolio and would like to connect.",
  location: "Parbhani, Maharashtra, India",
  description: "Electronics & Computer Engineering professional focused on frontend web development with React, practical technology solutions, and institutional IT operations.",
  resume: "/Photos/MOHAMMED%20GOUS%20ALI%20SHAH%20RESUME.pdf",
  logo: "/Photos/optimized/logo-kamel.webp",
  images: {
    hero: "/Photos/hero-portrait.jpg",
    heroWebp: "/Photos/optimized/hero-portrait.webp",
    heroWebpSmall: "/Photos/optimized/hero-portrait-600.webp",
    about: "/Photos/about-illustration.jpg",
    aboutWebp: "/Photos/optimized/about-illustration.webp"
  },
  socials: {
    github: "https://github.com/mdgousalishah",
    linkedin: "https://www.linkedin.com/in/mohammed-gous-ali-shah-988657214/",
    instagram: "https://www.instagram.com/kamel_shah_/",
    x: "https://x.com/Kamelshah07",
    // Old personal site link removed (it returned 404).
    website: "",
    portfolio: "https://kamelshah.in/",
    // Bluesky intentionally left empty until a real profile URL is supplied.
    bluesky: ""
  },
  navLinks: [
    { label: "Home", href: "#home" },
    { label: "Work", href: "#projects" },
    { label: "About", href: "#about" },
    { label: "Skills", href: "#skills" },
    { label: "Experience", href: "#experience" },
    { label: "Certificates", href: "#certifications" },
    { label: "Contact", href: "#contact" }
  ]
};

/** WhatsApp deep link with a properly URL-encoded greeting. */
export const whatsappHref = (message: string = SITE_CONFIG.whatsappMessage) =>
  `https://wa.me/${SITE_CONFIG.whatsapp.replace(/\D/g, '')}?text=${encodeURIComponent(message)}`;

/** Social links that actually have a URL (keeps unspecified profiles hidden). */
export const SOCIAL_LINKS = [
  { key: 'github', label: 'GitHub', href: SITE_CONFIG.socials.github },
  { key: 'linkedin', label: 'LinkedIn', href: SITE_CONFIG.socials.linkedin },
  { key: 'instagram', label: 'Instagram', href: SITE_CONFIG.socials.instagram },
  { key: 'x', label: 'X', href: SITE_CONFIG.socials.x },
  { key: 'website', label: 'Website', href: SITE_CONFIG.socials.website },
  { key: 'bluesky', label: 'Bluesky', href: SITE_CONFIG.socials.bluesky }
].filter((s) => s.href.trim().length > 0);
