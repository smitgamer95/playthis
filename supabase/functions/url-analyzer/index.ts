import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

// Common video extensions
const VIDEO_EXTS = ['.mp4', '.webm', '.mov', '.ogg', '.mkv', '.m3u8', '.mpd'];

// Types of URL detected
type DetectedType =
  | 'Direct Video File'
  | 'HLS Stream'
  | 'DASH Stream'
  | 'HTML Page'
  | 'YouTube'
  | 'API Endpoint'
  | 'Protected Link (Cloudflare/AES)'
  | 'Unknown Source';

export interface AnalyzerResult {
  originalUrl: string;
  videoFound: boolean;
  extractedVideoUrl?: string;
  detectedType: DetectedType;
  isDownload: boolean;
  headers?: Record<string, string>; // Headers needed to fetch the video
  logs: LogEntry[];
}

interface LogEntry {
  step: string;
  url: string;
  status?: number;
  message?: string;
}

serve(async (req) => {
  // CORS Preflight
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const { url } = await req.json();
    if (!url) {
      throw new Error('URL is required');
    }

    const logs: LogEntry[] = [];
    let currentUrl = url;
    let redirectCount = 0;
    const redirectChain = [url];
    let foundVideoUrl: string | null = null;
    let detectedType: DetectedType = 'Unknown Source';
    let responseHeaders: Record<string, string> = {};
    let requestHeaders: Record<string, string> = {
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/115.0.0.0 Safari/537.36',
      'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,*/*;q=0.8',
      'Accept-Language': 'en-US,en;q=0.5',
    };
    let contentPreview = '';
    let responseContentType = '';
    let finalStatusCode = 0;
    let isDownload = false;
    let requiredHeaders: Record<string, string> = {};

    const pushLog = (step: string, logUrl: string, status?: number, message?: string) => {
      logs.push({ step, url: logUrl, status, message });
    };

    // YouTube Detection
    const ytMatch = currentUrl.match(/(?:youtube\.com\/(?:[^\/]+\/.+\/|(?:v|e(?:mbed)?|shorts|live)\/|.*[?&]v=)|youtu\.be\/)([^"&?\/\s]{11})/i);
    if (ytMatch && ytMatch[1]) {
      const videoId = ytMatch[1];
      pushLog('YouTube Match', currentUrl, 200, `Matched YouTube video ID: ${videoId}`);
      return new Response(
        JSON.stringify({
          originalUrl: url,
          videoFound: true,
          extractedVideoUrl: `https://www.youtube.com/embed/${videoId}?autoplay=1`,
          detectedType: 'YouTube',
          isDownload: false,
          logs
        }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // We no longer skip fetch just because of the extension. 
    // We must check if the server intercepts with Cloudflare or AES challenge.
    let extensionMatched = false;
    const lowerUrl = currentUrl.toLowerCase().split('?')[0];
    if (VIDEO_EXTS.some((ext) => lowerUrl.endsWith(ext))) {
      extensionMatched = true;
    }

    // Step 1: Head request / Follow Redirects
    let resp: Response | null = null;
      try {
        pushLog('Initial fetch', currentUrl);
        resp = await fetch(currentUrl, {
          method: 'GET',
          headers: requestHeaders,
          redirect: 'follow', // fetch follows redirects automatically
        });
        
        finalStatusCode = resp.status;
        currentUrl = resp.url; // fetch gives us the final URL after redirects
        
        if (currentUrl !== url) {
           redirectChain.push(currentUrl);
           redirectCount = 1; // Simplified, fetch handles the chain internally
           pushLog('Redirect resolved', currentUrl, resp.status, 'Followed redirects');
        }

        resp.headers.forEach((v, k) => {
          responseHeaders[k] = v;
        });

        responseContentType = resp.headers.get('content-type') || '';
        const lowerType = responseContentType.toLowerCase();
        const contentDisposition = (resp.headers.get('content-disposition') || '').toLowerCase();
        
        if (contentDisposition.includes('attachment')) {
           isDownload = true;
        }

        if (lowerType.includes('video/') || lowerType.includes('application/x-mpegurl') || lowerType.includes('application/dash+xml') || lowerType.includes('application/octet-stream') || lowerType.includes('application/force-download')) {
           foundVideoUrl = currentUrl;
           if (lowerType.includes('mpegurl')) detectedType = 'HLS Stream';
           else if (lowerType.includes('dash')) detectedType = 'DASH Stream';
           else detectedType = 'Direct Video File';
           
           if (lowerType.includes('octet-stream') || lowerType.includes('force-download')) {
               isDownload = true;
           }
           pushLog('Content-Type check', currentUrl, resp.status, 'Found video or downloadable content type');
        } 
        else if (extensionMatched && !lowerType.includes('text/html')) {
           // Even if it returned HTML (e.g. 403 Forbidden IP lock, or 200 OK AES challenge),
           // we still want to TRY playing it as a video natively first.
           // If native fails, it will fallback to proxy, and then finally to Web View iframe.
           foundVideoUrl = currentUrl;
           detectedType = 'Direct Video File';
           pushLog('Extension Match', currentUrl, resp.status, 'Forcing video based on extension despite content-type');
        }
        else if (lowerType.includes('application/json')) {
           detectedType = 'API Endpoint';
           pushLog('Content-Type check', currentUrl, resp.status, 'Identified as API JSON');
           
           const text = await resp.text();
           contentPreview = text.substring(0, 500);
           try {
             const json = JSON.parse(text);
             // Search for video fields recursively
             const findVideoField = (obj: any): string | null => {
               if (!obj || typeof obj !== 'object') return null;
               for (const key of Object.keys(obj)) {
                 const val = obj[key];
                 if (typeof val === 'string') {
                   const lowerKey = key.toLowerCase();
                   if (['video_url', 'stream_url', 'playback_url', 'file_url', 'media_url'].includes(lowerKey)) {
                     return val;
                   }
                   if (VIDEO_EXTS.some(ext => val.toLowerCase().split('?')[0].endsWith(ext))) {
                     return val;
                   }
                 } else if (typeof val === 'object') {
                   const found = findVideoField(val);
                   if (found) return found;
                 }
               }
               return null;
             };
             
             const extracted = findVideoField(json);
             if (extracted) {
               foundVideoUrl = extracted;
               pushLog('JSON Parse', currentUrl, 200, 'Extracted video URL from JSON keys');
             } else {
               pushLog('JSON Parse', currentUrl, 200, 'No video URL fields found in JSON');
             }
           } catch (e) {
             pushLog('JSON Parse Error', currentUrl, 500, (e as Error).message);
           }
        }
        else if (lowerType.includes('text/html')) {
           detectedType = 'HTML Page';
           pushLog('Content-Type check', currentUrl, resp.status, 'Identified as HTML page');
           
           const text = await resp.text();
           contentPreview = text.substring(0, 500);
           
           // InfinityFree AES Bypass Check
           const scriptMatch = text.match(/<script>(function toNumbers.*?)(?:document\.cookie|location\.href)/);
           if (scriptMatch && text.includes('aes.js')) {
             pushLog('AES Bypass', currentUrl, 200, 'Detected AES challenge. Attempting bypass...');
             try {
               const aesUrl = new URL('/aes.js', currentUrl).href;
               const aesResp = await fetch(aesUrl, { headers: requestHeaders });
               if (aesResp.ok) {
                 const aesJs = await aesResp.text();
                 const logic = scriptMatch[1];
                 const func = new Function(`
                   ${aesJs}
                   ${logic}
                   return toHex(slowAES.decrypt(c, 2, a, b));
                 `);
                 const cookieVal = func();
                 if (cookieVal) {
                   requiredHeaders['Cookie'] = `__test=${cookieVal}`;
                   foundVideoUrl = currentUrl;
                   detectedType = 'Direct Video File';
                   pushLog('AES Bypass Success', currentUrl, 200, `Solved cookie: __test=${cookieVal}`);
                 }
               }
             } catch (e) {
               pushLog('AES Bypass Error', currentUrl, 500, (e as Error).message);
             }
             
             // If we failed bypass but it's an MP4, still force it so proxy can try
             if (!foundVideoUrl && extensionMatched) {
                foundVideoUrl = currentUrl;
                detectedType = 'Direct Video File';
             }
           } else {
             // Simple regex to find video URLs in HTML source
             const videoUrlRegex = /(https?:\/\/[^\s"'<>]+?(?:\.mp4|\.m3u8|\.webm|\.mov|\.ogg)[^\s"'<>]*)/ig;
             const matches = text.match(videoUrlRegex);
             
             if (matches && matches.length > 0) {
               // Prefer m3u8 or mp4
               const m3u8 = matches.find(m => m.toLowerCase().includes('.m3u8'));
               const mp4 = matches.find(m => m.toLowerCase().includes('.mp4'));
               foundVideoUrl = m3u8 || mp4 || matches[0];
               pushLog('HTML Regex Search', currentUrl, 200, `Found ${matches.length} video URLs, picked ${foundVideoUrl}`);
             } else {
               // Look for OpenGraph tags
               const ogRegex = /<meta\s+property=["']og:video(:url)?["']\s+content=["'](.*?)["']/i;
               const ogMatch = text.match(ogRegex);
               if (ogMatch && ogMatch[2]) {
                 foundVideoUrl = ogMatch[2];
                 pushLog('HTML Meta Search', currentUrl, 200, 'Found OpenGraph video URL');
               } else if (extensionMatched) {
                 // Even if it's HTML, if the URL ends in .mp4, it might be a weird server or auth wall. Force it.
                 foundVideoUrl = currentUrl;
                 detectedType = 'Direct Video File';
                 pushLog('Extension Fallback', currentUrl, 200, 'HTML parser failed, forcing direct file due to URL extension');
               } else {
                 pushLog('HTML Search', currentUrl, 200, 'No playable video URLs found in source');
               }
             }
           }
        } else {
           pushLog('Content-Type check', currentUrl, resp.status, `Unknown content type: ${responseContentType}`);
           // Read preview anyway
           const text = await resp.text();
           contentPreview = text.substring(0, 500);

           // InfinityFree AES Bypass Check
           const scriptMatch = text.match(/<script>(function toNumbers.*?)(?:document\.cookie|location\.href)/);
           if (scriptMatch && text.includes('aes.js')) {
             pushLog('AES Bypass', currentUrl, 200, 'Detected AES challenge. Attempting bypass...');
             try {
               const aesUrl = new URL('/aes.js', currentUrl).href;
               const aesResp = await fetch(aesUrl, { headers: requestHeaders });
               if (aesResp.ok) {
                 const aesJs = await aesResp.text();
                 const logic = scriptMatch[1];
                 const func = new Function(`
                   ${aesJs}
                   ${logic}
                   return toHex(slowAES.decrypt(c, 2, a, b));
                 `);
                 const cookieVal = func();
                 if (cookieVal) {
                   requiredHeaders['Cookie'] = `__test=${cookieVal}`;
                   foundVideoUrl = currentUrl;
                   detectedType = 'Direct Video File';
                   pushLog('AES Bypass Success', currentUrl, 200, `Solved cookie: __test=${cookieVal}`);
                 }
               }
             } catch (e) {
               pushLog('AES Bypass Error', currentUrl, 500, (e as Error).message);
             }
           }
        }
      } catch (err) {
        pushLog('Fetch Error', currentUrl, 500, (err as Error).message);
      }

    return new Response(
      JSON.stringify({
        originalUrl: url,
        finalUrl: currentUrl,
        extractedVideoUrl: foundVideoUrl,
        contentType: responseContentType,
        statusCode: finalStatusCode,
        redirectCount,
        redirectChain,
        detectedType,
        videoFound: !!foundVideoUrl,
        isDownload,
        headers: Object.keys(requiredHeaders).length > 0 ? requiredHeaders : undefined,
        contentPreview,
        requestHeaders,
        responseHeaders,
        logs
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (error) {
    return new Response(
      JSON.stringify({ error: (error as Error).message }),
      { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
