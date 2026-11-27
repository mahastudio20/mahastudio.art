/* Dil — демо-корзина и оформление заказа.
   Ничего не отправляется и не сохраняется: все данные живут только в памяти страницы. */
(function(){
  'use strict';
  var P={
    pist:{n:'Фисташковый круассан',p:24,cro:1,img:'img/t_croissant.jpg'},
    fig:{n:'Тарт с инжиром',p:32,img:'img/t_figtart.jpg'},
    med:{n:'Медовик с орехом',p:28,img:'img/t_medovik.jpg'},
    cro:{n:'Круассан',p:14,cro:1,img:'img/t_cro2.jpg'},
    pan:{n:'Пан-о-шоколя',p:18},
    bun:{n:'Кардамоновая булочка с урюком',p:16},
    cap:{n:'Капучино',p:22}
  };
  var SIZES=[{k:'1',n:'1 кг',p:220,d:'6–8 гостей'},{k:'1.5',n:'1,5 кг',p:320,d:'10–12 гостей'},{k:'2',n:'2 кг',p:420,d:'14–16 гостей'}];
  var FILLS=['Фисташка','Инжир','Гранат','Горный мёд'];
  var FEE=20, ORDER_NO=104;
  var TEST={name:'Гость', phone:'+992 00 000-00-00', addr:'ул. Айни, 10, кв. 5'};
  var MONTHS=['января','февраля','марта','апреля','мая','июня','июля','августа','сентября','октября','ноября','декабря'];
  var WD=['вс','пн','вт','ср','чт','пт','сб'];

  var cart=[]; // {id, qty, cake?:{size, fill}}
  var st={how:'pickup', day:0, time:'', name:TEST.name, phone:TEST.phone, addr:TEST.addr, note:'', wish:'', allergy:''};
  var cakeCfg={size:'1.5', fill:'Гранат'};
  var step='cart';

  var $=function(s,r){return (r||document).querySelector(s);}, $$=function(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s));};
  var dlg=$('#checkout');
  function money(n){ return n+' смн'; }
  function esc(s){ return String(s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];}); }

  /* ---------- time (Dushanbe, UTC+5) ---------- */
  function nowDu(){ var d=new Date(); return new Date(d.getTime()+d.getTimezoneOffset()*60000+5*3600000); }
  function dayDate(i){ var d=nowDu(); d.setHours(0,0,0,0); d.setDate(d.getDate()+i); return d; }
  function dayLabel(i){ var d=dayDate(i); var w=i===0?'Сегодня':i===1?'Завтра':WD[d.getDay()]; return {top:w, bot:d.getDate()+' '+MONTHS[d.getMonth()].slice(0,3)}; }
  function dayLong(i){ var d=dayDate(i); var pre=i===0?'сегодня, ':i===1?'завтра, ':''; return pre+d.getDate()+' '+MONTHS[d.getMonth()]; }
  function slots(){
    if(st.how==='pickup'){ var a=[]; for(var h=8;h<=20;h++) a.push({k:h+':00',h:h}); return a; }
    return [{k:'8:00–10:00',h:8},{k:'10:00–12:00',h:10},{k:'12:00–14:00',h:12},{k:'14:00–16:00',h:14},{k:'16:00–18:00',h:16},{k:'18:00–20:00',h:18}];
  }
  function slotOk(s,day){ if(day>0) return true; var n=nowDu(); var lead=st.how==='pickup'?0.5:1.5; return s.h > n.getHours()+n.getMinutes()/60+lead; }
  function minDay(){ return hasCake()?2:0; }

  /* ---------- cart ---------- */
  function hasCake(){ return cart.some(function(l){return l.id==='cake';}); }
  function cakeLine(){ for(var i=0;i<cart.length;i++) if(cart[i].id==='cake') return cart[i]; return null; }
  function linePrice(l){ if(l.id==='cake'){ var s=SIZES.filter(function(x){return x.k===l.cake.size;})[0]; return s.p; } return P[l.id].p; }
  function lineName(l){ if(l.id==='cake'){ var s=SIZES.filter(function(x){return x.k===l.cake.size;})[0]; return 'Торт «'+l.cake.fill+'», '+s.n; } return P[l.id].n; }
  function subtotal(){ return cart.reduce(function(a,l){return a+linePrice(l)*l.qty;},0); }
  function fee(){ return st.how==='delivery'&&cart.length?FEE:0; }
  function total(){ return subtotal()+fee(); }
  function count(){ return cart.reduce(function(a,l){return a+l.qty;},0); }
  function isCustom(){ return hasCake() && (st.wish.trim()||st.allergy.trim()); }
  function qtyOf(id){ var l=cart.filter(function(x){return x.id===id;})[0]; return l?l.qty:0; }
  function setQty(id,q){ var l=cart.filter(function(x){return x.id===id;})[0]; if(q<=0){ cart=cart.filter(function(x){return x.id!==id;}); } else if(l){ l.qty=q; } else { cart.push({id:id,qty:q}); } sync(); }
  function addCake(){ var l=cakeLine(); if(l){ l.cake={size:cakeCfg.size,fill:cakeCfg.fill}; } else { cart.push({id:'cake',qty:1,cake:{size:cakeCfg.size,fill:cakeCfg.fill}}); } if(st.day<2) st.day=2; sync(); }

  /* ---------- menu buttons ---------- */
  function renderAdds(){
    $$('.add[data-id]').forEach(function(el){
      var id=el.getAttribute('data-id'), q=qtyOf(id), mini=el.classList.contains('mini');
      if(!q){ el.innerHTML='<button type="button" class="'+(mini?'add-mini':'btn fill sm')+'" data-add="'+id+'" aria-label="Добавить: '+esc(P[id].n)+'">'+(mini?'+':'В корзину')+'</button>'; }
      else { el.innerHTML='<span class="stp" role="group" aria-label="'+esc(P[id].n)+': количество"><button type="button" data-dec="'+id+'" aria-label="Меньше">−</button><b>'+q+'</b><button type="button" data-inc="'+id+'" aria-label="Больше">+</button></span>'; }
    });
  }
  function renderBadges(){
    var c=count(); window.__dilCount=c;
    $$('[data-cart-count]').forEach(function(b){ b.textContent=c; b.hidden=!c; });
    var ml=$('[data-mbar-label]'); if(ml) ml.textContent=c? 'Корзина · '+c+' шт · '+money(subtotal()) : 'Заказать выпечку или торт';
    if(window.__dilBar) window.__dilBar();
  }

  /* ---------- cake configurator on page ---------- */
  function renderCakeCfg(){
    var f=$('#order'); if(!f) return;
    var sz=$('[data-cake="size"]',f), fl=$('[data-cake="fill"]',f);
    sz.innerHTML=SIZES.map(function(s){return '<label><input type="radio" name="csize" value="'+s.k+'"'+(s.k===cakeCfg.size?' checked':'')+'><span>'+s.n+' <i>'+s.d+'</i></span></label>';}).join('');
    fl.innerHTML=FILLS.map(function(x){return '<label><input type="radio" name="cfill" value="'+x+'"'+(x===cakeCfg.fill?' checked':'')+'><span>'+x+'</span></label>';}).join('');
    var s=SIZES.filter(function(x){return x.k===cakeCfg.size;})[0];
    $('[data-cake-name]',f).textContent='«'+cakeCfg.fill+'», '+s.n; $('[data-cake-price]',f).textContent=money(s.p);
  }

  /* ---------- checkout render ---------- */
  var ORDER=['cart','recv','review','pay','done'];
  function renderCart(){
    var ul=$('[data-items]'); $('[data-empty]').hidden=!!cart.length; $('[data-subtotal-row]').hidden=!cart.length;
    ul.innerHTML=cart.map(function(l){
      var p=linePrice(l);
      var im=l.id==='cake'?'<img class="ci-img" src="img/t_cake.jpg" alt="">':(P[l.id].img?'<img class="ci-img" src="'+P[l.id].img+'" alt="">':'<span class="ci-img" aria-hidden="true">'+P[l.id].n.charAt(0)+'</span>');
      return '<li>'+im+'<div class="ci-t"><b>'+esc(lineName(l))+'</b><span>'+money(p)+' × '+l.qty+'</span></div>'+
        '<span class="stp" role="group" aria-label="Количество"><button type="button" data-dec="'+l.id+'" aria-label="Меньше">−</button><b>'+l.qty+'</b><button type="button" data-inc="'+l.id+'" aria-label="Больше">+</button></span>'+
        '<b class="ci-s">'+money(p*l.qty)+'</b><button type="button" class="ci-x" data-rm="'+l.id+'" aria-label="Удалить">×</button></li>';
    }).join('');
    $('[data-subtotal]').textContent=money(subtotal());
  }
  function renderRecv(){
    $$('input[name="how"]').forEach(function(r){ r.checked=r.value===st.how; });
    $$('[data-only]').forEach(function(el){ el.hidden=el.getAttribute('data-only')!==st.how; });
    $('[data-fee]').textContent=money(FEE);
    var md=minDay(); if(st.day<md) st.day=md;
    var days=''; for(var i=0;i<6;i++){ var L=dayLabel(i), dis=i<md; days+='<button type="button" data-day="'+i+'" aria-pressed="'+(i===st.day)+'"'+(dis?' disabled':'')+'><b>'+L.top+'</b><span>'+L.bot+'</span></button>'; }
    $('[data-dates]').innerHTML=days; $('[data-cake-note]').hidden=!hasCake();
    var sl=slots(); if(!sl.some(function(s){return s.k===st.time && slotOk(s,st.day);})){ var f=sl.filter(function(s){return slotOk(s,st.day);})[0]; st.time=f?f.k:''; }
    $('[data-time-legend]').textContent=st.how==='pickup'?'К какому времени приготовить?':'Интервал доставки';
    $('[data-times]').innerHTML=sl.map(function(s){ var ok=slotOk(s,st.day); return '<button type="button" data-time="'+s.k+'" aria-pressed="'+(s.k===st.time)+'"'+(ok?'':' disabled')+'>'+s.k+'</button>'; }).join('') || '<p class="co-hint">На этот день свободного времени нет, выберите другую дату.</p>';
    ['name','phone','addr','note','wish','allergy'].forEach(function(k){ var i=$('[name="'+k+'"]',dlg); if(i && document.activeElement!==i) i.value=st[k]; });
    var cl=cakeLine(); $('[data-cake-block]').hidden=!cl;
    if(cl){
      $('[data-cake-size]').innerHTML=SIZES.map(function(s){return '<button type="button" data-csize="'+s.k+'" aria-pressed="'+(s.k===cl.cake.size)+'">'+s.n+' · '+money(s.p)+'</button>';}).join('');
      $('[data-cake-fill]').innerHTML=FILLS.map(function(x){return '<button type="button" data-cfill="'+x+'" aria-pressed="'+(x===cl.cake.fill)+'">'+x+'</button>';}).join('');
      $('[data-custom-note]').hidden=!isCustom();
    }
  }
  function info(){
    var a=[['Имя',st.name],['Телефон',st.phone],['Способ',st.how==='pickup'?'Самовывоз':'Доставка'],
      ['Адрес',st.how==='pickup'?'Кондитерская Dil, проспект Рудаки, напротив парка':st.addr]];
    if(st.how==='delivery'&&st.note.trim()) a.push(['Курьеру',st.note]);
    a.push(['Дата',dayLong(st.day)],['Время',st.time]);
    var cl=cakeLine(); if(cl){ if(st.wish.trim()) a.push(['Пожелания к торту',st.wish]); if(st.allergy.trim()) a.push(['Аллергия, состав',st.allergy]); }
    return a.map(function(r){return '<dt>'+r[0]+'</dt><dd>'+esc(r[1])+'</dd>';}).join('');
  }
  function renderReview(){
    $('[data-rv-items]').innerHTML=cart.map(function(l){return '<li><span>'+esc(lineName(l))+' × '+l.qty+'</span><b>'+money(linePrice(l)*l.qty)+'</b></li>';}).join('');
    $('[data-rv-info]').innerHTML=info();
    var s='<div><span>Товары</span><b>'+money(subtotal())+'</b></div>';
    if(fee()) s+='<div><span>Доставка <i>тестовая стоимость</i></span><b>'+money(fee())+'</b></div>';
    s+='<div class="co-grand"><span>'+(isCustom()?'Предварительно':'Итого к оплате')+'</span><b>'+money(total())+'</b></div>';
    $('[data-rv-sum]').innerHTML=s; $('[data-rv-custom]').hidden=!isCustom();
  }
  function crossPhrase(){
    var only=cart.length && cart.every(function(l){return P[l.id]&&P[l.id].cro;}); if(!only) return '';
    var q=count(), W=['','Один','Два','Три','Четыре','Пять','Шесть','Семь','Восемь','Девять','Десять'];
    var noun=(q%10===1&&q%100!==11)?'круассан':(q%10>=2&&q%10<=4&&(q%100<10||q%100>=20))?'круассана':'круассанов';
    var word=W[q]||String(q); var verb=q===1?'будет готов':'будут готовы';
    return word+' '+noun+' '+verb+' к\u00A0'+st.time+'.';
  }
  function renderDone(kind){
    var lead, hint, rows;
    if(kind==='custom'){
      lead='В рабочем сценарии следующим шагом было бы согласование деталей торта.';
      hint='Кондитерская позвонила бы вам, уточнила состав, оформление и стоимость. Оплата только после согласования.';
      rows=[['Торт',lineName(cakeLine())],['Пожелания',st.wish||'—'],['Аллергия, состав',st.allergy||'—'],['Способ',st.how==='pickup'?'Самовывоз':'Доставка'],['Дата',dayLong(st.day)],['Время',st.time]];
    } else if(st.how==='pickup'){
      lead=crossPhrase()||('Заказ будет готов к\u00A0'+st.time+'.');
      hint='В рабочем сценарии при получении достаточно назвать имя или номер заказа.';
      rows=[['Самовывоз','Кондитерская Dil, проспект Рудаки, напротив парка'],['Дата',dayLong(st.day)],['Время',st.time],['Пробная оплата',money(total())]];
    } else {
      lead='Доставка '+dayLong(st.day)+', '+st.time+'.';
      hint='В рабочем сценарии курьер позвонил бы за 15 минут до приезда.';
      rows=[['Способ','Доставка'],['Адрес',st.addr],['Дата',dayLong(st.day)],['Время',st.time],['Пробная оплата',money(total())+' с доставкой']];
    }
    $('[data-done-title]').textContent='Данные демо-заказа №'+ORDER_NO;
    $('[data-done-lead]').textContent=lead; $('[data-done-hint]').textContent=hint;
    $('[data-done-info]').innerHTML=rows.map(function(r){return '<dt>'+r[0]+'</dt><dd>'+esc(r[1])+'</dd>';}).join('');
  }
  var doneKind='';
  function go(s){
    step=s;
    $$('.co-step',dlg).forEach(function(el){ el.hidden=el.getAttribute('data-s')!==s; });
    var titles={cart:'Корзина',recv:'Получение заказа',review:'Проверка заказа',pay:'Пробная оплата',done:'Демо-заказ'};
    $('#coTitle').textContent=titles[s];
    var pi={cart:0,recv:1,review:2,pay:2,done:3}[s]; $$('.co-prog li',dlg).forEach(function(li,i){ li.classList.toggle('on',i===pi); li.classList.toggle('past',i<pi); });
    $('[data-co-back]').hidden=(s==='cart'||s==='done');
    render(); var b=$('.co-body',dlg); if(b) b.scrollTop=0;
  }
  function render(){
    renderCart(); if(step==='recv') renderRecv(); if(step==='review') renderReview();
    var main=$('[data-co-main]'), lab=$('[data-foot-label]'), tot=$('[data-foot-total]'), foot=$('.co-foot');
    foot.hidden=false; main.disabled=false; lab.textContent=fee()?'Итого с доставкой':'Итого'; tot.textContent=money(total());
    if(step==='cart'){ main.textContent='Оформить'; main.disabled=!cart.length; lab.textContent='Итого'; tot.textContent=money(subtotal()); }
    if(step==='recv'){ main.textContent='Проверить заказ'; }
    if(step==='review'){ main.textContent=isCustom()?'Согласовать заказ':'Перейти к пробной оплате'; if(isCustom()) lab.textContent='Предварительно'; }
    if(step==='pay'){ main.textContent='Пробная оплата · '+money(total()); $('[data-pay-sum]').textContent=money(total()); }
    if(step==='done'){ main.textContent='Вернуться на сайт'; lab.textContent=doneKind==='custom'?'Предварительно':'Пробная оплата'; }
  }
  function sync(){ renderAdds(); renderBadges(); if(dlg.open) render(); }
  function validate(){
    var e=''; if(!st.name.trim()) e='Укажите имя для заказа.'; else if(st.phone.replace(/\D/g,'').length<7) e='Укажите телефон для связи.'; else if(st.how==='delivery'&&!st.addr.trim()) e='Укажите адрес доставки.'; else if(!st.time) e='Выберите время.';
    var el=$('[data-err]'); el.textContent=e; el.hidden=!e; return !e;
  }
  function main(){
    if(step==='cart'){ if(cart.length) go('recv'); }
    else if(step==='recv'){ if(validate()) go('review'); }
    else if(step==='review'){ if(isCustom()){ doneKind='custom'; renderDone('custom'); go('done'); ev('dil_order_custom'); } else go('pay'); }
    else if(step==='pay'){ doneKind='paid'; renderDone(); go('done'); ev('dil_order_'+st.how); }
    else if(step==='done'){ cart=[]; st.wish=''; st.allergy=''; st.note=''; doneKind=''; sync(); dlg.close(); }
  }
  function back(){ var i={recv:'cart',review:'recv',pay:'review'}[step]; if(i) go(i); }
  function ev(n){ try{ if(window.gtag) gtag('event',n,{page_path:location.pathname}); }catch(e){} }
  function open(s){ if(!dlg.open){ dlg.showModal(); document.body.classList.add('co-lock'); } go(s||'cart'); }

  /* ---------- chat links (demo: go to MAHA Studio) ---------- */
  function chatText(){
    var s='Здравствуйте! Вопрос по заказу на сайте Dil (демо).';
    if(cart.length){ s+=' В корзине: '+cart.map(function(l){return lineName(l)+' × '+l.qty;}).join(', ')+'.'; if(st.time) s+=' '+(st.how==='pickup'?'Самовывоз':'Доставка')+' '+dayLong(st.day)+', '+(st.how==='pickup'?'к ':'')+st.time+'.'; }
    return s;
  }
  function chatLink(k){ var m=encodeURIComponent(chatText()); return k==='tg'?'https://t.me/Mahchik81?text='+m:'https://wa.me/992200119044?text='+m; }

  /* ---------- scenarios ---------- */
  function scen(k){
    st.wish=''; st.allergy=''; st.note='';
    if(k==='pickup'){ cart=[{id:'pist',qty:4}]; st.how='pickup'; st.day=0; st.time='11:00'; if(!slotOk({h:11},0)) st.day=1; }
    if(k==='delivery'){ cart=[{id:'pist',qty:2},{id:'fig',qty:1},{id:'cap',qty:2}]; st.how='delivery'; st.day=1; st.time='12:00–14:00'; st.note='Домофон 5, третий этаж'; }
    if(k==='cake'){ cart=[{id:'cake',qty:1,cake:{size:'1.5',fill:'Гранат'}}]; st.how='pickup'; st.day=2; st.time='16:00'; st.wish='Надпись «С днём рождения, мама», белый крем и гранат'; st.allergy='Без орехов'; }
    st.name=TEST.name; st.phone=TEST.phone; st.addr=TEST.addr;
    sync(); open(k==='cake'?'recv':'cart'); ev('dil_demo_scenario_'+k);
  }

  /* ---------- events ---------- */
  document.addEventListener('click',function(e){
    var t=e.target, b;
    if((b=t.closest('[data-add]'))){ setQty(b.getAttribute('data-add'),1); return; }
    if((b=t.closest('[data-inc]'))){ var id=b.getAttribute('data-inc'); setQty(id,(id==='cake'?cakeLine().qty:qtyOf(id))+1); return; }
    if((b=t.closest('[data-dec]'))){ var id2=b.getAttribute('data-dec'); setQty(id2,(id2==='cake'?cakeLine().qty:qtyOf(id2))-1); return; }
    if((b=t.closest('[data-rm]'))){ setQty(b.getAttribute('data-rm'),0); return; }
    if(t.closest('[data-open-cart]')){ open('cart'); return; }
    if((b=t.closest('[data-scen]'))){ scen(b.getAttribute('data-scen')); return; }
    if(t.closest('[data-co-close]')||t===dlg){ dlg.close(); return; }
    if(t.closest('[data-co-back]')){ back(); return; }
    if(t.closest('[data-co-main]')){ main(); return; }
    if((b=t.closest('[data-goto]'))){ go(b.getAttribute('data-goto')); return; }
    if((b=t.closest('[data-day]'))){ st.day=+b.getAttribute('data-day'); render(); return; }
    if((b=t.closest('[data-time]'))){ st.time=b.getAttribute('data-time'); render(); return; }
    if((b=t.closest('[data-csize]'))){ cakeLine().cake.size=b.getAttribute('data-csize'); render(); renderBadges(); return; }
    if((b=t.closest('[data-cfill]'))){ cakeLine().cake.fill=b.getAttribute('data-cfill'); render(); return; }
    if((b=t.closest('[data-chat]'))){ b.href=chatLink(b.getAttribute('data-chat')); ev('dil_chat_'+b.getAttribute('data-chat')); return; }
    if(t.closest('[data-order-delivery]')){ st.how='delivery'; var dh=nowDu().getHours(); st.day=dh>=17?1:0; st.time=''; open(cart.length?'recv':'cart'); if(!cart.length) toast('Добавьте выпечку из меню, а затем выберите время доставки. Доставка по Душанбе с 8:00 до 20:00.'); return; }
    if(t.closest('[data-order-time]')){ if(!cart.length) cart=[{id:'pist',qty:1}]; st.how='pickup'; var nh=nowDu().getHours()+1; if(nh<8) nh=8; if(nh>20){ st.day=1; nh=8; } else st.day=0; st.time=nh+':00'; sync(); open('recv'); return; }
  });
  dlg.addEventListener('change',function(e){ if(e.target.name==='how'){ st.how=e.target.value; render(); } });
  dlg.addEventListener('input',function(e){ var n=e.target.name; if(n in st){ st[n]=e.target.value; if(n==='wish'||n==='allergy'){ $('[data-custom-note]').hidden=!isCustom(); } } });
  dlg.addEventListener('close',function(){ document.body.classList.remove('co-lock'); });
  var cf=$('#order');
  if(cf){
    cf.addEventListener('change',function(e){ if(e.target.name==='csize') cakeCfg.size=e.target.value; if(e.target.name==='cfill') cakeCfg.fill=e.target.value; renderCakeCfg(); });
    cf.addEventListener('submit',function(e){ e.preventDefault(); addCake(); open('cart'); toast('Торт добавлен в корзину'); });
  }
  var tt; function toast(m){ var el=$('.toast'); (dlg.open?dlg:document.body).appendChild(el); el.textContent=m; el.hidden=false; clearTimeout(tt); tt=setTimeout(function(){ el.hidden=true; },3800); }

  renderCakeCfg(); sync();
  window.DilDemo={scen:scen, go:go, open:open}; // для предпросмотра
  /* вход в полный сценарий по ссылке: /dil/#demo-pickup */
  function fromHash(){ var h=location.hash.replace('#demo-',''); if(h!==location.hash&&/^(pickup|delivery|cake)$/.test(h)) setTimeout(function(){ scen(h); },350); }
  fromHash(); window.addEventListener('hashchange',fromHash);
})();
