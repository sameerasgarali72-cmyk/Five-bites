
function renderMenu(){
 document.getElementById("menuGrid").innerHTML=MENU.map((x,i)=>`
 <article class="menu-card">
  <div>
   <div class="menu-icon">${x.icon}</div>
   <h3>${x.name}</h3>
   <small>${x.note}</small>
  </div>
  <div class="menu-bottom">
   <span class="menu-price">${x.price===null?"Custom":money(x.price)}</span>
   <button class="add-menu-item" data-index="${i}">+ Add to bill</button>
  </div>
 </article>`).join("");

 document.querySelectorAll(".add-menu-item").forEach(btn=>{
  btn.addEventListener("click",()=>{
   const item=MENU[Number(btn.dataset.index)];
   document.getElementById("expenseTitle").value=item.name;
   document.getElementById("expenseAmount").value=item.price??"";
   document.getElementById("expenseAmount").focus();
   toast(item.price===null?"Price enter karo!":"Item selected!");
  });
 });
}
