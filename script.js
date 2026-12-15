
const MEMBERS=["Nadim","Maaz","Mahesh","Faiz","Farhan"];
const MENU=[
{name:"Medu Vada",price:25,icon:"🍩",note:"Crispy break-time favourite"},
{name:"Chai",price:10,icon:"☕",note:"The essential cup"},
{name:"Idli",price:30,icon:"🥣",note:"Soft and filling"},
{name:"Samosa",price:15,icon:"🥟",note:"A classic snack"},
{name:"Coffee",price:20,icon:"☕",note:"For the caffeine crew"},
{name:"Cold Drink",price:30,icon:"🥤",note:"Something chilled"}
];
const KEY="fiveBitesDataV1";
const fresh=()=>({cycle:1,remaining:[...MEMBERS],treats:[],expenses:[]});

function load(){
 try{
  const x=JSON.parse(localStorage.getItem(KEY));
  if(x&&Array.isArray(x.remaining)&&Array.isArray(x.treats)&&Array.isArray(x.expenses))return x;
 }catch(e){}
 return fresh();
}
let data=load();
const money=n=>"₹"+Number(n).toLocaleString("en-IN",{maximumFractionDigits:2});
const dateLabel=s=>new Date(s).toLocaleString("en-IN",{day:"2-digit",month:"short",hour:"2-digit",minute:"2-digit"});

function toast(s){
 const e=document.getElementById("toast");
 e.textContent=s;e.classList.add("show");
 setTimeout(()=>e.classList.remove("show"),2200);
}
function save(){localStorage.setItem(KEY,JSON.stringify(data));render()}

function renderCrew(){
 document.getElementById("crewGrid").innerHTML=MEMBERS.map(n=>`<div class="crew-card"><div class="avatar">${n[0]}</div><strong>${n}</strong><small>${n==="Nadim"?"ADMIN":"CREW MEMBER"}</small></div>`).join("");
 document.getElementById("payer").innerHTML=MEMBERS.map(n=>`<option>${n}</option>`).join("");
}
function renderMenu(){
 document.getElementById("menuGrid").innerHTML=MENU.map(x=>`<article class="menu-card"><div><div class="menu-icon">${x.icon}</div><h3>${x.name}</h3><small>${x.note}</small></div><div class="menu-bottom"><span class="menu-price">${money(x.price)}</span><small>sample price</small></div></article>`).join("");
}
function draw(){
 if(!data.remaining.length){data.cycle++;data.remaining=[...MEMBERS]}
 const i=Math.floor(Math.random()*data.remaining.length);
 const [winner]=data.remaining.splice(i,1);
 data.treats.unshift({name:winner,cycle:data.cycle,date:new Date().toISOString()});
 save();
 document.getElementById("drawResult").textContent=winner.toUpperCase()+"!";
 document.getElementById("drawInfo").textContent=winner+" is today's treat person. Their turn has been added to the history.";
 toast(winner+" picked for the treat!");
}
function addExpense(e){
 e.preventDefault();
 const payer=document.getElementById("payer").value;
 const title=document.getElementById("expenseTitle").value.trim();
 const amount=Number(document.getElementById("expenseAmount").value);
 const split=Number(document.getElementById("splitCount").value);
 if(!title||!Number.isFinite(amount)||amount<=0){toast("Enter a valid expense.");return}
 data.expenses.unshift({payer,title,amount,split,date:new Date().toISOString()});
 document.getElementById("expenseForm").reset();
 save();toast("Expense saved on this device.");
}
function safe(s){
 return s.replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))
}
function render(){
 const remaining=data.remaining.length;
 document.getElementById("cycleInfo").textContent=`Cycle ${data.cycle} · ${remaining} names remaining`;
 document.getElementById("treatHistory").innerHTML=data.treats.length?data.treats.map(t=>`<div class="history-row"><span><b>${t.name}</b><small> · Cycle ${t.cycle}</small></span><small>${dateLabel(t.date)}</small></div>`).join(""):'<p class="empty">No draws yet. Make the first one!</p>';
 const total=data.expenses.reduce((s,x)=>s+x.amount,0);
 document.getElementById("totalSpend").textContent=money(total);
 const paid=Object.fromEntries(MEMBERS.map(n=>[n,0]));
 data.expenses.forEach(x=>paid[x.payer]+=x.amount);
 document.getElementById("memberBalances").innerHTML=MEMBERS.map(n=>`<div class="balance-row"><span>${n} <small class="muted">· paid</small></span><b>${money(paid[n])}</b></div>`).join("");
 document.getElementById("expenseList").innerHTML=data.expenses.length?data.expenses.map((x,i)=>`<div class="expense-row"><div><strong>${safe(x.title)}</strong><small>Paid by ${x.payer} · split among ${x.split} · ${dateLabel(x.date)}</small><small>Share per person: ${money(x.amount/x.split)}</small></div><b>${money(x.amount)} <button class="text-button delete-expense" data-index="${i}">×</button></b></div>`).join(""):'<p class="empty">No expenses added yet.</p>';
 document.querySelectorAll(".delete-expense").forEach(b=>b.addEventListener("click",()=>{
  data.expenses.splice(Number(b.dataset.index),1);save();toast("Expense deleted.")
 }));
 const counts=Object.fromEntries(MEMBERS.map(n=>[n,0]));
 data.treats.forEach(t=>counts[t.name]++);
 document.getElementById("quickStats").innerHTML=`<div class="balance-row"><span>Total expenses</span><b>${money(total)}</b></div><div class="balance-row"><span>Expense records</span><b>${data.expenses.length}</b></div><div class="balance-row"><span>Treat draws</span><b>${data.treats.length}</b></div>${MEMBERS.map(n=>`<div class="balance-row"><span>${n} · treat turns</span><b>${counts[n]}</b></div>`).join("")}`;
}
document.getElementById("drawBtn").addEventListener("click",draw);
document.getElementById("expenseForm").addEventListener("submit",addExpense);
document.getElementById("clearExpenses").addEventListener("click",()=>{
 if(data.expenses.length&&confirm("Delete all expenses saved on this device?")){
  data.expenses=[];save();toast("Expenses cleared.")
 }
});
document.getElementById("menuToggle").addEventListener("click",()=>document.getElementById("mainNav").classList.toggle("open"));
document.querySelectorAll("#mainNav a").forEach(a=>a.addEventListener("click",()=>document.getElementById("mainNav").classList.remove("open")));
renderCrew();renderMenu();render();
   
