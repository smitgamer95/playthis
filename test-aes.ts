const url = "https://smit-testing-servers.site.je/aes.js";
async function run() {
  const resp = await fetch(url, { headers: { 'User-Agent': 'Mozilla/5.0' } });
  const text = await resp.text();
  console.log(text.substring(0, 500));
}
run();
