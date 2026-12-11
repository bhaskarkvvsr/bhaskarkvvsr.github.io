const get = selector => document.querySelector(selector);
const menu = get('.menu');
const nav = get('#navlinks');
function openNav(open) {
  menu.setAttribute('aria-expanded', String(open));
  nav.classList.toggle('open', open);
}
menu.addEventListener('click', () => openNav(!nav.classList.contains('open')));
document.addEventListener('click', event => {
  if (!menu.contains(event.target)) openNav(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && nav.classList.contains('open')) {
    openNav(false);
    menu.focus();
  }
});
get('nav').addEventListener('focusout', event => {
  if (!event.currentTarget.contains(event.relatedTarget)) openNav(false);
});

const topics = [...document.querySelectorAll('.interests button')];
const panelFor = button => document.getElementById(button.getAttribute('aria-controls'));
function showTopic(id, scroll) {
  const selected = topics.find(button => panelFor(button).id === id);
  for (const button of topics) {
    const opened = button === selected;
    panelFor(button).hidden = !opened;
    button.setAttribute('aria-expanded',String(opened));
  }
  if(scroll) {
    const target = !selected || innerWidth > 680 ? get('#interests') : panelFor(selected);
    target.scrollIntoView({block:'start'});
  }
}
for(const button of topics) {
  button.onclick = () => {
    const panel = panelFor(button);
    const id = panel.hidden ? panel.id : '';
    history.replaceState(null,'','#'+(id || 'interests'));
    showTopic(id,true);
  };
}
function restoreTopic(){
  const id=location.hash.slice(1);
  if(topics.some(b => panelFor(b).id === id)) showTopic(id,true);
}
showTopic('',false);
restoreTopic();
window.addEventListener('hashchange',restoreTopic);
const navItems=[...nav.querySelectorAll('a')];
function highlightSection() {
  const current = navItems.find(link=>{
    const bounds=get(link.hash).getBoundingClientRect();
    return bounds.top<=110 && bounds.bottom>110;
  });
  for (const link of navItems) link.classList.toggle('active',link===current);
}
window.addEventListener('scroll',highlightSection,{passive:true});
highlightSection();
const route = get('#path');
const drive = get('#drive');
const state = get('#drive-status');
const routeLength = route.getTotalLength();
let frame;
drive.onclick = () => {
  cancelAnimationFrame(frame);
  const start = performance.now();
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  drive.textContent = 'Restart';
  state.textContent = 'Illustration · Navigating to the desk';
  function update(now) {
    const t = reduce ? 1 : Math.min(1,Math.max(0,(now-start)/4600));
    const {x,y} = route.getPointAtLength(routeLength * (t*t*(3-2*t)));
    get('#bot').setAttribute('transform','translate('+x+' '+y+')');
    if (t < 1) frame = requestAnimationFrame(update);
    else {
      state.textContent = 'Illustration · Arrived at the desk';
      drive.textContent = 'Replay';
    }
  }
  frame = requestAnimationFrame(update);
};

let reset;
get('#copy-email').onclick = async () => {
  const feedback = get('#copy-feedback');
  clearTimeout(reset);
  try {
    await navigator.clipboard.writeText(email.textContent);
    feedback.textContent = 'Email address copied.';
  } catch {
    const range = document.createRange();
    range.selectNodeContents(email);
    window.getSelection().removeAllRanges();
    window.getSelection().addRange(range);
    feedback.textContent = 'Email selected. Use your device’s copy command.';
  }
  reset = setTimeout(() => feedback.textContent = '', 3500);
};

