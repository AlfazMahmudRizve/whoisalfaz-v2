import { NextResponse } from 'next/server';
import { getCanonicalSiteData } from '@/lib/site-urls';
import { submitToBing, submitToIndexNow } from '@/lib/bing';

// Explicitly set dynamic force so Next.js doesn't cache this route and always executes it
export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
    try {
        const { searchParams } = new URL(request.url);
        const secretParam = searchParams.get('secret');
        const authHeader = request.headers.get('authorization');
        const bearerSecret = authHeader?.startsWith('Bearer ') ? authHeader.slice(7) : null;
        const secret = secretParam || bearerSecret;
        const cronSecret = process.env.CRON_SECRET;

        // Fail-closed check: Require CRON_SECRET to be configured and matched
        if (!cronSecret || secret !== cronSecret) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        // Combine all canonical search engine indexable routes (mirrors sitemap.ts)
        const { allUrls } = await getCanonicalSiteData();

        console.log(`[Bing Submit] Starting submission for ${allUrls.length} URLs`);

        // Trigger IndexNow (handles Bing + Google automatically)
        const [bingResult, indexNowResult] = await Promise.allSettled([
            submitToBing(allUrls),
            submitToIndexNow(allUrls)
        ]);

        // Check for failures - IndexNow is the modern standard and handles Bing automatically.
        // Direct Bing API is a legacy endpoint that frequently returns transient 500 errors on Microsoft's side.
        const bingSuccess = bingResult.status === 'fulfilled';
        const indexNowSuccess = indexNowResult.status === 'fulfilled';

        // Log results for debugging
        console.log(`[Bing Submit] Bing (Legacy Direct): ${bingSuccess ? 'SUCCESS' : 'FAILED - ' + (bingResult.reason?.message || bingResult.reason)}`);
        console.log(`[Bing Submit] IndexNow (Modern Protocol): ${indexNowSuccess ? 'SUCCESS' : 'FAILED - ' + (indexNowResult.reason?.message || indexNowResult.reason)}`);

        return NextResponse.json({
            success: true,
            submittedUrls: allUrls.length,
            results: {
                bing: bingSuccess ? bingResult.value : { error: bingResult.reason?.message || bingResult.reason, status: 'failed_graceful' },
                indexNow: indexNowSuccess ? indexNowResult.value : { error: indexNowResult.reason?.message || indexNowResult.reason }
            },
            note: 'IndexNow is the modern standard that automatically distributes indexing to Bing, Yandex, and other search engines. Direct Bing API errors are logged and handled gracefully.'
        }, { status: 200 });

    } catch (error: unknown) {
        console.error(`[Bing Submit] Critical error:`, error);
        return NextResponse.json(
            { error: error instanceof Error ? error.message : 'Internal Server Error', success: false },
            { status: 500 }
        );
    }
}
