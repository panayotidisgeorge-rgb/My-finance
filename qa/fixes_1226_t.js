// Tests for the 26.12.2026 fixes: review->More flow, stable colours, total rows in bank CSVs
const {chromium}=require('playwright');
const app=process.argv[2]||require('path').resolve(__dirname,'../index.html');
let ok=0,bad=0;const T=(n,c,x)=>{if(c){ok++;console.log('PASS',n)}else{bad++;console.log('FAIL',n,x===undefined?'':JSON.stringify(x))}};
(async()=>{const b=await chromium.launch();
const mk=async()=>{const p=await b.newPage({viewport:{width:390,height:844}});p.errs=[];p.on('pageerror',e=>p.errs.push(e.message));await p.goto('file://'+app+'#notour');await p.waitForTimeout(1200);return p};
// 1) review -> More -> pick returns to the review list
let p=await mk();
await p.evaluate(()=>shOpen('review'));await p.waitForTimeout(300);
const n0=await p.evaluate(()=>revGroups().length);
await p.click('[data-sh=more]');await p.waitForTimeout(300);
T('More opens picker with scope = everything from this source',await p.evaluate(()=>PK&&PK.scope=='all'));
await p.click('[data-pc="Shopping"]');await p.waitForTimeout(400);
let st=await p.evaluate(()=>({shw:SHW&&SHW.n,pk:!!PK,g:revGroups().length}));
T('after picking, back in the review list',st.shw=='review'&&!st.pk&&st.g==n0-1,st);
await p.click('[data-sh=more]');await p.waitForTimeout(300);
await p.click('[data-pa=close]');await p.waitForTimeout(300);
st=await p.evaluate(()=>({shw:SHW&&SHW.n,pk:!!PK}));
T('closing the picker returns to the review list',st.shw=='review'&&!st.pk,st);
// pick the last ones -> list empty -> no review sheet reopened
for(let i=0;i<5;i++){const has=await p.$('[data-sh=more]');if(!has)break;await p.click('[data-sh=more]');await p.waitForTimeout(250);await p.click('[data-pc="Shopping"]');await p.waitForTimeout(300)}
st=await p.evaluate(()=>({shw:SHW&&SHW.n,g:revGroups().length}));
T('when nothing is left, it does not reopen an empty list',st.g==0&&st.shw!='review',st);
// picker opened normally (not from review) still goes home
await p.evaluate(()=>{shClose();openPk(5)});await p.waitForTimeout(200);await p.click('[data-pc="Travel"]');await p.waitForTimeout(300);
T('normal picker use does not open the review list',await p.evaluate(()=>!SHW&&!PK));
T('no page errors (flow)',p.errs.length==0,p.errs);await p.close();
// 2) colours stay stable while categorising
p=await mk();
const c0=await p.evaluate(()=>{catCols();return Object.assign({},CCM)});
await p.evaluate(()=>{const g=revGroups();g.forEach(x=>{RL[x.k]='Travel'});
 // move a lot of spending into Travel to change the ranking
 D.forEach(r=>{if(r[3]=='Restaurants & cafes')OV[tk(r)]='Travel'});persist();applyRules();draw()});await p.waitForTimeout(300);
const c1=await p.evaluate(()=>{catCols();return Object.assign({},CCM)});
const changed=Object.keys(c0).filter(k=>c1[k]!=null&&c1[k]!==c0[k]);
T('categories keep their colour after the ranking changes',changed.length==0,{c0,c1});
const vals=Object.values(c1);T('colours stay distinct',new Set(vals).size==vals.length,c1);
await p.reload();await p.waitForTimeout(1000);
const c2=await p.evaluate(()=>{catCols();return Object.assign({},CCM)});
T('colours survive a reload',Object.keys(c2).every(k=>c1[k]==null||c1[k]===c2[k]),{c1,c2});
await p.close();
// 3) total rows in bank CSVs
p=await mk();
const r=await p.evaluate(()=>{IM={msg:'',ok:true,acc:0};const run=(rows,name)=>{const m=prepareMap(rows,name);return genRows(m)};
 const H=['Ημερομηνία','Περιγραφή','Ποσό'];
 const A=[H,['01/11/2026','ΣΚΛΑΒΕΝΙΤΗΣ','-45,20'],['05/11/2026','ΔΕΗ','-80,00'],['10/11/2026','TotalEnergies Athens','-60,00'],['20/11/2026','ΜΙΣΘΟΔΟΣΙΑ','1500,00'],['30/11/2026','ΣΥΝΟΛΟ','-185,20']];
 const B=[H,['01/11/2026','ΣΚΛΑΒΕΝΙΤΗΣ','-45,20'],['05/11/2026','ΔΕΗ','-80,00'],['10/11/2026','Cosmote','-30,00'],['12/11/2026','Vodafone','-20,00'],['30/11/2026','','-175,20']];
 const C=[['Date','Description','Amount'],['01/10/2026','Coop','-20.00'],['02/10/2026','Migros','-30.00'],['03/10/2026','SBB','-10.00'],['04/10/2026','Rent','-1500.00'],['25/10/2026','Salary','5000.00'],['31/10/2026','Closing balance','3440.00']];
 const E=[['Date','Description','Amount'],['01/10/2026','Coop','-20.00'],['02/10/2026','Migros','-31.00'],['03/10/2026','SBB','-12.40'],['04/10/2026','Rent','-1500.00'],['25/10/2026','Salary','5000.00']];
 const out={};[['A',A],['B',B],['C',C],['E',E]].forEach(([k,rows])=>{const g=run(rows,k+'.csv');out[k]={n:g.n,rows:g.rows.map(x=>x[1]+':'+x[4]),tot:g.tot||0,out:Math.round(g.outt*100)/100}});
 out.iso=[isTotRow('ΣΥΝΟΛΟ ΚΙΝΗΣΕΩΝ'),isTotRow('Υπόλοιπο'),isTotRow('TotalEnergies'),isTotRow('Balance closing of service prices'),isTotRow('Μεταφορά σε λογαριασμό')];return out});
console.log(JSON.stringify(r));
T('Greek "ΣΥΝΟΛΟ" row dropped, TotalEnergies kept',r.A.tot==1&&r.A.rows.length==4&&r.A.rows.some(x=>/TotalEnergies/.test(x))&&r.A.out==-185.2,r.A);
T('unlabelled month-total row (= sum of the month) dropped',r.B.tot==1&&r.B.rows.length==4&&r.B.out==-175.2,r.B);
T('closing balance row dropped',r.C.tot==1&&!r.C.rows.some(x=>/balance/i.test(x)),r.C);
T('normal statement: nothing dropped',r.E.tot==0&&r.E.rows.length==5,r.E);
T('keyword check: totals yes, merchants/fees/transfers no',JSON.stringify(r.iso)==JSON.stringify([true,true,false,false,false]),r.iso);
T('no page errors (import)',p.errs.length==0,p.errs);
await b.close();console.log(bad?bad+' FAILED, '+ok+' passed':'ALL '+ok+' PASS');process.exit(bad?1:0)})();
