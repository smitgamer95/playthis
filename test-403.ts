const url = "https://jagur.ydc1wes.me/v/01/00005/3x19kbhwhu73_h/Prmovies-Iron_Man_Hindi_Dubbed.mp4?t=CtZUIhwCcSdU0hSPAFreaSz7j4AzTprSfKPbNMS3yjg&s=1780829153&e=21600&f=25348&sp=50000&i=0.0";
async function test() {
  const resp = await fetch(url, { headers: { 'User-Agent': 'Mozilla/5.0' }});
  console.log("Status:", resp.status);
  console.log("Body:", await resp.text());
}
test();