// Rally with Sprout. Court coordinates are independent of device pixels.
const dialog=get('#rally'), court=get('#court'), ctx=court.getContext('2d');
const veil=get('.veil'), serve=get('#serve'), pause=get('#pause'), message=get('#message');
const mascot=get('.brand img'), ballImage=get('.play img');
const keys=new Set();
const clamp=(value,lo,hi)=>Math.max(lo,Math.min(hi,value));
let mode='ready', player=200, robot=200, x=200, y=79, vx=0, vy=0;
let score=0, best=0, last=0, request=0;
try {best=Number(localStorage.getItem('sprout-best')) || 0} catch {}
get('#best').textContent=best;
ctx.scale(2,2);
function box(x,y,w,h,color,radius=0){
  ctx.fillStyle=color;
  ctx.beginPath();
  ctx.roundRect(x,y,w,h,radius);
  ctx.fill();
}
function tree(px,py,size,color){
  ctx.save();ctx.translate(px,py);ctx.scale(size,size);
  box(-2,-7,4,9,'#875938');
  ctx.fillStyle=color;
  ctx.beginPath();
  ctx.moveTo(-13,-4);ctx.lineTo(-6,-15);ctx.lineTo(-10,-15);
  ctx.lineTo(0,-35);ctx.lineTo(10,-15);ctx.lineTo(6,-15);ctx.lineTo(13,-4);ctx.fill();
  ctx.restore();
}
function paint(){
  box(0,0,400,460,'#b5d187');
  box(38,0,324,460,'#38775c');
  box(48,33,304,394,'#fbf8da');
  box(51,36,298,388,'#42849a');
  box(198,36,4,388,'#fffce4');
  box(51,165,298,130,'#fffce4');
  box(51,168,298,124,'#569c97');
  box(38,227,324,9,'#122f38');
  for(let i=40;i<360;i+=7) box(i,228,2,7,'#648c80');
  box(37,226,326,3,'#fffce4');
  for(let side of [19,381]){
    tree(side,42,.93,'#285e43');tree(side,449,1.08,'#337452');
    for(let i=0;i<12;i++) box(side+(i%2?7:-7),60+i*30,4,4,'#f9eb9d',2);
  }
  for(let i=0;i<Math.min(score,24);i++){
    tree(i%2?381:19,409-Math.floor(i/2)*30,.82+(i%3)*.12,i%3?'#29634a':'#579030');
  }
  if(mascot.naturalWidth)ctx.drawImage(mascot,robot-22,8,44,44);
  box(robot-43,51,86,13,'#153e32',7);box(robot-40,52,80,9,'#fcf6d8',5);
  box(player-44,401,88,17,'#16372e',9);box(player-41,403,82,11,'#ff874e',6);
  box(player-7,416,14,19,'#153e32',3);
  const height=1-Math.abs(y-232)/170;
  ctx.fillStyle='#0c343966';ctx.beginPath();ctx.ellipse(x+3,y+6+height*8,10,5,0,0,Math.PI*2);ctx.fill();
  const size=26+height*5;
  if(ballImage.naturalWidth)ctx.drawImage(ballImage,x-size/2,y-size/2,size,size);
  else {ctx.fillStyle='#f2ff44';ctx.beginPath();ctx.arc(x,y,12,0,2*Math.PI);ctx.fill()}
}
function result(){
  mode='over';pause.disabled=true;veil.hidden=false;
  message.textContent = score===0 ? 'Just missed! Try again?' : score===1 ? 'One return, one tree!' : score+' returns! '+Math.min(24,score)+' trees on the court.';
  serve.textContent='Play again';
  serve.focus({preventScroll:true});
}
function move(dt){
  const step = Number(keys.has('ArrowRight'))-Number(keys.has('ArrowLeft'));
  player=clamp(player+step*dt*405,83,317);
  x+=vx*dt;y+=vy*dt;
  if(x<51 || x>349){x=clamp(x,51,349);vx*=-1}
  robot=clamp(robot+clamp(x-robot,-520*dt,520*dt),83,317);
  if(vy<0 && y<=76){
    y=76;
    vy=Math.min(475,242+score*16);
    vx=(84+Math.random()*91)*(x>200?-1:1);
  }
  if(vy>0 && y>=390 && y-vy*dt<390 && Math.abs(x-player)<53){
    y=390;vy*=-1;vx=clamp((x-player)*4.7+step*35,-235,235);
    score++;
    get('#returns').textContent=score;
    if(score>best){
      best=score;get('#best').textContent=best;
      try{localStorage.setItem('sprout-best',String(best))}catch{}
    }
  }
  if(y>440)result();
}
function animate(time){
  if(mode!=='running')return;
  const dt=Math.min(.033,(time-last)/1000);
  last=time;move(dt);paint();
  if(mode==='running')request=requestAnimationFrame(animate);
}
function togglePause(){
  if(mode!=='running')return;
  mode='paused';keys.clear();cancelAnimationFrame(request);
  pause.disabled=true;veil.hidden=false;
  message.textContent='Rally paused';serve.textContent='Resume';serve.focus({preventScroll:true});
}
function setup(){
  cancelAnimationFrame(request);
  keys.clear();
  player=robot=x=200;y=79;vx=Math.random()<.5?82:-82;vy=230;score=0;
  get('#returns').textContent=0;mode='ready';pause.disabled=true;
  message.textContent='How long can you keep a rally going?';
  serve.textContent='Start rally';veil.hidden=false;paint();
}
document.querySelectorAll('[data-play]').forEach(button=>{
  button.onclick=()=>{setup();dialog.showModal()};
});
serve.onclick=()=>{
  if(mode==='over')setup();
  mode='running';last=performance.now();veil.hidden=true;pause.disabled=false;
  pause.focus({preventScroll:true});request=requestAnimationFrame(animate);
};
pause.onclick=togglePause;
get('#exit').onclick=()=>dialog.close();
dialog.onclose=()=>{mode='ready';cancelAnimationFrame(request);keys.clear()};
dialog.addEventListener('click',e=>{
  if(e.target!==dialog)return;
  const r=dialog.getBoundingClientRect();
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();
});
function aim(e){
  if(mode!=='running')return;
  const rect=court.getBoundingClientRect();
  player=clamp((e.clientX-rect.left)*400/rect.width,83,317);
}
court.onpointerdown=e=>{court.setPointerCapture(e.pointerId);aim(e)};
court.onpointermove=aim;
dialog.addEventListener('keydown',e=>{
  if(e.key==='ArrowLeft'||e.key==='ArrowRight'){keys.add(e.key);e.preventDefault()}
});
window.addEventListener('keyup',e=>keys.delete(e.key));
window.addEventListener('blur',togglePause);
document.addEventListener('visibilitychange',()=>{if(document.hidden)togglePause()});
