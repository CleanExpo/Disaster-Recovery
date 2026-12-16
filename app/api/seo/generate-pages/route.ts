import { NextRequest, NextResponse } from 'next/server';
import { generateLocationCombinations, calculatePagePriority, getEstimatedSearchVolume } from '@/lib/seo/locations';
import { requestLogger, captureException } from '@/lib/observability';
import { logComplianceEvent } from '@/lib/compliance/events';

function buildPageList(combinations: ReturnType<typeof generateLocationCombinations>) {
  return combinations.map((combo, index) => {
    const { location, service, propertyType, businessType } = combo;
    const businessSegment = businessType ? `-${businessType}` : '';
    const suburbSegment = location.suburb ? `-${location.suburb.toLowerCase().replace(/\s+/g, '-')}` : '';
    const slug = `${service.slug}-${propertyType.slug}${businessSegment}-${location.city.toLowerCase().replace(/\s+/g, '-')}${suburbSegment}-${location.postcode}`;
    const priorityScore = calculatePagePriority(location, service, propertyType, businessType);
    const estimatedSearchVolume = getEstimatedSearchVolume(location, service, propertyType);
    const title = `${service.name} ${propertyType.name} | ${location.city} ${location.state} ${location.postcode}`;
    const metaDescription = `${service.name} for ${propertyType.name.toLowerCase()} in ${location.city}, ${location.state}. Request help online 24/7.`;
    return {
      id: `preview-${index}-${slug}`,
      slug,
      title,
      metaDescription,
      state: location.state,
      city: location.city,
      suburb: location.suburb,
      postcode: location.postcode,
      serviceType: service.slug,
      serviceName: service.name,
      propertyType: propertyType.slug,
      businessType: businessType ?? undefined,
      priorityScore,
      estimatedSearchVolume,
      currentRankings: null,
      organicClicks: Math.floor(estimatedSearchVolume * 0.02),
      publishedAt: new Date().toISOString(),
    };
  });
}

export async function POST(req: NextRequest) {
  const log = requestLogger(req, { route: '/api/seo/generate-pages' });
  try {
    const body = await req.json().catch(() => ({}));
    const limit = Math.min(1000, Math.max(1, Number(body.limit) || 100));
    const priority = Math.min(100, Math.max(0, Number(body.priority) ?? 80));

    const combinations = generateLocationCombinations();
    const fullList = buildPageList(combinations);
    const filtered = fullList.filter((p) => p.priorityScore >= priority);
    const generated = filtered.slice(0, limit);

    await logComplianceEvent({
      eventType: 'api_route_invocation',
      correlationId: '00000000-0000-0000-0000-000000000000',
      correlationType: 'system',
      entityType: 'system',
      metadata: {
        route: '/api/seo/generate-pages',
        request_id: log.requestId,
        generated_count: generated.length,
        limit,
        priority,
      },
    });

    return NextResponse.json({
      success: true,
      generated: generated.length,
      message: `Generated ${generated.length} SEO pages (preview). View them in the list below.`,
    });
  } catch (error) {
    log.error('error in seo generate-pages POST', { error: error instanceof Error ? error.message : String(error) });
    captureException(error, { tags: { route: '/api/seo/generate-pages' }, extra: { requestId: log.requestId } });
    return NextResponse.json(
      { error: 'Failed to generate SEO pages', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}

export async function GET(req: NextRequest) {
  const log = requestLogger(req, { route: '/api/seo/generate-pages' });
  try {
    const { searchParams } = new URL(req.url);
    const page = Math.max(1, parseInt(searchParams.get('page') || '1', 10));
    const limit = Math.min(100, Math.max(1, parseInt(searchParams.get('limit') || '50', 10)));
    const state = searchParams.get('state') || '';
    const serviceType = searchParams.get('serviceType') || '';
    const priorityMin = searchParams.get('priorityMin');
    const priorityFilter = priorityMin !== null && priorityMin !== '' ? Math.min(100, Math.max(0, parseInt(priorityMin, 10) || 0)) : null;

    const combinations = generateLocationCombinations();
    let list = buildPageList(combinations);

    if (state) list = list.filter((p) => p.state === state);
    if (serviceType) list = list.filter((p) => p.serviceType === serviceType);
    if (priorityFilter !== null) list = list.filter((p) => p.priorityScore >= priorityFilter);

    const total = list.length;
    const skip = (page - 1) * limit;
    const pages = list.slice(skip, skip + limit);

    return NextResponse.json({
      pages,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit) || 1,
      },
    });
  } catch (error) {
    log.error('error fetching seo pages', { error: error instanceof Error ? error.message : String(error) });
    captureException(error, { tags: { route: '/api/seo/generate-pages' }, extra: { requestId: log.requestId } });
    return NextResponse.json(
      { error: 'Failed to fetch SEO pages' },
      { status: 500 }
    );
  }
}