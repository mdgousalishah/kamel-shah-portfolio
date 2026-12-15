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
    id: "hireloop-ai",
    number: "02",
    title: "HireLoop AI",
    category: "Hiring Platform & Interview Tracker · In development",
    tagline: "A job board and interview platform where every candidate gets the same fair interview.",
    tech: [
      "React 19", "TypeScript", "Vite", "Tailwind CSS v4", "Express 5", "JWT", "bcrypt",
      "OpenID Connect", "TOTP two-step", "Gemini / OpenAI", "Web Speech API"
    ],
    description: [
      "Building a hiring platform with three portals: candidates find jobs and apply, recruiters run structured interviews, and admins verify companies.",
      "Generates interview questions with AI for each role and seniority, with an offline question bank as a fallback when no AI key is set.",
      "Candidates take timed online interviews by typing or speaking; copy and paste are blocked and tab switches are recorded as signals for the recruiter.",
      "Recruiters score answers on scorecards and compare candidates with a skills heatmap, ranking and a 0–100 match score."
    ],
    modules: [
      { title: "Job board", text: "Search and filters, company pages, apply in two clicks." },
      { title: "Candidate profile", text: "Resume upload that fills the profile, application tracker." },
      { title: "AI questions", text: "Technical, behavioural and situational, per role and level." },
      { title: "Online interviews", text: "Timed answers, voice input, integrity signals." },
      { title: "Scorecards", text: "1–5 scores, recommendations, AI debrief, CSV export." },
      { title: "Admin portal", text: "Company verification, two-step sign-in, activity log." }
    ],
    featured: true,
    image: "/Photos/HireLoop.png",
    imageWebp: "/Photos/optimized/HireLoop.webp"
  },
  {
    id: "aws-cloud-projects",
    caseStudy: "/work/aws-cloud",
    number: "03",
    title: "AWS Cloud Projects",
    category: "Cloud Infrastructure · AWS · Infrastructure as Code",
    tagline: "Three AWS builds, each deployed with one command, tested and torn down cleanly.",
    tech: [
      "AWS CloudFormation", "AWS SAM", "VPC", "Application Load Balancer", "EC2 Auto Scaling",
      "API Gateway", "AWS Lambda", "Python", "DynamoDB", "CloudWatch", "SNS", "IAM",
      "React 19", "TypeScript", "Tailwind CSS v4", "pytest + moto"
    ],
    description: [
      "Built a highly available web tier across two Availability Zones: a load balancer in public subnets and an Auto Scaling group of private EC2 instances that replaces unhealthy servers.",
      "Built a serverless users REST API with API Gateway, Lambda (Python) and DynamoDB, with input validation, least-privilege IAM, CORS and throttling, plus a React + TypeScript front end.",
      "Added monitoring with the CloudWatch agent, log metric filters, nine CloudWatch alarms and a dashboard, sending email alerts through SNS.",
      "Defined everything as code with bash scripts to deploy, test and delete each stack; the Lambda is covered by 14 unit tests."
    ],
    modules: [
      { title: "High availability", text: "Two AZs, ALB, Auto Scaling 2–4, self-healing." },
      { title: "Private by default", text: "No public IPs or SSH; Session Manager access." },
      { title: "Serverless API", text: "API Gateway, Lambda and DynamoDB CRUD." },
      { title: "React front end", text: "TypeScript UI to create, edit and delete users." },
      { title: "Monitoring", text: "Nine alarms, log metric filter, dashboard." },
      { title: "Email alerts", text: "SNS alerts with a scripted end-to-end test." }
    ],
    featured: true,
    image: "/Photos/AwsCloud.png",
    imageWebp: "/Photos/optimized/AwsCloud.webp"
  },
  {
    id: "whatsapp-booking-bot",
    caseStudy: "/work/whatsapp-bot",
    number: "04",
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
    number: "05",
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
    number: "06",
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
    number: "07",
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
    number: "08",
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
    number: "09",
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
    number: "10",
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
    number: "11",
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
    number: "12",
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
