import { ArrowLeft, ArrowUpRight, Check } from 'lucide-react';
import { PROJECTS } from '../data/projects';
import { SITE_CONFIG } from '../data/config';
import Reveal from '../components/Reveal';
import { Headline } from '../components/Motion';

/**
 * AWS Cloud Projects case study (/work/aws-cloud).
 * Only states what the code does and what was tested. The stacks are deployed on demand
 * (to avoid running costs), so there is no live link or uptime claim here.
 */
const project = PROJECTS.find((p) => p.id === 'aws-cloud-projects')!;

const FACTS = [
  { label: 'Type', value: 'Three AWS projects' },
  { label: 'Defined with', value: 'CloudFormation · AWS SAM' },
  { label: 'Tested', value: '14 unit tests · API smoke test' },
  { label: 'Deploy', value: 'One script per project' },
];

const BUILDS = [
  {
    no: '01',
    title: 'Highly available web app',
    services: 'VPC · ALB · EC2 Auto Scaling · NAT · IAM',
    text: 'A load balancer in two public subnets sends traffic to an Auto Scaling group of 2–4 Amazon Linux 2023 servers in two private subnets, one per Availability Zone. Servers that fail health checks are replaced automatically.',
  },
  {
    no: '02',
    title: 'Serverless REST API + React UI',
    services: 'API Gateway · Lambda (Python) · DynamoDB',
    text: 'A users API with create, read, update, delete and list routes. It validates every input, uses conditional writes, returns clear JSON errors, and has CORS and throttling. A React + TypeScript front end manages the users.',
  },
  {
    no: '03',
    title: 'Monitoring & email alerts',
    services: 'CloudWatch · Logs · SNS',
    text: 'The CloudWatch agent ships server logs and memory/disk metrics. Nine alarms watch health, errors, CPU, memory and latency across both projects, and SNS emails an alert when one fires. A dashboard shows it all in one place.',
  },
];

const DECISIONS = [
  {
    title: 'Everything is code, nothing is clicked',
    text: 'Each project is one CloudFormation or SAM template, so the whole setup can be created, reviewed in Git and deleted again with a single command, the same way every time.',
  },
  {
    title: 'Servers are never exposed to the internet',
    text: 'The EC2 instances have no public IP and accept traffic only from the load balancer’s security group. Admin access goes through SSM Session Manager, so there are no SSH keys or open port 22.',
  },
  {
    title: 'Least privilege everywhere',
    text: 'The Lambda can read and write only its own DynamoDB table, instances get only the CloudWatch agent and Session Manager policies, and IMDSv2 is required on every instance.',
  },
  {
    title: 'Alerts are tested, not assumed',
    text: 'A test script confirms the email subscription, forces an alarm and checks that SNS sends the email. An optional mode stops the web server on one instance to trigger the full chain: alarm, self-healing and the OK email.',
  },
  {
    title: 'Costs are kept in check',
    text: 'The API is pay-per-request, logs expire after 7 days, and a teardown script deletes every stack in order, so the hourly NAT gateway and load balancer only run while the project is being shown.',
  },
];

const DETAILS = [
  {
    title: 'Networking',
    items: [
      'VPC 10.0.0.0/16 across two Availability Zones',
      'Public subnets for the ALB and NAT gateway',
      'Private subnets for the EC2 instances',
      'Separate route tables via internet and NAT gateways',
    ],
  },
  {
    title: 'Compute & scaling',
    items: [
      'Launch template with the latest Amazon Linux 2023 AMI',
      'Auto Scaling 2–4 instances with ELB health checks',
      'Target tracking at 50% average CPU',
      'Replacement instances join the ALB automatically',
    ],
  },
  {
    title: 'Serverless API',
    items: [
      'HTTP API routes for /users and /users/{id}',
      'Python 3.12 Lambda on ARM64',
      'DynamoDB on-demand, server-generated IDs',
      'Validation, 404s on missing users, rate limits',
    ],
  },
  {
    title: 'Front end',
    items: [
      'React 19 + TypeScript + Vite + Tailwind CSS v4',
      'Create, edit and delete users, with error messages',
      'API address set by one environment variable',
      'Runs against a local copy of the API too',
    ],
  },
  {
    title: 'Observability',
    items: [
      'Apache access and error logs in CloudWatch Logs',
      'Memory and disk metrics from the CloudWatch agent',
      'Log metric filter that counts 5xx responses',
      'Dashboard for ALB, EC2, API Gateway and Lambda',
    ],
  },
  {
    title: 'Alerting',
    items: [
      'Unhealthy hosts, 5xx errors, high CPU and memory',
      'Lambda errors and throttles, API 5xx, p90 latency',
      'SNS email on ALARM, plus OK when health recovers',
      'Scripted end-to-end alert test',
    ],
  },
];

