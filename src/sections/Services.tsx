import { ArrowUpRight } from 'lucide-react';
import { Headline } from '../components/Motion';
import ServiceDoors, { type DoorService } from '../components/fx/ServiceDoors';

const services: DoorService[] = [
  {
    title: 'Web Development',
    color: '#C6F432',
    projects: ['zemprolabs', 'baemeds', 'auvia', 'masjid', 'shah-construction', 'soap-soul'],
    desc: 'Business websites and web applications built with React, TypeScript and Tailwind CSS: fast, responsive, and connected to the tools they need, such as contact forms and WhatsApp.',
    details: ['Business & institutional websites', 'eCommerce storefronts', 'Contact forms & integrations', 'Vercel deployment']
  },
  {
    title: 'Frontend Development',
    color: '#7AA2F7',
    projects: ['campusone', 'hireloop-ai', 'decent-apparels', 'who-will-pay'],
    desc: 'Responsive, accessible interfaces built with React, TypeScript, and modern CSS — prioritising readability, consistency, and fast load times on every screen.',
    details: ['React & TypeScript', 'Mobile-first layouts', 'Reusable components', 'Interface performance']
  },
  {
    title: 'Website Maintenance & Support',
    color: '#BB9AF7',
    projects: ['campusone', 'aws-cloud-projects', 'whatsapp-booking-bot'],
    desc: 'Troubleshooting, updates, and ongoing maintenance for educational platforms, institutional portals, and business websites.',
    details: ['Platform troubleshooting', 'Routine maintenance', 'Institutional IT setup', 'Content & asset updates']
  },
  {
    title: 'Digital Marketing & Technical SEO',
    color: '#FF9E64',
    projects: [],
    note: 'Proof is the site you are on: structured data, a sitemap, an llms.txt file for AI search and fast-loading pages.',
    desc: 'Search visibility through semantic markup, on-page SEO practice, meta configuration, and performance tuning.',
    details: ['On-page SEO', 'Semantic markup', 'Performance tuning', 'CMS & Squarespace support']
  }
];

export default function Services() {
  return (
    <section id="services" aria-labelledby="services-title" className="section">
      <div className="wrap">

        <Headline id="services-title" kicker="What I offer" className="h-section max-w-[18ch]">
            Pick a door. See what happens behind it.
          </Headline>
        <a
          href="/hire"
          className="mt-6 inline-flex items-center gap-1.5 text-[0.95rem] font-medium text-ink underline decoration-1 underline-offset-4 hover:decoration-2"
        >
          Hiring me for a website? See services, guidance and how we work
          <ArrowUpRight size={16} aria-hidden="true" />
        </a>

        <ServiceDoors services={services} />
      </div>
    </section>
  );
}
