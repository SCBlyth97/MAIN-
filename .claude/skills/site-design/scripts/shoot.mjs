// usage: node shoot.mjs <rootDir> <outDir> [page=index.html]
import { chromium } from 'playwright';
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
// usage: node .claude/skills/site-design/scripts/shoot.mjs . shots/<round> [page.html]
const [root, out, page="index.html"] = process.argv.slice(2);
fs.mkdirSync(out,{recursive:true});
const types={'.html':'text/html','.css':'text/css','.js':'text/javascript','.svg':'image/svg+xml','.png':'image/png','.jpg':'image/jpeg','.webp':'image/webp','.woff2':'font/woff2','.json':'application/json'};
const srv=http.createServer((q,r)=>{let p=decodeURIComponent(q.url.split('?')[0]);if(p.endsWith('/'))p+='index.html';const f=path.join(root,p);fs.readFile(f,(e,d)=>{if(e){r.writeHead(404);r.end();return;}r.writeHead(200,{'content-type':types[path.extname(f)]||'application/octet-stream'});r.end(d);});}).listen(0);
const port=srv.address().port;
const b=await chromium.launch(process.env.CHROME ? {executablePath: process.env.CHROME} : {});
for (const [name,w,h,mobile] of [['desktop',1440,900,false],['mobile',390,844,true]]) {
  const ctx=await b.newContext({viewport:{width:w,height:h},deviceScaleFactor:1,isMobile:mobile,hasTouch:mobile});
  const pg=await ctx.newPage(); const errs=[];
  pg.on('pageerror',e=>errs.push(e.message)); pg.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
  await pg.goto(`http://127.0.0.1:${port}/${page}`,{waitUntil:'networkidle'});
  await pg.waitForTimeout(2600);
  // scroll through to trigger reveals
  const H=await pg.evaluate(()=>document.documentElement.scrollHeight);
  for(let y=0;y<H;y+=h/2){await pg.evaluate(y=>window.scrollTo(0,y),y);await pg.waitForTimeout(120);}
  await pg.evaluate(()=>window.scrollTo(0,0)); await pg.waitForTimeout(800);
  const tag=page.replace('.html','');
  await pg.screenshot({path:`${out}/${tag}-${name}-fold.png`});
  await pg.screenshot({path:`${out}/${tag}-${name}-full.png`,fullPage:true});
  // viewport-by-viewport frames
  const n=Math.min(12,Math.ceil(H/h));
  for(let i=1;i<n;i++){await pg.evaluate(y=>window.scrollTo(0,y),i*h);await pg.waitForTimeout(700);await pg.screenshot({path:`${out}/${tag}-${name}-s${String(i).padStart(2,'0')}.png`});}
  const ov=await pg.evaluate(()=>document.documentElement.scrollWidth>window.innerWidth);
  console.log(name,'height',H,'overflowX',ov,'errors',JSON.stringify(errs));
  await ctx.close();
}
await b.close(); srv.close();
