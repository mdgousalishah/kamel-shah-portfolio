import { SITE_CONFIG } from './config.js';
import { CERTIFICATIONS } from './certifications.js';
import { SERVICES } from '../pages/hire/content.js';

export const CHATBOT_KNOWLEDGE = {
  profile: {
    name: "Kamel Shah",
    fullName: "Mohammed Gous Ali Shah",
    preferredName: "Kamel Shah",
    role: "Frontend Developer (React)",
    positioning: "Electronics & Computer Engineer • Frontend Developer (React) • Agentic AI Developer",
    specialties: ["Frontend Web Development", "React 19", "TypeScript", "JavaScript", "Tailwind CSS", "Responsive UI", "Generative AI", "Agentic AI"],
    location: "Parbhani, Maharashtra, India",
    summary: "Kamel Shah, also known professionally as Mohammed Gous Ali Shah, is an Electronics & Computer Engineering student at PES College of Engineering, Aurangabad (Expected 2026) concurrently pursuing an Online MBA in Artificial Intelligence & Machine Learning at Dr. D. Y. Patil Vidyapeeth, Pune (2026–2028), and an Advanced PG Certificate in AI Engineering on Cloud and AIOps at Indian Institute of Technology Roorkee (IIT Roorkee). He completed his B.A. from YCMOU (2026). He completed a software engineering job simulation with Deloitte / Forage (September 2026), builds React web applications and responsive interfaces, and has hands-on IT operations experience across 5 schools for Kamel Education Society."
  },
  experience: [
    {
      company: "Kamel Education Society",
      role: "IT Support",
      duration: "June 2023 – Present",
      location: "Parbhani, Maharashtra",
      details: [
        "Administered IT infrastructure across 5 schools.",
        "Maintained and managed 10–20 workstation computers, network routing, and hardware.",
        "Resolved hardware, system software, and Wi-Fi/LAN connectivity issues for 100+ students and 10+ faculty members.",
        "Supported institutional digital systems and platforms including the rollout and operation of the CampusOne ERP system.",
        "Delivered technical staging and AV/IT support for educational events and workshops."
      ]
    },
    {
      company: "Bilim Technologies",
      role: "Developer Intern",
      duration: "September 2025 – November 2025",
      details: [
        "3-Month Internship focusing on modular frontend engineering (HTML, CSS, JavaScript, Bootstrap).",
        "Gained practical codebase exposure to PHP, Laravel, and MySQL database schemas.",
        "Applied REST API concepts for frontend/backend integration."
      ]
    }
  ],
  education: [
    {
      degree: "Bachelor of Technology (B.Tech)",
      institution: "PES College of Engineering, Aurangabad",
      field: "Electronics & Computer Engineering",
      duration: "Expected 2026"
    },
    {
      degree: "Online Master of Business Administration (MBA)",
      institution: "Dr. D. Y. Patil Vidyapeeth, Pune",
      field: "Artificial Intelligence & Machine Learning",
      duration: "2026 – 2028 (In Progress)"
    },
    {
      degree: "Advanced PG Certificate in AI Engineering on Cloud and AIOps",
      institution: "Indian Institute of Technology Roorkee (IIT Roorkee)",
      field: "AI Engineering on Cloud and AIOps",
      duration: "2026 – Present (In Progress)"
    },
    {
      degree: "Bachelor of Arts (B.A.)",
      institution: "Yashwantrao Chavan Maharashtra Open University",
      field: "Humanities & Social Sciences",
      duration: "Completed 2026"
    },

  ],
  projects: [
    {
      name: "CampusOne",
      description: "Multi-tenant school ERP SaaS for Kamel Education Society (in development). Built so far: role-based portals for super admins, school staff and parents; tenant isolation with PostgreSQL Row-Level Security; student, guardian, staff and academic-year management with CSV import/export; and student ID cards with QR verification and printable PDFs. Attendance and fees are planned next.",
      technologies: ["React 19", "TypeScript", "Vite", "Tailwind CSS v4", "React Router v7", "React Hook Form", "Zod", "Supabase", "PostgreSQL", "Row-Level Security", "Edge Functions (Deno)", "jsPDF", "Vitest"]
    },
    {
      name: "WhatsApp Booking Bot",
      description: "A WhatsApp assistant that books, shows and cancels appointments for salons, clinics and coaching classes using WhatsApp buttons and lists. One TypeScript booking engine runs both the live demo at /work/whatsapp-bot and a Vercel webhook that receives messages through Kapso (WhatsApp Cloud API) after verifying their signature. It follows opening hours, lunch breaks, closed days, slot capacity and India time, and never double-books. It is a working demo with sample businesses; connecting it to a business needs that business's WhatsApp number, services and hours.",
      technologies: ["TypeScript", "React 19", "WhatsApp Cloud API", "Kapso", "Vercel Functions", "Node.js", "HMAC webhooks", "Node test runner"],
      link: "https://kamel-shah-portfolio.vercel.app/work/whatsapp-bot"
    },
    {
      name: "HireLoop AI",
      description: "A hiring platform Kamel is building (in development): a public job board, candidate profiles with resume upload, AI-generated interview questions per role, timed online interviews with typed or spoken answers and integrity signals, recruiter scorecards with a skills heatmap and match scores, and a secure admin portal with two-step sign-in.",
      technologies: ["React 19", "TypeScript", "Vite", "Tailwind CSS", "Express 5", "JWT", "Gemini / OpenAI"]
    },
    {
      name: "AWS Cloud Projects",
      description: "Three hands-on AWS projects Kamel built as infrastructure as code (CloudFormation and SAM) with scripts to deploy, test and delete each one: (1) a highly available web app across two Availability Zones with a VPC, an Application Load Balancer, an EC2 Auto Scaling group in private subnets and the CloudWatch agent; (2) a serverless users REST API with API Gateway, Lambda (Python) and DynamoDB, with input validation, least-privilege IAM, CORS, throttling, 14 unit tests and a React + TypeScript front end; (3) monitoring with nine CloudWatch alarms, a log metric filter, a dashboard and SNS email alerts. The code is complete and tested locally; it is deployed to AWS only while being demonstrated, to avoid running costs.",
      technologies: ["AWS CloudFormation", "AWS SAM", "VPC", "ALB", "EC2 Auto Scaling", "API Gateway", "Lambda", "Python", "DynamoDB", "CloudWatch", "SNS", "IAM", "React", "TypeScript"],
      link: "https://kamel-shah-portfolio.vercel.app/work/aws-cloud"
    },
    {
      name: "Zemprolabs",
      description: "The website Kamel built for Zemprolabs, a digital product and growth studio (websites, apps, online stores, SEO, ads and ServiceNow). It has animated service cards, a client-work showcase and a clear 'Start a project' path.",
      technologies: ["Astro", "Lenis", "Vercel"],
      link: "https://www.zemprolabs.com/"
    },
    {
      name: "BaeMeds",
      description: "An online store Kamel built for a Hyderabad medical equipment sales and rental business: oxygen concentrators, BiPAP/CPAP, patient monitors and hospital supplies, with a catalogue by need, rental guide, GST billing details, store map and FAQs.",
      technologies: ["React", "Vite", "Supabase", "Vercel"],
      link: "https://www.baemeds.in/"
    },
    {
      name: "Auvia Behavior Centers",
      description: "A website Kamel built for Auvia Behavior Centers, an ABA therapy provider for children with autism: interest form, accepted insurance plans, parent guidance, centre map and newsletter.",
      technologies: ["React", "React Router", "Vite", "Vercel"],
      link: "https://www.auviatherapy.com/"
    },
    {
      name: "Decent Apparels",
      description: "Full-stack apparel eCommerce platform with responsive interface, Zustand state management, product browsing, cart functionality, and Node/Express/MongoDB REST APIs.",
      technologies: ["React 19", "Vite 6", "Tailwind CSS", "TypeScript", "Node.js", "Express", "MongoDB", "Zustand", "Lucide React"],
      link: "https://decent-apparels.vercel.app/"
    },
    {
      name: "The Soap & Soul",
      description: "Luxury eCommerce website for a handmade skincare brand with product browsing, shopping cart, checkout/payment, and custom-order functionality.",
      technologies: ["PHP", "Laravel", "JavaScript", "Bootstrap", "MySQL"],
      link: "https://the-soap-soal.vercel.app/"
    },
    {
      name: "Masjid e Mehtab Ali Shah / Ashoorkhana Nale Hyder",
      description: "Responsive institutional portal with prayer timetable dashboard, donation guidance, gallery, and accessible design.",
      technologies: ["HTML5", "CSS3", "JavaScript", "Bootstrap"],
      link: "https://anh-parbhani.vercel.app/"
    },
    {
      name: "Shah Construction",
      description: "Corporate EPC website showcasing company profile, construction project showcase, engineering capabilities, and client inquiries.",
      technologies: ["HTML5", "CSS3", "JavaScript", "Bootstrap"],
      link: "https://shah-construction-ru5d.vercel.app/index.html"
    },
    {
      name: "Who Will Pay?",
      description: "Interactive decision-making and expense utility application featuring an animated roulette algorithm, LocalStorage persistence, and responsive UI.",
      technologies: ["HTML5", "CSS3", "JavaScript", "Tailwind CSS", "LocalStorage"],
      link: "https://who-will-pays.vercel.app/"
    },
    {
      name: "Laravel & Lumen REST API Services",
      description: "Modular RESTful backend services built with PHP, Laravel, and Lumen micro-framework featuring SQLite databases, request validation, and Postman testing.",
      technologies: ["PHP", "Laravel", "Lumen", "REST APIs", "SQLite", "Postman"]
    }
  ],
  skills: {
    programming: ["Java", "Python", "JavaScript", "TypeScript", "C", "PHP"],
    frontend: ["React", "React 19", "Vite", "Tailwind CSS", "HTML", "CSS", "Bootstrap"],
    backend: ["Node.js", "Express.js", "Laravel", "Lumen", "REST APIs"],
    databases: ["MongoDB", "Mongoose", "MySQL", "SQLite", "PostgreSQL", "pgvector", "Vector Embeddings / Search Concepts"],
    ai: ["Artificial Intelligence", "Machine Learning", "Generative AI", "Agentic AI", "LLMs", "AI-Assisted Development"],
    uiux: ["UI/UX Design", "User-Centered Design", "Design Thinking"],
    iot: ["ESP8266 / NodeMCU", "Raspberry Pi", "MQTT", "BLE", "UART"],
    tools: ["Git", "GitHub", "Microsoft Excel", "Microsoft Office", "WordPress", "VS Code", "Postman"]
  },
  /** Kept in sync with the Certifications section (same data file, same order). */
  certifications: CERTIFICATIONS.map((c) => ({ name: c.title, issuer: c.issuer, date: c.date ?? '' })),
  services: SERVICES.map((s) => ({ name: s.title, summary: s.line, goodFor: s.goodFor, builtBefore: s.proof })),
  freelance: {
    page: "https://kamel-shah-portfolio.vercel.app/hire",
    pricing: "No fixed price list. Visitors send their requirements (WhatsApp or email) and Kamel replies with a clear quote before any work starts.",
    process: ["Talk and quote", "Design preview", "Build with a live preview link", "Launch and support"],
    location: "Works with clients in Parbhani and anywhere online.",
  },
  pages: {
    hire: { url: "/hire", about: "Freelance page for clients: services, live work, a guide to choosing the right website, how the work happens, and a message builder for WhatsApp or email." },
    recruiters: { url: "/recruiters", about: "One-minute summary for hiring teams with resume download, skills, experience, projects and certificates." },
    league: { url: "/league", about: "Free football league tools for organisers and committees: player rating cards, automatic fixtures (round-robin match schedule, once or home and away), an automatic points table, matchday fixture graphics, and next-match / result posters with team names, logos and the organising committee. One-tap WhatsApp: send any graphic straight to WhatsApp, plus ready-written messages for match reminders, matchday fixtures, results and the points table. Everything downloads as images for WhatsApp and Instagram. Data stays in the organiser's browser, with a backup file." },
    caseStudy: { url: "/work/campusone", about: "Detailed CampusOne case study: architecture and key decisions." },
    profile: { url: "/kamel-shah", about: "Full profile page." },
  },
  links: {
    github: "https://github.com/mdgousalishah",
    linkedin: "https://www.linkedin.com/in/mohammed-gous-ali-shah-988657214/",
    instagram: "https://www.instagram.com/kamel_shah_/",
    x: "https://x.com/Kamelshah07",
    website: "https://kamel-shah-portfolio.vercel.app/",
    whatsapp: "https://wa.me/917588571899"
  }
};

