const url1 = "https://smit-testing-servers.site.je/EaglercraftX%201.8-u53%20-%20Smit%20-%202026-05-15%2008-08-58.mp4";
const url2 = "https://jagur.ydc1wes.me/v/01/00005/3x19kbhwhu73_h/Prmovies-Iron_Man_Hindi_Dubbed.mp4?t=CtZUIhwCcSdU0hSPAFreaSz7j4AzTprSfKPbNMS3yjg&s=1780829153&e=21600&f=25348&sp=50000&i=0.0";

const headers = {
  'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/115.0.0.0 Safari/537.36',
};

async function test(name: string, url: string) {
  console.log(`\nTesting ${name}: ${url}`);
  try {
    const resp = await fetch(url, { method: 'GET', headers });
    console.log("Status:", resp.status);
    console.log("Content-Type:", resp.headers.get("content-type"));
    console.log("Content-Length:", resp.headers.get("content-length"));
    if (resp.status !== 200 && resp.status !== 206) {
        console.log("Body:", (await resp.text()).substring(0, 100));
    }
  } catch (e) {
    console.log("Error:", e);
  }
}

async function run() {
  await test("URL 1 (smit)", url1);
  await test("URL 2 (jagur)", url2);
}
run();
