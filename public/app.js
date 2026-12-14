import { catalogueEditor, photoData } from './catalogue-editor.js';
import { telescopicIntro, orderConfirmation, productConfirmation } from './moments.js';
const root=document.querySelector('#app'), notice=document.querySelector('#toast');
let data,company,page='catalog',cart={},key=crypto.randomUUID();
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const money=v=>v==null?'':Number(v).toLocaleString('it-IT',{style:'currency',currency:'EUR'});
function msg(s){notice.textContent=s;clearTimeout(msg.timer);msg.timer=setTimeout(()=>notice.textContent='',5500)}
async function api(action,body){const r=await fetch('/api/portal?action='+action,body?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)}:{});const j=await r.json();if(!r.ok)throw Error(j.error);return j}
async function refresh(draw=true){const initial=!data;data=await api('session');if(initial&&data.catalogManager)page='admin';company=data.companies.find(c=>c.id===company?.id)||data.companies[0];rememberBrand(data.catalogManager?{raia:true}:company&&{slug:company.slug,name:company.name,logo:company.logo_url});if(draw)render()}
function login(){document.body.className='signed-out';root.innerHTML='<form class="login" id="login"><div class="login-welcome"><img src="/raia.png" alt="RAIA"><h1>Login Dedicato al tuo Catalogo</h1><p>Un accesso riservato ai clienti che ci scelgono nel tempo. Qui trovi il catalogo che abbiamo preparato per te, con i tuoi articoli pronti da riordinare.</p></div><div class="login-fields"><label>Nome utente o email<input name="email" required autocomplete="username"></label><label>Password<input type="password" name="password" required autocomplete="current-password"></label><button>Accedi</button></div></form>';const brand=brands[new URLSearchParams(location.search).get('cliente')];if(brand){const f=root.querySelector('form');f.querySelector('img').src=brand.logo;f.querySelector('img').alt=brand.name;f.querySelector('h1').textContent='Area ordini '+brand.name;f.style.setProperty('--brand',brand.color);f.querySelector('button').style.background=brand.color;}}
const products=()=>data.products.filter(p=>p.company_id===company?.id&&p.active);
const count=()=>Object.values(cart).reduce((a,b)=>a+b,0);
const stickerCodes=new Set(["LOGO30","LOGO40","NOLE.B137.760","NOLE.B155.856","NOLE.B200.1140","NOLE.B300.1710","TICONT75.300","TINFO140.1132","TINO45.496","TINO80.882","TISOCIAL150.1870","TISOCIAL45.560","TISOCIAL50.623","TISOCIAL80.997","TISVERT50.495","TITEL80.440","TITO.A137.740","TITO.A155.856","TITO.A200.1100","TITO.A300.1650","TITO.ED180.699","TITO.NO180.699","TITO.NO230.858","TITO.NO50.194","TITO.OF180.699","TIVERT150.1727","TIVERT185.2130","TIVERT73.552","WA60.250"]);
function picture(p){if(p.hide_photo)return '';const url=p.image_url||(company?.slug==='titocci'&&stickerCodes.has(p.sku)?'/adesivi/'+encodeURIComponent(p.sku)+'.png':'');return url?'<div class="artwork"><img loading="lazy" alt="'+esc(p.name+' '+p.description)+'" src="'+esc(url)+'"></div>':''}

function navButton(id, label) {
  const paths = {
    catalog: 'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',
    cart: 'M2 4h3l3 12h11l3-9H6 M9 20h.01 M18 20h.01',
    orders: 'M6 3h12v18l-3-2-3 2-3-2-3 2z M9 8h6 M9 12h6',
    admin: 'M4 6h16 M4 12h16 M4 18h16'
  };
  const icon = '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"><path d="'+paths[id]+'"/></svg>';
  const active = id === page ? ' aria-current="page"' : '';
  const title = id === 'cart' ? 'Carrello <b class="nav-count">'+count()+'</b>' : label;
  return '<button data-page="'+id+'"'+active+'>'+icon+'<span>'+title+'</span></button>';
}

