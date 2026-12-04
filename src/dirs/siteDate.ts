export type KnownProjectStatus = 'released' | 'beta' | 'in_development' | 'archived';
export type ProjectStatus = KnownProjectStatus | (string & {});

export interface LinkItem {
  kind: string;
  label: string;
  /** null — unsafe URL: render the label as plain text */
  url: string | null;
}

export interface HighlightItem {
  value: string;
  label: string;
}

export interface FeatureItem {
  title: string;
  text: string;
}

export interface ProjectData {
  id: string;
  name: string;
  tagline: string | null;
  summary: string | null;
  description: string | null;
  audience: string | null;
  status: ProjectStatus;
  status_note: string | null;
  category: string | null;
  tags: string[];
  license: string | null;
  install: string | null;
  links: LinkItem[];
  highlights: HighlightItem[];
  features: FeatureItem[];
  image: string | null;
  parent: string | null;
  featured: boolean;
  updated: string | null;
}

export interface CompanyData {
  name: string;
  tagline: string | null;
  about: string | null;
  email: string | null;
  links: LinkItem[];
}

export interface SiteData {
  company: CompanyData;
  projects: ProjectData[];
}

function asNonEmptyString(val: unknown): string | null {
  if (typeof val !== 'string') return null;
  const trimmed = val.trim();
  return trimmed.length > 0 ? trimmed : null;
}

/** Only absolute http, https and mailto URLs are allowed. */
export function isSafeUrl(rawUrl: string): boolean {
  const trimmed = rawUrl.trim();
  if (!trimmed) return false;
  try {
    const parsed = new URL(trimmed); // no base: relative URLs do not pass
    return (
      parsed.protocol === 'http:' ||
      parsed.protocol === 'https:' ||
      parsed.protocol === 'mailto:'
    );
  } catch {
    return false;
  }
}

export function isSafeEmail(email: string): boolean {
  return /^[^\s@<>"'()]+@[^\s@<>"'()]+$/.test(email);
}

/** Image: relative path or http(s). Any other scheme is dropped. */
function normalizeImage(raw: unknown): string | null {
  const value = asNonEmptyString(raw);
  if (!value) return null;
  if (value.startsWith('//')) return null;
  if (/^[a-z][a-z0-9+.-]*:/i.test(value)) {
    return /^https?:\/\//i.test(value) ? value : null;
  }
  return value;
}

function normalizeLinks(raw: unknown): LinkItem[] {
  if (!Array.isArray(raw)) return [];
  const result: LinkItem[] = [];
  for (const item of raw) {
    if (!item || typeof item !== 'object') continue;
    const obj = item as Record<string, unknown>;
    const rawUrl = asNonEmptyString(obj.url);
    const label = asNonEmptyString(obj.label) ?? rawUrl;
    if (!label) continue;
    const kind = asNonEmptyString(obj.kind) ?? 'plain';
    const url = rawUrl && isSafeUrl(rawUrl) ? rawUrl : null;
    result.push({ kind, label, url });
  }
  return result;
}

function normalizeStringList(raw: unknown): string[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .map((x) => asNonEmptyString(x))
    .filter((x): x is string => x !== null);
}

function normalizeHighlights(raw: unknown): HighlightItem[] {
  if (!Array.isArray(raw)) return [];
  const list: HighlightItem[] = [];
  for (const item of raw) {
    if (!item || typeof item !== 'object') continue;
    const obj = item as Record<string, unknown>;
    const value = asNonEmptyString(obj.value);
    const label = asNonEmptyString(obj.label);
    if (value || label) {
      list.push({ value: value ?? '', label: label ?? '' });
    }
  }
  return list;
}

function normalizeFeatures(raw: unknown): FeatureItem[] {
  if (!Array.isArray(raw)) return [];
  const list: FeatureItem[] = [];
  for (const item of raw) {
    if (!item || typeof item !== 'object') continue;
    const obj = item as Record<string, unknown>;
    const title = asNonEmptyString(obj.title);
    const text = asNonEmptyString(obj.text);
    if (title || text) {
      list.push({ title: title ?? '', text: text ?? '' });
    }
  }
  return list;
}

export function normalizeSiteData(raw: unknown): SiteData {
  const root = raw && typeof raw === 'object' ? (raw as Record<string, unknown>) : {};
  const rawCompany =
    root.company && typeof root.company === 'object'
      ? (root.company as Record<string, unknown>)
      : {};
  const rawContact =
    rawCompany.contact && typeof rawCompany.contact === 'object'
      ? (rawCompany.contact as Record<string, unknown>)
      : {};

  const company: CompanyData = {
    name: asNonEmptyString(rawCompany.name) ?? 'Company',
    tagline: asNonEmptyString(rawCompany.tagline),
    about: asNonEmptyString(rawCompany.about),
    email: asNonEmptyString(rawContact.email),
    links: normalizeLinks(rawCompany.links),
  };

  const rawProjects = Array.isArray(root.projects) ? root.projects : [];
  const projects: ProjectData[] = [];
  const seen = new Set<string>();

  for (const item of rawProjects) {
    if (!item || typeof item !== 'object') continue;
    const p = item as Record<string, unknown>;
    const id = asNonEmptyString(p.id);
    const name = asNonEmptyString(p.name);
    const status = asNonEmptyString(p.status);
    if (!id || !name || !status) continue;
    if (seen.has(id)) continue;
    seen.add(id);

    projects.push({ 
      id,
      name,
      tagline: asNonEmptyString(p.tagline),
      summary: asNonEmptyString(p.summary),
      description: asNonEmptyString(p.description),
      audience: asNonEmptyString(p.audience),
      status,
      status_note: asNonEmptyString(p.status_note),
      category: asNonEmptyString(p.category),
      tags: normalizeStringList(p.tags),
      license: asNonEmptyString(p.license),
      install: asNonEmptyString(p.install),
      links: normalizeLinks(p.links),
      highlights: normalizeHighlights(p.highlights),
      features: normalizeFeatures(p.features),
      image: normalizeImage(p.image),
      parent: asNonEmptyString(p.parent),
      featured: p.featured === true,
      updated: asNonEmptyString(p.updated),
    });
  }

  return { company, projects };
}

export async function fetchSiteData(): Promise<SiteData> {
  const response = await fetch('./site.json', { cache: 'no-store' });
  if (!response.ok) {
    throw new Error(`Failed to load site.json (${response.status})`);
  }
  const json: unknown = await response.json();
  return normalizeSiteData(json);
}