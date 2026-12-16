// All amounts in the experiments are fictional dollars.
const scenarios=[
 ['Quiet morning',2,0,0,'Two customers arrive every half hour. Nobody follows the line.'],
 ['A rumor',6,.9,0,'Six people hear a rumor. Later arrivals react to the previous crowd.'],
 ['Nearby failure',14,.75,0,'Fourteen people see a nearby bank close. A long line draws more people.'],
 ['Emergency loan',14,.75,20000,'Replay the nearby failure with an extra $20,000 loan. Demand stays identical.']
];
function simulate(mode,choice,n){
 const [,first,factor,loan]=scenarios[mode];
 let prev=0,total=0,arrivals=0,before=0,ahead=0;
 const own=[500,250,0,500][choice]||0,entry=choice===3?5:1;
 for(let i=1;i<=n;i++){
   arrivals=Math.min(199-total,i===1?first:2+Math.floor(prev*factor));
   if(i===entry)ahead=total;before=total;total+=arrivals;prev=arrivals;
 }
 const funds=20000+loan,requested=total*500+(n>=entry?own:0),paid=Math.min(funds,requested);
 const received=n>=entry?Math.min(own,Math.max(0,funds-ahead*500)):0;
 const served=Math.min(arrivals,Math.max(0,Math.floor((funds-(n>=entry?own:0))/500)-before));
 return {loan,own,entry,received,arrivals,total,requested,paid,cash:funds-paid,waiting:requested-paid,served,deposits:100000-paid};
}
const strategy=['Pay from cash only','Sell securities','Borrow $10,000','Suspend all payments'];
function manage(action,price){
 const sold=action===1?Math.min(20000,1000000/price):0;
 const proceeds=sold*price/100,loan=action===2?10000:0;
 const available=10000+proceeds+loan,paid=action===3?0:Math.min(20000,available);
 const cash=available-paid,securities=20000-sold,loss=sold-proceeds,equity=10000-loss;
 return {sold,proceeds,loss,paid,unpaid:20000-paid,lines:[cash,70000,securities,cash+70000+securities,90000-paid,loan,equity,90000-paid+loan+equity]};
}
if(typeof module!='undefined')module.exports={simulate,manage};
