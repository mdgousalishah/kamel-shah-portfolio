export interface Project {
  id: string;
  number: string;
  title: string;
  category: string;
  /** One-line italic summary shown under the title. */
  tagline?: string;
  /** Short feature summary shown as a compact grid (used for larger products). */
  modules?: { title: string; text: string }[];
  tech: string[];
  description: string | string[];
  link?: string;
  github?: string;
  /** Link to a full case study page, when there is one. */
  caseStudy?: string;
  featured?: boolean;
  image: string;
  /** Optimised copy served first; `image` remains the original fallback. */
  imageWebp?: string;
}

export const PROJECTS: Project[] = [
  {
    id: "campusone",
    caseStudy: "/work/campusone",
    number: "01",
    title: "CampusOne",
    category: "Multi-Tenant School ERP SaaS · In development",
    tagline: "One school ERP with three portals and strict tenant isolation.",
    tech: [
      "React 19", "TypeScript", "Vite", "Tailwind CSS v4", "React Router v7",
      "React Hook Form", "Zod", "Supabase", "PostgreSQL", "Row-Level Security",
      "Supabase Auth", "Edge Functions (Deno)", "jsPDF", "QR Code", "Vitest"
    ],
    description: [
      "Building a multi-tenant school ERP SaaS for Kamel Education Society, with separate portals for super admins, school staff, and parents.",
      "Enforced tenant isolation and role-based access for five roles using PostgreSQL Row-Level Security, covered by automated SQL security tests.",
      "Built student, guardian, staff, and academic-year management with CSV import/export, plus an audited school-approval workflow.",
      "Generates student ID cards with server-issued QR codes, a public verification page, and printable A4 PDF sheets."
    ],
    modules: [
      { title: "Academics", text: "Classes, subjects, timetables, homework, exams and report cards." },
      { title: "Attendance", text: "Daily class-wise marking, audited corrections, CSV/PDF reports." },
      { title: "Fees", text: "Instalments, concessions, school-scoped receipts, defaulter lists." },
      { title: "ID Cards", text: "Live-preview templates, QR verification, bulk A4 PDFs." },
      { title: "Parent Portal", text: "One login for every linked child, plus leave requests." },
      { title: "Communication", text: "Notices via WhatsApp, email and SMS with real delivery status." }
    ],
    github: "https://github.com/mdgousalishah",
    featured: true,
    image: "/Photos/CampusOne.png",
    imageWebp: "/Photos/optimized/CampusOne.webp"
  },
  {
    id: "whatsapp-booking-bot",
    caseStudy: "/work/whatsapp-bot",
    number: "02",
    title: "WhatsApp Booking Bot",
    category: "WhatsApp Automation · Working demo",
    tagline: "Customers book appointments on WhatsApp — even at midnight.",
    tech: [
      "TypeScript", "React 19", "WhatsApp Cloud API", "Kapso", "Vercel Functions",
      "Node.js", "HMAC webhooks", "Node test runner"
    ],
    description: [
      "A WhatsApp assistant that books, shows and cancels appointments for salons, clinics and coaching classes using WhatsApp buttons and lists — with a live demo you can try.",
      "One TypeScript booking engine powers both the website demo and the real WhatsApp webhook, so the demo behaves exactly like the bot.",
      "Handles opening hours, lunch breaks, closed days, per-slot capacity and Indian time, and never double-books a slot.",
      "Verifies Kapso’s signed webhooks and answers each message once; 23 automated tests cover the flow."
    ],
    github: "https://github.com/mdgousalishah",
    featured: true,
    image: "/Photos/WhatsApp-Bot.png",
    imageWebp: "/Photos/optimized/WhatsApp-Bot.webp"
  },
  {
    id: "zemprolabs",
    number: "03",
    title: "Zemprolabs",
    category: "Agency Website · Digital Product & Growth Studio",
    tagline: "The agency website for a digital product and growth studio.",
    tech: ["Astro", "Lenis", "Vercel"],
    description: [
      "Built the Zemprolabs website: a studio that builds websites, apps and online stores, then grows them with SEO and ads.",
      "Designed animated, stacked service cards for web apps, e-commerce, mobile apps, ads, managed ops and ServiceNow.",
      "Added a client-work showcase and a clear “Start a project” path for businesses in the US, India, UK and GCC."
    ],
    link: "https://www.zemprolabs.com/",
    featured: true,
    image: "/Photos/Zemprolabs.png",
    imageWebp: "/Photos/optimized/Zemprolabs.webp"
  },
  {
    id: "baemeds",
    number: "04",
    title: "BaeMeds",
    category: "Medical Equipment eCommerce · Sales & Rental",
    tagline: "Medical equipment sales and rental, delivered across India.",
    tech: ["React", "Vite", "Supabase", "Vercel"],
    description: [
      "Built an online store for a Hyderabad medical equipment business: oxygen concentrators, BiPAP/CPAP machines, patient monitors and hospital supplies.",
      "Organised the catalogue by need, with search, product cards, offers and an oxygen and BiPAP rental guide.",
      "Added trust details customers ask for: GST billing, delivery information, store location on Google Maps and rental FAQs."
    ],
    link: "https://www.baemeds.in/",
    featured: true,
    image: "/Photos/BaeMeds.png",
    imageWebp: "/Photos/optimized/BaeMeds.webp"
  },
  {
    id: "auvia",
    number: "05",
    title: "Auvia Behavior Centers",
    category: "Healthcare Website · ABA Therapy",
    tagline: "A warm, playful website that guides parents to autism therapy.",
    tech: ["React", "React Router", "Vite", "Vercel"],
    description: [
      "Built the website for Auvia Behavior Centers, which provides ABA therapy for children with autism.",
      "Designed a friendly, colourful interface with an interest form, accepted insurance plans and a “What should I do next?” guide for parents.",
      "Added a centre map, parent resources and a newsletter sign-up, with a layout that works well on phones."
    ],
    link: "https://www.auviatherapy.com/",
    featured: true,
    image: "/Photos/Auvia.png",
    imageWebp: "/Photos/optimized/Auvia.webp"
  },
  {
    id: "decent-apparels",
    number: "06",
    title: "Decent Apparels",
    category: "Full-Stack eCommerce Platform",
    tagline: "A full-stack storefront for a readymade garment retailer.",
    tech: ["React", "TypeScript", "Tailwind CSS", "Node.js", "Express", "MongoDB", "Zustand"],
    description: [
      "Engineered a full-stack apparel eCommerce platform with responsive catalog browsing and shopping cart interactions.",
      "Built client-side state management with Zustand and structured modular component hierarchy.",
      "Implemented RESTful backend endpoints in Node.js and Express with MongoDB database models for product and order management."
    ],
    link: "https://decent-apparels.vercel.app/",
    github: "https://github.com/mdgousalishah",
    featured: true,
    image: "/Photos/Decent.png",
    imageWebp: "/Photos/optimized/Decent.webp"
  },
  {
    id: "soap-soul",
    number: "07",
    title: "The Soap & Soul",
    category: "Handmade Skincare & Luxury eCommerce",
    tagline: "An online storefront for a handmade skincare brand.",
    tech: ["PHP", "Laravel", "JavaScript", "Bootstrap", "MySQL"],
    description: [
      "Designed and developed an eCommerce website for a handmade skincare brand featuring responsive, user-friendly layouts.",
      "Implemented product catalog browsing, cart functionality, and customer order inquiries.",
      "Structured server-side controllers in PHP and Laravel with MySQL database integration."
    ],
    link: "https://the-soap-soal.vercel.app/",
    github: "https://github.com/mdgousalishah/theSoap-soal",
    featured: true,
    image: "/Photos/Soap-and-Soul.png",
    imageWebp: "/Photos/optimized/Soap-and-Soul.webp"
  },
  {
    id: "masjid",
    number: "08",
    title: "Masjid Mehtab Ali Shah",
    category: "Community Trust & Institutional Portal",
    tagline: "A clear, fast home online for a community institution.",
    tech: ["HTML5", "CSS3", "JavaScript", "Bootstrap", "Responsive Layout"],
    description: [
      "Developed a responsive institutional portal for Masjid e Mehtab Ali Shah / Ashoorkhana Nale Hyder community organization.",
      "Built dynamic features including prayer time schedule displays, community announcements, and photographic gallery.",
      "Optimized for fast loading and clean readability across mobile and desktop devices."
    ],
    link: "https://anh-parbhani.vercel.app/",
    github: "https://github.com/mdgousalishah/ANH-Parbhani",
    image: "/Photos/Masjid.png",
    imageWebp: "/Photos/optimized/Masjid.webp"
  },
  {
    id: "shah-construction",
    number: "09",
    title: "Shah Construction",
    category: "Corporate EPC & Engineering Website",
    tagline: "A corporate web presence for an EPC firm.",
    tech: ["HTML5", "CSS3", "JavaScript", "Bootstrap"],
    description: [
      "Designed and developed a corporate web presence for an engineering, procurement, and construction (EPC) firm.",
      "Engineered company profile sections, service capabilities overview, project showcases, and client inquiry forms.",
      "Ensured cross-browser compatibility and responsive performance on all screen sizes."
    ],
    link: "https://shah-construction-ru5d.vercel.app/index.html",
    github: "https://github.com/mdgousalishah/Shah-Construction",
    image: "/Photos/Shah-Construction.png",
    imageWebp: "/Photos/optimized/Shah-Construction.webp"
  },
  {
    id: "who-will-pay",
    number: "10",
    title: "Who Will Pay?",
    category: "Interactive Decision & Utility Web App",
    tagline: "Settling the group bill fairly — with a little drama.",
    tech: ["HTML5", "CSS3", "JavaScript", "Tailwind CSS", "LocalStorage"],
    description: [
      "Engineered an interactive decision-making expense utility application for fair group expense allocation.",
      "Built an animated random selection algorithm with audio cues and customizable participant inputs.",
      "Implemented LocalStorage state persistence for bill history and participant lists."
    ],
    link: "https://who-will-pays.vercel.app/",
    github: "https://github.com/mdgousalishah/Who-will-Pays",
    image: "/Photos/Who-Will-Pay.png",
    imageWebp: "/Photos/optimized/Who-Will-Pay.webp"
  }
];
