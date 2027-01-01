const {chromium}=require('playwright');
const app=process.argv[2]||require('path').resolve(__dirname,'../index.html');
(async()=>{const b=await chromium.launch();let bad=0;
for(const [plat,lang,exp] of [['ios','en','apple.com/legal/internet-services/itunes/dev/stdeula'],['android','en','play.google.com/about/play-terms'],['ios','de','apple.com/legal'],['ios','el','apple.com/legal']]){
 const p=await b.newPage({viewport:{width:390,height:844}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.addInitScript(`window.__open=[];window.SP_OPEN=u=>window.__open.push(u);window.Capacitor={isNativePlatform:()=>true,getPlatform:()=>'${plat}',Plugins:{App:{addListener:()=>{}}}};Object.defineProperty(navigator,'language',{get:()=>'${lang}'});Object.defineProperty(navigator,'languages',{get:()=>['${lang}']});`);
 await p.goto('file://'+app+'#notour');await p.waitForTimeout(1200);
 await p.evaluate(l=>{try{EXT.cfg.lang=l}catch(e){}},'${lang}'.length?null:null);await p.evaluate((l)=>{try{EXT.cfg.lang=l;pwShow()}catch(e){window.__e=String(e)}},lang);await p.waitForTimeout(800);
 const r=await p.evaluate(()=>{window.__L=typeof TRL!=='undefined'?TRL:null;const a=document.querySelector('[data-pwa=terms]');return {txt:a&&a.textContent,priv:!!document.querySelector('[data-pwa=privacy]'),e:window.__e,L:window.__L}});
 if(r.txt){await p.click('[data-pwa=terms]');await p.waitForTimeout(300)}
 const o=await p.evaluate(()=>window.__open);
 const ok=!!r.txt&&r.priv&&o.some(u=>u.includes(exp))&&!errs.length;if(!ok)bad++;
 console.log(ok?'PASS':'FAIL',plat,lang,JSON.stringify(r),o,errs.slice(0,2));
 if(plat=='ios'&&lang=='en')await p.screenshot({path:''+require('os').tmpdir()+'/paywall_terms.png'});await p.close()}
await b.close();console.log(bad?'FAILED':'ALL PASS');process.exit(bad?1:0)})();
