
function renderSettlement(){
 const total=data.expenses.reduce((s,x)=>s+x.amount,0);
 const paid=Object.fromEntries(MEMBERS.map(n=>[n,0]));
 const share=Object.fromEntries(MEMBERS.map(n=>[n,0]));

 data.expenses.forEach(x=>{
  paid[x.payer]+=x.amount;
  const perPerson=x.amount/x.split;
  MEMBERS.slice(0,x.split).forEach(n=>share[n]+=perPerson);
 });

 document.getElementById("settlement").innerHTML=`
 <h3>Friends Settlement</h3>
 <p>Total Bill: <b>${money(total)}</b></p>
 ${MEMBERS.map(n=>{
  const balance=paid[n]-share[n];
  return `<div class="balance-row">
   <span><b>${n}</b><br>
   <small>Paid: ${money(paid[n])} · Share: ${money(share[n])}</small></span>
   <b>${balance>=0?"+":"-"}${money(Math.abs(balance))}</b>
  </div>`;
 }).join("")}
 `;
}
