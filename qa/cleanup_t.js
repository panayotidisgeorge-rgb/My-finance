const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:390,height:844}});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+require('path').resolve(__dirname,'../index.html')+'#notour');await p.waitForTimeout(1200);
// simulate data imported before the fix (with total rows) and no clean-up flag yet
await p.evaluate(()=>{localStorage.removeItem('fin_totfix1');IMP.b=[['2026-11-01','ΣΚΛΑΒΕΝΙΤΗΣ','',"Supermarkets",-45.2,0],['2026-11-05','ΔΕΗ','',"Utilities",-80,0],['2026-11-10','Cosmote','',"Telecom",-30,0],['2026-11-12','Vodafone','',"Telecom",-20,0],['2026-11-30','','',"Other (to review) – out",-175.2,0],['2026-12-02','ΣΥΝΟΛΟ ΚΙΝΗΣΕΩΝ','',"Other (to review) – out",-99,0],['2026-12-03','TotalEnergies','',"Transport & car",-50,0]];rebuildImp();});
await p.waitForTimeout(300);
const r=await p.evaluate(()=>({b:IMP.b.map(x=>x[1]+':'+x[4]),flag:localStorage.getItem('fin_totfix1')}));
const ok=r.b.length==5&&!r.b.some(x=>/ΣΥΝΟΛΟ|-175.2/.test(x))&&r.b.some(x=>/TotalEnergies/.test(x))&&r.flag=='1'&&!errs.length;
console.log(ok?'PASS cleanup of old total rows':'FAIL',JSON.stringify(r),errs);
// second run must not touch data
await p.evaluate(()=>{IMP.b.push(['2026-12-04','Saldo','',"Other (to review) – out",-5,0]);rebuildImp()});
const r2=await p.evaluate(()=>IMP.b.length);console.log(r2==6?'PASS runs only once':'FAIL runs again',r2);
await b.close();process.exit(ok&&r2==6?0:1)})();
