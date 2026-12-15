
const MEMBERS = ["Nadim", "Maaz", "Mahesh", "Faiz", "Farhan"];
const STORAGE_KEY = "fiveBitesDataV1";

const MENU = [
  {name:"Chai",price:12,icon:"☕",note:"₹12 per cup"},
  {name:"Medu Vada",price:35,icon:"🍩",note:"₹35 per plate"},
  {name:"Vada Pav",price:null,icon:"🍔",note:"Enter shop price"},
  {name:"Water Bottle",price:null,icon:"🥤",note:"Enter shop price"},
  {name:"Other Food",price:null,icon:"🍽️",note:"Add anything you eat"}
];

function freshData(){
  return {
    cycle:1,
    remaining:[...MEMBERS],
    treats:[],
    expenses:[]
  };
}

function loadData(){
  try{
    const saved=JSON.parse(localStorage.getItem(STORAGE_KEY));
    if(!saved) return freshData();

    const data={
      cycle:Number(saved.cycle)||1,
      remaining:Array.isArray(saved.remaining)
        ? saved.remaining.filter(n=>MEMBERS.includes(n))
        : [...MEMBERS],
      treats:Array.isArray(saved.treats)?saved.treats:[],
      expenses:Array.isArray(saved.expenses)?saved.expenses:[]
    };

    data.expenses=data.expenses.map(x=>{
      const amount=Number(x.amount)||0;
      let participants=Array.isArray(x.participants)
        ? x.participants.filter(n=>MEMBERS.includes(n))
        : MEMBERS.slice(0,Math.max(1,Math.min(5,Number(x.split)||5)));

      if(!participants.length) participants=[...MEMBERS];

      return {
        payer:MEMBERS.includes(x.payer)?x.payer:MEMBERS[0],
        title:String(x.title||"Expense"),
        amount,
        participants,
        date:x.date||new Date().toISOString()
      };
    });

    return data;
  }catch(error){
    return freshData();
  }
}

let data=loadData();

const money=n=>"₹"+Number(n||0).toLocaleString("en-IN",{
  minimumFractionDigits:0,
  maximumFractionDigits:2
});

const dateLabel=s=>{
  const d=new Date(s);
  return Number.isNaN(d.getTime())?"":d.toLocaleString("en-IN",{
    day:"2-digit",
    month:"short",
    hour:"2-digit",
    minute:"2-digit"
  });
};

function save(){
  localStorage.setItem(STORAGE_KEY,JSON.stringify(data));
  render();
}

function toast(message){
  const el=document.getElementById("toast");
  el.textContent=message;
  el.classList.add("show");
  clearTimeout(toast.timer);
  toast.timer=setTimeout(()=>el.classList.remove("show"),2300);
}

function safe(value){
  return String(value).replace(/[&<>"']/g,char=>({
    "&":"&amp;",
    "<":"&lt;",
    ">":"&gt;",
    '"':"&quot;",
    "'":"&#39;"
  })[char]);
}

function renderCrew(){
  document.getElementById("crewGrid").innerHTML=MEMBERS.map(name=>`
    <div class="crew-card">
      <div class="avatar">${name[0]}</div>
      <strong>${name}</strong>
      <small>${name==="Nadim"?"ADMIN":"CREW MEMBER"}</small>
    </div>
  `).join("");

  document.getElementById("payer").innerHTML=MEMBERS.map(name=>
    `<option value="${name}">${name}</option>`
  ).join("");

  document.getElementById("participantList").innerHTML=MEMBERS.map(name=>`
    <label class="participant-option">
      <input type="checkbox" name="participant" value="${name}" checked>
      <span>${name}</span>
    </label>
  `).join("");
}

function renderMenu(){
  document.getElementById("menuGrid").innerHTML=MENU.map((item,index)=>`
    <article class="menu-card">
      <div>
        <div class="menu-icon">${item.icon}</div>
        <h3>${item.name}</h3>
        <small>${item.note}</small>
      </div>
      <div class="menu-bottom">
        <span class="menu-price">${item.price===null?"Custom":money(item.price)}</span>
        <button class="add-menu-item" data-index="${index}" type="button">+ ADD TO BILL</button>
      </div>
    </article>
  `).join("");

  document.querySelectorAll(".add-menu-item").forEach(button=>{
    button.addEventListener("click",()=>{
      const item=MENU[Number(button.dataset.index)];
      document.getElementById("expenseTitle").value=item.name;
      document.getElementById("expenseAmount").value=
        item.price===null?"":item.price;

      document.getElementById("expenseAmount").focus();
      document.getElementById("expenses").scrollIntoView({behavior:"smooth"});

      toast(item.price===null?"Enter the actual price.":"Item and price added to the form.");
    });
  });
}

