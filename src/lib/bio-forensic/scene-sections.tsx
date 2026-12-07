import Link from 'next/link';
import type { ContentSection } from '@/components/antigravity';
import { getSceneContent } from './scene-content';

/** Sections for one biohazard sub-page, built from SCENE_CONTENT. */
export function getBioSceneSections(slug: string): ContentSection[] {
  const scene = getSceneContent(slug);
  return [
    {
      heading: scene.serviceName,
      body: (
        <>
          {scene.intro.map((p) => (
            <p key={p}>{p}</p>
          ))}
        </>
      ),
    },
    {
      heading: scene.involvesHeading,
      background: 'light' as const,
      body: (
        <ul>
          {scene.involves.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      ),
    },
    {
      heading: scene.responsibilityHeading,
      body: (
        <>
          {scene.responsibility.map((p) => (
            <p key={p}>{p}</p>
          ))}
          {scene.sources?.map((s) => (
            <p key={s.href}>
              Source:{' '}
              <a href={s.href} rel="noopener noreferrer" target="_blank">
                {s.label}
              </a>
            </p>
          ))}
          <p>
            Standards and waste rules for this work are set out in{' '}
            <Link href="/knowledge/biohazard-trauma-cleaning-standards">biohazard and trauma cleaning standards</Link>.
            Regional pages: <Link href="/services/biohazard-cleaning/brisbane">Brisbane</Link>,{' '}
            <Link href="/services/biohazard-cleaning/sunshine-coast">Sunshine Coast</Link>,{' '}
            <Link href="/services/biohazard-cleaning/toowoomba">Toowoomba</Link> and{' '}
            <Link href="/services/biohazard-cleaning/gold-coast">Gold Coast</Link>.
          </p>
        </>
      ),
    },
  ];
}
