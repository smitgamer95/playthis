async function run() {
  const r = await fetch("https://prmovies.farm/iron-man-2008-hindi-dubbed-Watch-online-full-movie/", {
    headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36' }
  });
  console.log(r.status);
  console.log(await r.text());
}
run();