function drawTreat(){
  if(data.remaining.length===0){
    data.cycle++;
    data.remaining=[...MEMBERS];
  }

  const index=Math.floor(Math.random()*data.remaining.length);
  const winner=data.remaining.splice(index,1)[0];

  data.treats.unshift({
    name:winner,
    cycle:data.cycle,
    date:new Date().toISOString()
  });

  save();

  document.getElementById("drawResult").textContent=winner.toUpperCase()+"!";
  document.getElementById("drawInfo").textContent=
    winner+" is today's treat person. Their turn has been recorded.";

  toast(winner+" picked for the treat!");
}

function addExpense(event){
  event.preventDefault();

  const payer=document.getElementById("payer").value;
  const title=document.getElementById("expenseTitle").value.trim();
  const amount=Number(document.getElementById("expenseAmount").value);

  const participants=[
    ...document.querySelectorAll('input[name="participant"]:checked')
  ].map(input=>input.value);

  if(!title){
    toast("Enter the item name.");
    return;
  }

  if(!Number.isFinite(amount)||amount<=0){
    toast("Enter a valid amount.");
    return;
  }

  if(!participants.length){
    toast("Select at least one friend.");
    return;
  }

  data.expenses.unshift({
    payer,
    title,
    amount:Math.round(amount*100)/100,
    participants,
    date:new Date().toISOString()
  });

  document.getElementById("expenseForm").reset();

  document.querySelectorAll('input[name="participant"]').forEach(input=>{
    input.checked=true;
  });

  save();
  toast("Expense saved successfully!");
}

function calculateAccounts(){
  const paid=Object.fromEntries(MEMBERS.map(n=>[n,0]));
  const share=Object.fromEntries(MEMBERS.map(n=>[n,0]));

  data.expenses.forEach(expense=>{
    paid[expense.payer]+=expense.amount;

    const participants=expense.participants||MEMBERS.slice(0,expense.split||5);
    if(!participants.length) return;

    const perPerson=expense.amount/participants.length;

    participants.forEach(name=>{
      if(MEMBERS.includes(name)) share[name]+=perPerson;
    });
  });

  const balance=Object.fromEntries(MEMBERS.map(name=>[
    name,paid[name]-share[name]
  ]));

  return {paid,share,balance};
}

function calculateTransfers(balance){
  const creditors=[];
  const debtors=[];

  MEMBERS.forEach(name=>{
    const amount=Math.round(balance[name]*100);

    if(amount>0) creditors.push({name,amount});
    if(amount<0) debtors.push({name,amount:-amount});
  });

  const transfers=[];
  let i=0,j=0;

  while(i<debtors.length&&j<creditors.length){
    const amount=Math.min(debtors[i].amount,creditors[j].amount);

    if(amount>0){
      transfers.push({
        from:debtors[i].name,
        to:creditors[j].name,
        amount:amount/100
      });
    }

    debtors[i].amount-=amount;
    creditors[j].amount-=amount;

    if(debtors[i].amount===0)i++;
    if(creditors[j].amount===0)j++;
  }

  return transfers;
}

function renderSettlement(accounts){
  const total=data.expenses.reduce((sum,x)=>sum+x.amount,0);
  const container=document.getElementById("settlement");

  container.innerHTML=MEMBERS.map(name=>{
    const balance=accounts.balance[name];
    const positive=balance>=0;

    return `
      <div class="settlement-person">
        <span>
          <strong>${name}</strong>
          <small>Paid: ${money(accounts.paid[name])} · Share: ${money(accounts.share[name])}</small>
        </span>
        <strong class="${positive?"positive":"negative"}">
          ${positive?"+":"-"}${money(Math.abs(balance))}
        </strong>
      </div>
    `;
  }).join("");

  const transfers=calculateTransfers(accounts.balance);
  const transferBox=document.getElementById("transferList");

  transferBox.innerHTML=`
    <h4>WHO PAYS WHOM?</h4>
    ${transfers.length
      ?transfers.map(t=>`
        <div class="transfer-row">
          <strong>${t.from}</strong> pays
          <strong>${t.to}</strong>
          <b>${money(t.amount)}</b>
        </div>
      `).join("")
      :'<p class="empty">Everyone is settled. No payment pending!</p>'
    }
    <p class="small-note">Total group expenses: ${money(total)}</p>
  `;
}

