(function(){
'use strict';
var $=function(s,r){return(r||document).querySelector(s)},$$=function(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s))};
var HOURS={0:[12,23],1:[12,22],2:[12,22],3:[12,22],4:[12,22],5:[12,23],6:[12,23]};
var DAYS=['niedziela','poniedziałek','wtorek','środa','czwartek','piątek','sobota'];
var DAYS_ACC=['niedzielę','poniedziałek','wtorek','środę','czwartek','piątek','sobotę'];
var SH=['ndz','pon','wt','śr','czw','pt','sob'];
var MON=['sty','lut','mar','kwi','maj','cze','lip','sie','wrz','paź','lis','gru'];
var MONF=['stycznia','lutego','marca','kwietnia','maja','czerwca','lipca','sierpnia','września','października','listopada','grudnia'];
var PHONE='+48 660 003 265';
function p2(n){return n<10?'0'+n:''+n}

/* mobile menu */
var burger=$('.burger'),nav=$('#nav');
if(burger&&nav){
  burger.addEventListener('click',function(){var o=nav.classList.toggle('open');burger.setAttribute('aria-expanded',o)});
  document.addEventListener('keydown',function(e){if(e.key==='Escape'&&nav.classList.contains('open')){nav.classList.remove('open');burger.setAttribute('aria-expanded','false');burger.focus()}});
}

/* open today */
var now=new Date(),d=now.getDay(),mins=now.getHours()*60+now.getMinutes(),txt,state='open';
try{
  var wp={};new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Warsaw',weekday:'short',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(now).forEach(function(x){wp[x.type]=x.value});
  var wd={Sun:0,Mon:1,Tue:2,Wed:3,Thu:4,Fri:5,Sat:6}[wp.weekday];
  if(wd!==undefined){d=wd;mins=(+wp.hour)*60+(+wp.minute)}
}catch(e){}
var h=HOURS[d];
if(mins<h[0]*60){state='closed';txt='Zamknięte, otwieramy o '+h[0]+':00'}
else if(mins<h[1]*60){txt='Otwarte do '+h[1]+':00'}
else{state='closed';txt='Zamknięte, jutro od '+HOURS[(d+1)%7][0]+':00'}
$$('[data-open]').forEach(function(el){el.textContent=txt;el.setAttribute('data-state',state)});
$$('.hours tr[data-day]').forEach(function(tr){if(+tr.getAttribute('data-day')===d)tr.setAttribute('aria-current','date')});

/* menu tabs scroll-spy */
var tabs=$$('.tabs a');
if(tabs.length&&'IntersectionObserver' in window){
  var secs=tabs.map(function(a){return document.getElementById(a.getAttribute('href').slice(1))}).filter(Boolean);
  var setCur=function(id){tabs.forEach(function(a){var on=a.getAttribute('href')==='#'+id;if(on){a.setAttribute('aria-current','true');var ul=a.closest('ul');ul.scrollTo({left:a.offsetLeft-ul.clientWidth/2+a.offsetWidth/2,behavior:'smooth'})}else a.removeAttribute('aria-current')})};
  var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting)setCur(e.target.id)})},{rootMargin:'-20% 0px -70% 0px'});
  secs.forEach(function(s){io.observe(s)});
}

