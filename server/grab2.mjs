import "dotenv/config";
import fs from "node:fs/promises";
import path from "node:path";
const OUT = "C:/Users/V-TECH/Documents/Varsayılan Proje/pence-store/video";
const BASE = "https://developers.cjdropshipping.com/api2.0/v1";
const REF = "https://developers.cjdropshipping.com/";
const sleep = ms => new Promise(r=>setTimeout(r,ms));
const a = await fetch(BASE+"/authentication/getAccessToken",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({apiKey:process.env.CJ_API_KEY})});
const tok = (await a.json()).data.accessToken;
const t = {label:"fountain", pid:"1651788214971146240", n:3};
let vids=[];
for (let i=0;i<3;i++){
  await sleep(2500);
  const r = await fetch(BASE+"/product/queryVideosByProductId",{method:"POST",headers:{"Content-Type":"application/json","CJ-Access-Token":tok},body:JSON.stringify({productId:t.pid})});
  const j = await r.json();
  if (j.code===0) { vids = (j.data||[]).filter(v=>v.isFree==="1"); break; }
}
console.log("fountain →", vids.length);
let i=1;
for (const v of vids.slice(0,t.n)) {
  const name = `${t.label}-src${i}.mp4`;
  try {
    const res = await fetch(v.videoUrl,{headers:{Referer:REF,"User-Agent":"Mozilla/5.0"}});
    if(!res.ok) throw new Error("HTTP "+res.status);
    const buf = Buffer.from(await res.arrayBuffer());
    await fs.writeFile(path.join(OUT,name),buf);
    console.log(`  ${name} ✓ ${(buf.length/1048576).toFixed(1)}MB`);
    i++;
  } catch(e){ console.error(`  ${name} ✗ ${e.message}`); }
}
