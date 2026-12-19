(function(){
  var nav=document.getElementById('nav');
  function onScroll(){ nav.classList.toggle('solid', window.scrollY>60); }
  window.addEventListener('scroll',onScroll,{passive:true}); onScroll();
  var lb=document.getElementById('lb'), img=document.getElementById('lbImg'), cap=document.getElementById('lbCap');
  document.querySelectorAll('[data-full]').forEach(function(b){
    b.addEventListener('click',function(){ var vs=b.getAttribute('data-video'); if(vs){ img.hidden=true; vid.hidden=false; vid.src=vs; vid.muted=false; var pp=vid.play(); if(pp&&pp.catch)pp.catch(function(){}); } else { vid.hidden=true; vid.pause(); img.hidden=false; img.src=b.getAttribute('data-full'); } img.alt=b.getAttribute('data-cap')||''; cap.textContent=(window.MAHA_T?window.MAHA_T(b.getAttribute('data-cap')||''):(b.getAttribute('data-cap')||'')); if(lb.showModal){ try{ lb.showModal(); }catch(e){ lb.setAttribute('open',''); } } else { lb.setAttribute('open',''); } });
  });
  var vid=document.getElementById('lbVid');
  function lbClose(){ vid.pause(); if(lb.close) lb.close(); lb.removeAttribute('open'); }
  document.getElementById('lbClose').addEventListener('click',lbClose);
  lb.addEventListener('close',function(){ vid.pause(); var hv=document.querySelector('.hero video'); if(hv){ var p=hv.play(); if(p&&p.catch)p.catch(function(){}); } });
  new MutationObserver(function(){ var hv=document.querySelector('.hero video'); if(hv && lb.hasAttribute('open')) hv.pause(); }).observe(lb,{attributes:true,attributeFilter:['open']});
  lb.addEventListener('click',function(e){ if(e.target===lb) lbClose(); });
  var sheets=[].slice.call(document.querySelectorAll('#stage .sheet')), k=0;
  var reduce=window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if(!reduce){ setInterval(function(){ k=(k+1)%sheets.length; sheets.forEach(function(s,i){ s.className='sheet s'+((i-k+sheets.length)%sheets.length); }); }, 3000); }
  // rail arrows (desktop)
  [].slice.call(document.querySelectorAll('.rail')).forEach(function(r){
    var nav=document.createElement('div'); nav.className='railnav';
    nav.innerHTML='<button type="button" aria-label="Назад">←</button><button type="button" aria-label="Вперёд">→</button>';
    r.parentNode.insertBefore(nav,r);
    var bs=nav.querySelectorAll('button');
    bs[0].addEventListener('click',function(){ r.scrollBy({left:-r.clientWidth*0.8,behavior:'smooth'}); });
    bs[1].addEventListener('click',function(){ r.scrollBy({left:r.clientWidth*0.8,behavior:'smooth'}); });
    function navVis(){ nav.style.visibility = (r.scrollWidth > r.clientWidth + 8) ? '' : 'hidden'; } navVis(); addEventListener('resize',navVis); addEventListener('load',navVis);
  });
  // music player: one audio element, plays on tap only
  (function(){
    var a=document.getElementById('mp'); if(!a) return; var cur=null;
    var PL='<svg><use href="#pl"/></svg>', PA='<svg viewBox="0 0 24 24"><path d="M7 5h3v14H7zM14 5h3v14h-3z"/></svg>';
    function stop(){ if(cur){ cur.classList.remove('on'); cur.querySelector('button').innerHTML=PL; cur.querySelector('.bar i').style.transform='scaleX(0)'; } cur=null; }
    [].slice.call(document.querySelectorAll('.player li')).forEach(function(li){
      var b=li.querySelector('button');
      b.addEventListener('click',function(){
        if(cur===li){ if(a.paused){ a.play(); b.innerHTML=PA; } else { a.pause(); b.innerHTML=PL; } return; }
        stop(); document.querySelectorAll('video').forEach(function(v){ if(!v.muted) v.pause(); });
        cur=li; li.classList.add('on'); b.innerHTML=PA; a.src=b.getAttribute('data-src'); var p=a.play(); if(p&&p.catch)p.catch(function(){ stop(); });
      });
    });
    a.addEventListener('timeupdate',function(){ if(cur&&a.duration) cur.querySelector('.bar i').style.transform='scaleX('+(a.currentTime/a.duration)+')'; });
    a.addEventListener('ended',stop);
  })();
  // invitation video: sound on tap
  (function(){ var v=document.getElementById('invVid'), b=document.getElementById('invSnd'); if(!v||!b) return;
    function lbl(){ b.textContent = v.muted ? (window.MAHA_T?window.MAHA_T('♪ Со звуком'):'♪ Со звуком') : (window.MAHA_T?window.MAHA_T('Без звука'):'Без звука'); }
    b.addEventListener('click',function(){ v.muted=!v.muted; if(!v.muted){ v.currentTime=0; var mp=document.getElementById('mp'); if(mp) mp.pause(); } var p=v.play(); if(p&&p.catch)p.catch(function(){}); lbl(); });
  })();
// before/after: drag to compare; a one-time hint sweep when it first comes into view
  (function(){
    var ba=document.getElementById('ba'), r=document.getElementById('baRange'); if(!ba||!r) return;
    function set(v){ ba.style.setProperty('--p', v+'%'); }
    r.addEventListener('input',function(){ set(r.value); });
    if(reduce || !('IntersectionObserver' in window)) return;
    var done=false, touched=false; r.addEventListener('pointerdown',function(){ touched=true; });
    var io2=new IntersectionObserver(function(es){ es.forEach(function(e){ if(e.isIntersecting && !done){ done=true; io2.disconnect();
      var t0=null, seq=[[50,22],[22,78],[78,50]], k=0, dur=900;
      function step(ts){ if(touched) return; if(!t0) t0=ts; var q=Math.min(1,(ts-t0)/dur), ease=q<.5?2*q*q:1-Math.pow(-2*q+2,2)/2, a=seq[k][0], b=seq[k][1], v=a+(b-a)*ease; set(v); r.value=v;
        if(q<1) requestAnimationFrame(step); else if(++k<seq.length){ t0=null; requestAnimationFrame(step); } }
      setTimeout(function(){ requestAnimationFrame(step); }, 400);
    } }); },{threshold:.6});
    io2.observe(ba);
  })();
  // reading progress line + manifesto word fill (both follow the scroll)
  (function(){
    var bar=document.querySelector('.progress'), fill=document.querySelector('.manifesto .fill'), ticking=false;
    if(reduce){ if(fill) fill.style.setProperty('--fill','100%'); }
    function upd(){
      ticking=false;
      var d=document.documentElement, max=d.scrollHeight-innerHeight;
      if(bar) bar.style.transform='scaleX('+(max>0?Math.min(1,scrollY/max):0)+')';
      if(fill && !reduce){ var r=fill.parentNode.getBoundingClientRect(), p=(innerHeight*0.85-r.top)/(r.height+innerHeight*0.35); p=Math.max(0,Math.min(1,p)); fill.style.setProperty('--fill',(p*100).toFixed(1)+'%'); }
    }
    addEventListener('scroll',function(){ if(!ticking){ ticking=true; requestAnimationFrame(upd); } },{passive:true});
    addEventListener('resize',upd); upd();
  })();
  // desktop cursor: a cream circle "Смотреть" over works
  (function(){
    var c=document.querySelector('.cursor'); if(!c) return;
    if(reduce || !(window.matchMedia&&window.matchMedia('(hover:hover) and (pointer:fine)').matches)){ c.remove(); return; }
    var on=false, x=-200, y=-200;
    document.addEventListener('mousemove',function(e){
      x=e.clientX; y=e.clientY;
      var t=e.target.closest && e.target.closest('.card, .feature.trip, .jub, .b-img, .vcircle');
      if(t){ if(!on){ c.textContent=window.MAHA_T?window.MAHA_T('Смотреть'):'Смотреть'; } on=true; } else on=false;
      c.style.transform='translate3d('+x+'px,'+y+'px,0) scale('+(on?1:0)+')';
    },{passive:true});
    document.addEventListener('mouseleave',function(){ on=false; c.style.transform='translate3d('+x+'px,'+y+'px,0) scale(0)'; });
  })();
  // page language for messenger drafts: /uz/ is always Uzbek, other pages follow the RU/TJ/EN switch
  window.MAHA_PAGE_LANG=function(){ if(/^\/uz\//.test(location.pathname)) return 'uz'; if(/^\/en\//.test(location.pathname)) return 'en'; var l=window.MAHA_LANG||'ru'; return /^(ru|en|tj)$/.test(l)?l:'ru'; };
  window.MAHA_FORM_L={
    ru:{hi:'Здравствуйте, Маха!', need:'Нужно: ', from:function(p){ return '(со страницы mahastudio.art'+p+')'; }},
    en:{hi:'Hello, Maha!', need:'I need: ', from:function(p){ return '(from mahastudio.art'+p+')'; }},
    tj:{hi:'Ассалому алейкум, Маха!', need:'Ба ман лозим: ', from:function(p){ return '(аз саҳифаи mahastudio.art'+p+')'; }},
    uz:{hi:'Assalomu alaykum, Maha!', need:'Menga kerak: ', from:function(p){ return '(mahastudio.art'+p+' sahifasidan)'; }}
  };
  // ready-made WhatsApp texts in links: rewrite into the page language at the moment of the click
  (function(){
    var T={
      'Здравствуйте, Маха! Хочу обсудить проект.':{ev:'',en:'Hello, Maha! I would like to discuss a project.',tj:'Ассалому алейкум, Маха! Мехоҳам дар бораи лоиҳа гуфтугӯ кунам.',uz:'Assalomu alaykum, Maha! Loyiha haqida gaplashmoqchiman.'},
      'Здравствуйте, Маха! Хочу сайт.':{ev:'new_site',en:'Hello, Maha! I would like a website.',tj:'Ассалому алейкум, Маха! Ба ман сайт лозим.',uz:'Assalomu alaykum, Maha! Menga sayt kerak.'},
      'Здравствуйте, Маха! Хочу обсудить сайт.':{ev:'new_site',en:'Hello, Maha! I would like to discuss a website.',tj:'Ассалому алейкум, Маха! Мехоҳам дар бораи сайт гуфтугӯ кунам.',uz:'Assalomu alaykum, Maha! Sayt haqida gaplashmoqchiman.'},
      'Здравствуйте, Маха! Хочу обновить действующий сайт. Вот ссылка:':{ev:'update_site',sp:1,en:'Hello, Maha! I would like to update my current website. Here is the link:',tj:'Ассалому алейкум, Маха! Мехоҳам сайти ҳозираамро нав кунам. Ин пайванд:',uz:'Assalomu alaykum, Maha! Amaldagi saytni yangilamoqchiman. Mana havola:'}
    };
    document.addEventListener('click',function(e){
      var a=e.target.closest&&e.target.closest('a[href*="wa.me/"]'); if(!a) return;
      var l=window.MAHA_PAGE_LANG(); var h=a.getAttribute('href'), i=h.indexOf('text=');
      if(!a.hasAttribute('data-ru-href')){ if(i<0) return; a.setAttribute('data-ru-href',h); }
      h=a.getAttribute('data-ru-href'); i=h.indexOf('text=');
      var t=''; try{ t=decodeURIComponent(h.slice(i+5)).trim(); }catch(x){ return; }
      var r=T[t]; if(!r) return;
      if(r.ev && !a.getAttribute('data-ev')) a.setAttribute('data-ev', r.ev==='new_site'?'new_site':'update_site');
      a.setAttribute('href', l==='ru'?h : h.slice(0,i+5)+encodeURIComponent(r[l]+(r.sp?' ':'')));
    },true);
  })();
  // contact form: choose services and/or write a few words -> WhatsApp draft or Telegram (copied + opened).
  // Analytics gets only channel, page and service keys — never the visitor's text or contacts.
  (function(){
    var f=document.getElementById('call'); if(!f||f.tagName!=='FORM') return;
    var chips=[].slice.call(f.querySelectorAll('.chips button')), txt=document.getElementById('cmText'), err=document.getElementById('cmErr'), ok=document.getElementById('cmOk'), tg=document.getElementById('cmTg');
    var WA='992200119044', TG='Mahchik81';
    function set(b,on){ b.classList.toggle('on',on); b.setAttribute('aria-pressed',on?'true':'false'); }
    chips.forEach(function(b){ b.setAttribute('data-ru', b.textContent); set(b,false);
      b.addEventListener('click',function(){ set(b,!b.classList.contains('on')); err.hidden=true; }); });
    // preselect the service of the page the visitor came from
    var p=location.pathname, pre='';
    if(/^\/(sites|uz|dil)\//.test(p)) pre='site';
    else if(/^\/services\/video\/|^\/works\/bihur\//.test(p)) pre='video';
    else if(/^\/services\/cartoons\//.test(p)) pre='cartoon';
    else if(/^\/services\/music\//.test(p)) pre='music';
    else if(/^\/services\/3d\/|^\/works\/sherozi\/|^\/en\/architectural/.test(p)) pre='3d';
    else if(/^\/brand/.test(p)) pre='design';
    else if(/^\/works\/jubilee\/|^\/services\/family\//.test(p)) pre='video';
    else if(/^\/services\/marketplace\//.test(p)) pre='design';
    chips.forEach(function(b){ if(b.getAttribute('data-svc')===pre) set(b,true); });
    if(txt) txt.addEventListener('input',function(){ err.hidden=true; });
    function picked(){ return chips.filter(function(b){ return b.classList.contains('on'); }); }
    // the draft is written in the language of the open page; the visitor's own words go as typed
    function clean(s){ return s.replace(/[ ⁠]/g,' ').replace(/‑/g,'-').replace(/\s+/g,' ').trim(); }
    function message(){
      var L=window.MAHA_FORM_L[window.MAHA_PAGE_LANG()];
      var need=picked().map(function(b){ return clean(b.textContent); }).join(', ');
      var own=txt?txt.value.trim():'';
      if(!need && !own){ err.hidden=false; (txt||f).focus(); return null; }
      var m=L.hi; if(need) m+='\n'+L.need+need+'.'; if(own) m+='\n'+own;
      m+='\n'+L.from(p); return m;
    }
    // one event per click: whatsapp_click / telegram_click (the same names the links use)
    function track(ch){ if(typeof window.gtag!=='function') return; var svc=picked().map(function(b){ return b.getAttribute('data-svc'); }).join(',');
      var prm={channel:ch, page_path:p, page_lang:window.MAHA_PAGE_LANG(), service:svc||'text_only', button_location:'contact_form'};
      window.gtag('event',ch+'_click',prm); }
    function done(){ ok.hidden=false; err.hidden=true; }
    f.addEventListener('submit',function(e){ e.preventDefault(); var m=message(); if(!m) return; track('whatsapp');
      window.open('https://wa.me/'+WA+'?text='+encodeURIComponent(m),'_blank','noopener'); ok.textContent=window.MAHA_T?window.MAHA_T('Отправьте сообщение в чате.'):'Отправьте сообщение в чате.'; done(); });
    if(tg) tg.addEventListener('click',function(){ var m=message(); if(!m) return; track('telegram');
      var w=window.open('https://t.me/'+TG+'?text='+encodeURIComponent(m),'_blank','noopener');
      function shown(copied){ var s=copied?'Заявка скопирована. Если текста нет в поле, вставьте его и отправьте сообщение в чате.':'Отправьте сообщение в чате.'; ok.textContent=window.MAHA_T?window.MAHA_T(s):s; done(); }
      try{ navigator.clipboard.writeText(m).then(function(){ shown(true); },function(){ shown(false); }); }catch(x){ shown(false); } });
  })();  // living cards: play a short clip on hover (desktop) or when centred on screen (phone)
  var lives=[].slice.call(document.querySelectorAll('.card .live'));
  function liveOn(v){ if(!v.src){ v.src=v.getAttribute('data-src'); } var p=v.play(); if(p&&p.catch)p.catch(function(){}); v.parentNode.classList.add('on'); }
  function liveOff(v){ v.pause(); v.parentNode.classList.remove('on'); }
  var canHover=window.matchMedia&&window.matchMedia('(hover:hover)').matches;
  if(!reduce){
    if(canHover){ lives.forEach(function(v){ var c=v.parentNode; c.addEventListener('mouseenter',function(){liveOn(v);}); c.addEventListener('mouseleave',function(){liveOff(v);}); }); }
    else if('IntersectionObserver' in window){ var lio=new IntersectionObserver(function(es){es.forEach(function(e){ e.isIntersecting?liveOn(e.target):liveOff(e.target); });},{rootMargin:'-30% 0px -30% 0px'}); lives.forEach(function(v){lio.observe(v);}); }
  }
  // scroll reveal: only for blocks that start below the first screen
  if(!reduce && 'IntersectionObserver' in window){
    var targets=[].slice.call(document.querySelectorAll('.chap, .ch-head, .do-head, .b, .trip-wrap, .jub, .feature, .print, .brandlink, .launch, .idea, .vcircle, .vchat, .v, .why article, .steps li, .about > *, .ts-in > *, .cgrid'));
    var vh=window.innerHeight;
    var rio=new IntersectionObserver(function(es){es.forEach(function(e){ if(e.isIntersecting){ e.target.classList.add('rv-in'); e.target.classList.remove('rv'); rio.unobserve(e.target); } });},{rootMargin:'0px 0px -8% 0px'});
    targets.forEach(function(el,i){ if(el.getBoundingClientRect().top>vh){ el.classList.add('rv'); el.style.transitionDelay=((i%3)*80)+'ms'; rio.observe(el); } });
    setTimeout(function(){ document.querySelectorAll('.rv').forEach(function(el){ el.classList.add('rv-in'); el.classList.remove('rv'); }); }, 12000);
  }  if('IntersectionObserver' in window){
    var io=new IntersectionObserver(function(es){es.forEach(function(e){var v=e.target; if(e.isIntersecting){var p=v.play(); if(p&&p.catch)p.catch(function(){});} else v.pause();});},{threshold:.15});
    document.querySelectorAll('video:not(.live)').forEach(function(v){ if(v.closest('.vrev')) return; io.observe(v); });
  }
})();
/* mobile menu (burger) */
(function(){
  var b=document.querySelector('.burger'), m=document.getElementById('mmenu'); if(!b||!m) return;
  function open(o){ m.classList.toggle('open',o); document.body.classList.toggle('mm-lock',o); b.setAttribute('aria-expanded',o?'true':'false'); }
  b.addEventListener('click',function(){ open(true); });
  m.querySelector('.mm-close').addEventListener('click',function(){ open(false); });
  m.querySelectorAll('a').forEach(function(a){ a.addEventListener('click',function(){ open(false); }); });
  document.addEventListener('keydown',function(e){ if(e.key==='Escape') open(false); });
})();

/* works filter */
(function(){
  var f=document.querySelector('.wfilter'); if(!f) return;
  var items=[].slice.call(document.querySelectorAll('.wgrid .w'));
  f.addEventListener('click',function(e){ var b=e.target.closest('button'); if(!b) return;
    f.querySelectorAll('button').forEach(function(x){ x.classList.toggle('on',x===b); });
    var k=b.getAttribute('data-f'); items.forEach(function(it){ it.hidden = !(k==='all' || (' '+it.getAttribute('data-cat')+' ').indexOf(' '+k+' ')>-1); }); });
})();

/* works: preselect filter from ?f= */
(function(){ var f=document.querySelector('.wfilter'); if(!f) return; var k=new URLSearchParams(location.search).get('f'); if(!k) return; var b=f.querySelector('[data-f="'+k+'"]'); if(b) b.click(); })();

// GA4: contact clicks (WhatsApp / Telegram / Instagram), site intents, contact form
(function(){
  function ga(){ if(typeof window.gtag==='function') window.gtag.apply(null,arguments); }
  function where(a){ var s=a.closest('header,.mmenu,.dock,footer,#contact,.phero,.bigcta,.minicta,.upgrade,.examples,.cgrid,section'); if(!s) return 'page'; if(s.matches('header')) return 'header'; if(s.matches('.mmenu')) return 'mobile_menu'; if(s.matches('.dock')) return 'bottom_bar'; if(s.matches('footer')) return 'footer'; if(s.id==='contact'||s.matches('.cgrid')) return 'contact_block'; if(s.matches('.phero')) return 'first_screen'; if(s.matches('.bigcta,.minicta')) return 'cta_block'; if(s.matches('.upgrade')) return 'update_block'; if(s.matches('.examples')) return 'examples'; return s.id||'section'; }
  function svcOf(pth){ return /^\/(sites|uz|dil)\//.test(pth)?'site':/^\/services\/video\/|^\/works\/(bihur|jubilee)\//.test(pth)?'video':/^\/services\/cartoons\//.test(pth)?'cartoon':/^\/services\/music\//.test(pth)?'music':/^\/services\/3d\/|^\/works\/sherozi\/|^\/en\/architectural/.test(pth)?'3d':/^\/brand|^\/services\/marketplace\//.test(pth)?'design':/^\/services\/family\//.test(pth)?'video':'general'; }
  function intent(a,h){ var d=a.getAttribute('data-ev'); if(d) return d; var t=''; try{ t=decodeURIComponent((h.split('text=')[1]||'')).toLowerCase(); }catch(e){}
    if(/обновить|yangilamoqchiman/.test(t)) return 'update_site';
    if(/новый сайт|yangi sayt|хочу сайт|обсудить сайт|sayt haqida/.test(t)) return 'new_site';
    return ''; }
  document.addEventListener('click',function(e){
    var a=e.target.closest&&e.target.closest('a[href]'); if(!a) return; var h=a.href;
    var ch=/wa\.me\//.test(h)?'whatsapp':/t\.me\//.test(h)?'telegram':/instagram\.com\//.test(h)?'instagram':''; if(!ch) return;
    var p={channel:ch, button_text:(a.textContent||a.getAttribute('aria-label')||'').replace(/\s+/g,' ').trim().slice(0,60), button_location:where(a), page_path:location.pathname, page_lang:(document.documentElement.lang||'ru')};
    var it=intent(a,h); if(it) p.intent=it;
    p.service=svcOf(location.pathname);
    ga('event',ch+'_click',p);
    if(it==='new_site') ga('event','lead_new_site',p);
    if(it==='update_site') ga('event','lead_update_site',p);
  },true);
})();
/* Dil order demo: menu -> cake -> message preview (no personal data, nothing is sent) */
(function(){
  var d=document.getElementById('dilDemo'); if(!d||!d.showModal) return;
  var openers=document.querySelectorAll('[data-dil-demo]');
  function font(){ if(document.getElementById('prataFont')) return; var l=document.createElement('link'); l.id='prataFont'; l.rel='stylesheet'; l.href='https://fonts.googleapis.com/css2?family=Prata&display=swap'; document.head.appendChild(l); }
  function go(n){
    d.querySelectorAll('.dd-step').forEach(function(s){ s.hidden = s.getAttribute('data-step')!==String(n); });
    d.querySelectorAll('.dd-steps li').forEach(function(li,i){ li.classList.toggle('on', i===n-1); });
    if(n===3){ d.querySelectorAll('.dd-group').forEach(function(g){ var k=g.getAttribute('data-k'), on=g.querySelector('[aria-pressed="true"]'), out=d.querySelector('[data-v="'+k+'"]'); if(out&&on) out.textContent=on.textContent; }); }
    var ph=d.querySelector('.dd-phone'); if(ph) ph.scrollTop=0;
    var h=d.querySelector('.dd-step[data-step="'+n+'"] h3'); if(h){ h.setAttribute('tabindex','-1'); h.focus({preventScroll:true}); }
  }
  openers.forEach(function(b){ b.addEventListener('click',function(){ font(); go(1); d.showModal(); document.body.classList.add('mm-lock'); if(window.gtag) gtag('event','dil_demo_open',{page_path:location.pathname}); }); });
  d.addEventListener('close',function(){ document.body.classList.remove('mm-lock'); });
  d.addEventListener('click',function(e){
    var t=e.target;
    if(t===d){ d.close(); return; }
    var c=t.closest('[data-dd-close]'); if(c){ d.close(); return; }
    var g=t.closest('[data-dd-go]'); if(g){ go(+g.getAttribute('data-dd-go')); if(g.getAttribute('data-dd-go')==='3' && window.gtag) gtag('event','dil_demo_preview',{page_path:location.pathname}); return; }
    var chip=t.closest('.dd-chips button'); if(chip){ chip.parentNode.querySelectorAll('button').forEach(function(x){ x.setAttribute('aria-pressed', x===chip?'true':'false'); }); }
  });
})();
/* dock v2: show the bottom contact bar only after the first screen (its buttons would duplicate the hero's) */
(function(){
  var d=document.querySelector('.dock'); if(!d) return;
  var h=document.querySelector('.hero .btns, .hero .ctas, .phero .btns') || document.querySelector('.hero, .phero');
  if(!h){ d.classList.add('on'); return; }
  function upd(){ d.classList.add('on'); }
  addEventListener('scroll',upd,{passive:true}); addEventListener('resize',upd); upd();
})();
/* video reviews v2: play on tap */
(function(){
  document.querySelectorAll('.circle.vrev video').forEach(function(v){
    v.addEventListener('ended',function(){ var c=v.closest('.circle'); c.classList.remove('playing'); v.currentTime=0; v.load(); });
  });
  document.addEventListener('click',function(e){
    var c=e.target.closest && e.target.closest('.circle.vrev'); if(!c) return;
    e.preventDefault(); var v=c.querySelector('video');
    if(v.paused){
      document.querySelectorAll('.circle.vrev.playing').forEach(function(o){ if(o!==c){ o.querySelector('video').pause(); o.classList.remove('playing'); } });
      v.muted=false; var mp=document.getElementById('mp'); if(mp&&mp.pause) mp.pause(); var p=v.play(); if(p&&p.catch) p.catch(function(){}); c.classList.add('playing');
    } else { v.pause(); c.classList.remove('playing'); }
  });
})();