const brands = {
  eureka3: {name:'Eureka3',logo:'https://www.eureka3.it/images/logo.png',color:'#205dc0'},
  titocci: {name:'Titocci',logo:'/adesivi/TITO.A300.1650.png',color:'#223c98'},
  rimac: {name:'Rimac',logo:'/rimac-logo.png',color:'#ec1c24'}
};
let selectedSection='', preview=false;
const sections=()=>data.sections.filter(s=>s.company_id===company?.id);
function dashboard(){
 document.body.className='raia-admin';
 document.documentElement.style.setProperty('--brand','#862637');
 const items=products(), groups=sections();
 root.innerHTML='<header><img src="/raia.png" alt="RAIA"><button data-act="logout">Esci</button></header><section class="admin-hero"><div><small>AREA AMMINISTRATIVA</small><h1>Gestione cataloghi</h1></div><label>Seleziona cliente<select id="company">'+data.companies.map(c=>'<option value="'+c.id+'" '+(c.id===company?.id?'selected':'')+'>'+esc(c.name)+'</option>').join('')+'</select></label></section><div class="admin-columns"><section class="panel"><h2>'+esc(company?.name)+'</h2><p>'+items.length+' articoli attivi · '+groups.length+' sezioni</p><button data-preview>Anteprima catalogo</button> <a href="/?cliente='+encodeURIComponent(company?.slug)+'&anteprima=login" target="_blank" rel="noopener">Visualizza accesso cliente ↗</a><hr><h2>Sezioni</h2>'+groups.map(s=>'<div class="section-line"><span>'+esc(s.name)+'</span><button data-dropsection="'+s.id+'" aria-label="Rimuovi '+esc(s.name)+'">Rimuovi</button></div>').join('')+'<form id="section"><label>Nuova sezione<input name="name" maxlength="80" required></label><button>Crea sezione</button></form></section><section><h2>Prodotti</h2>'+ (groups.length?catalogueEditor(company,data.products,esc).replace('<label>Nome','<label>Sezione<select name="category">'+groups.map(s=>'<option>'+esc(s.name)+'</option>').join('')+'</select></label><label>Nome').replace('</form>','<button type="button" data-dropproduct hidden>Rimuovi dal catalogo</button></form>'):'<p>Crea una sezione per inserire il primo prodotto.</p>')+'</section></div>'+(data.staff?'<div class="grid">'+form('company','Nuovo cliente',[['name','Nome'],['slug','Identificativo'],['color','Colore','color'],['logo_url','URL logo','url']])+form('member','Crea accesso',[['name','Nome'],['email','Email','email'],['password','Password','password']])+'</div>':'');
}