const hasAny = (query: string, terms: string[]) => terms.some((term) => query.includes(term));

export type ChatTopic =
  | 'greeting' | 'thanks' | 'about' | 'projects' | 'project' | 'services' | 'pricing' | 'league'
  | 'recruit' | 'experience' | 'education' | 'certs' | 'contact' | 'skills' | 'fallback';
export type ChatAction = { label: string; href: string; external?: boolean; download?: boolean };
export type ChatReply = { text: string; topic: ChatTopic; actions: ChatAction[]; followUps: string[] };

const WA = (msg: string) => `https://wa.me/917588571899?text=${encodeURIComponent(msg)}`;
const A = {
  hire: { label: 'Services & how we work', href: '/hire' },
  whatsappProject: { label: 'Start a project on WhatsApp', href: WA('Hi Kamel, I would like to discuss a website.'), external: true },
  league: { label: 'Open league tools', href: '/league' },
  recruiters: { label: 'Recruiter summary', href: '/recruiters' },
  resume: { label: 'Download resume', href: SITE_CONFIG.resume, download: true },
  projects: { label: 'See projects', href: '/#projects' },
  caseStudy: { label: 'CampusOne case study', href: '/work/campusone' },
  certs: { label: 'View certificates', href: '/#certifications' },
  experience: { label: 'Experience section', href: '/#experience' },
  email: { label: 'Email Kamel', href: `mailto:${SITE_CONFIG.email}` },
  linkedin: { label: 'LinkedIn', href: CHATBOT_KNOWLEDGE.links.linkedin, external: true },
  instagram: { label: 'Instagram', href: CHATBOT_KNOWLEDGE.links.instagram, external: true },
  skills: { label: 'Skills with proof', href: '/#skills' },
} satisfies Record<string, ChatAction>;

