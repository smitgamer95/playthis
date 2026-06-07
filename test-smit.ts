const url = "https://smit-testing-servers.site.je/EaglercraftX%201.8-u53%20-%20Smit%20-%202026-05-15%2008-08-58.mp4";
async function run() {
  const resp = await fetch(url, { headers: { 'User-Agent': 'Mozilla/5.0' } });
  const html = await resp.text();
  console.log(html.substring(0, 500));
}
run();
