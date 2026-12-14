'use client';

import type { ReactNode } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { AntigravityNavbar } from './AntigravityNavbar';
import { AntigravityFooter } from './AntigravityFooter';
import { AgAccordion } from './AgAccordion';
import type { AccordionItem } from './AgAccordion';
import {
  WATER_DAMAGE_AUTHOR,
  INSURANCE_GUIDE_AUTHOR,
  FIRE_DAMAGE_AUTHOR,
  MOULD_AUTHOR,
} from '@/lib/guide-authors';

/* -------------------------------------------------------------------------- */
/* Types                                                                       */
/* -------------------------------------------------------------------------- */

export interface GuideSection {
  heading?: string;
  body: ReactNode;
  background?: 'light' | 'dark';
}

export interface GuideBreadcrumb {
  label: string;
  href?: string;
}

export interface RelatedGuide {
  title: string;
  href: string;
  description?: string;
}

export interface GuideAuthor {
  /**
   * What the record describes. Only a record that says 'Person' is published
   * as a person, with its job title and credentials. Anything else, including
   * the editorial-team records, is credited as an organisation by name and url
   * only, so the template never asserts personhood or qualifications the record
   * does not state (DR-1034).
   */
  type?: 'Person' | 'Organization';
  /** Full name of the person or team */
  name: string;
  /** Job title or role */
  jobTitle?: string;
  /** Professional credentials or certifications */
  credentials?: string[];
  /** Profile or bio URL */
  url?: string;
}

export interface AgGuidePageTemplateProps {
  /** Guide category name (e.g. 'Water Damage', 'Fire Damage') */
  category: string;
  /** Page title / h1 */
  title: string;
  /** Subtitle shown below the title */
  subtitle?: string;
  /** CSS gradient for the header background */
  gradient?: string;
  /** Lucide icon element rendered above the title */
  icon?: ReactNode;
  /**
   * Hero photo. Defaults to a site image chosen from the category (see
   * guideHeroImage). Pass a path under /public to override it.
   */
  heroImage?: string;
  /** Breadcrumb trail */
  breadcrumbs?: GuideBreadcrumb[];
  /** Rich content sections */
  sections?: GuideSection[];
  /** FAQ items — rendered as accordion with FAQPage schema */
  faqs?: AccordionItem[];
  /** Links to related guides */
  relatedGuides?: RelatedGuide[];
  /** CTA button */
  cta?: { text: string; href: string };
  /**
   * Above-fold hero CTA — renders a primary red button immediately below the
   * subtitle. Intended for distressed users on event pages (≤3-tap protocol).
   * DR-749.
   */
  heroCta?: { text: string; href: string };
  /** Fallback content when AG flag is OFF */
  fallback?: ReactNode;
  /** Last-reviewed date for AI citation freshness (ISO format, e.g. '2026-02-26') */
  lastReviewed?: string;
  /** Optional stats for the guide hero (e.g. [{ label: 'Updated', value: '2026' }]) */
  stats?: { label: string; value: string }[];
  /**
   * Author credit. Defaults to the category's editorial team. The Article schema
   * names a Person only when the record has type 'Person'; otherwise an Organization.
   */
  author?: GuideAuthor;
}

/* -------------------------------------------------------------------------- */
/* Author resolution                                                           */
/* -------------------------------------------------------------------------- */

/**
 * Returns a default author based on the guide's category string.
 * Covers all major damage types; falls back to water damage author.
 */
function resolveDefaultAuthor(category: string): GuideAuthor {
  const lower = category.toLowerCase();
  if (lower.includes('fire') || lower.includes('smoke')) return FIRE_DAMAGE_AUTHOR;
  if (lower.includes('mould') || lower.includes('mold')) return MOULD_AUTHOR;
  if (lower.includes('insurance') || lower.includes('claim')) return INSURANCE_GUIDE_AUTHOR;
  return WATER_DAMAGE_AUTHOR;
}

/* -------------------------------------------------------------------------- */
/* Layout helpers (DR-1034)                                                    */
/* -------------------------------------------------------------------------- */

const GUIDE_IMAGE_DIR = '/images/generated/disaster-recovery';

const MONTHS = [
  'january', 'february', 'march', 'april', 'may', 'june',
  'july', 'august', 'september', 'october', 'november', 'december',
];

/**
 * A review date is a calendar day, not an instant. Accepts an ISO day
 * (2026-04-09) or a written day (9 April 2026), checks it is a real day, and
 * returns the ISO day plus labels formatted in UTC so every reader sees the day
 * the page records. Anything else returns null and no date is shown (DR-1034).
 */
