'use strict';
const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)];
const money=n=>(n<-.001?'−':'')+'$'+Math.round(Math.abs(n)).toLocaleString('en-US');
const two=n=>String(n).padStart(2,'0'),time=s=>two(Math.floor(s/60))+':'+two(Math.floor(s%60));
const panels=all('main section:not(#home):not(#epilogue)'),titles=['Your choice','The vault','Bank run','The data','The manager','The holiday','The radio','Your verdict'];
$('#contents').innerHTML=$('#strip').innerHTML=panels.map((p,i)=>'<a href="#'+p.id+'"><span>'+two(i+1)+'</span>'+titles[i]+'</a>').join('');
$('#contents').insertAdjacentHTML('beforeend','<a href="#epilogue"><span>✦</span>Epilogue</a>');
function menu(open){$('#menu').setAttribute('aria-expanded',open);$('#contents').hidden=!open}
$('#menu').onclick=()=>menu($('#contents').hidden);
document.addEventListener('click',e=>{if(!e.target.closest('#menu'))menu(false)});
document.addEventListener('focusin',e=>{if(!e.target.closest('nav>div'))menu(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('#contents').hidden){menu(false);$('#menu').focus()}});
function buttons(id,items,fn){$(id).innerHTML=items.map(s=>'<button aria-pressed="false">'+s+'</button>').join('');all(id+' button').forEach((b,i)=>b.onclick=()=>fn(i))}
function mark(id,n){all(id+' button').forEach((b,i)=>b.setAttribute('aria-pressed',n===i))}
const options=['Withdraw $500','Withdraw $250','Leave it all','Wait for news'];
let first=-1,last=-1;
try{[first,last]=JSON.parse(sessionStorage.getItem('runs-choices')||'[-1,-1]')}catch{}
function decisions(){
 try{sessionStorage.setItem('runs-choices',JSON.stringify([first,last]))}catch{}
 mark('#first',first);mark('#last',last);
 $('#answer').textContent=[
 'You ask for all $500. If paid, you’ll have $520 at home. What happens to the next person in line?',
 'You ask for half. That leaves $250 on deposit if the teller pays you. What if a hundred neighbors try the same thing?',
 'You stay out of line. All $500 stays in the bank, and you’ll need it to open again for rent.',
 'You wait two hours for news. At 11 you decide to ask for $500. How many people have already been paid?'
 ][first]||'Choose an action. You’ll see the effect at the teller’s window in Chapter 3.';
 $('#comparison').innerHTML=[first,last].map((v,i)=>'<div><small>'+(i?'January 1934 · Insured':'March 1933 · No federal coverage')+'</small><h3>'+(options[v]||'Undecided')+'</h3></div>').join('');
 $('#end').textContent=(last<0?'Compare your two decisions here.':(first<0?'Choose in Chapter 1 to compare both years. ':first===last?'You kept the same plan. ':'You changed your plan. ')+['You still want cash in hand. Insurance protects the balance, but it can’t make a closed counter open today.','You keep some cash for rent and leave the rest covered. Immediate access and protection against loss serve different needs.','You leave the full $500 covered. You still need the bank to open in time to pay rent.','You wait until 11 AM to ask for $500. Insurance offers protection against loss even if the teller has run out of cash.'][last]);
}
buttons('#first',options,i=>{first=i;seat=i;decisions();restart(true)});
buttons('#last',options,i=>{last=i;decisions()});decisions();
function explain(i){
 mark('#assets',i);$('#explain').textContent=['Tellers can hand over this money right now. It covers just one fifth of all deposits.','A shop borrows to buy stock. A family borrows to buy a home. Their repayments arrive over months or years.','The bank holds bonds it can sell. If many banks sell at once, buyers may offer less than the bank paid.'][i];
}
buttons('#assets',['Cash','Loans','Securities'].map((v,i)=>'<span>'+v+'</span><b>'+money([20000,70000,20000][i])+'</b>'),explain);explain(0);
function slider(){
 const n=Number($('#ask').value),v=n*500;$('#people').value=n+' / 200';
 $('#gap').textContent=money(v)+' requested. '+(n>40?'The teller is short '+money(v-20000)+'. '+(n-40)+' people would have to wait.':n===40?'The last person gets paid. The vault is empty.':'Everyone gets paid. '+money(20000-v)+' stays in the vault.');
}
$('#ask').oninput=slider;$('#limit').onclick=()=>{$('#ask').value=40;slider()};slider();
let seat=first,mode=1,round=0,timer=0,runHistory=[];
const person='<path d="M-7 0h14M-5 0l2-5h6l2 5"/><circle cy="4" r="4"/><path d="M-7 23l1-11q6-6 12 0l1 11H4v13H1L0 24l-1 12h-3V23Z"/>';
function scene(s){
 const count=s.arrivals+(round===s.entry&&s.own?1:0);
 let drawing='<svg viewBox="0 0 600 248" aria-hidden="true"><g stroke="currentColor" stroke-width="1.6" fill="none"><path d="M0 222h600M4 88l110-56 110 56zM26 82l88-42 88 42zM5 93h218v27H5zM8 124h212M8 206h212M5 211h218v5H5zM0 220h228M86 205v-64h56v64M114 141v64"/><circle cx="114" cy="64" r="11"/><path d="M114 64v-9" transform="rotate('+(180*round)+' 114 64)"/><path d="M114 64v-6" transform="rotate('+(270+15*round)+' 114 64)"/>';
 for(let x of [18,48,167,197])drawing+='<g transform="translate('+x+' 128)"><path d="M-2 0h20v5H-2zM0 6v63h16V6M5 7v60m6-60v60M-2 70h20v5H-2z"/></g>';
 drawing+='<g opacity=".35"><path d="M227 178v-66h56V90h60v44h25V69h78v41h120v68M390 69V33h32v36M406 33V5M470 110V94h36v16M250 112V90h10v22"/>';
 for(let i=0;i<22;i++) drawing+='<path d="M'+(235+i*15)+' 145v20m5-20v20"/>';
 drawing+='</g></g><text x="114" y="112" text-anchor="middle" letter-spacing="3" font-family="Georgia" font-size="14" fill="currentColor">COMMUNITY BANK</text>';
 for(let i=0;i<count;i++){
 const self=i===0&&round===s.entry&&s.own;
 drawing+='<g fill="'+(self?'#996213':i>=s.served+(round===s.entry&&s.own?1:0)?'#ad3928':'#163f36')+'" transform="translate('+(238+23*i)+' 183)" stroke="currentColor" stroke-width="1">'+person+'</g>';
 }
 $('#scene').innerHTML=drawing+'</svg>';
}
function pause(){clearInterval(timer);timer=0;$('#go').textContent=round===6?'↺ Replay':round?'▶ Resume':'▶ Run morning'}
function draw(){
 mark('#modes',mode);
 $('#seat').value=seat;
 const s=simulate(mode,seat,round);
 $('#desc').textContent=scenarios[mode][4];
 const clock=t=>(9+Math.floor(t/2))+':'+(t%2?'30':'00');
 $('#clock').textContent=round===0?'9:00 AM':clock(round-1)+' – '+clock(round)+(round===6?' noon':' AM');
 $('#round').textContent='Round '+round+' / 6';scene(s);
 $('#cash').textContent=money(s.cash);$('.meter i').style.width=s.cash/400+'%';
 $('#condition').textContent=s.waiting?'Queue stalled':s.cash?'Open':'Vault empty';
 $('#waiting').textContent=money(s.waiting);$('#paid').textContent=money(s.paid);$('#owed').textContent=money(s.loan);
 $('#personal').textContent=seat<0?'Watching as an observer.':!s.own?'You keep $500 on deposit.':round<s.entry?(seat===3?'You wait until 11 AM.':'Your request comes first · '+money(s.own)):'You received '+money(s.received)+'. Cash at home '+money(s.received+20)+'.';
 $('#step').disabled=round===6;
 $('#insight').textContent=round?('Round '+round+' · '+s.arrivals+' neighbors arrived. '+money(s.requested)+' requested so far. '+(s.waiting?'The teller has run out of cash. The bank still has $90,000 in loans and securities.':!s.cash?'The next request will have to wait.':round===6?(s.loan?'The loan kept the line moving. The bank still owes the lender $20,000.':'The teller paid everyone who came.'):'The teller has paid every request.')):'Start the clock or advance one round at a time. Finish two scenarios to compare their results.';
 if(round===6){
  pause();runHistory=[...runHistory.filter(x=>x.mode!==mode),{mode,...s}].slice(-2);
  $('#compare').innerHTML='<table><caption>At noon · Last two completed scenarios</caption><thead><tr><th>Scenario</th><th>Asked</th><th>Paid</th><th>Waiting</th></tr></thead><tbody>'+runHistory.map(x=>'<tr><th>'+scenarios[x.mode][0]+'</th><td>'+money(x.requested)+'</td><td>'+money(x.paid)+'</td><td>'+money(x.waiting)+'</td></tr>').join('')+'</tbody></table><p>'+(runHistory.length===2&&runHistory.every(x=>x.mode>=2)?'Same line, different result. Extra cash clears the queue, while the owners’ $10,000 stake stays the same.':'Try another scenario. The table keeps the latest result for each of your last two scenarios.')+'</p>';
 }
}
function restart(clear=false){round=0;pause();if(clear){runHistory=[];$('#compare').innerHTML=''}draw()}
buttons('#modes',scenarios.map(m=>m[0]),i=>{mode=i;restart()});
$('#go').onclick=()=>{if(timer)return pause();if(round===6)restart();timer=setInterval(()=>{round++;draw()},1900);$('#go').textContent='Ⅱ Pause';round++;draw()};
$('#step').onclick=()=>{if(round<6){round++;pause();draw()}};
$('#seat').onchange=()=>{seat=Number($('#seat').value);restart(true)};
$('#reset').onclick=()=>restart();draw();
new IntersectionObserver(e=>{if(!e[0].isIntersecting&&timer)pause()}).observe($('#run'));
const photos={
 union:'Depositors at the closed American Union Bank, New York, April 26, 1932. NARA 306-NT-677-B-177.476C.',
 'more-banks':'Crowd at the Bank of United States, Freeman Street, New York, April 1931. NARA 306-NT-166.153C.',
 'another-bank':'Police outside World Exchange Bank, New York, March 20, 1931. NARA 306-NT-443-J-1.',
 'stock-market-crash1':'Wall Street, New York, October 1929. NARA 306-NT-157.062C.',
 'burning-money':'Burning temporary paper money, April 1933. NARA 306-NT-177.567C.',
 'fdrv':'Roosevelt’s inauguration, March 4, 1933. Library of Congress, 00650971.',
 'act-1':'Emergency Banking Act, opening page. March 9, 1933. GEC2110 course facsimile.',
 'act-2':'Emergency Banking Act, signed final page. March 9, 1933. GEC2110 course facsimile.'
};
const events=[
 [659,'A crash on Wall Street','The stock market crashed in October. Bank suspensions already occurred in the 1920s, and the first major wave of banking panic came later. A stock price collapse and a run on deposits are different events.','stock-market-crash1'],
 [1350,'One failure reaches another','Caldwell and Company collapsed in the South in November, disrupting banks that depended on it. In December New York’s Bank of United States, a private bank, failed. The photograph shows a crowd there four months later.','more-banks'],
 [2293,'Gold leaves the country','Britain left the gold standard in September. As people exchanged dollars for gold, the Federal Reserve raised interest rates to defend the dollar. That made credit tighter when U.S. banks needed cash. The photograph records an earlier run that spring.','another-bank'],
 [1453,'A pause in one state','The annual count fell, yet cash was still hard to find in some places. In late 1932, Nevada declared a bank holiday. A holiday temporarily restricted business, giving officials time while customers had to wait.','union'],
 [4000,'A national shutdown','In March, the government halted ordinary banking across the country. Only approved banks could restart. The new licensing process also changed how officials counted suspensions, making comparisons with earlier years difficult.','fdrv'],
 [57,'A new promise to savers','Federal deposit insurance began in January. Far fewer banks suspended business. Inspections, support for banks and the earlier loss of weak banks also changed the picture. The photograph recalls a stopgap from 1933, temporary notes called scrip.','burning-money']
];
function year(i){
 mark('#chart',i);const [n,title,text,key]=events[i];
 $('#event').innerHTML='<button class="scan" data-photo="'+key+'" aria-label="Enlarge photograph"><img alt="'+photos[key]+'" src="assets/'+key+'.jpg"><span>＋ Enlarge</span></button><p class="note">'+photos[key]+'</p><h3>'+(1929+i)+' · '+title+'</h3><p>'+text+'</p>';
}
buttons('#chart',events.map(([n],i)=>'<b>'+n.toLocaleString('en-US')+'</b><i style="height:'+n/40+'%"></i><span>'+(1929+i)+'</span>'),year);year(4);
let action=0;
function ledger(i){
 action=i;mark('#actions',i);const price=Number($('#price').value),s=manage(i,price);
 $('#quote').value=price===100?'$1':price+'¢';const names=['Cash','Loans','Securities','Assets','Deposits','Borrowing','Owners’ stake','Debt + stake'];
 $('#accounts').innerHTML=s.lines.map((x,n)=>'<tr><th>'+names[n]+'</th><td>'+money([10000,70000,20000,100000,90000,0,10000,100000][n])+'</td><td>'+money(x)+'</td></tr>').join('');
 $('#effect').textContent=money(s.paid)+' paid. '+money(s.unpaid)+' waiting. '+['All cash is gone. The bank still owns more than it owes.','You sell '+money(s.sold)+' in securities for '+money(s.proceeds)+'. The '+money(s.loss)+' loss '+(s.loss>10000?'leaves debts greater than assets. The bank is insolvent.':s.loss===10000?'wipes out the owners’ entire stake.':'comes out of the owners’ stake.'),'The bank can pay everyone today. It owes the lender $10,000 and has no cash left.','Cash stays in the vault. A pause buys time, but families still have bills to pay.'][i];
}
buttons('#actions',strategy,ledger);$('#price').oninput=()=>ledger(1);ledger(0);
const policy=['Pause withdrawals','Check banks before reopening','Supply emergency cash'];
let plan=new Set();
function policyText(){
 all('#policies button').forEach((b,i)=>b.setAttribute('aria-pressed',plan.has(i)));
 $('#trade').innerHTML=plan.size?[...plan].sort().map(i=>'<p>'+['A pause stops the rush for now. Workers still need their pay.','A review can flag weak banks. Waiting for a license leaves customers unsure.','New cash helps banks pay depositors. Loans still have to be repaid.'][i]+'</p>').join(''):'<p>With no change, each bank must find cash on its own.</p>';
 $('#match').textContent='Your plan includes '+plan.size+' of the three measures. Washington used all three.';
}
buttons('#policies',policy,i=>{if(plan.has(i))plan.delete(i);else plan.add(i);policyText()});policyText();
$('#reveal').onclick=()=>{const el=$('#dates');el.hidden=!el.hidden;$('#reveal').setAttribute('aria-expanded',!el.hidden);$('#reveal').textContent=el.hidden?'Compare with March 1933 ↓':'Hide timeline ↑';if(!el.hidden)el.scrollIntoView({block:'nearest'})};
function law(i){
 mark('#docs',i);const key='act-'+(i+1),b=$('.document .scan');
 b.dataset.photo=key;b.setAttribute('aria-label','Enlarge '+(i?'signed':'first')+' page');b.firstChild.src='assets/'+key+'.jpg';b.firstChild.alt=photos[key];
 $('#lawtext').textContent=i?'Section 403 allows Federal Reserve Banks to lend against U.S. government obligations. Look below the text for the approval date and Roosevelt’s signature.':'Section 1 confirms emergency actions taken since March 4. Congress gave the president’s earlier moves legal backing three days after the holiday began.';
}
all('#docs button').forEach((b,i)=>b.onclick=()=>law(i));law(0);
const audio=$('#audio'),clips=[
 [2,'Where deposits go','He addresses an everyday mistake. A bank does more than store notes in a vault. Explaining loans gives listeners a reason to expect limited cash.'],
 [3,'Why people rushed','He describes a loss of confidence and the cost of selling quickly. What would a worker waiting for wages add to this account?'],
 [11,'If your bank opens late','He separates the reopening schedule from the health of a bank. That matters to a listener whose town has to wait.'],
 [19,'The limit of his promise','He admits there will be losses. He asks listeners to compare that outcome with what might have happened if officials had done nothing.'],
 [20,'A public duty','He turns confidence into something the audience can contribute. The appeal tells us what he wanted people to do. To see how they responded, we need records of deposits.']
];
const paragraphs=[...new Set(speech.map(x=>x.p))].map(p=>({t:speech.find(x=>x.p===p).t,s:speech.filter(x=>x.p===p).map(x=>x.s).join(' ')}));
let stopAt=Infinity,activeP=-1;
function listen(p,i=-1){
 mark('#tracks',i);stopAt=i<0?Infinity:paragraphs[p+1].t;
 audio.currentTime=paragraphs[p].t;
 $('#reading').textContent=i<0?'Playing from '+time(audio.currentTime)+' through the rest of the broadcast.':clips[i][2];
 audio.play().catch(()=>{$('#reading').textContent='Press play on the radio, or read the transcript below.'});
}
buttons('#tracks',clips.map(([p,name])=>'<span>▶ &nbsp;'+time(paragraphs[p].t)+'</span>'+name),i=>listen(clips[i][0],i));
paragraphs.forEach(({t,s},i)=>{
 const div=document.createElement('div'),p=document.createElement('p'),btn=document.createElement('button');
 p.textContent=s;btn.textContent=time(t);btn.setAttribute('aria-label','Play from '+time(t));btn.onclick=()=>listen(i);div.append(btn,p);$('#script').append(div);
});
function syncCaption(){
 if(audio.currentTime>=stopAt){audio.pause();stopAt=Infinity;mark('#tracks',-1);return}
 const cue=speech.filter(x=>x.t<=audio.currentTime+.06).pop();
 $('#caption').textContent=audio.currentTime===0&&audio.paused?'Press play for the complete broadcast, or choose a passage.':cue.s;
 if(activeP!==cue.p){activeP=cue.p;all('#script div').forEach((el,i)=>el.classList.toggle('active',i===activeP))}
 $('.dial').style.setProperty('--pct',(audio.currentTime/(audio.duration||784))*100+'%');
}
audio.addEventListener('ended',()=>{mark('#tracks',-1);stopAt=Infinity});audio.ontimeupdate=syncCaption;audio.onplay=syncCaption;syncCaption();
photos.table='Federal Reserve Bulletin, December 1937, p. 1209. Table 3 at upper right. Board of Governors, via FRASER.';
photos.insurance='FDIC, Annual Report for 1951, p. 3. Footnote 1 records the change in coverage during 1934. Digitized by FRASER.';
const sources=`
<p class="lead">Why did ordinary withdrawals become a threat to U.S. banks, and what made it safer to wait?</p>
<p>This exhibition is for students opening their first bank accounts. Follow the line from a household to the teller, then compare the experiment with the record. The cover passbook, stamp and bank drawing are illustrations. All amounts in the experiments are invented.</p>
<h4>01–05 · Counting distress</h4>
<p>Board of Governors of the Federal Reserve System. “Bank Suspensions, 1921–1936.” <i>Federal Reserve Bulletin</i> 23 (December 1937), 1204–24. Definition on 1204, qualifications on 1208–9, table 3 on 1209. <a href="assets/bulletin.pdf#page=6">Local table</a> · <a href="https://fraser.stlouisfed.org/files/docs/historical/banksusp/frbull_banksus_193712.pdf">FRASER</a>.</p>
<p>Richardson, Gary. <a href="https://www.federalreservehistory.org/essays/banking-panics-1930-31">“Banking Panics of 1930–31.”</a> Engemann, Kristie M. <a href="https://www.federalreservehistory.org/essays/banking-panics-1931-33">“Banking Panics of 1931–33.”</a> Federal Reserve History, 2013. Regional networks, the gold standard and state restrictions.</p>
<p>Calomiris, Charles W., and Joseph R. Mason. <a href="https://ideas.repec.org/p/nbr/nberwo/7919.html">“Causes of U.S. Bank Distress During the Depression.”</a> NBER Working Paper 7919, 2000. doi:10.3386/w7919. Bank finances and local economic conditions.</p>
<p>Richardson, Gary. <a href="https://ideas.repec.org/p/nbr/nberwo/12717.html">“Bank Distress during the Great Depression: The Illiquidity-Insolvency Debate Revisited.”</a> NBER Working Paper 12717, 2006. doi:10.3386/w12717. Causes recorded by bank officials and their timing.</p>
<p>Diamond, Douglas W., and Philip H. Dybvig. <a href="https://ideas.repec.org/a/ucp/jpolec/v91y1983i3p401-19.html">“Bank Runs, Deposit Insurance, and Liquidity.”</a> <i>Journal of Political Economy</i> 91, no. 3 (1983), 401–19. doi:10.1086/261155. A later theory of incentives. Our queue rules are a teaching device. <button data-help>Inspect the math</button>.</p>
<p>Ganzel, Bill. <a href="https://livinghistoryfarm.org/farming-in-the-1930s/making-money/bank-failures/">“Bank Failures.”</a> Wessels Living History Farm, 2003. Interview recollections of Birdie Farr and Louise Hastings Dougherty, used here for family experiences. National counts come from the Federal Reserve table.</p>
<h4>06–08 · Measures and promises</h4>
<p>U.S. Congress. Emergency Banking Act, March 9, 1933, 48 Stat. 1, esp. §§ 1–2, 203, 401–403. <a href="assets/act.pdf">Opening and signed pages</a> from GEC2110, Great Depression source 1.1. <a href="assets/law.pdf">Complete text</a> · <a href="https://www.govinfo.gov/content/pkg/STATUTE-48/pdf/STATUTE-48-Pg1.pdf">GovInfo</a>.</p>
<p>Jabaily, Robert. <a href="https://www.federalreservehistory.org/essays/bank-holiday-of-1933">“Bank Holiday of 1933.”</a> Federal Reserve History, 2013. Reopening and the return of deposits.</p>
<p>Roosevelt, Franklin D. <a href="https://www.fdrlibrary.org/utterancesfdr#afdr013">“Fireside Chat on Banking.”</a> Washington, DC, March 12, 1933. FDR Presidential Library, audio afdr013. <a href="assets/afdr013.mp3">Local recording</a>. Public-domain address, timed here using the <a href="https://commons.wikimedia.org/wiki/File:Fireside_Chat_1_On_the_Banking_Crisis_(March_12,_1933)_Franklin_Delano_Roosevelt.ogg">broadcast transcription</a> and checked against the <a href="https://millercenter.org/the-presidency/presidential-speeches/march-12-1933-fireside-chat-1-banking-crisis">Miller Center text</a>. Spoken wording varies from the written version.</p>
<p>Maues, Julia. <a href="https://www.federalreservehistory.org/essays/glass-steagall-act">“Banking Act of 1933 (Glass-Steagall).”</a> Federal Reserve History. Creation of the FDIC. Federal Deposit Insurance Corporation. <a href="https://archive.fdic.gov/view/fdic/374/fdic_374_DS1.pdf#page=23"><i>Annual Report, 1951</i></a>. Initial coverage and start date, p. 3, note 1. <a href="assets/insurance.jpg">Local page</a>.</p>
<h4>Images · Select a record to enlarge</h4>
<p>U.S. National Archives (NARA). <a href="https://unwritten-record.blogs.archives.gov/2014/10/29/black-tuesday-85-years-gone-by/">“Black Tuesday: 85 Years Gone By.”</a> 2014. Cover copy via <a href="https://commons.wikimedia.org/wiki/File:Bank_Run_on_American_Union_Bank.jpeg">Wikimedia Commons</a>. Inauguration image via the <a href="https://www.loc.gov/item/00650971/">Library of Congress</a>, ppmsc 02896.</p>
<div class="gallery">`+Object.entries(photos).slice(0,6).map(([k,v])=>'<button data-photo="'+k+'"><img alt="" src="assets/'+k+'.jpg">'+v+'</button>').join('')+'</div><p>Typefaces · Cormorant Garamond and DM Sans, SIL Open Font License. Source links open in a new tab.</p>';
const rules=`
<h4>The line · Chapter 3</h4><p>The fictional bank has 200 accounts of $500. Immediate requests go first. If you wait, you request $500 at 11 AM, after four rounds. The gold figure marks your arrival. A round shows requests made in the half hour ending at the time displayed. Your receipt below the bank shows how much you got. Leaving your deposit untouched means no request. Without a choice you observe. Your neighbors respond to each other, so you can compare your own choices against the same crowd.</p>
<p>Every other customer asks once for $500. Each round after the first brings two new customers, plus a fraction of the previous round’s new neighbors, rounded down. The cap is 199 neighbors.</p>
<table><thead><tr><th>Scenario</th><th>First</th><th>Fraction</th><th>Loan</th></tr></thead><tbody>`+scenarios.map(x=>'<tr><th>'+x[0]+'</th><td>'+x[1]+'</td><td>'+Math.round(x[2]*100)+'%</td><td>'+money(x[3])+'</td></tr>').join('')+`</tbody></table>
<p>Start with $20,000 cash plus any loan. Pay requests in order until cash runs out. A final customer can receive $250 and wait for the rest. Red figures include partially paid customers. The picture shows new arrivals. The dollar total carries all unpaid requests forward. Unpaid deposits stay on the books.</p>
<p>The loan adds an equal debt. No new deposits, repayments or sales occur before noon. The arrival rates are illustrative, chosen to isolate crowd effects and lending. They do not estimate any historical bank’s odds of failure.</p>
<h4>The manager · Chapter 5</h4>
<p>The manager starts a separate case. Each payment reduces cash and deposits equally. Sell just enough securities to raise $10,000, up to the $20,000 held. At 80¢ that means selling $12,500 and deducting $2,500 from the owners’ stake. Below 50¢ even selling everything leaves a gap.</p><p>Assets always equal deposits plus borrowing plus the owners’ stake. Dollar displays are rounded. Interest and later repayments are outside this exercise.</p>`;
const modal=$('#popup');
const exhibits=[
 {type:'Photograph',year:'1932',title:'What drew this crowd?',img:'union',caption:'Look above the doorway for the bank’s name. The archival caption identifies these people as depositors outside a closed bank. A photograph alone can’t tell us who tried to withdraw money before the doors shut.',credit:'U.S. National Archives · 306-NT-677-B-177.476C',link:'https://unwritten-record.blogs.archives.gov/2014/10/29/black-tuesday-85-years-gone-by/',action:'Read the archive captions'},
 {type:'Radio',year:'1933',title:'Where did the cash go?',clip:2,caption:'Roosevelt starts with a familiar image, the bank vault. Listen for the moment he moves from cash to loans. What would happen if every borrower had to repay the bank today?',credit:'Franklin D. Roosevelt · March 12, 1933 · FDR Library, afdr013'},
 {type:'Photograph',year:'1931',title:'What did a real run look like?',img:'another-bank',caption:'Police guarded the World Exchange Bank in New York on March 20. The archivists say a run had closed it that day. By the time of this photograph, only a few people stood at the entrance. Timing changes what a camera can capture.',credit:'U.S. National Archives · 306-NT-443-J-1',link:'https://unwritten-record.blogs.archives.gov/2014/10/29/black-tuesday-85-years-gone-by/',action:'Check the original caption'},
 {type:'Data',year:'1937',title:'Where did 9,096 come from?',img:'table',caption:'Find the Total column of Table 3. Add 1,350, 2,293, 1,453 and 4,000 for 1930–33. The special rules for 1933 matter. A bank that closed only for the holiday did not count as a suspension.',credit:'Federal Reserve Bulletin · December 1937 · p. 1209, table 3',link:'assets/bulletin.pdf#page=6',action:'Open the complete study'},
 {type:'Oral history',year:'Nebraska',title:'What did two families lose?',voice:true,caption:'Birdie Farr recalled the words of her father-in-law Jack after he lost his savings in Grand Island. Louise Dougherty remembered her father selling ranches to reopen his bank, only to see it fail again. The bank’s books would record neither family’s full experience.',credit:'Birdie Farr and Louise Hastings Dougherty · Wessels Living History Farm · Bill Ganzel, 2003',link:'https://livinghistoryfarm.org/farming-in-the-1930s/making-money/bank-failures/',action:'Read the interview accounts'},
 {type:'Signed act',year:'1933',title:'What did Roosevelt sign?',img:'act-2',caption:'Find the date by the signature at the bottom of the page. Congress acted on March 9, three days after the national holiday began. Section 1, on the opening page, confirmed actions already taken since March 4.',credit:'Emergency Banking Act · 48 Stat. 1 · GEC2110 facsimile 1.1',link:'assets/law.pdf',action:'Read the complete act'},
 {type:'Radio',year:'1933',title:'What couldn’t Roosevelt promise?',clip:19,caption:'Listen to his first sentence here. Roosevelt acknowledged that people could lose money. He then asked listeners to imagine what might happen if the government did nothing. Why make that comparison the night before reopening?',credit:'Franklin D. Roosevelt · March 12, 1933 · FDR Library, afdr013'},
 {type:'FDIC report',year:'1951',title:'Was it $2,500 or $5,000?',img:'insurance',caption:'The paragraph under the chart says $5,000. Footnote 1 gives the sequence. On January 1, 1934, the temporary plan covered up to $2,500 per depositor. The limit generally rose to $5,000 on July 1. Some mutual savings banks kept the lower limit.',credit:'Federal Deposit Insurance Corporation · Annual Report for 1951 · p. 3, note 1',link:'https://archive.fdic.gov/view/fdic/374/fdic_374_DS1.pdf#page=23',action:'Read the full report'}
];
function exhibitTile(index,compact=false){
 const item=exhibits[index],sound=item.clip!==undefined;
 const image=item.img?'<img src="assets/'+item.img+'.jpg" alt="">':sound?'<svg class="i"><use href="#headset"/></svg>':'<i>“</i>';
 const cue=sound?'Listen':item.voice?'Read':'View';
 return '<button class="exhibit'+(compact?' compact':'')+'" data-exhibit="'+index+'" aria-haspopup="dialog"><span class="tileImage">'+image+'</span><span class="tileCopy"><small>'+(compact?'Source · ':'')+item.type+' · '+item.year+'</small><strong>'+item.title+'</strong></span><span class="tileAction">'+cue+' →</span></button>';
}
all('[data-pick]').forEach(el=>el.innerHTML=exhibitTile(+el.dataset.pick,true));
const archiveHead='<div class="shelfTop"><p>Pick a record to explore.</p><button class="under" data-refs>Full references ↓</button></div>';
const archive=archiveHead+'<div class="shelf">'+exhibits.map((x,i)=>exhibitTile(i)).join('')+'</div><div id="bibliography"><h3>References & credits</h3>'+sources+'</div>';
let modalState=null;
const trail=[];
function stopClip(){
 const a=$('#snippet');
 if(a){a.ontimeupdate=null;a.onplay=null;a.onpause=null;a.pause()}
}
function show(title,html,large=false){
 if(timer)pause();
 if(!audio.paused)audio.pause();
 stopClip();
 $('#modalTitle').textContent=title;$('#body').innerHTML=html;modal.classList.toggle('large',large);
 all('#body a').forEach(a=>{a.target='_blank';a.rel='noopener'});
 if(!modal.open)modal.showModal();modal.scrollTop=0;$('#close').focus({preventScroll:true});
}
function audioClip(item){
 const a=$('#snippet'),start=paragraphs[item.clip].t,finish=paragraphs[item.clip+1].t,duration=finish-start;
 const play=$('#clipPlay'),meter=$('#clipTime'),bar=$('#clipBar');
 function tick(){
  const t=Math.max(0,Math.min(duration,a.currentTime-start));
  meter.textContent=time(t)+' / '+time(duration);
  bar.value=t/duration;
  if(a.currentTime>=finish){a.pause();play.textContent='↺ Replay clip'}
 }
 play.onclick=()=>{
  if(!a.paused){a.pause();return}
  if(a.currentTime<start||a.currentTime>=finish)a.currentTime=start;
  a.play().catch(()=>{if(a.isConnected)play.textContent='Retry playback'});
 };
 a.onplay=()=>{play.textContent='Ⅱ Pause'};
 a.onpause=()=>{play.textContent=a.currentTime>=finish?'↺ Replay clip':'▶ Resume'};
 a.ontimeupdate=tick;
 tick();
}
function inspect(i,back){
 const e=exhibits[i],clip=e.clip!==undefined;
 let media;
 if(e.img)media='<button class="scan artifact" data-photo="'+e.img+'" aria-label="Enlarge source image"><img src="assets/'+e.img+'.jpg" alt="'+photos[e.img]+'"><span>＋ Enlarge</span></button>';
 else if(e.voice)media='<blockquote>“Standing there crying isn’t going to help.”<cite>Jack Farr, as remembered by Birdie Farr</cite></blockquote>';
 else media='<div class="sample"><audio id="snippet" preload="metadata" src="assets/afdr013.mp3"></audio><div class="flex"><button id="clipPlay">▶ Play clip</button><progress id="clipBar" max="1" value="0" aria-label="Audio excerpt"></progress><span id="clipTime"></span></div><p>'+paragraphs[e.clip].s+'</p></div>';
 show(e.title,back+'<p class="label imprint">'+e.type+' &nbsp; · &nbsp; '+e.year+(clip?' &nbsp; · &nbsp; '+time(paragraphs[e.clip].t):'')+'</p>'+media+'<p class="sourceComment">'+e.caption+'</p><p class="note">'+e.credit+'</p><div class="flex sourceLinks">'+(clip?'<a class="under" href="assets/afdr013.mp3" download>Full recording ↓</a>':'<a class="under" href="'+e.link+'">'+e.action+' ↗</a>')+'<button data-src>Browse all sources</button></div>');
 if(clip)audioClip(e);
}
function displayDialog(state,remember=true){
 if(remember&&modal.open&&modalState){
   trail.push({...modalState,scroll:modal.scrollTop,focus:all('#body button').indexOf(document.activeElement)});
 }
 modalState=state;
 const back=trail.length?'<button data-back>← '+(trail.at(-1).kind==='archive'?'Sources':'Back to record')+'</button>':'';
 if(state.kind==='archive')show('Explore the sources',archive);
 if(state.kind==='model')show('Inside the model',back+rules);
 if(state.kind==='item')inspect(state.index,back);
 if(state.kind==='image'){
   const k=state.key;
   show('Archive viewer',back+'<p>'+photos[k]+'</p><button id="zoom" aria-pressed="false">＋ Zoom in</button><div class="zoomview" tabindex="0"><img src="assets/'+k+'.jpg" alt="'+photos[k]+'"></div>',true);
 }
 if(state.scroll!==undefined){
  modal.scrollTop=state.scroll;
  all('#body button')[state.focus]?.focus({preventScroll:true});
 }
}
document.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return;
 if(b.hasAttribute('data-src')||b.hasAttribute('data-refs')){
  trail.length=0;displayDialog({kind:'archive'},false);
  if(b.hasAttribute('data-refs')){
   const refs=$('#bibliography');refs.tabIndex=-1;refs.focus({preventScroll:true});
   modal.scrollTop+=refs.getBoundingClientRect().top-$('.head').getBoundingClientRect().bottom-16;
  }
 }
 if(b.hasAttribute('data-back')&&trail.length)displayDialog(trail.pop(),false);
 if(b.hasAttribute('data-help'))displayDialog({kind:'model'});
 if(b.dataset.exhibit!==undefined)displayDialog({kind:'item',index:+b.dataset.exhibit});
 if(b.dataset.photo)displayDialog({kind:'image',key:b.dataset.photo});
 if(b.id==='zoom'){
  const el=$('.zoomview'),z=el.classList.toggle('zoomed');
  b.textContent=z?'− Fit image':'＋ Zoom in';b.setAttribute('aria-pressed',z);
  const [x,y]=({table:[.627,.388],insurance:[.445,.858],'act-2':[.3,.84]})[modalState.key]||[.5,.5];
  el.scrollLeft=z?el.scrollWidth*x-el.clientWidth/2:0;
  el.scrollTop=z?el.scrollHeight*y-el.clientHeight/2:0;
 }
});
$('#close').onclick=()=>modal.close();
modal.onclose=()=>{stopClip();modalState=null;trail.length=0};
function reflect(){
 const actions=['asked for all $500','asked for half','left all $500 in the bank','waited for news'];
 $('#reflection').textContent=first<0||last<0?'Think back to that line outside the bank. You had $20 in your pocket and rent was due on Monday.':
 first===last?'Both times, you '+actions[first]+'. What changed was how much of your savings you stood to lose.':
 'In March 1933, you '+actions[first]+'. With insurance in January 1934, you '+actions[last]+'.';
}
$('#again').onclick=()=>{
 seat=first=last=-1;decisions();explain(0);$('#ask').value=45;slider();mode=1;restart(true);year(4);$('#price').value=80;ledger(0);plan.clear();policyText();law(0);if(!$('#dates').hidden)$('#reveal').click();
 audio.pause();stopAt=Infinity;audio.currentTime=0;$('#script').scrollTop=0;$('#trans').open=false;mark('#tracks',-1);$('#reading').textContent='';syncCaption();location.hash='home';
};

