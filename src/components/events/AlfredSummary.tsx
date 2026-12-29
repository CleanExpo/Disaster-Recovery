import {
  ALFRED_AREA_FACTS,
  ALFRED_PAGE,
  ALFRED_SOURCES,
  type AlfredArea,
} from '@/lib/events/cyclone-alfred';

/** Dated, sourced summary of Ex-TC Alfred for one area, for use on service pages. */
export function AlfredSummary({ area }: { area: AlfredArea }) {
  return (
    <>
      <p>
        Ex-Tropical Cyclone Alfred reached the mainland north of Brisbane on the evening of 8 March
        2025. {ALFRED_AREA_FACTS[area]} Source:{' '}
        <a href={ALFRED_SOURCES.bom} target="_blank" rel="noopener noreferrer">
          Bureau of Meteorology report on Alfred
        </a>
        .
      </p>
      <p style={{ marginTop: '1rem' }}>
        Moisture left inside walls or under floors can show up later as a musty smell, mould, or
        soft plasterboard. If you notice this, an IICRC-certified contractor can inspect the
        property, measure moisture and record what they find. Cover depends on your policy, so ask
        your insurer. The dates, figures and official help are on the{' '}
        <a href={ALFRED_PAGE}>Ex-Tropical Cyclone Alfred page</a>.
      </p>
    </>
  );
}
