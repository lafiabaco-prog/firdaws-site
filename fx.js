/* Animations Firdaws — n'agit que sur l'affichage */
(function(){
var reduce=window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches;
var sp=document.getElementById('fxs'),hero=document.getElementById('fxh'),T;
function done(){if(sp){sp.classList.add('out');}if(hero){hero.classList.add('go');}}
var seen=false;try{seen=sessionStorage.getItem('fxs')==='1';}catch(e){}
if(!sp||reduce||seen){if(sp){sp.style.display='none';}if(hero){hero.classList.add('go');}}
else{try{sessionStorage.setItem('fxs','1');}catch(e){}T=setTimeout(done,1800);var sk=sp.querySelector('button');if(sk){sk.onclick=function(){clearTimeout(T);done();};}}
document.querySelectorAll('.ch').forEach(function(e){e.onclick=function(){e.classList.add('jump');setTimeout(function(){e.classList.remove('jump');},900);};});
var cta=document.getElementById('fxgo');
if(cta){cta.onclick=function(){var t=document.getElementById('prod')||document.getElementById('app');if(t){t.scrollIntoView({behavior:'smooth',block:'start'});}};}
function count(el,n){var t0=performance.now();(function f(t){var p=Math.min(1,(t-t0)/1100);el.textContent=Math.round(n*(1-Math.pow(1-p,3)));if(p<1){requestAnimationFrame(f);}})(t0);}
var stats=document.getElementById('fxst'),sio=null,counted=false,catN=null;
function runStats(){if(counted||catN===null){return;}counted=true;stats.classList.add('in');var s=stats.querySelectorAll('strong');
  count(s[0],catN);count(s[1],3);count(s[2],0);}
if(stats&&'IntersectionObserver' in window){sio=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){stats.dataset.vis='1';sio.disconnect();runStats();}});},{threshold:.3});sio.observe(stats);}
window.fxStats=function(n){catN=n;var lab=stats&&stats.querySelector('span');if(stats&&stats.dataset.vis==='1'||!sio){runStats();}};
var first=true,io=null;
window.fxCards=function(){
  var cards=document.querySelectorAll('#prod .pc');
  if(!first||reduce||!('IntersectionObserver' in window)){first=false;return;}
  first=false;
  io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target);}});},{threshold:.12});
  cards.forEach(function(c,i){c.classList.add('rv');c.style.transitionDelay=((i%4)*.08)+'s';io.observe(c);});
};
document.addEventListener('click',function(ev){
  var b=ev.target.closest&&ev.target.closest('[data-p]');if(!b||reduce){return;}
  var r=b.getBoundingClientRect(),f=document.createElement('div');f.className='fly';
  f.style.left=(r.left+r.width/2-12)+'px';f.style.top=(r.top+r.height/2-12)+'px';document.body.appendChild(f);
  requestAnimationFrame(function(){f.style.left=(window.innerWidth/2-12)+'px';f.style.top=(window.innerHeight-40)+'px';f.style.transform='scale(.4)';f.style.opacity='.4';});
  setTimeout(function(){f.remove();var bar=document.querySelector('#cart .bar');if(bar){bar.classList.remove('bump');void bar.offsetWidth;bar.classList.add('bump');}},720);
},true);

  try{var hero=document.getElementById('fxst');var on=function(){var y=hero?hero.getBoundingClientRect().bottom:200;document.body.classList.toggle('fxsc',y<0);};window.addEventListener('scroll',on,{passive:true});on();}catch(e){}
})();