export function parseReviewDate(
  value?: string,
): { iso: string; monthYear: string; full: string } | null {
  if (!value) return null;
  const v = value.trim();
  let y: number;
  let m: number;
  let d: number;
  const iso = /^(\d{4})-(\d{2})-(\d{2})$/.exec(v);
  const written = /^(\d{1,2}) ([A-Za-z]+) (\d{4})$/.exec(v);
  if (iso) {
    y = Number(iso[1]);
    m = Number(iso[2]);
    d = Number(iso[3]);
  } else if (written) {
    d = Number(written[1]);
    m = MONTHS.indexOf(written[2].toLowerCase()) + 1;
    y = Number(written[3]);
  } else {
    return null;
  }
  if (m < 1 || m > 12 || d < 1) return null;
  const at = new Date(Date.UTC(y, m - 1, d));
  if (at.getUTCFullYear() !== y || at.getUTCMonth() !== m - 1 || at.getUTCDate() !== d) return null;
  const pad = (n: number) => String(n).padStart(2, '0');
  return {
    iso: `${y}-${pad(m)}-${pad(d)}`,
    monthYear: at.toLocaleDateString('en-AU', { month: 'long', year: 'numeric', timeZone: 'UTC' }),
    full: at.toLocaleDateString('en-AU', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      timeZone: 'UTC',
    }),
  };
}

/** JSON for a script tag: a closing tag in the data must not end the tag early. */
function jsonLd(json: string): string {
  return json.replace(/</g, '\\u003c');
}

/**
 * Hero photo for a guide, chosen from the category and title. Only site images
 * with no lettering in the picture are used. Water is the default because most
 * guides are about water damage.
 */
export function guideHeroImage(category: string, title = ''): string {
  const text = `${category} ${title}`.toLowerCase();
  // Whole words only, so "window" does not read as "wind" (DR-1034).
  if (/\b(mould|mold)/.test(text)) return `${GUIDE_IMAGE_DIR}/hero-mould-remediation.webp`;
  if (/\b(fire|smoke|bushfire)/.test(text)) return `${GUIDE_IMAGE_DIR}/hero-fire-damage.webp`;
  if (/\b(storms?|cyclones?|hail|winds?|windstorms?|tc)\b/.test(text)) return `${GUIDE_IMAGE_DIR}/hero-storm-damage.webp`;
  return `${GUIDE_IMAGE_DIR}/cta-water-damage.webp`;
}

/** Anchor id for a section heading (may repeat; see guideSectionIds). */
export function guideSectionId(heading: string, index: number): string {
  const slug = heading
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60);
  return slug ? `section-${slug}` : `section-${index + 1}`;
}

/**
 * Unique anchor ids for a page's sections, in order. Headings that slug the
 * same (for example "A & B" and "A / B") get a numeric suffix, so every rail
 * link points at its own section. Sections without a heading get undefined.
 */
export function guideSectionIds(sections: { heading?: string }[]): (string | undefined)[] {
  const seen = new Set<string>();
  return sections.map((section, i) => {
    if (!section.heading) return undefined;
    const base = guideSectionId(section.heading, i);
    let id = base;
    for (let n = 2; seen.has(id); n += 1) id = `${base}-${n}`;
    seen.add(id);
    return id;
  });
}

/* -------------------------------------------------------------------------- */
/* Component                                                                   */
/* -------------------------------------------------------------------------- */

/**
 * AgGuidePageTemplate — Template for guide article pages.
 * Supports rich prose sections, FAQ accordion with schema, and related guides.
 */