const FOLLOW: Record<ChatTopic, string[]> = {
  greeting: ['What can Kamel build for me?', 'Show his projects', 'Football league tools?'],
  thanks: ['How do I contact him?', 'Show his projects'],
  about: ['What projects has he built?', 'What are his skills?', 'Is he open to jobs?'],
  projects: ['Tell me about CampusOne', 'What tech does he use?', 'Can he build my website?'],
  project: ['Show all projects', 'Can he build something similar for me?'],
  services: ['How much does a website cost?', 'How does the process work?', 'Show live websites'],
  pricing: ['What do I need to get started?', 'How do I contact him?'],
  league: ['Can he build a full league website?', 'What else can he build?'],
  recruit: ['What is his experience?', 'Which certificates does he have?', 'Download resume'],
  experience: ['What is his education?', 'Show his projects'],
  education: ['Which certificates does he have?', 'What is his experience?'],
  certs: ['What are his skills?', 'Show his projects'],
  contact: ['Can he build my website?', 'Is he open to jobs?'],
  skills: ['Show projects that use React', 'Which certificates does he have?'],
  fallback: ['What can Kamel build for me?', 'Show his projects', 'How do I contact him?'],
};

const reply = (topic: ChatTopic, text: string, actions: ChatAction[] = []): ChatReply => ({ text, topic, actions, followUps: FOLLOW[topic] });

