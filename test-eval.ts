const url = "https://smit-testing-servers.site.je/EaglercraftX%201.8-u53%20-%20Smit%20-%202026-05-15%2008-08-58.mp4";
async function run() {
  const resp = await fetch(url, { headers: { 'User-Agent': 'Mozilla/5.0' } });
  const html = await resp.text();
  
  const aesResp = await fetch("https://smit-testing-servers.site.je/aes.js");
  const aesJs = await aesResp.text();
  
  const scriptMatch = html.match(/<script>(function toNumbers.*?)(?:document\.cookie|location\.href)/);
  if (scriptMatch) {
    let logic = scriptMatch[1];
    // Evaluate aes.js and the logic to get the cookie
    const func = new Function(`
      ${aesJs}
      ${logic}
      return toHex(slowAES.decrypt(c, 2, a, b));
    `);
    
    const cookieVal = func();
    console.log("Computed Cookie: __test=" + cookieVal);
    
    // Now try fetching the video with the cookie
    const vResp = await fetch(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0',
        'Cookie': '__test=' + cookieVal
      }
    });
    console.log("Video status:", vResp.status, vResp.headers.get("content-type"));
  } else {
    console.log("No match");
  }
}
run();
