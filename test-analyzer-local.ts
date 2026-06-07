import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';
// We will just invoke the logic directly
const url = "https://smit-testing-servers.site.je/EaglercraftX%201.8-u53%20-%20Smit%20-%202026-05-15%2008-08-58.mp4";

async function test() {
    const req = new Request("http://localhost", {
        method: "POST", 
        body: JSON.stringify({url})
    });
    
    // Quick direct check
    let currentUrl = url;
    let detectedType = 'Unknown Source';
    let foundVideoUrl = null;
    
    const VIDEO_EXTS = ['.mp4', '.webm', '.mov', '.ogg', '.mkv', '.m3u8', '.mpd'];
    const lowerUrl = currentUrl.toLowerCase().split('?')[0];
    if (VIDEO_EXTS.some((ext) => lowerUrl.endsWith(ext))) {
      detectedType = 'Direct Video File';
      foundVideoUrl = currentUrl;
    }
    
    console.log("Found:", foundVideoUrl, "Type:", detectedType);
}
test();