function render(){if(data.catalogManager&&!preview)return dashboard();document.body.className=Object.hasOwn(brands,company?.slug)?company.slug:"";document.documentElement.style.setProperty('--brand',company?.color||'#223c98');root.innerHTML='<header><div>'+(company?.logo_url?'<img alt="'+esc(company.name)+'" src="'+esc(brands[company.slug]?.logo||company.logo_url)+'">':esc(company?.name||'RAIA'))+'</div><button data-act="logout">Esci</button></header><nav>'+[['catalog','Catalogo'],['cart','Carrello ('+count() +')'],['orders','Ordini'],...(preview?[['admin','Torna alla dashboard']]:[])].map(([id,t])=>navButton(id,t)).join('')+'</nav><h1>'+({catalog:'Catalogo riservato',cart:'Il tuo ordine',orders:'Storico ordini',admin:'Gestione catalogo'}[page])+'</h1><div id="content"></div>';const box=document.querySelector('#content');if(count() && page!=='cart')root.insertAdjacentHTML('beforeend','<button class="cart-float" data-page="cart" aria-label="Apri carrello, '+count()+' pezzi"><span aria-hidden="true">🛒</span> Carrello <b>'+count()+'</b></button>');
if(page==='catalog'){const groups=sections();if(!groups.some(s=>s.id===selectedSection))selectedSection=groups[0]?.id;const visible=products().filter(p=>p.category===groups.find(s=>s.id===selectedSection)?.name);box.innerHTML='<div class="category-tabs">'+groups.map(s=>'<button data-section="'+s.id+'" aria-pressed="'+(s.id===selectedSection)+'">'+esc(s.name)+'</button>').join('')+'</div>'+(!visible.length?'<section class="panel"><h2>Catalogo in aggiornamento</h2><p>Gli articoli disponibili appariranno qui.</p></section>':'')+'<p>'+esc(company?.name)+' · '+visible.length+' articoli</p><div class="grid catalog-grid">'+visible.map(p=>'<article class="product">'+picture(p)+'<small>'+esc(p.sku)+'</small><h3>'+esc(p.name)+'</h3><p>'+esc(p.description)+'</p><p>'+money(p.price)+'</p><div class="row"><input aria-label="Quantità '+esc(p.sku)+'" id="q'+p.id+'" type="number" min="'+p.min_qty+'" step="'+p.qty_step+'" value="'+p.min_qty+'"><button data-add="'+p.id+'">Aggiungi</button></div></article>').join('')+'</div>'}
if(page==='cart'){box.innerHTML=Object.keys(cart).length?'<section class="panel">'+Object.entries(cart).map(([id,q])=>{const p=products().find(x=>x.id===id);return '<p>'+esc(p?.sku)+' · '+esc(p?.name)+' × '+q+' <button data-remove="'+id+'">Rimuovi</button></p>'}).join('')+'<form id="order"><label>Data di consegna (facoltativa)<input type="date" name="requested_date"></label><label>Note<textarea name="notes"></textarea></label><button>Invia ordine a RAIA</button></form></section>':'<p>Il carrello è vuoto.</p>'}
if(page==='orders'){box.innerHTML=data.orders.filter(o=>o.company_id===company.id).map(o=>'<article><strong>WEB-'+String(o.number).padStart(6,'0')+'</strong> · '+esc(o.status)+' · '+new Date(o.created_at).toLocaleDateString('it-IT')+'<p>'+o.ordini_order_items.map(i=>esc(i.name)+' × '+i.quantity).join('<br>')+'</p><button data-repeat="'+o.id+'">Riordina</button></article>').join('')||'<p>Nessun ordine ricevuto.</p>'}
}
function form(id,title,fields){return '<form class="panel" id="'+id+'"><h3>'+title+'</h3>'+fields.map(([n,l,t])=>'<label>'+l+'<input name="'+n+'" type="'+(t||'text')+'" '+(t==='number'?'min="0" step=".0001"':'')+'></label>').join('')+'<button>Salva</button></form>'}
root.onchange=e=>{if(e.target.form?.id==='edit-product'&&e.target.name==='product_id'){const f=e.target.form,p=data.products.find(p=>p.id===e.target.value);for(const k of ['name','sku','description','price'])f.elements[k].value=p?.[k]??'';f.elements.category.value=p?.category||sections()[0]?.name||'';f.querySelector('[data-dropproduct]').hidden=!p?.active;f.elements.active.checked=p?.active??true;f.elements.hide_photo.checked=p?.hide_photo??false;f.elements.photo.value='';const img=f.querySelector('img');img.hidden=!p||p.hide_photo||(!p.image_url&&!p.sku);if(!img.hidden)img.src=p.image_url||'/adesivi/'+encodeURIComponent(p.sku)+'.png'}if(e.target.id==='company'){company=data.companies.find(c=>c.id===e.target.value);cart={};key=crypto.randomUUID();render()}}
root.onclick=async e=>{let b=e.target.closest('button');if(!b)return;try{if(b.hasAttribute('data-preview')){preview=true;page='catalog';render();await customerIntro();return}if(b.dataset.section){selectedSection=b.dataset.section;render();return}if(b.dataset.dropsection||b.hasAttribute('data-dropproduct')){const section=!!b.dataset.dropsection,id=b.dataset.dropsection||b.form.elements.product_id.value;if(!id||!confirm(section?'Rimuovere la sezione e ritirare tutti i suoi prodotti?':'Rimuovere questo prodotto dal catalogo?'))return;await api(section?'remove-section':'remove-product',{id,company_id:company.id});await refresh();return}if(b.dataset.page){if(b.dataset.page==='admin'){preview=false;cart={};}page=b.dataset.page;render();if(page==='orders')void updateOpenHistory()}if(b.dataset.act==='logout'){await api('logout',{});rememberBrand({raia:true});location.replace('/');return}if(b.dataset.add){let id=b.dataset.add,input=document.getElementById('q'+id);if(!input.reportValidity())return;cart[id]=(cart[id]||0)+Number(input.value);key=crypto.randomUUID();render()}if(b.dataset.remove){delete cart[b.dataset.remove];key=crypto.randomUUID();render()}if(b.dataset.repeat){const o=data.orders.find(x=>x.id===b.dataset.repeat);company=data.companies.find(c=>c.id===o.company_id);cart={};for(const i of o.ordini_order_items)if(products().some(p=>p.id===i.product_id))cart[i.product_id]=i.quantity;key=crypto.randomUUID();page='cart';render()}}catch(err){msg(err.message)}};
root.onsubmit=async e=>{e.preventDefault();const f=e.target,b=f.querySelector('button');b.disabled=true;try{const fields=Object.fromEntries(new FormData(f));if(f.id==='edit-product'){const p=data.products.find(p=>p.id===fields.product_id);let image=p?.image_url||'';if(fields.photo?.size)image=await photoData(fields.photo);const hidden=!!fields.hide_photo;await api('product',{...p,...fields,id:fields.product_id,photo:undefined,company_id:company.id,active:!!fields.active,hide_photo:hidden,image_url:hidden?'':image,min_qty:p?.min_qty||1,qty_step:p?.qty_step||1});await productConfirmation(Boolean(p));await refresh()}else if(f.id==='login'){await api('login',fields);history.replaceState(null,'','/');await refresh();if(!data.catalogManager)await customerIntro()}else if(f.id==='order'){if(preview)throw Error('Invio disabilitato in anteprima.');await api('submit',{...fields,request_id:key,company_id:company.id,items:Object.entries(cart).map(([product_id,quantity])=>({product_id,quantity}))});cart={};key=crypto.randomUUID();await orderConfirmation(company.name,brands[company.slug]?.logo||company.logo_url);page='catalog';render();window.scrollTo(0,0);await refresh()}else{await api(f.id,{...fields,company_id:company?.id,min_qty:1,qty_step:1});await refresh();msg('Salvato')}}catch(err){msg(err.message)}finally{b.disabled=false}};
function customerIntro(){
  if(!company)return;
  return telescopicIntro(company.slug,brands[company.slug]?.logo||company.logo_url,company.name);
}
const introKey='raia.portal.brand';
function rememberBrand(value){
  try{if(value)localStorage.setItem(introKey,JSON.stringify(value));else localStorage.removeItem(introKey)}catch{}
}
function raiaLoading(){
  root.innerHTML='<div class="raia-loading" role="status"><img src="/raia.png" alt="RAIA"><p>Caricamento</p></div>';
}
async function startPortal(){
  const previewLogin=new URLSearchParams(location.search).get('anteprima')==='login';
  let hint;
  try{hint=JSON.parse(localStorage.getItem(introKey))}catch{}
  const ready=previewLogin?Promise.resolve():refresh(false).catch(()=>{data=null;rememberBrand(null)});
  const knownClient=!previewLogin&&hint?.slug;
  const display=ready.then(()=>{
    root.removeAttribute('aria-busy');
    if(data)render();else login();
  });
  if(knownClient){
    await telescopicIntro(hint.slug,brands[hint.slug]?.logo||hint.logo,hint.name,display);
  }else if(previewLogin||hint?.raia){
    raiaLoading();
    await display;
  }else{
    await ready;
    if(data&&!data.catalogManager)await customerIntro();
    else{
      raiaLoading();
      await new Promise(resolve=>setTimeout(resolve,350));
      if(data)render();else login();
    }
  }
}
startPortal();

let refreshingHistory=false;
async function updateOpenHistory(){
 if(refreshingHistory || !data || page!=="orders" || document.hidden)return;
 refreshingHistory=true;
 try{const latest=await api("history");if(data?.user.id===latest.user.id && page==="orders"){data.orders=latest.orders;render()}}catch{/* Retry on the next refresh. */}finally{refreshingHistory=false}
}
setInterval(updateOpenHistory,30000);
document.addEventListener("visibilitychange",updateOpenHistory);
