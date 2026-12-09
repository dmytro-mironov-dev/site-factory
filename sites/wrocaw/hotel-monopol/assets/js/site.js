(function(){
'use strict';
var IMG='assets/img/';
var PRODUCTS=[
{id:'monopol-wroclaw',name:'Hotel Monopol Wrocław',type:'hotel',city:'Wrocław',tag:'Hotel',imgs:['cbcca1aa6682','788d5d8fbf5a','0e4dbaef46bf','26f7e960232d'],
 lead:'5-gwiazdkowy hotel w centrum Wrocławia: klasyczne wnętrza, restauracja, wellness i przestrzeń na konferencje.',
 alts:['Hol hotelu ze skórzaną sofą chesterfield i marmurową podłogą','Nowoczesny pokój z widokiem na zabytkowy kościół','Jasny pokój z łóżkiem i kwiatami w słońcu','Łazienka z ciemnym marmurowym blatem i okrągłym lustrem'],
 bullets:['Centrum Wrocławia, ul. Heleny Modrzejewskiej 2','Restauracja, wellness i SPA oraz sale konferencyjne','Rezerwacja online w zewnętrznym systemie hotelu']},
{id:'warszawa',name:'Hotel Warszawa',type:'hotel',city:'Warszawa',tag:'Hotel',imgs:['329ef82ee6c8'],
 lead:'Hotel Grupy LHR w Warszawie – stonowane, nowoczesne wnętrza z ciemną sofą i geometrycznym oświetleniem.',
 alts:['Nowoczesny salon w stonowanych kolorach z czarną sofą'],
 bullets:['Hotel należący do Grupy LHR','Do 30% zniżki na pobyty do 31.03.2027*','Rezerwacja online w zewnętrznym systemie']},
{id:'monopol-katowice',name:'Hotel Monopol Katowice',type:'hotel',city:'Katowice',tag:'Hotel',imgs:['97a448b34e4b'],
 lead:'Hotel Grupy LHR w Katowicach – ciepła paleta barw, drewniane łóżko i wygodna część wypoczynkowa.',
 alts:['Przytulny pokój z drewnianym łóżkiem i wzorzystym dywanem'],
 bullets:['Hotel należący do Grupy LHR','Do 30% zniżki na pobyty do 31.03.2027*','Rezerwacja online w zewnętrznym systemie']},
{id:'copernicus-krakow',name:'Hotel Copernicus Kraków',type:'hotel',city:'Kraków',tag:'Hotel',imgs:['094aae94d2a6'],
 lead:'Hotel Grupy LHR w Krakowie – średniowieczne polichromie na ścianach i skórzane fotele w holu.',
 alts:['Wnętrze z polichromiami na ścianach i skórzanymi fotelami'],
 bullets:['Hotel należący do Grupy LHR','Do 30% zniżki na pobyty do 31.03.2027*','Rezerwacja online w zewnętrznym systemie']},
{id:'pod-roza-krakow',name:'Hotel Pod Różą Kraków',type:'hotel',city:'Kraków',tag:'Hotel',imgs:['06c030a39bc8'],
 lead:'Hotel Grupy LHR w Krakowie – klasycznie urządzona sypialnia z drewnianym łóżkiem i ozdobnymi boazeriami.',
 alts:['Klasyczna sypialnia z dużym drewnianym łóżkiem'],
 bullets:['Hotel należący do Grupy LHR','Do 30% zniżki na pobyty do 31.03.2027*','Rezerwacja online w zewnętrznym systemie']},
{id:'stary-krakow',name:'Hotel Stary Kraków',type:'hotel',city:'Kraków',tag:'Hotel',imgs:['27eb1a059c16'],
 lead:'Hotel Grupy LHR w Krakowie – bogato zdobiona sypialnia z malowanymi ścianami i marmurową wanną.',
 alts:['Bogato zdobiona sypialnia z malowanymi ścianami'],
 bullets:['Hotel należący do Grupy LHR','Do 30% zniżki na pobyty do 31.03.2027*','Rezerwacja online w zewnętrznym systemie']},
{id:'restauracja-monopol',name:'Restauracja Monopol Wrocław',type:'restauracja',city:'Wrocław',tag:'Restauracja',imgs:['d5d1724ca7d4','fd685e5a4dd3','9d56c3963f4a'],
 lead:'Elegancka restauracja z łukowymi oknami, designerskim oświetleniem i starannie nakrytymi stołami.',
 alts:['Wnętrze restauracji z łukowymi oknami','Sala z nakryciami w bieli i kwiatami','Restauracja na dachu z widokiem na miasto'],
 bullets:['W Hotelu Monopol Wrocław','Sala wewnętrzna i taras na dachu','Rezerwacja stolika online']},
{id:'acquario',name:'Restauracja Acquario',type:'restauracja',city:'Warszawa',tag:'Restauracja',imgs:['d7e85cd63767','612280537107'],
 lead:'Nowoczesna, jasna restauracja z dużymi oknami i widokiem – część oferty Grupy LHR.',
 alts:['Jasne wnętrze restauracji z dużymi oknami','Wnętrze restauracji Acquario'],
 bullets:['Restauracja Grupy LHR','Duże okna i jasne wnętrze','Rezerwacja stolika online']}
];
var BOOK='https://widget.thefork.com/ec6e0cb5-0732-4a5e-8112-7c13f60e1e56';
function $(s,c){return (c||document).querySelector(s)}
function $$(s,c){return Array.prototype.slice.call((c||document).querySelectorAll(s))}
function byId(id){for(var i=0;i<PRODUCTS.length;i++)if(PRODUCTS[i].id===id)return PRODUCTS[i];return null}
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function src(n){return IMG+n+'.webp'}
function small(n){return IMG+n+'-800.webp'}

/* cart storage */
var KEY='hm_cart';
function stored(){try{var v=localStorage.getItem(KEY);return v===null?null:JSON.parse(v)}catch(e){return null}}
function save(c){try{localStorage.setItem(KEY,JSON.stringify(c))}catch(e){}updateCount()}
function demo(){return [
 {key:'d1',id:'monopol-wroclaw',from:'',to:'',adults:'2',qty:1},
 {key:'d2',id:'restauracja-monopol',from:'',to:'',adults:'2',qty:1}]}
function getCart(){var s=stored();return s===null?demo():s}
function updateCount(){var s=stored()||[];var n=0;s.forEach(function(i){n+=i.qty});
 $$('.cart-count').forEach(function(e){e.textContent=n;e.classList.toggle('on',n>0)})}

/* header */
function initHeader(){
 var h=$('.site-header');
 if(h){var f=function(){h.classList.toggle('compact',window.scrollY>40)};f();window.addEventListener('scroll',f,{passive:true})}
 var b=$('.burger'),n=$('.nav');
 if(b&&n)b.addEventListener('click',function(){var o=n.classList.toggle('open');b.setAttribute('aria-expanded',o);b.setAttribute('aria-label',o?'Zamknij menu':'Otwórz menu')});
 var sb=$('.search-btn'),sp=$('.search-bar');
 if(sb&&sp)sb.addEventListener('click',function(){var o=sp.classList.toggle('open');sb.setAttribute('aria-expanded',o);if(o)$('input',sp).focus()});
 var page=location.pathname.split('/').pop()||'index.html';
 $$('.nav a').forEach(function(a){var t=a.getAttribute('href');if(t===page)a.setAttribute('aria-current','page')});
 var sf=$('.search-bar form');
 if(sf)sf.addEventListener('submit',function(e){e.preventDefault();location.href='category.html?q='+encodeURIComponent($('input',sf).value)});
 updateCount();
}

/* accordion exclusive-ish not needed; native details */

/* category filters */
function initCategory(){
 var grid=$('#grid');if(!grid)return;
 var cards=$$('.card',grid),state={type:'all',cities:[],sort:'def',q:''};
 var qs=new URLSearchParams(location.search);if(qs.get('q')){state.q=qs.get('q').toLowerCase()}
 var order=cards.map(function(c){return c});
 function apply(){
  var shown=0;
  var list=order.slice();
  if(state.sort==='az')list.sort(function(a,b){return a.dataset.name.localeCompare(b.dataset.name,'pl')});
  if(state.sort==='za')list.sort(function(a,b){return b.dataset.name.localeCompare(a.dataset.name,'pl')});
  list.forEach(function(c){
   var ok=(state.type==='all'||c.dataset.type===state.type)&&(!state.cities.length||state.cities.indexOf(c.dataset.city)>-1)&&(!state.q||c.dataset.name.toLowerCase().indexOf(state.q)>-1||c.dataset.city.toLowerCase().indexOf(state.q)>-1);
   c.hidden=!ok;if(ok)shown++;grid.appendChild(c)});
  $$('.count').forEach(function(e){e.textContent=shown+' '+(shown===1?'wynik':(shown>1&&shown<5?'wyniki':'wyników'))});
  $('#empty').classList.toggle('on',shown===0);
  var n=state.cities.length+(state.type!=='all'?1:0);var fb=$('.fbtn span');if(fb)fb.textContent=n;
 }
 $$('.chip').forEach(function(ch){ch.addEventListener('click',function(){
  $$('.chip').forEach(function(x){x.setAttribute('aria-pressed',x===ch)});state.type=ch.dataset.type;
  $$('input[name=type]').forEach(function(r){r.checked=r.value===state.type});apply()})});
 $$('input[name=type]').forEach(function(r){r.addEventListener('change',function(){state.type=r.value;
  $$('.chip').forEach(function(x){x.setAttribute('aria-pressed',x.dataset.type===state.type)});apply()})});
 $$('input[name=city]').forEach(function(c){c.addEventListener('change',function(){
  state.cities=$$('input[name=city]:checked').map(function(x){return x.value});apply()})});
 $$('.sort').forEach(function(s){s.addEventListener('change',function(){state.sort=s.value;$$('.sort').forEach(function(o){o.value=s.value});apply()})});
 function clear(){state={type:'all',cities:[],sort:'def',q:''};$$('input[name=city]').forEach(function(c){c.checked=false});
  $$('input[name=type]').forEach(function(r){r.checked=r.value==='all'});$$('.chip').forEach(function(x){x.setAttribute('aria-pressed',x.dataset.type==='all')});
  $$('.sort').forEach(function(o){o.value='def'});apply()}
 $$('.fclear,#empty button').forEach(function(b){b.addEventListener('click',clear)});
 var f=$('.filters');
 $$('.fbtn').forEach(function(b){b.addEventListener('click',function(){f.classList.add('open');document.body.style.overflow='hidden'})});
 $$('.fclose,.fshow').forEach(function(b){b.addEventListener('click',function(){f.classList.remove('open');document.body.style.overflow=''})});
 apply();
}

/* product page */
function initProduct(){
 var root=$('#pdp');if(!root)return;
 var p=byId(new URLSearchParams(location.search).get('p'))||PRODUCTS[0];
 document.title=p.name+' – Hotel Monopol Wrocław';
 $('h1',root).textContent=p.name;
 $('#p-lead').textContent=p.lead;
 $('#crumb-name').textContent=p.name;
 $('#p-bullets').innerHTML=p.bullets.map(function(b){return '<li>'+esc(b)+'</li>'}).join('');
 var main=$('#main-img');
 function show(i){main.src=src(p.imgs[i]);main.srcset=small(p.imgs[i])+' 800w, '+src(p.imgs[i])+' 1600w';main.alt=p.alts[i];
  $$('#thumbs button').forEach(function(b,j){b.setAttribute('aria-current',j===i)})}
 var th=$('#thumbs');
 if(p.imgs.length>1){th.innerHTML=p.imgs.map(function(n,i){return '<button type="button" aria-label="Zdjęcie '+(i+1)+'"><img src="'+small(n)+'" width="200" height="200" alt="" loading="lazy"></button>'}).join('');
  $$('button',th).forEach(function(b,i){b.addEventListener('click',function(){show(i)})})}else th.hidden=true;
 show(0);
 var rel=PRODUCTS.filter(function(x){return x.id!==p.id}).slice(0,4);
 $('#related').innerHTML=rel.map(function(x){return card(x)}).join('');
 // dates
 var today=new Date().toISOString().slice(0,10);$('#from').min=today;$('#to').min=today;
 $('#from').addEventListener('change',function(){$('#to').min=this.value||today});
 var q=1,out=$('#qty-out');
 $('#minus').addEventListener('click',function(){if(q>1){q--;out.textContent=q}});
 $('#plus').addEventListener('click',function(){if(q<9){q++;out.textContent=q}});
 var book=$('#book-link');book.href=BOOK;
 $('#add').addEventListener('click',function(){
  var from=$('#from').value,to=$('#to').value,ad=$('#adults').value;
  var key=[p.id,from,to,ad].join('|'),c=stored()||[],f=false;
  c.forEach(function(i){if(i.key===key){i.qty+=q;f=true}});
  if(!f)c.push({key:key,id:p.id,from:from,to:to,adults:ad,qty:q});
  save(c);var t=$('#toast');t.classList.add('on');t.focus&&0;
 });
}
function card(x){
 var im=x.imgs;
 return '<article class="card" data-type="'+x.type+'" data-city="'+x.city+'" data-name="'+esc(x.name)+'"><div class="ph"><span class="tag">'+x.tag+'</span><img src="'+small(im[0])+'" width="800" height="1000" alt="'+esc(x.alts[0])+'" loading="lazy">'+(im[1]?'<img src="'+small(im[1])+'" width="800" height="1000" alt="" loading="lazy">':'')+'</div><div class="body"><h3><a href="product.html?p='+x.id+'">'+esc(x.name)+'</a></h3><span class="meta">'+x.city+'</span><span class="price">Cena w systemie rezerwacji</span></div></article>';
}

/* cart page */
function dtxt(i){var s=[];if(i.from)s.push(i.from+' → '+(i.to||'…'));else s.push('Terminy wybierzesz w systemie rezerwacji');s.push('Dorośli: '+i.adults);return s.join(' · ')}
function initCart(){
 var list=$('#cart-list');if(!list)return;
 function render(){
  var c=getCart(),isDemo=stored()===null;
  $('#demo').hidden=!isDemo;
  if(!c.length){list.innerHTML='<div class="empty-cart"><h2>Twój koszyk jest pusty</h2><p>Dodaj hotel lub restaurację, aby przejść do rezerwacji.</p><a class="btn" href="category.html">Zobacz ofertę</a></div>';$('#go').setAttribute('aria-disabled','true');$('#go').style.pointerEvents='none';$('#go').style.opacity='.5'}
  else{$('#go').removeAttribute('aria-disabled');$('#go').style.pointerEvents='';$('#go').style.opacity='';
   list.innerHTML=c.map(function(i,n){var p=byId(i.id);if(!p)return '';
    return '<div class="crow"><img src="'+small(p.imgs[0])+'" width="110" height="130" alt="'+esc(p.alts[0])+'"><div><h3><a href="product.html?p='+p.id+'">'+esc(p.name)+'</a></h3><div class="var">'+esc(dtxt(i))+'</div><div class="qty" role="group" aria-label="Ilość"><button type="button" data-a="m" data-n="'+n+'" aria-label="Mniej">−</button><output>'+i.qty+'</output><button type="button" data-a="p" data-n="'+n+'" aria-label="Więcej">+</button></div></div><div class="side"><span>Cena w systemie rezerwacji</span><button type="button" class="rm" data-a="r" data-n="'+n+'">Usuń</button></div></div>'}).join('')}
  var t=0;c.forEach(function(i){t+=i.qty});$('#sum-n').textContent=t;
 }
 list.addEventListener('click',function(e){var b=e.target.closest('button[data-a]');if(!b)return;
  var c=getCart(),n=+b.dataset.n;
  if(b.dataset.a==='p')c[n].qty=Math.min(9,c[n].qty+1);
  if(b.dataset.a==='m')c[n].qty=Math.max(1,c[n].qty-1);
  if(b.dataset.a==='r')c.splice(n,1);
  save(c);render()});
 render();
}

/* checkout */
function initCheckout(){
 var f=$('#co-form');if(!f)return;
 var c=getCart();
 $('#co-items').innerHTML=c.map(function(i){var p=byId(i.id);return p?'<div class="mini"><img src="'+small(p.imgs[0])+'" width="56" height="64" alt=""><div>'+esc(p.name)+' × '+i.qty+'<small>'+esc(dtxt(i))+'</small></div></div>':''}).join('')||'<p class="note">Koszyk jest pusty.</p>';
 f.addEventListener('submit',function(e){
  e.preventDefault();var ok=true,first=null;
  $$('[required]',f).forEach(function(el){var good=el.type==='checkbox'?el.checked:el.value.trim()!==''&&el.checkValidity();
   var fl=el.closest('.field');if(fl)fl.classList.toggle('bad',!good);
   if(!good){ok=false;if(!first)first=el}});
  if(!ok){first.focus();return}
  f.hidden=true;$('#co-side').hidden=true;var t=$('#thanks');t.classList.add('on');t.setAttribute('tabindex','-1');t.focus();window.scrollTo(0,0);
 });
}

/* contact */
function initContact(){var f=$('#contact-form');if(!f)return;
 f.addEventListener('submit',function(e){e.preventDefault();if(!f.checkValidity()){f.reportValidity();return}$('#c-ok').classList.add('on');f.reset()})}

document.addEventListener('DOMContentLoaded',function(){initHeader();initCategory();initProduct();initCart();initCheckout();initContact();
 $$('a[data-book]').forEach(function(a){a.href=BOOK;a.target='_blank';a.rel='noopener'})});
})();
