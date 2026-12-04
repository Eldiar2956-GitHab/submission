import { useEffect, useMemo, useState } from 'react';
import type { MouseEvent as ReactMouseEvent } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import type { Variants } from 'framer-motion';
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  CheckCircle2,
  Code2,
  Cpu,
  Database,
  Globe2,
  Mail,
  ShieldCheck,
  Sparkles,
  Terminal,
} from 'lucide-react';
import {
  fetchSiteData,
  isSafeEmail,
  type CompanyData,
  type LinkItem,
  type ProjectData,
  type SiteData,
} from './dirs/siteDate';
import StatusBadge from './interfase/components/StatusBager';
import statusRank from './interfase/components/statusRun';
import { GraphiteMesh } from './interfase/GraphiteMesh';
import './index.css';

const heroVariants: Variants = {
  hidden: { opacity: 0, y: 12 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1] },
  },
};

const gridVariants: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.02, delayChildren: 0.05 } },
};

const cardVariants: Variants = {
  hidden: { opacity: 0, y: 16 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1] },
  },
};

const cardIcons = [ShieldCheck, Globe2, Cpu, Database, Code2] as const;

function getProjectIdFromHash(): string | null {
  const match = window.location.hash.match(/^#\/projects\/([^/?#]+)/);
  if (!match) return null;
  try {
    return decodeURIComponent(match[1]);
  } catch {
    return match[1];
  }
}

function splitParagraphs(text: string): string[] {
  return text
    .split(/\r?\n\s*\r?\n/)
    .map((s) => s.trim())
    .filter(Boolean);
}

function looksLikeCode(text: string): boolean {
  return /<[^>]+>/.test(text);
}

function isRemoteImage(src: string): boolean {
  try {
    const url = new URL(src);
    if (url.protocol !== 'http:' && url.protocol !== 'https:') return false;
    return !['127.0.0.1', 'localhost', '[::1]'].includes(url.hostname.toLowerCase());
  } catch {
    return false;
  }
}

function CardText({ text, className }: { text: string; className?: string }) {
  return (
    <>
      {splitParagraphs(text).map((paragraph, idx) =>
        looksLikeCode(paragraph) ? (
          <code key={idx} className="inline-code" dir="auto">
            {paragraph}
          </code>
        ) : (
          <p key={idx} className={className} dir="auto">
            {paragraph}
          </p>
        )
      )}
    </>
  );
}

function Paragraphs({ text }: { text: string }) {
  return (
    <>
      {splitParagraphs(text).map((paragraph, idx) => (
        <p key={idx} dir="auto">
          {paragraph}
        </p>
      ))}
    </>
  );
}

function TechnicalPanel({ text }: { text: string }) {
  return (
    <div className="system-panel" aria-label="System overview">
      <div className="system-panel-bar" aria-hidden="true">
        <span className="system-dot system-dot--red" />
        <span className="system-dot system-dot--amber" />
        <span className="system-dot system-dot--green" />
        <span className="system-panel-icon">
          <Terminal />
        </span>
      </div>
      <div className="system-panel-body">
        {splitParagraphs(text).map((paragraph, idx) => (
          <div className="system-line" key={idx}>
            <CheckCircle2 aria-hidden="true" />
            <p dir="auto">{paragraph}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

function DataLink({ link }: { link: LinkItem }) {
  if (!link.url) return <span dir="auto">{link.label}</span>;
  const external = /^https?:/i.test(link.url);
  return (
    <a
      href={link.url}
      {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
      dir="auto"
    >
      {link.label}
    </a>
  );
}

function LinkList({ links }: { links: LinkItem[] }) {
  return (
    <ul className="link-list">
      {links.map((link, idx) => (
        <li key={idx}>
          <DataLink link={link} />
        </li>
      ))}
    </ul>
  );
}

function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    } catch {
      /* Clipboard unavailable — ignore silently. */
    }
  };

  return (
    <button
      type="button"
      className="copy-btn"
      onClick={copy}
      aria-label={copied ? 'Copied' : 'Copy install command'}
    >
      {copied ? 'Copied' : 'Copy'}
    </button>
  );
}

function EmailPill({ email }: { email: string }) {
  const [copied, setCopied] = useState(false);
  const safe = isSafeEmail(email);

  const copy = async () => {
    if (!safe) return;
    try {
      await navigator.clipboard.writeText(email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    } catch {
      /* Clipboard unavailable — ignore silently. */
    }
  };

  const content = (
    <>
      <Mail aria-hidden="true" />
      <span className="email-pill-text" dir="auto">
        {email}
      </span>
      {copied && <Check aria-hidden="true" />}
    </>
  );

  if (!safe) {
    return (
      <span className="email-pill" dir="auto">
        {content}
      </span>
    );
  }

  return (
    <a
      className={`email-pill${copied ? ' email-pill--copied' : ''}`}
      href={`mailto:${email}`}
      onClick={copy}
      title={copied ? 'Copied' : 'Copy email address'}
      aria-label={`Email ${email}`}
    >
      {content}
    </a>
  );
}

function BrandMark() {
  return (
    <svg
      className="brand-mark"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="3" y="3" width="8" height="8" rx="2" />
      <rect x="13" y="13" width="8" height="8" rx="2" />
      <path d="M11 7h5a1 1 0 0 1 1 1v5" />
      <path d="M13 17H8a1 1 0 0 1-1-1v-5" />
    </svg>
  );
}

function SiteHeader({ company }: { company: CompanyData }) {
  return (
    <header className="site-header">
      <div className="header-inner">
        <a href="#/" className="brand" dir="auto">
          <span className="brand-icon">
            <BrandMark />
          </span>
          <span className="brand-name">{company.name}</span>
        </a>
        {company.email && <EmailPill email={company.email} />}
      </div>
    </header>
  );
}

function ProjectImage({ src, alt }: { src: string | null; alt: string }) {
  const [broken, setBroken] = useState(false);

  if (!src || broken) return null;

  return (
    <img
      className="project-image"
      src={src}
      alt={alt}
      loading="lazy"
      onError={() => setBroken(true)}
    />
  );
}

function ProjectCard({ project, index }: { project: ProjectData; index: number }) {
  const href = `#/projects/${encodeURIComponent(project.id)}`;
  const Icon = cardIcons[index % cardIcons.length];

  const handleMouseMove = (event: ReactMouseEvent<HTMLElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    event.currentTarget.style.setProperty('--mx', `${event.clientX - rect.left}px`);
    event.currentTarget.style.setProperty('--my', `${event.clientY - rect.top}px`);
  };

  return (
    <motion.article
      className="project-card"
      variants={cardVariants}
      onMouseMove={handleMouseMove}
    >
      <div className="card-top">
        <div className="card-top-meta">
          <StatusBadge status={project.status} note={project.status_note} />
          {project.featured && (
            <span className="featured-badge featured-badge--card">
              <Sparkles aria-hidden="true" />
              Featured
            </span>
          )}
        </div>
        <span className="card-icon" aria-hidden="true">
          <Icon />
        </span>
      </div>

      <h3 dir="auto">
        <a href={href}>{project.name}</a>
      </h3>

      {project.tagline && <CardText text={project.tagline} className="card-tagline" />}
      {project.summary && <CardText text={project.summary} className="card-summary" />}

      {project.audience && (
        <p className="card-audience" dir="auto">
          <span className="muted">For: </span>
          {project.audience}
        </p>
      )}

      <a className="card-link" href={href} aria-label={`View details for ${project.name}`}>
        Details
        <ArrowUpRight aria-hidden="true" />
      </a>
    </motion.article>
  );
}

function ProjectPage({ project, all }: { project: ProjectData; all: ProjectData[] }) {
  const parent = project.parent ? all.find((p) => p.id === project.parent) : undefined;
  const children = all.filter((p) => p.parent === project.id && p.id !== project.id);

  return (
    <main className="project-page">
      <p>
        <a href="#/">← All projects</a>
      </p>

      <h1 dir="auto">{project.name}</h1>
      <StatusBadge status={project.status} note={project.status_note} />

      {project.featured && (
        <p className="featured-line">
          <span className="featured-badge">
            <Sparkles aria-hidden="true" />
            Featured
          </span>
        </p>
      )}

      {project.tagline && (
        <p className="tagline" dir="auto">
          {project.tagline}
        </p>
      )}
      {project.summary && <p dir="auto">{project.summary}</p>}

      {project.image && isRemoteImage(project.image) && (
        <p className="image-source">
          <span className="muted">Image: </span>
          <a href={project.image} target="_blank" rel="noopener noreferrer" dir="ltr">
            {project.image}
          </a>
        </p>
      )}
      {project.image && !isRemoteImage(project.image) && (
        <ProjectImage src={project.image} alt={project.name} />
      )}

      {project.description && <Paragraphs text={project.description} />}

      {project.audience && (
        <section>
          <h2>Who it is for</h2>
          <p dir="auto">{project.audience}</p>
        </section>
      )}

      {project.install && (
        <section>
          <h2>Install</h2>
          <div className="install">
            <pre dir="auto">
              <code>{project.install}</code>
            </pre>
            <CopyButton text={project.install} />
          </div>
        </section>
      )}

      {project.highlights.length > 0 && (
        <section>
          <h2>Highlights</h2>
          <ul className="highlights">
            {project.highlights.map((h, idx) => (
              <li key={idx}>
                {h.value && (
                  <strong className="hl-value" dir="auto">
                    {h.value}
                  </strong>
                )}
                {h.label && (
                  <span className="hl-label" dir="auto">
                    {h.label}
                  </span>
                )}
              </li>
            ))}
          </ul>
        </section>
      )}

      {project.features.length > 0 && (
        <section>
          <h2>Features</h2>
          <ul className="features">
            {project.features.map((f, idx) => (
              <li key={idx}>
                {f.title && <strong dir="auto">{f.title}</strong>}
                {f.text && <p dir="auto">{f.text}</p>}
              </li>
            ))}
          </ul>
        </section>
      )}

      {project.links.length > 0 && (
        <section>
          <h2>Links</h2>
          <LinkList links={project.links} />
        </section>
      )}

      <dl className="meta">
        <dt>ID</dt>
        <dd className="meta-id" dir="ltr">
          {project.id}
        </dd>
        {project.category && (
          <>
            <dt>Category</dt>
            <dd dir="auto">{project.category}</dd>
          </>
        )}
        {project.tags.length > 0 && (
          <>
            <dt>Tags</dt>
            <dd>
              <ul className="tags">
                {project.tags.map((tag, idx) => (
                  <li key={`${tag}-${idx}`} dir="auto">
                    {tag}
                  </li>
                ))}
              </ul>
            </dd>
          </>
        )}
        {project.license && (
          <>
            <dt>License</dt>
            <dd dir="auto">{project.license}</dd>
          </>
        )}
        {project.updated && (
          <>
            <dt>Updated</dt>
            <dd dir="auto">{project.updated}</dd>
          </>
        )}
        {project.parent && (
          <>
            <dt>Parent</dt>
            <dd dir="auto">
              {parent ? (
                <>
                  <a href={`#/projects/${encodeURIComponent(parent.id)}`}>{parent.name}</a>
                  <span className="meta-sub" dir="ltr"> — {project.parent}</span>
                </>
              ) : (
                project.parent
              )}
            </dd>
          </>
        )}
      </dl>

      {children.length > 0 && (
        <section>
          <h2>Sub-projects</h2>
          <ul className="link-list">
            {children.map((child) => (
              <li key={child.id}>
                <a href={`#/projects/${encodeURIComponent(child.id)}`} dir="auto">
                  {child.name}
                </a>
              </li>
            ))}
          </ul>
        </section>
      )}
    </main>
  );
}

export function App() {
  const [data, setData] = useState<SiteData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [projectId, setProjectId] = useState<string | null>(getProjectIdFromHash);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    fetchSiteData()
      .then((loaded) => {
        setData(loaded);
        document.title = loaded.company.name;
      })
      .catch((err: unknown) => {
        setError(err instanceof Error ? err.message : 'Unable to load data');
      });
  }, []);

  useEffect(() => {
    const onHashChange = () => {
      setProjectId(getProjectIdFromHash());
      window.scrollTo(0, 0);
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const sortedProjects = useMemo(() => {
    if (!data) return [];
    return [...data.projects].sort(
      (a, b) =>
        statusRank(a.status) - statusRank(b.status) ||
        Number(b.featured) - Number(a.featured) ||
        a.name.localeCompare(b.name)
    );
  }, [data]);

  if (error) {
    return (
      <GraphiteMesh>
        <main className="state-page">
          <p role="alert">{error}</p>
        </main>
      </GraphiteMesh>
    );
  }

  if (!data) {
    return (
      <GraphiteMesh>
        <main className="state-page">
          <p>Loading…</p>
        </main>
      </GraphiteMesh>
    );
  }

  const selectedProject = projectId
    ? data.projects.find((p) => p.id === projectId)
    : undefined;

  const projectCount = String(sortedProjects.length).padStart(2, '0');

  return (
    <GraphiteMesh>
      <div className="app-shell">
        <SiteHeader company={data.company} />

        <div className="page">
          {projectId && !selectedProject ? (
            <main className="project-page">
              <h1>Project not found</h1>
              <p>
                <a href="#/">← All projects</a>
              </p>
            </main>
          ) : selectedProject ? (
            <ProjectPage key={selectedProject.id} project={selectedProject} all={data.projects} />
          ) : (
            <main>
              <section className="hero">
                <motion.div
                  className="hero-content"
                  variants={heroVariants}
                  initial={reduceMotion ? false : 'hidden'}
                  animate="show"
                >
                  <h1 className="hero-title" dir="auto">
                    {data.company.name}
                  </h1>

                  {data.company.tagline && (
                    <p className="hero-lead" dir="auto">
                      {data.company.tagline}
                    </p>
                  )}

                  {data.company.about && <TechnicalPanel text={data.company.about} />}

                  <div className="hero-actions">
                    <button
                      type="button"
                      className="btn btn-primary"
                      onClick={() =>
                        document
                          .getElementById('projects')
                          ?.scrollIntoView({
                            behavior: reduceMotion ? 'auto' : 'smooth',
                            block: 'start',
                          })
                      }
                    >
                      <span>Explore projects</span>
                      <ArrowRight aria-hidden="true" />
                    </button>

                    {data.company.email && isSafeEmail(data.company.email) && (
                      <a className="btn btn-secondary" href={`mailto:${data.company.email}`}>
                        <Mail aria-hidden="true" />
                        <span>Contact</span>
                      </a>
                    )}
                  </div>
                </motion.div>
              </section>

              <section id="projects" className="projects-section">
                <div className="section-heading">
                  <h2>Projects</h2>
                  <span className="project-count tabular-nums">{projectCount}</span>
                  <span className="section-rule" aria-hidden="true" />
                </div>

                <motion.div
                  className="projects-grid"
                  variants={gridVariants}
                  initial={reduceMotion ? false : 'hidden'}
                  animate="show"
                >
                  {sortedProjects.map((project, index) => (
                    <ProjectCard key={project.id} project={project} index={index} />
                  ))}
                </motion.div>
              </section>
            </main>
          )}

          <footer className="site-footer">
            <p dir="auto">{data.company.name}</p>
            {data.company.links.length > 0 && <LinkList links={data.company.links} />}
          </footer>
        </div>
      </div>
    </GraphiteMesh>
  );
}

export default App;
