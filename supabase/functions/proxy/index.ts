import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, range',
  'Access-Control-Expose-Headers': 'Accept-Ranges, Content-Encoding, Content-Length, Content-Range, Content-Type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const url = new URL(req.url);
    const targetUrl = url.searchParams.get('url');
    const noRange = url.searchParams.get('no_range') === '1';
    const reqHeadersParam = url.searchParams.get('req_headers');

    if (!targetUrl) {
      return new Response('Missing target url parameter', { status: 400, headers: corsHeaders });
    }

    // Forward the Range header to the destination server to allow seeking/chunking
    const headers = new Headers();
    const range = req.headers.get('range');
    if (range && !noRange) {
      headers.set('Range', range);
    }
    
    if (reqHeadersParam) {
      try {
         const parsedHeaders = JSON.parse(decodeURIComponent(reqHeadersParam));
         for (const k in parsedHeaders) {
            headers.set(k, parsedHeaders[k]);
         }
      } catch (e) {
         // ignore
      }
    }
    
    // We act as a standard browser to avoid getting blocked
    if (!headers.has('User-Agent')) {
      headers.set('User-Agent', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/115.0.0.0 Safari/537.36');
    }
    if (!headers.has('Accept')) {
      headers.set('Accept', '*/*');
    }

    const response = await fetch(targetUrl, {
      method: req.method,
      headers: headers,
      redirect: 'follow',
    });

    const responseHeaders = new Headers(corsHeaders);
    
    // Forward essential media headers back to the client
    const headersToForward = [
      'Content-Type',
      'Content-Length',
      'Content-Range',
      'Accept-Ranges',
      'Content-Encoding',
      'Cache-Control'
    ];
    
    for (const h of headersToForward) {
      const val = response.headers.get(h);
      if (val) {
        responseHeaders.set(h, val);
      }
    }
    
    // Force inline playback instead of downloading
    responseHeaders.set('Content-Disposition', 'inline');

    // Force basic headers if they are missing and it's a successful media response
    if (response.status === 200 || response.status === 206) {
      if (!responseHeaders.has('Content-Type')) {
        responseHeaders.set('Content-Type', 'video/mp4');
      }
      if (!responseHeaders.has('Accept-Ranges')) {
        responseHeaders.set('Accept-Ranges', 'bytes');
      }
    }

    return new Response(response.body, {
      status: response.status,
      statusText: response.statusText,
      headers: responseHeaders,
    });
  } catch (error) {
    return new Response(
      JSON.stringify({ error: (error as Error).message }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