// Keep the chapters mounted so drawings, account choices and audio position survive page turns.
const pages=[$('#home'),...panels,$('#epilogue')],bookTitle=document.title;
let current=0;
if ('scrollRestoration' in history) history.scrollRestoration='manual';
const tickBar=$('#ticks');
panels.forEach(()=>tickBar.append(document.createElement('i')));
function turn(focus=true){
 const index=Math.max(0,pages.findIndex(page=>page.id===location.hash.slice(1)));
 const page=pages[index],heading=page.querySelector('h1,h2');
 if(modal.open)modal.close();
 if(timer&&page.id!=='run')pause();
 if(!audio.paused&&page.id!=='radio')audio.pause();
 menu(false);
 current=index;
 pages.forEach(p=>{p.hidden=p!==page});
 const chapter=index!==0,ending=page.id==='epilogue';
 if(ending)reflect();
 document.documentElement.classList.toggle('finished',ending);
 document.documentElement.classList.toggle('reading',chapter);
 $('#pager').hidden=!chapter||ending;
 $('footer').hidden=chapter;
 $('#progress').style.width=(Math.min(1,index/panels.length)*100)+'%';
 document.title=ending?'Epilogue | The Day the Banks Closed':chapter?two(index)+' · '+titles[index-1]+' | The Day the Banks Closed':bookTitle;
 all('#contents a').forEach((a,i)=>a.setAttribute('aria-current',i+1===index?'page':'false'));
 $('.skip').href=chapter?'#'+page.id:'#choice';
 $('.skip').textContent=chapter?'Skip to chapter content':'Skip to the first decision';
 if(chapter){
   const prev=pages[index-1],next=pages[index+1]||pages[0];
   const prevTitle=index===1?'Cover':titles[index-2],nextTitle=next===pages[0]?'Cover':index===panels.length?'Epilogue':titles[index];
   for(const [id,destination,label,short] of [['#previous',prev,prevTitle,'Previous'],['#forward',next,nextTitle,'Next']]){
     const link=$(id);
     link.href='#'+destination.id;
     link.querySelector('span').textContent=label;
     link.dataset.short=['Cover','Epilogue'].includes(label)?label:short;
     link.setAttribute('aria-label',label==='Cover'?'Back to cover':short+' chapter, '+label);
   }
   $('#count').textContent=ending?'The End':two(index)+' / '+two(panels.length);
   all('#ticks i').forEach((el,i)=>el.classList.toggle('filled',i<index));
 }
 if(focus){heading.tabIndex=-1;heading.focus({preventScroll:true})}
 window.scrollTo({top:0,behavior:'instant'});
}
addEventListener('hashchange',()=>turn());
document.addEventListener('click',e=>{
 const a=e.target.closest('a[href^="#"]');
 if(!a||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||e.button!==0)return;
 if(a.hash==='#'+pages[current].id){e.preventDefault();turn()}
});
document.addEventListener('keydown',e=>{
 if(e.defaultPrevented||e.repeat||e.ctrlKey||e.altKey||e.metaKey||e.shiftKey||
    modal.open||!$('#contents').hidden||e.target.closest('input,select,textarea,audio,video,summary,[contenteditable],#script'))return;
 const direction=e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0;
 if(!direction||!pages[current+direction]||!window.getSelection().isCollapsed)return;
 e.preventDefault();
 location.hash=pages[current+direction].id;
});
turn(false);

const more=$('#more');
function checkMore(){
 const remaining=!$('#pager').hidden&&current&&pages[current].querySelector('.wrap').getBoundingClientRect().bottom-$('#pager').getBoundingClientRect().top;
 more.hidden=remaining<6;
 tickBar.hidden=!more.hidden;
}
more.onclick=()=>window.scrollBy({top:Math.max(120,$('#pager').getBoundingClientRect().top-$('header').offsetHeight-64),behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
addEventListener('scroll',checkMore,{passive:true});
addEventListener('resize',checkMore);
addEventListener('hashchange',checkMore);
new ResizeObserver(checkMore).observe($('main'));
checkMore();
