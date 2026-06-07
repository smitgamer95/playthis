async function run() {
  const req = await fetch("https://api.cobalt.tools/api/json", {
    method: "POST",
    headers: {
      "Accept": "application/json",
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      url: "https://www.youtube.com/watch?v=jNQXAC9IVRw",
      vCodec: "h264"
    })
  });
  console.log(req.status);
  console.log(await req.text());
}
run();
