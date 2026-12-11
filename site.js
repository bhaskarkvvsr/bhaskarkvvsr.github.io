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
const anchors = [...nav.querySelectorAll('a')];
function highlightSection() {
  const current = [...document.querySelectorAll('.block')].reverse()
    .find(section => section.getBoundingClientRect().top < window.innerHeight * .3);
  anchors.forEach(link => link.classList.toggle('active', current?.id === link.hash.slice(1)));
}
highlightSection();
window.addEventListener('scroll', highlightSection, {passive:true});

// The prompt only displays local profile data. It never evaluates input.
const promptInput = get('#command');
const commandList = get('#command-list');
const output = get('#output');
const email = get('#contact .primary');
const responses = new Map([
  ['whoami', [...output.children].map(el => el.textContent)],
  ['earth', ['at home','Choose clean power where you can','at work','Ask how much computing a task really needs','in town','Protect local trees and green spaces']],
  ['projects', ['robotics','Indoor mapping and navigation with ROS 2','agents','Marketing content generation and email drafting','search','Query expansion and image retrieval']],
  ['skills',['AI','PyTorch, LangGraph, MCP, Neo4j','robotics','ROS 2, Nav2, SLAM, TensorRT','cloud','AWS, Google Cloud, Azure']],
  ['contact',['email',email,'profile',get('#contact a:last-child'),'location','Dallas, Texas']],
  ['help',['commands','whoami, earth, projects, skills, contact']]
]);
function resizeInput(){
  promptInput.style.width = Math.max(1,promptInput.value.length) + 'ch';
}
function runCommand(raw) {
  const name = raw.trim().toLowerCase() || 'help';
  const response = responses.get(name) || ['try', 'whoami, earth, projects, skills or contact'];
  promptInput.value = name;
  resizeInput();
  output.replaceChildren(...response.map((item,index) => {
    const element = document.createElement(index % 2 ? 'dd' : 'dt');
    if (item instanceof HTMLAnchorElement) {
      const link = item.cloneNode(false);
      link.textContent = item.textContent;
      link.removeAttribute('class');
      element.append(link);
    } else element.textContent = item;
    return element;
  }));
  for (const button of commandList.children) button.setAttribute('aria-pressed', String(name === button.textContent));
}
get('.commands').onclick = event => {
  commandList.hidden = !commandList.hidden;
  event.currentTarget.setAttribute('aria-expanded', String(!commandList.hidden));
};
commandList.firstElementChild.setAttribute('aria-pressed','true');
commandList.onclick = event => {
  if(event.target.matches('button')) runCommand(event.target.textContent);
};
promptInput.oninput = resizeInput;
promptInput.onfocus = () => promptInput.select();
get('#shell').onsubmit = event => {
  event.preventDefault();
  runCommand(promptInput.value);
  promptInput.select();
};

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
