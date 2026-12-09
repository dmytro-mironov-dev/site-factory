(function(){
'use strict';
var $=function(s,c){return (c||document).querySelector(s)};
var $$=function(s,c){return Array.prototype.slice.call((c||document).querySelectorAll(s))};
var KEY='moni_cart_v1',FREE=190;
var fmt=function(n){return n.toFixed(2).replace('.',',')+' zł'};
function load(){try{return JSON.parse(localStorage.getItem(KEY))||[]}catch(e){return []}}
function save(c){try{localStorage.setItem(KEY,JSON.stringify(c))}catch(e){}updateCount(c)}
function updateCount(c){c=c||load();var n=c.reduce(function(a,i){return a+i.qty},0);$$('[data-cart-count]').forEach(function(e){e.textContent=n;e.setAttribute('data-n',n)})}
updateCount();

/* header */
var hd=$('.site-header');
function onScroll(){hd&&hd.classList.toggle('scrolled',window.scrollY>40)}
window.addEventListener('scroll',onScroll,{passive:true});onScroll();
var mb=$('.menu-btn'),nav=$('#nav');
if(mb&&nav){mb.addEventListener('click',function(){var o=nav.classList.toggle('open');mb.setAttribute('aria-expanded',o)})}
var sb=$('.search-toggle'),sbar=$('.search-bar');
if(sb&&sbar){sb.addEventListener('click',function(){var h=sbar.hidden;sbar.hidden=!h;sb.setAttribute('aria-expanded',h);if(h)$('input',sbar).focus()})}

/* toast */
function toast(html){var t=$('.toast');if(!t){t=document.createElement('div');t.className='toast';t.setAttribute('role','status');document.body.appendChild(t)}t.innerHTML=html;requestAnimationFrame(function(){t.classList.add('show')});clearTimeout(t._t);t._t=setTimeout(function(){t.classList.remove('show')},4500)}

/* PDP */
var gal=$('.gallery');
if(gal){
  var main=$('.main-img img',gal);
  $$('.thumbs button',gal).forEach(function(b){b.addEventListener('click',function(){
    $$('.thumbs button',gal).forEach(function(x){x.removeAttribute('aria-current')});
    b.setAttribute('aria-current','true');
    main.src=b.dataset.full;main.srcset=b.dataset.small+' 800w, '+b.dataset.full+' 1200w';main.alt=b.dataset.alt;
  })});
}
var qty=1;
var qv=$('[data-qty]');
$$('[data-q]').forEach(function(b){b.addEventListener('click',function(){qty=Math.max(1,Math.min(10,qty+parseInt(b.dataset.q,10)));qv.textContent=qty})});
var add=$('[data-add]');
if(add){add.addEventListener('click',function(){
  var sz=$('#size');
  if(sz&&!sz.value){sz.focus();$('#size-err').hidden=false;return}
  var c=load(),id=add.dataset.id+'|'+add.dataset.color+'|'+(sz?sz.value:''),f=c.filter(function(i){return i.id===id})[0];
  if(f)f.qty=Math.min(10,f.qty+qty);else c.push({id:id,name:add.dataset.name,img:add.dataset.img,price:parseFloat(add.dataset.price),color:add.dataset.color,size:sz?sz.value:'',qty:qty});
  save(c);toast('Dodano do koszyka · <a href="cart.html">Zobacz koszyk</a>');
});
var szs=$('#size');if(szs)szs.addEventListener('change',function(){$('#size-err').hidden=true})}

/* cart + checkout data */
var DEMO=[
 {id:'demo1',name:'Anita Selma biustonosz 5634',img:'assets/img/ec5d6243f662-800.webp',price:299,color:'Czarny',size:'',qty:1},
 {id:'demo2',name:'Anita biustonosz bezfiszbin Essentials Lace 5400',img:'assets/img/88aa22df056e-800.webp',price:289,color:'Bordowy',size:'',qty:1}
];
function items(){var c=load();return c.length?{list:c,demo:false}:{list:DEMO.map(function(i){return Object.assign({},i)}),demo:true}}
function lineMeta(i){var m=[];if(i.color)m.push('Kolor: '+i.color);m.push(i.size?'Rozmiar: '+i.size:'Rozmiar: wybierz na stronie produktu');return m.join(' · ')}
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}

var cartEl=$('#cart-lines');
if(cartEl){
  var state=items();
  var render=function(){
    var list=state.list,sub=list.reduce(function(a,i){return a+i.price*i.qty},0);
    $('#demo-note').hidden=!state.demo;
    if(!list.length){cartEl.innerHTML='<div class="empty-cart"><h2>Twój koszyk jest pusty</h2><p>Zajrzyj do naszej kolekcji biustonoszy.</p><a class="btn" href="category.html">Przejdź do sklepu</a></div>';$('#cart-side').hidden=true;return}
    $('#cart-side').hidden=false;
    cartEl.innerHTML=list.map(function(i,n){return '<div class="line"><a href="product.html"><img src="'+i.img+'" alt="'+esc(i.name)+'" width="96" height="120"></a><div><h3><a href="product.html">'+esc(i.name)+'</a></h3><p class="meta">'+esc(lineMeta(i))+' · '+fmt(i.price)+'</p><div class="ctrl"><div class="stepper" role="group" aria-label="Ilość"><button type="button" data-d="-1" data-n="'+n+'" aria-label="Mniej">−</button><span class="q">'+i.qty+'</span><button type="button" data-d="1" data-n="'+n+'" aria-label="Więcej">+</button></div><button type="button" class="rm" data-rm="'+n+'">Usuń</button></div></div><div class="lp">'+fmt(i.price*i.qty)+'</div></div>'}).join('');
    $('#sub').textContent=fmt(sub);
    var left=FREE-sub;
    $('#ship-msg').textContent=left>0?'Do darmowej dostawy brakuje '+fmt(left)+'.':'Masz darmową dostawę!';
    $('#ship-fill').style.width=Math.min(100,sub/FREE*100)+'%';
  };
  cartEl.addEventListener('click',function(e){
    var b=e.target.closest('button');if(!b)return;
    if(b.dataset.d){var i=state.list[+b.dataset.n];i.qty=Math.max(1,Math.min(10,i.qty+parseInt(b.dataset.d,10)))}
    else if(b.dataset.rm!==undefined){state.list.splice(+b.dataset.rm,1)}
    else return;
    state.demo=false;save(state.list);render();
  });
  render();
}

var co=$('#checkout-form');
if(co){
  var st=items(),sub=st.list.reduce(function(a,i){return a+i.price*i.qty},0);
  $('#mini').innerHTML=st.list.map(function(i){return '<div class="mini"><img src="'+i.img+'" alt="" width="52" height="65"><div>'+esc(i.name)+'<br><small>'+esc(lineMeta(i))+' · ×'+i.qty+'</small></div><span class="lp">'+fmt(i.price*i.qty)+'</span></div>'}).join('');
  $('#demo-note').hidden=!st.demo;
  $('#c-sub').textContent=fmt(sub);
  var upd=function(){
    var m=$('input[name=ship]:checked').value,t=$('#c-ship'),n=$('#c-note');
    if(m==='pickup'){t.textContent='0,00 zł';n.textContent='Odbiór osobisty w sklepie stacjonarnym we Wrocławiu.'}
    else if(sub>=FREE){t.textContent='0,00 zł';n.textContent='Darmowa dostawa od 190 zł.'}
    else{t.textContent='do potwierdzenia';n.textContent='Koszt dostawy poniżej 190 zł potwierdzimy po złożeniu zamówienia.'}
    $('#c-total').textContent=fmt(sub);
  };
  $$('input[name=ship]').forEach(function(r){r.addEventListener('change',upd)});upd();
  co.addEventListener('submit',function(e){
    e.preventDefault();
    var ok=true,first=null;
    $$('.field',co).forEach(function(f){var i=$('input,select',f);if(!i)return;var v=i.checkValidity();f.classList.toggle('invalid',!v);if(!v){ok=false;first=first||i}});
    var tm=$('#terms');if(!tm.checkValidity()){ok=false;first=first||tm;$('#terms-err').hidden=false}else $('#terms-err').hidden=true;
    if(!ok){first.focus();return}
    co.hidden=true;$('#co-side').hidden=true;$('#preview-note').hidden=true;
    var t=$('#thanks');t.hidden=false;t.focus();window.scrollTo({top:0,behavior:'smooth'});
    try{localStorage.removeItem(KEY)}catch(x){}updateCount([]);
  });
}

/* contact form placeholder */
var cf=$('#contact-form');
if(cf)cf.addEventListener('submit',function(e){e.preventDefault();if(!cf.checkValidity()){cf.reportValidity();return}$('#cf-ok').hidden=false;cf.reset()});

/* category filters */
var grid=$('#product-grid');
if(grid){
  var cards=$$('.card',grid),shown=12,PAGE=12;
  var pmin=$('#pmin'),pmax=$('#pmax'),q=(new URLSearchParams(location.search).get('q')||'').toLowerCase().trim();
  var sort=$('#sort'),brands=[],defMin=+pmin.min,defMax=+pmax.max;
  var base=cards.map(function(c,i){c._i=i;return c});
  function apply(reset){
    if(reset)shown=PAGE;
    var lo=Math.min(+pmin.value,+pmax.value),hi=Math.max(+pmin.value,+pmax.value);
    $('#pmin-v').textContent=lo+' zł';$('#pmax-v').textContent=hi+' zł';
    var bs=$$('input[name=brand]:checked').map(function(i){return i.value.toLowerCase()});
    var vis=base.filter(function(c){
      var p=+c.dataset.price,n=c.dataset.name.toLowerCase();
      if(p<lo||p>hi)return false;
      if(bs.length&&!bs.some(function(b){return n.indexOf(b)>-1||(b==='aggio'&&n.indexOf('agio')>-1)}))return false;
      if(q&&n.indexOf(q)<0)return false;
      return true;
    });
    var s=sort.value;
    vis.sort(function(a,b){
      if(s==='price-asc')return a.dataset.price-b.dataset.price||a._i-b._i;
      if(s==='price-desc')return b.dataset.price-a.dataset.price||a._i-b._i;
      if(s==='new')return b.dataset.year-a.dataset.year||a._i-b._i;
      return a._i-b._i;
    });
    cards.forEach(function(c){c.hidden=true});
    vis.forEach(function(c,i){grid.appendChild(c);c.hidden=i>=shown});
    var n=Math.min(shown,vis.length);
    $('#count').textContent=vis.length?'Wyświetlanie 1–'+n+' z '+vis.length+' produktów':'Brak wyników';
    $('#empty').hidden=vis.length>0;
    $('#more').hidden=vis.length<=shown;
    var active=bs.length+$$('.fgroup [aria-pressed=true]').length+((lo>defMin||hi<defMax)?1:0);
    $$('[data-fcount]').forEach(function(e){e.textContent=active});
    var show=$('#f-show');if(show)show.textContent='Pokaż wyniki ('+vis.length+')';
  }
  [pmin,pmax,sort].forEach(function(e){e.addEventListener('input',function(){apply(true)})});
  $$('input[name=brand]').forEach(function(e){e.addEventListener('change',function(){apply(true)})});
  $$('.fgroup [aria-pressed]').forEach(function(b){b.addEventListener('click',function(){b.setAttribute('aria-pressed',b.getAttribute('aria-pressed')!=='true');apply(true)})});
  $('#more button').addEventListener('click',function(){shown+=PAGE;apply(false)});
  function clear(){pmin.value=defMin;pmax.value=defMax;$$('input[name=brand]').forEach(function(i){i.checked=false});$$('.fgroup [aria-pressed]').forEach(function(b){b.setAttribute('aria-pressed','false')});q='';sort.value='default';apply(true)}
  $$('[data-clear]').forEach(function(b){b.addEventListener('click',clear)});
  var fl=$('.filters');
  function fopen(o){fl.classList.toggle('open',o);document.body.style.overflow=o?'hidden':'';if(o)$('.f-head button',fl).focus()}
  $('.f-open').addEventListener('click',function(){fopen(true)});
  $$('[data-fclose]').forEach(function(b){b.addEventListener('click',function(){fopen(false)})});
  document.addEventListener('keydown',function(e){if(e.key==='Escape')fopen(false)});
  var si=$('.search-bar input');if(si&&q)si.value=q;
  apply(true);
}
})();