const TESTS = [
  '14 pytest unit tests for the Lambda against a mocked DynamoDB (moto)',
  'API smoke test: create → read → update → list → delete → 404, validation and CORS',
  'Web app test: checks /health and that requests are spread across 2+ instances',
  'Templates checked with cfn-lint; scripts checked with ShellCheck',
];

/** Architecture diagram for all three projects, drawn with theme colours. */
function ArchitectureDiagram() {
  const box = 'fill-[var(--paper)] stroke-[var(--line)]';
  const accent = '#FF9900';
  const Box = ({ x, y, w, h = 48, title, sub }: { x: number; y: number; w: number; h?: number; title: string; sub?: string }) => (
    <g>
      <rect x={x} y={y} width={w} height={h} rx={10} className={box} strokeWidth={1.5} />
      <text x={x + w / 2} y={y + (sub ? h / 2 - 2 : h / 2 + 5)} textAnchor="middle" fontSize={14} fontWeight={600}>{title}</text>
      {sub && <text x={x + w / 2} y={y + h / 2 + 15} textAnchor="middle" fontSize={11} className="fill-[var(--muted)]">{sub}</text>}
    </g>
  );
  return (
    // Focusable so keyboard users can scroll the diagram sideways on narrow screens.
    <figure tabIndex={0} aria-labelledby="aws-arch-title" className="frame overflow-x-auto rounded-xl bg-paper p-4 sm:p-6">
      <svg viewBox="0 0 960 430" role="img" aria-labelledby="aws-arch-title aws-arch-desc" className="mx-auto block h-auto w-full min-w-[680px]">
        <title id="aws-arch-title">AWS Cloud Projects architecture</title>
        <desc id="aws-arch-desc">
          Users reach an Application Load Balancer in two public subnets, which forwards to EC2 instances in two private
          subnets managed by an Auto Scaling group. A React app calls API Gateway, which invokes a Lambda function that
          reads and writes DynamoDB. CloudWatch collects logs and metrics from both, and alarms notify an SNS topic that
          sends email alerts.
        </desc>
        <defs>
          <marker id="aws-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
            <path d="M0 0 L10 5 L0 10 z" className="fill-[var(--muted)]" />
          </marker>
        </defs>
        <g fontFamily="Inter, system-ui, sans-serif" className="fill-[var(--ink)]">
          {/* Project 1: VPC */}
          <rect x={20} y={20} width={600} height={210} rx={12} fill="none" stroke={accent} strokeWidth={1.5} strokeDasharray="6 5" />
          <text x={40} y={44} fontSize={13} fontWeight={600} fill={accent}>01 · VPC across 2 Availability Zones</text>
          <Box x={40} y={100} w={110} title="Users" sub="browser" />
          <Box x={200} y={100} w={130} title="Load balancer" sub="public subnets" />
          <rect x={380} y={62} width={220} height={150} rx={10} fill="none" className="stroke-[var(--line)]" strokeWidth={1.5} />
          <text x={490} y={84} textAnchor="middle" fontSize={12} className="fill-[var(--muted)]">Auto Scaling group · private</text>
          <Box x={398} y={98} w={88} h={44} title="EC2" sub="AZ a" />
          <Box x={494} y={98} w={88} h={44} title="EC2" sub="AZ b" />
          <text x={490} y={170} textAnchor="middle" fontSize={12} className="fill-[var(--ink-soft)]">2–4 instances · self-healing</text>
          <text x={490} y={192} textAnchor="middle" fontSize={12} className="fill-[var(--ink-soft)]">CloudWatch agent</text>

          {/* Project 2: Serverless */}
          <rect x={20} y={250} width={600} height={160} rx={12} fill="none" stroke={accent} strokeWidth={1.5} strokeDasharray="6 5" />
          <text x={40} y={274} fontSize={13} fontWeight={600} fill={accent}>02 · Serverless API</text>
          <Box x={40} y={320} w={110} title="React app" sub="TypeScript" />
          <Box x={200} y={320} w={130} title="API Gateway" sub="HTTP API · CORS" />
          <Box x={380} y={320} w={100} title="Lambda" sub="Python" />
          <Box x={510} y={320} w={95} title="DynamoDB" sub="on-demand" />

          {/* Project 3: Monitoring */}
          <rect x={660} y={20} width={280} height={390} rx={12} fill="none" stroke={accent} strokeWidth={1.5} strokeDasharray="6 5" />
          <text x={680} y={44} fontSize={13} fontWeight={600} fill={accent}>03 · Monitoring</text>
          <Box x={690} y={90} w={220} h={64} title="CloudWatch" sub="logs · metrics · dashboard" />
          <Box x={690} y={200} w={220} h={56} title="9 alarms" sub="health · errors · latency" />
          <Box x={690} y={300} w={220} h={56} title="SNS → email" sub="ALARM and OK alerts" />

          <g className="stroke-[var(--muted)]" strokeWidth={1.5} fill="none" markerEnd="url(#aws-arrow)">
            <path d="M150 124 L198 124" />
            <path d="M330 124 L396 120" />
            <path d="M150 344 L198 344" />
            <path d="M330 344 L378 344" />
            <path d="M480 344 L508 344" />
            <path d="M600 140 C 640 140, 650 122, 688 122" />
            <path d="M480 330 C 600 300, 630 140, 688 140" />
            <path d="M800 154 L800 198" />
            <path d="M800 256 L800 298" />
          </g>
        </g>
      </svg>
      <figcaption className="mt-3 text-center text-xs text-muted">How the three projects fit together</figcaption>
    </figure>
  );
}

