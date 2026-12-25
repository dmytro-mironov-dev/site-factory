/* Ukraińska Knajpa — small helpers, no framework */
(function(){
'use strict';
var $=function(s,c){return (c||document).querySelector(s)},$$=function(s,c){return Array.prototype.slice.call((c||document).querySelectorAll(s))};
var HOURS={0:[12,23],1:[12,22],2:[12,22],3:[12,22],4:[12,22],5:[12,23],6:[12,23]};
var PHONE='+48 660 003 265';
function hh(n){return (n<10?'0':'')+n+':00'}

/* mobile menu */
var tg=$('.nav-toggle'),nav=$('#nav');
if(tg&&nav){
  nav.hidden=true;
  var mq=window.matchMedia('(max-width:900px)');
  var sync=function(){if(!mq.matches){nav.hidden=false}else if(tg.getAttribute('aria-expanded')!=='true'){nav.hidden=true}};
  tg.addEventListener('click',function(){var o=tg.getAttribute('aria-expanded')==='true';tg.setAttribute('aria-expanded',String(!o));nav.hidden=o});
  document.addEventListener('keydown',function(e){if(e.key==='Escape'&&tg.getAttribute('aria-expanded')==='true'){tg.click();tg.focus()}});
  if(mq.addEventListener){mq.addEventListener('change',sync)}
  sync();
}

/* open today + hours table */
var now=new Date(),d=now.getDay(),h=HOURS[d];
$$('[data-today]').forEach(function(el){
  var open=now.getHours()+now.getMinutes()/60,isOpen=open>=h[0]&&open<h[1];
  el.innerHTML='<b>'+(isOpen?'Teraz otwarte':'Dziś otwarte')+'</b> '+hh(h[0])+'–'+hh(h[1])+(el.hasAttribute('data-addr')?'<span class="dim">ul. Kotlarska 40, Wrocław</span>':'');
});
$$('tr[data-days]').forEach(function(tr){
  if(tr.getAttribute('data-days').split(',').indexOf(String(d))>-1){tr.classList.add('today');tr.setAttribute('aria-current','date')}
});

/* plates lift when the name is tapped */
$$('li[data-plate]').forEach(function(li){
  var p=document.getElementById(li.getAttribute('data-plate'));if(!p)return;
  var on=function(v){return function(){li.classList.toggle('on',v);p.classList.toggle('on',v)}};
  li.addEventListener('mouseenter',on(true));li.addEventListener('mouseleave',on(false));
  li.addEventListener('click',function(){
    $$('.plate.on').forEach(function(x){x.classList.remove('on')});$$('li.on').forEach(function(x){x.classList.remove('on')});
    on(true)();p.scrollIntoView({inline:'center',block:'nearest',behavior:'smooth'});
  });
});

/* menu tabs scroll-spy */
var tabs=$$('.tabs a');
if(tabs.length&&'IntersectionObserver' in window){
  var secs=tabs.map(function(a){return document.getElementById(a.hash.slice(1))}).filter(Boolean);
  var strip=$('.tabs');
  var io=new IntersectionObserver(function(es){
    es.forEach(function(e){
      if(!e.isIntersecting)return;
      tabs.forEach(function(a){var on=a.hash==='#'+e.target.id;a.setAttribute('aria-current',on?'true':'false');
        if(on&&strip.scrollWidth>strip.clientWidth){strip.scrollTo({left:a.offsetLeft-24,behavior:'smooth'})}});
    });
  },{rootMargin:'-30% 0px -60% 0px'});
  secs.forEach(function(s){io.observe(s)});
}

/* booking preview widget (demo, nothing is sent) */
var f=$('#book');
if(f){
  var DAYS=['niedz.','pon.','wt.','śr.','czw.','pt.','sob.'];
  var MON=['sty','lut','mar','kwi','maj','cze','lip','sie','wrz','paź','lis','gru'];
  var LONG=['niedziela','poniedziałek','wtorek','środa','czwartek','piątek','sobota'];
  var strip2=$('#days'),times=$('#times'),size=1,
      sz=$('#size'),so=$('#size-out'),sh=$('#size-hint'),dh=$('#day-hint'),th=$('#time-hint');
  var start=new Date();start.setHours(0,0,0,0);
  var picked=null;
  for(var i=0;i<14;i++){
    var dt=new Date(start);dt.setDate(start.getDate()+i);
    var hr=HOURS[dt.getDay()],closed=!hr;
    var lab=document.createElement('label');
    var id='d'+i;
    lab.innerHTML='<input type="radio" name="date" id="'+id+'" value="'+dt.getFullYear()+'-'+(dt.getMonth()+1)+'-'+dt.getDate()+'"'+(closed?' disabled':'')+(i===0?' checked':'')+'><span class="day'+(i===0?' is-today':'')+'" aria-label="'+LONG[dt.getDay()]+' '+dt.getDate()+' '+MON[dt.getMonth()]+(i===0?', dziś':'')+'">'+DAYS[dt.getDay()]+'<b>'+dt.getDate()+'</b><em>'+(i===0?'dziś':MON[dt.getMonth()])+'</em></span>';
    lab.firstChild._date=dt;strip2.appendChild(lab);
  }
  var curDate=function(){var c=$('input[name=date]:checked',f);return c?c._date:null};
  var renderTimes=function(){
    var dt=curDate();times.innerHTML='';if(!dt)return;
    var hr=HOURS[dt.getDay()],last=hr[1]-1,mins=[];
    for(var m=hr[0]*60;m<=last*60;m+=15)mins.push(m);
    var isToday=dt.getTime()===start.getTime(),n=new Date(),nm=n.getHours()*60+n.getMinutes()+30;
    if(isToday)mins=mins.filter(function(m){return m>=nm});
    var wk=dt.getDay()===0||dt.getDay()===6;
    dh.textContent=wk?'W weekendy prosimy o telefon: nie zawsze możemy przyjąć rezerwację.':'';
    dh.className='hint'+(wk?' warn':'');
    if(!mins.length){th.textContent='Na dziś nie ma już wolnych godzin w podglądzie. Zadzwoń: '+PHONE;return}
    th.textContent='Godziny są orientacyjne (otwarte '+hh(hr[0])+'–'+hh(hr[1])+').';
    mins.forEach(function(m){
      var t=('0'+Math.floor(m/60)).slice(-2)+':'+('0'+m%60).slice(-2);
      var l=document.createElement('label');
      l.innerHTML='<input type="radio" name="time" value="'+t+'" required><span class="chip">'+t+'</span>';
      times.appendChild(l);
    });
  };
  var plural=function(n){return n===1?'osoba':(n%10>=2&&n%10<=4&&(n%100<10||n%100>=20)?'osoby':'osób')};
  var summary=function(){
    var dt=curDate(),t=$('input[name=time]:checked',f),dl=$('#sum');
    var rows=[['Dzień',dt?LONG[dt.getDay()]+', '+dt.getDate()+' '+MON[dt.getMonth()]:'-'],['Goście',size+' '+plural(size)],['Godzina',t?t.value:'wybierz godzinę']];
    dl.innerHTML=rows.map(function(r){return '<dt>'+r[0]+'</dt><dd>'+r[1]+'</dd>'}).join('');
  };
  var setSize=function(n){
    size=Math.max(1,Math.min(12,n));so.textContent=size;$('#size-in').value=size;
    $('#minus').disabled=size<=1;$('#plus').disabled=size>=12;
    sh.textContent=size>=9?'Większa grupa? Zadzwoń, ustalimy stoły: '+PHONE:'Większa grupa? Zadzwoń: '+PHONE+'.';
    sh.className='hint'+(size>=9?' warn':'');summary();
  };
  $('#minus').addEventListener('click',function(){setSize(size-1)});
  $('#plus').addEventListener('click',function(){setSize(size+1)});
  f.addEventListener('change',function(e){if(e.target.name==='date')renderTimes();summary()});
  $$('[data-note]').forEach(function(c){
    c.addEventListener('change',function(){
      var ta=$('#note'),w=c.value;
      ta.value=c.checked?(ta.value?ta.value+', ':'')+w:ta.value.split(', ').filter(function(x){return x&&x!==w}).join(', ');
    });
  });
  f.addEventListener('submit',function(e){
    e.preventDefault();
    if(!f.reportValidity())return;
    var t=$('input[name=time]:checked',f),dt=curDate();
    $('#done-text').textContent=LONG[dt.getDay()]+', '+dt.getDate()+' '+MON[dt.getMonth()]+', godz. '+t.value+', '+size+' '+plural(size)+'.';
    f.hidden=true;var dn=$('#done');dn.hidden=false;dn.setAttribute('tabindex','-1');dn.focus();
  });
  $('#again').addEventListener('click',function(){f.reset();var dn=$('#done');dn.hidden=true;f.hidden=false;setSize(1);renderTimes();summary()});
  renderTimes();setSize(1);
}

/* contact form preview */
var cf=$('#cform');
if(cf){cf.addEventListener('submit',function(e){e.preventDefault();if(!cf.reportValidity())return;cf.hidden=true;var o=$('#cdone');o.hidden=false;o.setAttribute('tabindex','-1');o.focus()})}
})();