/** Rule-based answers from the portfolio facts. Understands simple English and common Hinglish words. */
export function getChatbotReply(query: string): ChatReply {
  const q = query.toLowerCase().replace(/[’']/g, "'").replace(/\s+/g, ' ').trim();
  if (!q) return reply('fallback', "Ask me about Kamel's projects, services, skills, experience, or how to get in touch.");

  if (/^(hello|hi|hey|hii+|salam|assalam|namaste|good (morning|afternoon|evening))\b/.test(q)) {
    return reply('greeting', "Hi! I'm **Kamel AI**. I can show you Kamel's work, help you plan a website, or point you to his free football league tools. What brings you here?");
  }
  if (hasAny(q, ['thank', 'thx', 'shukriya', 'dhanyawad'])) return reply('thanks', "You're welcome! Anything else I can help with?");

  // Football league tools
  if (hasAny(q, ['football', 'league', 'tournament', 'turf', 'points table', 'point table', 'player card', 'poster', 'match', 'fixture', 'committee', 'organiser', 'organizer'])) {
    return reply('league',
      `**Football league tools** — free for organisers and committees:\n\n• **Fixtures** — the full match schedule in one click\n• **Points table** that updates itself from scores\n• **Player cards** with rating, position, stats and photo\n• **Match posters** and **matchday graphics** with your logo and "Organised by"\n• **WhatsApp** — send any graphic in one tap, plus ready-made reminder, result and table messages Need a full website for your league? Kamel can build that too.`,
      [A.league, { label: 'League website on WhatsApp', href: WA('Hi Kamel, I organise a football league and would like a website.'), external: true }]);
  }

  // Pricing
  if (hasAny(q, ['price', 'pricing', 'cost', 'charge', 'rate', 'budget', 'kitna', 'kitne', 'paisa', 'fees', 'quote', 'quotation'])) {
    return reply('pricing',
      `${CHATBOT_KNOWLEDGE.freelance.pricing}\n\nThe price depends on the number of pages and features. Share what you need and you'll get a clear quote — no surprises.`,
      [A.whatsappProject, A.hire]);
  }

  // Services / freelance
  if (hasAny(q, ['service', 'services', 'offer', 'freelance', 'website bana', 'website chahiye', 'website banwa', 'make a website', 'build a website', 'build my', 'need a website', 'my business', 'online store', 'shop website', 'school website', 'invitation', 'invite', 'what can he do', 'what can kamel build', 'for me'])) {
    const list = CHATBOT_KNOWLEDGE.services.map((x) => `• **${x.name}** — ${x.summary}`).join('\n');
    return reply('services', `Here's what Kamel builds for clients:\n\n${list}\n\n${CHATBOT_KNOWLEDGE.freelance.location}`, [A.hire, A.whatsappProject]);
  }
  if (hasAny(q, ['process', 'how does it work', 'steps', 'get started', 'start', 'need to prepare'])) {
    return reply('services', `How a project works:\n\n${CHATBOT_KNOWLEDGE.freelance.process.map((step, i) => `${i + 1}. **${step}**`).join('\n')}\n\nTo start, just send your business details — photos, logo and text help, and Kamel can guide you on what to prepare.`, [A.whatsappProject, A.hire]);
  }

  // Recruiters / jobs
  if (hasAny(q, ['recruit', 'hiring', 'hire him', 'hire kamel', 'job', 'open to work', 'open to jobs', 'available', 'role', 'cv', 'resume', 'naukri'])) {
    return reply('recruit',
      `Kamel is open to **Frontend Developer (React)** roles. His day-to-day stack is React, TypeScript and Tailwind CSS, he's building **CampusOne** (a multi-tenant school ERP on Supabase/PostgreSQL), and he has supported IT across five schools since June 2023.\n\nThe recruiter page has a one-minute summary and the resume.`,
      [A.recruiters, A.resume, A.linkedin]);
  }

  const projectAliases: Record<string, string[]> = {
    CampusOne: ['campusone', 'campus one', 'school erp', 'erp'],
    'WhatsApp Booking Bot': ['whatsapp bot', 'whatsapp booking', 'booking bot', 'appointment bot', 'kapso'],
    'Decent Apparels': ['decent apparels', 'decent apparel', 'ecommerce', 'e-commerce', 'clothing'],
    'The Soap & Soul': ['soap & soul', 'soap and soul', 'skincare', 'soap'],
    'Masjid e Mehtab Ali Shah / Ashoorkhana Nale Hyder': ['masjid', 'ashoor', 'mosque', 'community portal'],
    'Shah Construction': ['shah construction', 'construction', 'epc'],
    'Who Will Pay?': ['who will pay', 'roulette', 'expense', 'bill'],
    'Laravel & Lumen REST API Services': ['lumen', 'laravel api', 'rest api project'],
  };
  const specific = CHATBOT_KNOWLEDGE.projects.find((project) => projectAliases[project.name]?.some((alias) => q.includes(alias)));
  if (specific) {
    const isCampus = specific.name === 'CampusOne';
    const live = 'link' in specific && specific.link ? [{ label: 'Open live site', href: specific.link as string, external: true }] : [];
    return reply('project', `**${specific.name}**\n${specific.description}\n\n**Built with:** ${specific.technologies.join(', ')}`, [...live, ...(isCampus ? [A.caseStudy] : []), A.projects]);
  }

  if (hasAny(q, ['project', 'portfolio', 'what has he built', 'work', 'kaam', 'live site', 'websites', 'demo'])) {
    const projects = CHATBOT_KNOWLEDGE.projects.map((project) => `• **${project.name}** — ${project.description.split('. ')[0]}.`).join('\n');
    return reply('projects', `Kamel's projects:\n\n${projects}`, [A.projects, A.caseStudy]);
  }

  if (hasAny(q, ['who is', 'about kamel', 'about him', 'introduce', 'bio', 'background', 'kaun', 'tell me about kamel', 'tell me about him'])) {
    return reply('about',
      `**Kamel Shah** (Md. Gous Ali Shah) is a **Frontend Developer (React)** from ${CHATBOT_KNOWLEDGE.profile.location}. He builds websites and web apps with React, TypeScript and Tailwind CSS, supports IT across five schools for Kamel Education Society, and is studying Electronics & Computer Engineering alongside an MBA in AI & ML.`,
      [A.projects, A.hire, A.recruiters]);
  }

  if (hasAny(q, ['experience', 'intern', 'career', 'worked', 'work history', 'bilim', 'kamel education'])) {
    const relevant = q.includes('bilim')
      ? CHATBOT_KNOWLEDGE.experience.filter((item) => item.company.toLowerCase().includes('bilim'))
      : CHATBOT_KNOWLEDGE.experience;
    return reply('experience', relevant.map((item) => `**${item.role} — ${item.company}** (${item.duration})\n${item.details.slice(0, 3).join(' ')}`).join('\n\n'), [A.experience, A.resume]);
  }

  if (hasAny(q, ['education', 'degree', 'university', 'college', 'b.tech', 'btech', 'mba', 'iit', 'study', 'studies', 'padhai'])) {
    return reply('education', `Education and current study:\n\n${CHATBOT_KNOWLEDGE.education.map((item) => `• **${item.degree}** — ${item.institution} (${item.duration})`).join('\n')}`);
  }

  if (hasAny(q, ['cert', 'certificate', 'course', 'credential', 'training', 'nptel', 'azure'])) {
    const top = CHATBOT_KNOWLEDGE.certifications.slice(0, 6).map((c) => `• **${c.name}** — ${c.issuer}${c.date ? ` (${c.date})` : ''}`).join('\n');
    return reply('certs', `Kamel has **${CHATBOT_KNOWLEDGE.certifications.length} certificates**. The strongest:\n\n${top}`, [A.certs]);
  }

  if (hasAny(q, ['contact', 'email', 'mail', 'phone', 'number', 'call', 'reach', 'whatsapp', 'linkedin', 'github', 'instagram', 'insta', 'social', 'baat'])) {
    return reply('contact', `You can reach Kamel here:\n\n• **Email:** ${SITE_CONFIG.email}\n• **Phone / WhatsApp:** ${SITE_CONFIG.phone}\n• **Instagram:** @kamel_shah_\n• **Based in:** ${CHATBOT_KNOWLEDGE.profile.location}`, [A.whatsappProject, A.email, A.linkedin, A.instagram]);
  }

  if (hasAny(q, ['skill', 'technology', 'tech', 'stack', 'programming', 'language', 'frontend', 'backend', 'database', 'react', 'node', 'python', 'php', 'typescript', 'tailwind', 'genai', 'agentic', 'rag']) || /\bai\b/.test(q)) {
    if (hasAny(q, ['backend', 'node', 'php', 'api', 'server'])) return reply('skills', `**Backend (used in projects):** ${CHATBOT_KNOWLEDGE.skills.backend.join(', ')}\n\nHis main focus is frontend; backend work appears in Decent Apparels (Node/Express/MongoDB) and The Soap & Soul (Laravel/MySQL).`, [A.skills]);
    if (hasAny(q, ['database', 'mongo', 'mysql', 'postgres', 'vector', 'rag'])) return reply('skills', `**Databases & retrieval:** ${CHATBOT_KNOWLEDGE.skills.databases.join(', ')}`, [A.skills]);
    if (hasAny(q, ['genai', 'agentic', 'llm', 'machine learning']) || /\bai\b/.test(q)) return reply('skills', `**AI focus:** ${CHATBOT_KNOWLEDGE.skills.ai.join(', ')}\n\nHe has certificates in PostgreSQL for AI (vector databases, RAG) and Agentic AI.`, [A.certs]);
    return reply('skills', `Kamel's day-to-day stack: **React, TypeScript, JavaScript and Tailwind CSS**, with responsive and accessible UI. His projects have also used Node.js, PHP/Laravel, MongoDB, MySQL and Supabase/PostgreSQL. Every skill on the site links to the project that used it.`, [A.skills, A.projects]);
  }

  return reply('fallback',
    "I don't have a ready answer for that one. I can help with Kamel's **projects**, **website services and pricing**, **football league tools**, **skills**, **experience** or **contact details** — or you can ask Kamel directly on WhatsApp.",
    [{ label: 'Ask Kamel on WhatsApp', href: WA('Hi Kamel, I have a question.'), external: true }]);
}

/** Plain-text answer (used by the server when no AI key is configured). */
export function getChatbotResponse(query: string): string {
  return getChatbotReply(query).text;
}
