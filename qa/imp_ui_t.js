const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:390,height:844}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+require('path').resolve(__dirname,'../index.html')+'#notour');await p.waitForTimeout(1200);
await p.evaluate(()=>{try{EXT.cfg.lang='el'}catch(e){};IM={msg:'',ok:true,acc:0};renderIm()});await p.waitForTimeout(400);
await p.setInputFiles('#fbank',require('path').resolve(__dirname,'files/gr_bank.csv'));await p.waitForTimeout(2500);
const t=await p.evaluate(()=>document.querySelector('#pk').innerText);console.log(t.slice(0,900));
const out=await p.evaluate(()=>D.filter(r=>r[10]).map(r=>r[1]+':'+r[5]));console.log(out,errs);
await p.screenshot({path:''+require('os').tmpdir()+'/imp.png'});await b.close()})();
