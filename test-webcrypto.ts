function toNumbers(d: string) {
  var e = [];
  d.replace(/(..)/g, function(d) { e.push(parseInt(d, 16)) });
  return new Uint8Array(e);
}
function toHex(d: Uint8Array) {
  let e = "";
  for (let f = 0; f < d.length; f++) {
    e += (16 > d[f] ? "0" : "") + d[f].toString(16);
  }
  return e.toLowerCase();
}

async function run() {
  // from our snippet
  var aStr = "f655ba9d09a112d4968c63579db590b4"; // key
  var bStr = "98344c2eee86c3994890592585b49f80"; // iv
  var cStr = "2861724a2230114282ab16f7311ceaf6"; // ciphertext
  
  var keyBytes = toNumbers(aStr);
  var ivBytes = toNumbers(bStr);
  var cipherBytes = toNumbers(cStr);

  const key = await crypto.subtle.importKey(
    "raw",
    keyBytes,
    { name: "AES-CBC" },
    false,
    ["decrypt"]
  );

  try {
    const decrypted = await crypto.subtle.decrypt(
      { name: "AES-CBC", iv: ivBytes },
      key,
      cipherBytes
    );
    console.log("Decrypted:", toHex(new Uint8Array(decrypted)));
  } catch (e) {
    console.error("Decrypt error:", e);
  }
}
run();
