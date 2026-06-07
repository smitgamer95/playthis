import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';
const url = "https://smit-testing-servers.site.je/EaglercraftX%201.8-u53%20-%20Smit%20-%202026-05-15%2008-08-58.mp4";

async function test() {
    let detectedType = 'Unknown Source';
    let foundVideoUrl = null;
    const VIDEO_EXTS = ['.mp4', '.webm', '.mov', '.ogg', '.mkv', '.m3u8', '.mpd'];
    const lowerUrl = url.toLowerCase().split('?')[0];
    if (VIDEO_EXTS.some((ext) => lowerUrl.endsWith(ext))) {
      detectedType = 'Direct Video File';
      foundVideoUrl = url;
    }
    console.log("Found:", foundVideoUrl);
}
test();
