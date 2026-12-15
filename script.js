
function renderMenu(){
 document.getElementById("menuGrid").innerHTML=MENU.map(x=>`
 <article class="menu-card">
  <div>
   <div class="menu-icon">${x.icon}</div>
   <h3>${x.name}</h3>
   <small>${x.note}</small>
  </div>
  <div class="menu-bottom">
   <span class="menu-price">${x.price===null?"Custom":money(x.price)}</span>
   <small>${x.price===null?"Add actual price":"Fixed price"}</small>
  </div>
 </article>`).join("");
}