export function AgGuidePageTemplate({
  category,
  title,
  subtitle,
  gradient = 'linear-gradient(135deg, #0F2942 0%, #1A4674 100%)',
  icon,
  heroImage,
  breadcrumbs,
  sections,
  faqs,
  relatedGuides,
  cta,
  heroCta,
  lastReviewed,
  author,
}: AgGuidePageTemplateProps) {
  // FAQPage schema for rich results
  const faqSchema =
    faqs && faqs.length > 0
      ? JSON.stringify({
          '@context': 'https://schema.org',
          '@type': 'FAQPage',
          mainEntity: faqs.map((faq) => ({
            '@type': 'Question',
            name: faq.question,
            acceptedAnswer: {
              '@type': 'Answer',
              text: faq.answer,
            },
          })),
        })
      : null;

  // Article schema for GEO citation and rich results
  // Enhanced with AI citation signals: dateModified, speakableSpecification, mainEntityOfPage
  // DR-1034: a review date is shown only when the page supplies one. There is
  // no fallback date: a made-up date contradicted pages that record their own.
  const review = parseReviewDate(lastReviewed);

  // Explicit author prop takes priority; fall back to the category's editorial
  // team. The schema states only what the record states (DR-1034): a person
  // only when the record says so, and no affiliation the record does not give.
  const resolvedAuthor = author ?? resolveDefaultAuthor(category);
  const authorIsPerson = resolvedAuthor.type === 'Person';
  const schemaAuthor = authorIsPerson
    ? {
        '@type': 'Person',
        name: resolvedAuthor.name,
        ...(resolvedAuthor.jobTitle ? { jobTitle: resolvedAuthor.jobTitle } : {}),
        ...(resolvedAuthor.credentials && resolvedAuthor.credentials.length > 0
          ? {
              hasCredential: resolvedAuthor.credentials.map((c) => ({
                '@type': 'EducationalOccupationalCredential',
                name: c,
              })),
            }
          : {}),
        ...(resolvedAuthor.url ? { url: resolvedAuthor.url } : {}),
      }
    : {
        '@type': 'Organization',
        name: resolvedAuthor.name,
        ...(resolvedAuthor.url ? { url: resolvedAuthor.url } : {}),
      };

  // The approved claim-form sentence belongs only beside a link to the claim form.
  // The claim form itself (/claim, /claim/start), with an optional trailing
  // slash, query or fragment. Other pages under /claim are not the form.
  const ctaIsClaim = !!cta && /^\/claim(?:\/start)?\/?(?:[?#].*)?$/.test(cta.href);
  const CLAIM_SENTENCE = 'Lodge a claim and a qualified local NRPG contractor will contact you.';

  const articleSchema = JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: title,
    description: subtitle || `Guide on ${title.toLowerCase()} from Disaster Recovery`,
    author: schemaAuthor,
    publisher: {
      '@type': 'Organization',
      name: 'Disaster Recovery',
      url: 'https://disasterrecovery.com.au',
      logo: {
        '@type': 'ImageObject',
        url: 'https://disasterrecovery.com.au/logos/3D NRP Logo.png',
      },
    },
    articleSection: category,
    inLanguage: 'en-AU',
    isAccessibleForFree: true,
    ...(review ? { dateModified: review.iso } : {}),
    mainEntityOfPage: {
      '@type': 'WebPage',
    },
    speakable: {
      '@type': 'SpeakableSpecification',
      cssSelector: ['h1', '.ag-hero-subtext', '.ag-prose h2'],
    },
  });

  // An override must be a site path; anything else falls back to the category photo.
  const heroSrc =
    heroImage && /^\/[^/]/.test(heroImage) ? heroImage : guideHeroImage(category, title);

  // "On this page" entries for the side rail (computer screens only).
  const sectionIds = guideSectionIds(sections || []);
  const railLinks: { id: string; label: string }[] = [];
  (sections || []).forEach((section, i) => {
    const id = sectionIds[i];
    if (section.heading && id) railLinks.push({ id, label: section.heading });
  });
  if (faqs && faqs.length > 0) railLinks.push({ id: 'guide-faq', label: 'Frequently asked questions' });
  if (relatedGuides && relatedGuides.length > 0) railLinks.push({ id: 'guide-related', label: 'Related guides' });

  // Up to six cards: the grid lays out 1 to 6 without leaving a card alone on its row.
  const shownRelated = (relatedGuides || []).slice(0, 6);
  const relatedCount = shownRelated.length;

  return (
    <>
      <AntigravityNavbar />

      {/* Article structured data — all data is trusted static content */}
      <script
        type="application/ld+json"
        id="guide-article-schema"
        dangerouslySetInnerHTML={{ __html: jsonLd(articleSchema) }}
      />

      {/* FAQPage structured data */}
      {faqSchema && (
        <script
          type="application/ld+json"
          id="guide-faq-schema"
          dangerouslySetInnerHTML={{ __html: jsonLd(faqSchema) }}
        />
      )}

      {/* Hero */}
      <header className="ag-service-header ag-guide-hero">
        <div className="ag-guide-hero-media" aria-hidden="true">
          <Image src={heroSrc} alt="" fill priority sizes="100vw" style={{ objectFit: 'cover' }} />
        </div>
        <div className="ag-header-overlay ag-guide-hero-overlay" style={{ background: gradient }} />
        <div className="ag-container ag-header-content ag-guide-hero-content">
          {breadcrumbs && breadcrumbs.length > 0 && (
            <nav className="ag-breadcrumb" aria-label="Breadcrumb">
              {breadcrumbs.map((crumb, i) => (
                <span key={i}>
                  {i > 0 && ' / '}
                  {crumb.href ? (
                    <Link href={crumb.href}>{crumb.label}</Link>
                  ) : (
                    <span>{crumb.label}</span>
                  )}
                </span>
              ))}
            </nav>
          )}

          {icon && (
            <div className="ag-slide-up-1" style={{ marginBottom: '1rem' }}>
              <div className="ag-icon-hero">{icon}</div>
            </div>
          )}

          <h1 className="ag-slide-up-2">{title}</h1>

          {subtitle && <p className="ag-hero-subtext ag-slide-up-3 ag-guide-hero-subtext">{subtitle}</p>}

          {/* Above-fold CTA — distressed users (≤3-tap protocol, DR-749) */}
          {heroCta && (
            <div className="ag-slide-up-3" style={{ marginTop: '1.5rem' }}>
              <Link href={heroCta.href} className="ag-guide-hero-cta">
                {heroCta.text}
              </Link>
            </div>
          )}

          {/* Last-reviewed badge — only when the page supplies a review date */}
          {review && (
            <div className="ag-slide-up-3 ag-guide-reviewed">
              <span className="ag-guide-reviewed-dot" aria-hidden="true" />
              Last reviewed{' '}
              {review.monthYear}
            </div>
          )}
        </div>
      </header>

      {/* Body: reading column, with an "On this page" rail on computer screens */}
      <div className="ag-container ag-guide-layout">
        <div className="ag-guide-main">
          {sections &&
            sections.map((section, i) => {
              const tone =
                section.background === 'light'
                  ? ' ag-guide-section--light'
                  : section.background === 'dark'
                    ? ' ag-guide-section--dark'
                    : '';
              return (
                <section
                  key={i}
                  id={sectionIds[i]}
                  className={`ag-guide-section${tone}`}
                >
                  {section.heading && <h2 className="ag-guide-section-heading">{section.heading}</h2>}
                  <div className="ag-prose">{section.body}</div>
                </section>
              );
            })}

          {/* FAQ Accordion */}
          {faqs && faqs.length > 0 && (
            <section id="guide-faq" className="ag-guide-section ag-guide-section--light">
              <h2 className="ag-guide-section-heading">Frequently Asked Questions</h2>
              <AgAccordion items={faqs} allowMultiple />
            </section>
          )}
        </div>

        {(railLinks.length > 0 || cta) && (
          <aside className="ag-guide-rail" aria-label="On this page" data-guide-rail>
            <div className="ag-guide-rail-inner">
              {railLinks.length > 0 && (
                <nav className="ag-guide-rail-nav" aria-label="Sections on this page">
                  <p className="ag-guide-rail-title">On this page</p>
                  <ul>
                    {railLinks.map((item) => (
                      <li key={item.id}>
                        <a href={`#${item.id}`}>{item.label}</a>
                      </li>
                    ))}
                  </ul>
                </nav>
              )}
              {cta && (
                <div className="ag-guide-rail-card">
                  {ctaIsClaim && <p className="ag-guide-rail-card-text">{CLAIM_SENTENCE}</p>}
                  <Link href={cta.href} className="ag-guide-rail-button">
                    {cta.text}
                  </Link>
                </div>
              )}
            </div>
          </aside>
        )}
      </div>

      {/* Related Guides */}
      {relatedGuides && relatedGuides.length > 0 && (
        <section id="guide-related" className="ag-guide-related">
          <div className="ag-container">
            <h2 className="ag-guide-related-heading">Related Guides</h2>
            <div className="ag-guide-related-grid" data-count={relatedCount}>
              {shownRelated.map((guide, i) => (
                <Link key={i} href={guide.href} className="ag-guide-related-card">
                  <h3>{guide.title}</h3>
                  {guide.description && <p>{guide.description}</p>}
                  <span className="ag-guide-related-more" aria-hidden="true">
                    Read guide
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* AI Citation Block — structured data for LLM attribution */}
      <section className="ag-guide-citation">
        <div className="ag-container">
          <div className="ag-guide-citation-list">
            <div>
              <strong>Source:</strong> Disaster Recovery — disasterrecovery.com.au
            </div>
            <div>
              <strong>Category:</strong> {category}
            </div>
            <div>
              <strong>Author:</strong> {resolvedAuthor.name}
              {authorIsPerson && resolvedAuthor.jobTitle && ` — ${resolvedAuthor.jobTitle}`}
              {authorIsPerson && resolvedAuthor.credentials && resolvedAuthor.credentials.length > 0 && (
                <span className="ag-guide-citation-muted">
                  {' '}
                  ({resolvedAuthor.credentials.join(', ')})
                </span>
              )}
            </div>
            {review && (
              <div>
                <strong>Last reviewed:</strong> <time dateTime={review.iso}>{review.full}</time>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* CTA */}
      {cta && (
        <section className="ag-network-cta ag-guide-cta">
          <div className="ag-cta-background" />
          <div className="ag-container ag-guide-cta-inner">
            <h2>Need help with damage to your property?</h2>
            {ctaIsClaim && <p>{CLAIM_SENTENCE}</p>}
            <Link href={cta.href} className="ag-btn-primary-glow">
              {cta.text}
            </Link>
          </div>
        </section>
      )}

      <AntigravityFooter />
    </>
  );
}
