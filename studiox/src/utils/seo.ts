export const SITE_URL = import.meta.env.SITE ?? 'https://www.gandariastudio.com';
export const SITE_NAME = 'Gandaria Studio';
export const DEFAULT_TITLE = 'Gandaria Studio: Brands, Websites & Content for Growing Businesses';
export const DEFAULT_DESCRIPTION =
  'Outgrown how your business looks? Gandaria builds brand identities, websites and content for growing companies worldwide.';
/** 1200×630. A new file name (not an overwrite) so LinkedIn, WhatsApp and Facebook fetch it fresh. */
export const DEFAULT_IMAGE = '/og-image-2026-12.jpg';

export interface PageMeta {
  title: string;
  description: string;
  canonical: string;
  image: string;
  noindex: boolean;
}

const absolute = (path: string) => new URL(path, SITE_URL).href;

export function pageMeta(
  options: { title?: string; description?: string; path?: string; image?: string; noindex?: boolean } = {},
): PageMeta {
  return {
    title: options.title ? `${options.title} | ${SITE_NAME}` : DEFAULT_TITLE,
    description: options.description ?? DEFAULT_DESCRIPTION,
    canonical: absolute(options.path ?? '/'),
    image: absolute(options.image ?? DEFAULT_IMAGE),
    noindex: options.noindex ?? false,
  };
}

/* ---------- structured data (JSON-LD) ---------- */

type JsonLd = Record<string, unknown>;

/** Social links that point at a real profile (not a bare placeholder like https://www.instagram.com). */
const realProfiles = (links: { href: string }[]) =>
  links.map((l) => l.href).filter((href) => {
    try {
      return new URL(href).pathname.replace(/\/+$/, '') !== '';
    } catch {
      return false;
    }
  });

/** The studio as a business: shown on the home page so Google can build a knowledge panel. */
export function organizationLd(settings: { email: string; socialLinks: { href: string }[] }): JsonLd {
  const sameAs = realProfiles(settings.socialLinks);
  return {
    '@context': 'https://schema.org',
    '@type': 'ProfessionalService',
    '@id': absolute('/#organization'),
    name: SITE_NAME,
    url: absolute('/'),
    logo: absolute('/web-app-manifest-512x512.png'),
    image: absolute(DEFAULT_IMAGE),
    description: DEFAULT_DESCRIPTION,
    email: settings.email,
    address: { '@type': 'PostalAddress', addressLocality: 'Semarang', addressRegion: 'Central Java', addressCountry: 'ID' },
    areaServed: 'Worldwide',
    ...(sameAs.length ? { sameAs } : {}),
  };
}

/** A journal article. */
export function articleLd(post: { title: string; excerpt: string; slug: string; publishedAt: Date; updatedAt: Date; image?: string }): JsonLd {
  return {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: post.title,
    description: post.excerpt,
    url: absolute(`/journal/${post.slug}`),
    mainEntityOfPage: absolute(`/journal/${post.slug}`),
    datePublished: post.publishedAt.toISOString(),
    dateModified: post.updatedAt.toISOString(),
    ...(post.image ? { image: absolute(post.image) } : {}),
    author: { '@type': 'Organization', name: SITE_NAME, url: absolute('/') },
    publisher: { '@id': absolute('/#organization'), '@type': 'Organization', name: SITE_NAME, logo: absolute('/web-app-manifest-512x512.png') },
  };
}

/** Questions and answers, for the FAQ sections on the home and Services pages. */
export function faqLd(faqs: { question: string; answer: string }[]): JsonLd {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((f) => ({ '@type': 'Question', name: f.question, acceptedAnswer: { '@type': 'Answer', text: f.answer } })),
  };
}

/** The services the studio offers, each provided by the organization on the home page. */
export function servicesLd(services: { title: string; summary: string; deliverables: string }[]): JsonLd {
  return {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: 'Services',
    itemListElement: services.map((s, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      item: {
        '@type': 'Service',
        name: s.title,
        description: s.summary,
        serviceOutput: s.deliverables,
        areaServed: 'Worldwide',
        provider: { '@id': absolute('/#organization') },
      },
    })),
  };
}

/** A project case study. `image` is an absolute or root-relative cover URL. */
export function caseStudyLd(p: { slug: string; title: string; summary: string; client: string; sector: string; year: string; services: string; image?: string }): JsonLd {
  return {
    '@context': 'https://schema.org',
    '@type': 'CreativeWork',
    name: p.title,
    description: p.summary,
    url: absolute(`/work/${p.slug}`),
    ...(p.image ? { image: absolute(p.image) } : {}),
    dateCreated: p.year,
    genre: p.sector,
    keywords: p.services,
    ...(p.client ? { sourceOrganization: { '@type': 'Organization', name: p.client } } : {}),
    creator: { '@id': absolute('/#organization'), '@type': 'Organization', name: SITE_NAME },
  };
}

/** Home › … › this page, for inner pages. Each crumb is [name, path]. */
export function breadcrumbLd(crumbs: [string, string][]): JsonLd {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [['Home', '/'] as [string, string], ...crumbs].map(([name, path], i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name,
      item: absolute(path),
    })),
  };
}