/* booking widget (demo) */
var form=$('#booking');
if(form){
  var sel={date:null,size:2,time:null};
  var dateBox=$('#dates'),slotBox=$('#slots'),out=$('#size-out'),minus=$('#minus'),plus=$('#plus'),err=$('#err');
  var wk=$('#weekend-hint'),big=$('#big-hint');
  var days=[];
  for(var i=0;i<14;i++){var dt=new Date(now.getFullYear(),now.getMonth(),now.getDate()+i);days.push(dt)}
  days.forEach(function(dt,i){
    var b=document.createElement('button');b.type='button';b.className='date'+(i===0?' today':'');b.setAttribute('aria-pressed','false');
    b.setAttribute('aria-label',DAYS[dt.getDay()]+' '+dt.getDate()+' '+MONF[dt.getMonth()]+(i===0?', dziś':''));
    b.innerHTML='<span>'+SH[dt.getDay()]+'</span><b>'+dt.getDate()+'</b><span>'+MON[dt.getMonth()]+'</span>';
    if(!HOURS[dt.getDay()])b.disabled=true;
    b.addEventListener('click',function(){pickDate(i)});
    dateBox.appendChild(b);
  });
  function pickDate(i){
    sel.date=days[i];sel.time=null;
    $$('.date',dateBox).forEach(function(b,j){b.setAttribute('aria-pressed',j===i)});
    var dow=sel.date.getDay();
    wk.hidden=!(dow===0||dow===6);
    buildSlots();sum();
  }
  function buildSlots(){
    slotBox.innerHTML='';var hh=HOURS[sel.date.getDay()],isToday=sel.date.toDateString()===now.toDateString();
    var start=hh[0]*60,end=hh[1]*60-60,any=false;
    for(var m=start;m<=end;m+=15){
      var b=document.createElement('button');b.type='button';b.className='chip';b.textContent=p2(Math.floor(m/60))+':'+p2(m%60);b.setAttribute('aria-pressed','false');
      if(isToday&&m<=mins+30)b.disabled=true;else any=true;
      (function(btn,t){btn.addEventListener('click',function(){sel.time=t;$$('.chip',slotBox).forEach(function(c){c.setAttribute('aria-pressed',c===btn)});sum()})})(b,b.textContent);
      slotBox.appendChild(b);
    }
    if(!any){slotBox.insertAdjacentHTML('beforeend','<p class="hint">Na dziś nie ma już wolnych godzin. Wybierz inny dzień.</p>')}
  }
  function setSize(n){sel.size=Math.max(1,Math.min(12,n));out.textContent=sel.size;minus.disabled=sel.size<=1;plus.disabled=sel.size>=12;big.hidden=sel.size<8;sum()}
  minus.addEventListener('click',function(){setSize(sel.size-1)});
  plus.addEventListener('click',function(){setSize(sel.size+1)});
  function persons(n){return n===1?'1 osoba':(n%10>=2&&n%10<=4&&(n%100<10||n%100>=20))?n+' osoby':n+' osób'}
  function sum(){
    $('#s-date').textContent=sel.date?DAYS[sel.date.getDay()]+', '+sel.date.getDate()+' '+MONF[sel.date.getMonth()]:'wybierz dzień';
    $('#s-size').textContent=persons(sel.size);
    $('#s-time').textContent=sel.time||'wybierz godzinę';
    $('#s-name').textContent=($('#f-name').value||'').trim()||'—';
  }
  $$('.note-chip').forEach(function(c){c.addEventListener('click',function(){
    var on=c.getAttribute('aria-pressed')!=='true';c.setAttribute('aria-pressed',on);
    var ta=$('#f-note'),w=c.textContent.trim(),v=ta.value;
    if(on&&v.indexOf(w)<0)ta.value=(v?v+', ':'')+w;
    if(!on)ta.value=v.replace(new RegExp(',? ?'+w),'').replace(/^, /,'');
  })});
  $('#f-name').addEventListener('input',sum);
  form.addEventListener('submit',function(e){
    e.preventDefault();
    var name=$('#f-name'),tel=$('#f-tel'),msg=[];
    [name,tel].forEach(function(f){f.removeAttribute('aria-invalid')});
    if(!sel.date)msg.push('wybierz dzień');
    if(!sel.time)msg.push('wybierz godzinę');
    if(!name.value.trim()){msg.push('podaj imię');name.setAttribute('aria-invalid','true')}
    if(tel.value.replace(/\D/g,'').length<9){msg.push('podaj numer telefonu');tel.setAttribute('aria-invalid','true')}
    if(msg.length){err.textContent='Uzupełnij: '+msg.join(', ')+'.';return}
    err.textContent='';
    $('#done-text').textContent=name.value.trim()+', zapisaliśmy w podglądzie: '+DAYS_ACC[sel.date.getDay()]+' '+sel.date.getDate()+' '+MONF[sel.date.getMonth()]+', godz. '+sel.time+', '+persons(sel.size)+'.';
    $('#reserve-wrap').classList.add('is-done');
    $('#done-title').focus();
    window.scrollTo({top:$('#reserve-wrap').offsetTop-20});
  });
  var r=$('#reset');if(r)r.addEventListener('click',function(){form.reset();$('#reserve-wrap').classList.remove('is-done');$$('.note-chip').forEach(function(c){c.setAttribute('aria-pressed','false')});sel.time=null;pickDate(0);setSize(2)});
  pickDate(0);setSize(2);
}

/* contact form (demo) */
var cf=$('#cform');
if(cf){
  cf.addEventListener('submit',function(e){e.preventDefault();cf.classList.add('sent');$('.ok',cf).focus()});
  $$('.topic',cf).forEach(function(c){c.addEventListener('click',function(){var ta=$('#c-msg'),w=c.textContent.trim();if(ta.value.indexOf(w)<0)ta.value=(ta.value?ta.value+' ':'')+w+': ';ta.focus()})});
}
})();