function renderExpenses(accounts){
  const total=data.expenses.reduce((sum,x)=>sum+x.amount,0);
  document.getElementById("totalSpend").textContent=money(total);

  document.getElementById("memberBalances").innerHTML=MEMBERS.map(name=>`
    <div class="balance-row">
      <span>${name}</span>
      <b>${money(accounts.paid[name])}</b>
    </div>
  `).join("");

  document.getElementById("expenseList").innerHTML=data.expenses.length
    ?data.expenses.map((x,index)=>`
      <div class="expense-row">
        <div>
          <strong>${safe(x.title)}</strong>
          <small>Paid by ${safe(x.payer)} · Shared by ${x.participants.length}: ${x.participants.map(safe).join(", ")}</small>
          <small>${dateLabel(x.date)} · Each share: ${money(x.amount/x.participants.length)}</small>
        </div>
        <b>
          ${money(x.amount)}
          <button class="text-button delete-expense" data-index="${index}" type="button" aria-label="Delete expense">×</button>
        </b>
      </div>
    `).join("")
    :'<p class="empty">No expenses added yet.</p>';

  document.querySelectorAll(".delete-expense").forEach(button=>{
    button.addEventListener("click",()=>{
      const index=Number(button.dataset.index);
      if(!confirm("Delete this expense?"))return;
      data.expenses.splice(index,1);
      save();
      toast("Expense deleted.");
    });
  });
}

function renderHistory(){
  document.getElementById("treatHistory").innerHTML=data.treats.length
    ?data.treats.map(t=>`
      <div class="history-row">
        <span><strong>${safe(t.name)}</strong><small> · Cycle ${t.cycle}</small></span>
        <small>${dateLabel(t.date)}</small>
      </div>
    `).join("")
    :'<p class="empty">No draws yet. Make the first one!</p>';

  const counts=Object.fromEntries(MEMBERS.map(n=>[n,0]));
  data.treats.forEach(t=>{
    if(counts[t.name]!==undefined)counts[t.name]++;
  });

  const total=data.expenses.reduce((sum,x)=>sum+x.amount,0);

  document.getElementById("quickStats").innerHTML=`
    <div class="balance-row"><span>Total expenses</span><b>${money(total)}</b></div>
    <div class="balance-row"><span>Expense records</span><b>${data.expenses.length}</b></div>
    <div class="balance-row"><span>Treat draws</span><b>${data.treats.length}</b></div>
    ${MEMBERS.map(n=>`
      <div class="balance-row"><span>${n} · treat turns</span><b>${counts[n]}</b></div>
    `).join("")}
  `;
}

function render(){
  document.getElementById("cycleInfo").textContent=
    `Cycle ${data.cycle} · ${data.remaining.length} names remaining`;

  const accounts=calculateAccounts();
  renderExpenses(accounts);
  renderSettlement(accounts);
  renderHistory();
}

document.getElementById("drawBtn").addEventListener("click",drawTreat);
document.getElementById("expenseForm").addEventListener("submit",addExpense);

document.getElementById("selectAllMembers").addEventListener("click",()=>{
  document.querySelectorAll('input[name="participant"]').forEach(input=>{
    input.checked=true;
  });
});

document.getElementById("clearExpenses").addEventListener("click",()=>{
  if(!data.expenses.length){
    toast("There are no expenses to clear.");
    return;
  }

  if(confirm("Delete all expenses saved on this device?")){
    data.expenses=[];
    save();
    toast("All expenses cleared.");
  }
});

document.getElementById("menuToggle").addEventListener("click",()=>{
  document.getElementById("mainNav").classList.toggle("open");
});

document.querySelectorAll("#mainNav a").forEach(link=>{
  link.addEventListener("click",()=>{
    document.getElementById("mainNav").classList.remove("open");
  });
});

renderCrew();
renderMenu();
render();
