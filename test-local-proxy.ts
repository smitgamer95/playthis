import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';
import { readAll } from 'https://deno.land/std@0.168.0/streams/read_all.ts';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, range',
  'Access-Control-Expose-Headers': 'Accept-Ranges, Content-Encoding, Content-Length, Content-Range, Content-Type',
};

serve(async (req) => {
  try {
    const url = new URL(req.url);
    const targetUrl = url.searchParams.get('url');
    const noRange = url.searchParams.get('no_range') === '1';

    if (!targetUrl) return new Response('Missing target url', { status: 400 });

    const headers = new Headers();
    const range = req.headers.get('range');
    if (range && !noRange) {
      headers.set('Range', range);
    }
    
    headers.set('User-Agent', 'Mozilla/5.0');
    headers.set('Accept', '*/*');

    const response = await fetch(targetUrl, {
      method: req.method,
      headers: headers,
      redirect: 'follow',
    });

    const responseHeaders = new Headers(corsHeaders);
    const headersToForward = ['Content-Type', 'Content-Length', 'Content-Range', 'Accept-Ranges'];
    for (const h of headersToForward) {
      const val = response.headers.get(h);
      if (val) responseHeaders.set(h, val);
    }

    return new Response(response.body, {
      status: response.status,
      statusText: response.statusText,
      headers: responseHeaders,
    });
  } catch (error) {
    return new Response(error.message, { status: 500 });
  }
}, { port: 8888 });
