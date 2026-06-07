async function run() {
    const r = await fetch("https://smit-testing-servers.site.je/EaglercraftX%201.8-u53%20-%20Smit%20-%202026-05-15%2008-08-58.mp4", {
        headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36' }
    });
    console.log(r.status, r.headers.get("content-type"));
}
run();
