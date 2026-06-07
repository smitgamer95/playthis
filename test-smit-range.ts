async function run() {
  const targetUrl = "https://smit-testing-servers.site.je/EaglercraftX%201.8-u53%20-%20Smit%20-%202026-05-15%2008-08-58.mp4";
  
  const supabaseUrl = "https://icqnhmcwghujurjvdbrn.supabase.co";
  const analyzeReq = await fetch(`${supabaseUrl}/functions/v1/url-analyzer`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ url: targetUrl })
  });
  const analyzerResult = await analyzeReq.json();
  console.log("Analyzer Headers:", analyzerResult.headers);
  const reqHeaders = analyzerResult.headers || {};
  
  const headers = new Headers();
  for (const k in reqHeaders) headers.set(k, reqHeaders[k]);
  // also add user-agent so it matches
  headers.set('User-Agent', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/115.0.0.0 Safari/537.36');
  headers.set("Range", "bytes=0-1000");
  
  console.log("Fetching direct with Range...");
  const resp = await fetch(targetUrl, { headers });
  
  console.log("Status:", resp.status);
  console.log("Content-Length:", resp.headers.get("content-length"));
  console.log("Content-Range:", resp.headers.get("content-range"));
}
run();