export default function AwsCloudCaseStudy() {
  return (
    <div className="min-h-screen bg-ivory text-ink">
      <header className="sticky top-0 z-50 border-b border-line bg-ivory/92 backdrop-blur-md">
        <div className="wrap flex h-[var(--nav-height)] items-center justify-between gap-4">
          <a href="/#projects" className="link-quiet inline-flex items-center gap-2 text-sm font-medium">
            <ArrowLeft size={16} aria-hidden="true" />
            Back to portfolio
          </a>
          <a href="/" className="flex items-center gap-3" aria-label="Kamel Shah — home">
            <img src={SITE_CONFIG.logo} alt="" width={320} height={127} className="h-6 w-auto" />
            <span className="hidden text-[0.8125rem] font-semibold tracking-[0.2em] text-ink sm:inline">KAMEL SHAH</span>
          </a>
          <span className="w-11" aria-hidden="true" />
        </div>
      </header>

      <main id="main-content" tabIndex={-1} className="outline-none">
        <section className="wrap pt-12 pb-10 sm:pt-16">
          <p className="eyebrow">Case study · {project.category}</p>
          <h1 className="display mt-5 text-[clamp(2.8rem,8vw,6rem)] text-ink">{project.title}</h1>
          <p className="mt-4 max-w-[40rem] font-serif text-[clamp(1.25rem,2.4vw,1.6rem)] italic leading-snug text-ink-soft">
            {project.tagline}
          </p>

          <dl className="mt-10 grid grid-cols-2 border-t border-line lg:grid-cols-4">
            {FACTS.map((f, i) => (
              <div key={f.label} className={`py-5 pr-4 ${i > 0 ? 'lg:border-l lg:border-line lg:pl-6' : ''} ${i % 2 === 1 ? 'border-l border-line pl-4 lg:pl-6' : ''}`}>
                <dt className="eyebrow">{f.label}</dt>
                <dd className="mt-2 font-serif text-lg leading-snug text-ink">{f.value}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section className="wrap pb-16">
          <Reveal from="up" blur={false}>
            <div className="frame aspect-[16/10] rounded-xl">
              <picture>
                {project.imageWebp && <source srcSet={project.imageWebp} type="image/webp" />}
                <img
                  src={project.image}
                  alt="AWS Cloud Projects: the React users dashboard, passing API tests and the architecture of the three projects"
                  width={1586}
                  height={992}
                  fetchPriority="high"
                  className="h-full w-full object-contain object-top"
                />
              </picture>
            </div>
          </Reveal>
        </section>

        {/* Goal */}
        <section className="section">
          <div className="wrap grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-16">
            <div className="lg:col-span-4">
              <span className="eyebrow">01 · The goal</span>
              <Headline className="h-section mt-4">Cloud skills you can rebuild in minutes.</Headline>
            </div>
            <div className="lead space-y-5 lg:col-span-8">
              <p>
                I started from a beginner guide that set up three AWS projects by clicking through the console. Reviewing it,
                I found steps that would not run: a startup script missing its first line, an outdated
                operating system, Auto Scaling steps in the wrong order, a Lambda that broke without proxy integration,
                and an “alerting” project that never created an alert.
              </p>
              <p>
                So I rebuilt all three as infrastructure as code. Each one is a template plus scripts to deploy it, test
                it and delete it, so the whole setup can be created, checked and removed in a few commands.
              </p>
            </div>
          </div>
        </section>

        {/* Three builds */}
        <section className="section">
          <div className="wrap">
            <span className="eyebrow">02 · What I built</span>
            <Headline className="h-section mt-4 max-w-[20ch]">Three projects, one repo.</Headline>
            <ul className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-3">
              {BUILDS.map((b) => (
                <li key={b.title} className="rounded-xl border border-line bg-paper p-6">
                  <span className="section-index">{b.no}</span>
                  <h3 className="mt-3 font-serif text-2xl text-ink">{b.title}</h3>
                  <p className="mt-2 font-mono text-xs text-muted">{b.services}</p>
                  <p className="mt-3 text-[0.9375rem] leading-relaxed text-ink-soft">{b.text}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Architecture */}
        <section className="section">
          <div className="wrap">
            <span className="eyebrow">03 · Architecture</span>
            <Headline className="h-section mt-4 max-w-[22ch]">Available, serverless, and watched.</Headline>
            <div className="mt-10">
              <ArchitectureDiagram />
            </div>
          </div>
        </section>

        {/* Decisions */}
        <section className="section">
          <div className="wrap grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-16">
            <div className="lg:col-span-4">
              <span className="eyebrow">04 · Key decisions</span>
              <Headline className="h-section mt-4">The choices that matter.</Headline>
            </div>
            <ol className="border-t border-ink lg:col-span-8">
              {DECISIONS.map((d, i) => (
                <li key={d.title} className="grid grid-cols-[2.5rem_1fr] gap-4 border-b border-line py-7">
                  <span className="section-index pt-1">{String(i + 1).padStart(2, '0')}</span>
                  <div>
                    <h3 className="font-serif text-[1.45rem] leading-tight text-ink">{d.title}</h3>
                    <p className="mt-2 text-[0.9375rem] leading-relaxed text-ink-soft">{d.text}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* Details */}
        <section className="section">
          <div className="wrap">
            <span className="eyebrow">05 · In detail</span>
            <Headline className="h-section mt-4 max-w-[20ch]">What each layer does.</Headline>
            <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {DETAILS.map((m) => (
                <div key={m.title} className="rounded-xl border border-line bg-paper p-6">
                  <h3 className="font-serif text-xl text-ink">{m.title}</h3>
                  <ul className="mt-4 space-y-2.5">
                    {m.items.map((it) => (
                      <li key={it} className="flex gap-3 text-sm leading-relaxed text-ink-soft">
                        <span aria-hidden="true" className="mt-[0.2em] grid h-[1.1rem] w-[1.1rem] shrink-0 place-items-center rounded-full border border-line bg-ivory">
                          <Check size={10} strokeWidth={2.4} />
                        </span>
                        <span>{it}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Stack + testing */}
        <section className="section">
          <div className="wrap grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-16">
            <div className="lg:col-span-4">
              <span className="eyebrow">06 · Stack &amp; testing</span>
              <Headline className="h-section mt-4">Checked before it ships.</Headline>
            </div>
            <div className="lg:col-span-8">
              <ul className="flex flex-wrap gap-2" aria-label="Technologies">
                {project.tech.map((t) => (
                  <li key={t} className="tag">{t}</li>
                ))}
              </ul>
              <ul className="mt-8 space-y-3">
                {TESTS.map((t) => (
                  <li key={t} className="flex gap-3 text-[0.9375rem] leading-relaxed text-ink-soft">
                    <span aria-hidden="true" className="mt-[0.2em] grid h-[1.1rem] w-[1.1rem] shrink-0 place-items-center rounded-full border border-line bg-ivory">
                      <Check size={10} strokeWidth={2.4} />
                    </span>
                    <span>{t}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="section">
          <div className="wrap">
            <div className="rounded-2xl bg-ink p-8 text-ivory sm:p-12">
              <span className="eyebrow !text-ivory/60">Status</span>
              <p className="mt-4 max-w-[40rem] font-serif text-[clamp(1.6rem,3.4vw,2.4rem)] leading-tight">
                The code is complete and tested locally. The stacks are built to be deployed for a demo and deleted
                afterwards, so they cost nothing while idle.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <a href="/#contact" className="btn bg-ivory text-ink hover:bg-paper">
                  Ask me for a live demo
                  <ArrowUpRight size={15} aria-hidden="true" />
                </a>
                <a href="/#projects" className="btn border border-ivory/40 text-ivory hover:border-ivory">
                  See other work
                </a>
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
