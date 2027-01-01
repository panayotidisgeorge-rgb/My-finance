// Permanent theme regression test. Usage: node theme_full_t.js <app.html | http url>
const {chromium}=require('playwright');
const target=process.argv[2]||require('path').resolve(__dirname,'../index.html');
const url=/^https?:/.test(target)?target:'file://'+target;
let ok=0,bad=0;const T=(n,c,x)=>{if(c)ok++;else{bad++;console.log('FAIL',n,x===undefined?'':JSON.stringify(x))}};
const lum=([r,g,b])=>{const f=v=>{v/=255;return v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4)};return .2126*f(r)+.7152*f(g)+.0722*f(b)};
(async()=>{const b=await chromium.launch();
for(const os of ['dark','light']){
 const c=await b.newContext({viewport:{width:390,height:844},colorScheme:os,isMobile:true,hasTouch:true});const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.goto(url.replace(/#.*$/,'')+'#notour');await p.waitForTimeout(900);
 const st=()=>p.evaluate(()=>{const h=document.documentElement,cs=getComputedStyle(h);return {fin:h.dataset.fin,th:h.dataset.theme,cs:cs.colorScheme,bg:getComputedStyle(document.body).backgroundColor,ls:localStorage.getItem('th'),tc:(document.querySelector('meta[name="theme-color"]')||{}).content}});
 const tog=async()=>{await p.click('[data-menu]');await p.waitForTimeout(250);await p.click('[data-mi="theme"]');await p.waitForTimeout(300)};
 const s0=await st();console.log(os,'start',JSON.stringify(s0));T('['+os+'] starts dark by default',s0.fin==='dark'&&s0.bg==='rgb(0, 0, 0)',s0);T('['+os+'] dark declares color-scheme dark',/dark/.test(s0.cs)&&!/light/.test(s0.cs),s0.cs);
 await p.screenshot({path:`${require('os').tmpdir()}/theme_${os}_dark.png`});
 await tog();const s1=await st();console.log(os,'light',JSON.stringify(s1));T('['+os+'] toggle -> light',s1.fin==='light'&&s1.th==='light'&&s1.bg==='rgb(243, 245, 249)'&&s1.ls==='light',s1);T('['+os+'] light is "only light"',/only light|light only|^light$/.test(s1.cs),s1.cs);
 await p.screenshot({path:`${require('os').tmpdir()}/theme_${os}_light.png`});
 await p.reload();await p.waitForTimeout(900);const s2=await st();T('['+os+'] light survives reload',s2.fin==='light',s2);
 await tog();const s4=await st();T('['+os+'] toggle back -> dark',s4.fin==='dark'&&s4.bg==='rgb(0, 0, 0)',s4);
 T('['+os+'] no page errors',errs.length===0,errs);await c.close()}
await b.close();console.log(bad?bad+' FAILED, '+ok+' passed':'ALL '+ok+' PASS')})();
