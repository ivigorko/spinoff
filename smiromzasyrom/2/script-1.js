(function(){
 'use strict';
 const root=document.documentElement;
 root.classList.add('has-js');
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const menuButton=document.querySelector('.mobile-menu-button');
 const menu=document.querySelector('#mobile-menu');
 function closeMenu(){menu.hidden=true;menuButton.setAttribute('aria-expanded','false');menuButton.setAttribute('aria-label','Открыть меню');menuButton.querySelector('img').src='../assets/8b3af1d9a7b38cd0eb59e3e6.svg';}
 menuButton.addEventListener('click',function(){const open=menuButton.getAttribute('aria-expanded')==='true';menu.hidden=open;menuButton.setAttribute('aria-expanded',String(!open));menuButton.setAttribute('aria-label',open?'Открыть меню':'Закрыть меню');menuButton.querySelector('img').src=open?'../assets/8b3af1d9a7b38cd0eb59e3e6.svg':'../assets/56f194bad7cf27e49894a28b.svg';if(!open&&!reduced.matches)animate(menu,[{opacity:0,transform:'translateY(-8px)'},{opacity:1,transform:'translateY(0)'}],{duration:220,easing:'cubic-bezier(.2,.7,.2,1)'});});
 document.addEventListener('keydown',function(e){if(e.key==='Escape'&&!menu.hidden){closeMenu();menuButton.focus();}});
 matchMedia('(min-width:601px)').addEventListener('change',function(e){if(e.matches)closeMenu();});
 const scenes=[
 {name:'Корова на сене',price:'450 ₽',main:'../assets/49d36592387c53ecd4aed7ff.webp',detail:'../assets/e390c08fa271f74819aa1101.webp',url:'https://smiromzasyrom.ru/catalog/nashi_syry/tvyerdye_syry/syr_korova_na_sene.html'},
 {name:'Бельбекский кристалл',price:'550 ₽',main:'../assets/8e26605313b5a39122db21ee.webp',detail:'../assets/7d23749e1f4d2059655cc0a7.webp',url:'https://smiromzasyrom.ru/catalog/nashi_syry/ekstratvyerdye_syry/belbekskiy_kristall.html'}
 ];
 const main=document.querySelector('.art-main');
 const detail=document.querySelector('.art-detail');
 const label=document.querySelector('.art-label');
 const options=[...document.querySelectorAll('.scene-option')];
 const sceneElements=[main,detail,label];
 const motions=[];
 let current=0,busy=false,transitionId=0;
 scenes.slice(1).forEach(function(scene){[scene.main,scene.detail].forEach(function(src){const image=new Image();image.src=src;});});
 function animate(el,frames,options){if(!options.fill)options.fill='backwards';const animation=el.animate(frames,options);motions.push(animation);return animation;}
 function cancelAll(){transitionId++;motions.splice(0).forEach(function(a){a.cancel();});sceneElements.forEach(function(el){el.inert=false;});}
 function baseTransform(el){const t=getComputedStyle(el).transform;return t==='none'?'':t;}
 function entrance(){
  cancelAll();
  const entranceId=transitionId;
  if(reduced.matches)return;
  sceneElements.forEach(function(el){el.inert=true;});
  const ease='cubic-bezier(.16,1,.3,1)';
  document.querySelectorAll('.type-line>span').forEach(function(el,i){animate(el,[{transform:'translateY(108%)',opacity:0},{transform:'translateY(0)',opacity:1}],{duration:850,delay:80+i*100,easing:ease});});
  animate(document.querySelector('.art-ring'),[{transform:'rotate(-60deg) scale(.6)',opacity:0},{transform:'rotate(-25deg) scaleX(.94)',opacity:.5}],{duration:1250,easing:ease});
  const mainBase=baseTransform(main),detailBase=baseTransform(detail),labelBase=baseTransform(label);
  animate(main,[{transform:mainBase+' translate(60px,60px) rotate(12deg)',clipPath:'inset(0 0 100% 0)',opacity:0},{transform:mainBase,clipPath:'inset(0)',opacity:1}],{duration:1150,delay:80,easing:ease});
  animate(detail,[{transform:detailBase+' translate(-64px,72px) rotate(-18deg)',opacity:0},{transform:detailBase,opacity:1}],{duration:900,delay:350,easing:ease});
  animate(label,[{transform:labelBase+' translate(40px,52px) rotate(10deg)',opacity:0},{transform:labelBase,opacity:1}],{duration:800,delay:520,easing:ease});
  Promise.all(motions.map(function(a){return a.finished.catch(function(){});})).then(function(){if(entranceId===transitionId)sceneElements.forEach(function(el){el.inert=false;});});
 }
 async function selectScene(index){
  if(index===current||busy)return;
  busy=true;cancelAll();
  sceneElements.forEach(function(el){el.inert=true;});
  options.forEach(function(el){el.disabled=true;});
  if(!reduced.matches){
   const exits=sceneElements.map(function(el,i){const b=baseTransform(el);return animate(el,[{transform:b,opacity:1},{transform:b+' translate('+[32,-28,20][i]+'px,28px) rotate(4deg)',opacity:0}],{duration:180,easing:'ease-in',fill:'forwards'});});
   await Promise.all(exits.map(function(a){return a.finished.catch(function(){});}));
  }
  const s=scenes[index];
  main.href=detail.href=document.querySelector('.art-product-link').href=s.url;
  main.setAttribute('aria-label',s.name+', открыть карточку');detail.setAttribute('aria-label',s.name+', второй ракурс');
  main.querySelector('img').src=s.main;main.querySelector('img').alt='Сыр '+s.name;
  detail.querySelector('img').src=s.detail;detail.querySelector('img').alt=s.name+' крупным планом';
  document.querySelector('.art-product-name').textContent=s.name;
  document.querySelector('.art-price').innerHTML=s.price+' <small>/ 100 г</small>';
  document.querySelector('.art-number').textContent='0'+(index+1);
  await Promise.all([main.querySelector('img'),detail.querySelector('img')].map(function(img){return img.decode?img.decode().catch(function(){}):Promise.resolve();}));
  cancelAll();
  options.forEach(function(el,i){el.classList.toggle('is-active',i===index);el.setAttribute('aria-pressed',String(i===index));});
  if(!reduced.matches){sceneElements.forEach(function(el){el.inert=true;});sceneElements.forEach(function(el,i){const b=baseTransform(el);animate(el,[{transform:b+' translate('+[44,-36,20][i]+'px,32px) rotate('+[5,-8,6][i]+'deg)',opacity:0},{transform:b,opacity:1}],{duration:650,delay:i*65,easing:'cubic-bezier(.16,1,.3,1)'});});}
  current=index;
  await Promise.all(motions.map(function(a){return a.finished.catch(function(){});}));
  sceneElements.forEach(function(el){el.inert=false;});options.forEach(function(el){el.disabled=false;});busy=false;
 }
 options.forEach(function(button,i){button.addEventListener('click',function(){selectScene(i);});});
 const canHover=matchMedia('(hover:hover) and (pointer:fine)');
 document.querySelectorAll('.product').forEach(function(card){
  const button=card.querySelector('.angle-toggle'),primary=card.querySelector('.product-primary'),other=card.querySelector('.product-alternate');
  let pinned=false;
  const original=button.querySelector('span:last-child').textContent;
  function show(on){card.classList.toggle('is-turned',on);button.setAttribute('aria-pressed',String(on));button.querySelector('span:last-child').textContent=on?'Основное фото':original;primary.setAttribute('aria-hidden',String(on));other.setAttribute('aria-hidden',String(!on));}
  other.setAttribute('aria-hidden','true');
  card.querySelector('.product-image').addEventListener('pointerenter',function(){if(canHover.matches&&!pinned)show(true);});
  card.querySelector('.product-image').addEventListener('pointerleave',function(){if(!pinned)show(false);});
  button.addEventListener('click',function(){pinned=!pinned;show(pinned);});
 });
 let queued=false;
 const hero=document.querySelector('.hero');
 const shelf=document.querySelector('.product-grid');
 const gifts=document.querySelector('.gift-grid');
 const origin=document.querySelector('.origin-image-shell');
 function clamp(v){return Math.max(0,Math.min(1,v));}
 function progress(el,start,end){const y=el.getBoundingClientRect().top;return clamp((innerHeight*start-y)/(innerHeight*(start-end)));}
 function renderScroll(){
  queued=false;
  if(reduced.matches){root.style.setProperty('--hero-p','0');root.style.setProperty('--shelf-p','1');root.style.setProperty('--gift-p','1');root.style.setProperty('--origin-p','1');return;}
  const h=hero.getBoundingClientRect();
  root.style.setProperty('--hero-p',clamp((-h.top+140)/480).toFixed(4));
  root.style.setProperty('--shelf-p',progress(shelf,.97,.45).toFixed(4));
  root.style.setProperty('--gift-p',progress(gifts,1,.35).toFixed(4));
  root.style.setProperty('--origin-p',progress(origin,.65,.1).toFixed(4));
 }
 function requestRender(){if(!queued){queued=true;requestAnimationFrame(renderScroll);}}
 window.addEventListener('scroll',requestRender,{passive:true});
 window.addEventListener('resize',requestRender,{passive:true});
 reduced.addEventListener('change',function(){cancelAll();renderScroll();});
 window.addEventListener('beforeprint',function(){cancelAll();});
 window.addEventListener('pagehide',cancelAll);
 renderScroll();
 entrance();
 window.shopMotion={replay:entrance,select:selectScene,state:function(){return{scene:current,reduced:reduced.matches,busy:busy,scroll:{hero:root.style.getPropertyValue('--hero-p'),shelf:root.style.getPropertyValue('--shelf-p'),gifts:root.style.getPropertyValue('--gift-p'),origin:root.style.getPropertyValue('--origin-p')}};}};
})();
