'use strict';

const $ = id => document.getElementById(id);
const root = document.documentElement;
const places = [
  {name:'词义村庄', mode:'词汇闯关'},
  {name:'语境红桥', mode:'句子填空'},
  {name:'星钟学院', mode:'每周复习'}
];
const pins = [...document.querySelectorAll('[data-place]')];
const dots = document.querySelectorAll('.turns i');
let selected = 0;

function selectPlace(index) {
  selected = (index + places.length) % places.length;
  pins.forEach((pin,i) => {
    pin.setAttribute('aria-pressed', i === selected);
    dots[i].classList.toggle('on', i === selected);
  });
  $('where').textContent = places[selected].name;
  $('what').textContent = places[selected].mode;
}

selectPlace(0);
pins.forEach((pin,i) => pin.onclick = () => selectPlace(i));
$('prev').onclick = () => selectPlace(selected - 1);
$('next').onclick = () => selectPlace(selected + 1);
$('try').onclick = () => startMode(selected);

function menu(open) {
  $('menu').setAttribute('aria-expanded', open);
  $('nav').classList.toggle('show',open);
}
$('menu').onclick = () => menu(!$('nav').classList.contains('show'));
document.addEventListener('click', e => {
  if (!e.target.closest('#menu')) menu(false);
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') menu(false);
});
const links = [...$('nav').querySelectorAll('a')];
function indicateSection() {
  const current = links.filter(a => document.querySelector(a.hash).getBoundingClientRect().top <= 125).at(-1);
  for (const a of links) {
    if (a === current) a.setAttribute('aria-current','location');
    else a.removeAttribute('aria-current');
  }
}
window.addEventListener('scroll',indicateSection,{passive:true});
indicateSection();
function preference(key, value) {
  try {
    if (value === undefined) return localStorage.getItem(key);
    localStorage.setItem(key,value);
  } catch { /* Visual settings still work without storage. */ }
}
function setNight(enabled) {
  root.classList.toggle('night',enabled);
  $('night').setAttribute('aria-pressed',enabled);
}
setNight(preference('vq_theme') === 'dark');
$('night').onclick=()=>{
  const enabled=!root.classList.contains('night');
  setNight(enabled);
  preference('vq_theme',enabled?'dark':'light');
};
const sizes=['standard','comfortable','large'];
function setSize(size){
  root.dataset.size=size;
  root.classList.toggle('large',size==='large');
  const name=['标准','舒适','大'][sizes.indexOf(size)];
  $('font').title='当前为'+name+'字号，切换字号';
  $('font').setAttribute('aria-label',$('font').title);
  $('font').removeAttribute('aria-pressed');
}
const savedSize=preference('vq_font_size');
setSize(sizes.includes(savedSize)?savedSize:'comfortable');
$('font').onclick=()=>{
  setSize(sizes[(sizes.indexOf(root.dataset.size)+1)%sizes.length]);
  preference('vq_font_size',root.dataset.size);
};

const scene = document.querySelector('.land');
const motes = document.querySelector('.life');
for (let i = 0; i < 34; i++) {
  const glint = document.createElement('i');
  glint.className = 'spark';
  glint.style.setProperty('--x', (10 + (i*31)%80) + '%');
  glint.style.setProperty('--y', (38 + (i*13)%46) + '%');
  glint.style.setProperty('--lag', -(i*0.137) + 's');
  motes.append(glint);
}
function motion(paused) {
  root.classList.toggle('still',paused);
  $('motion').setAttribute('aria-pressed',paused);
  $('motion').title = paused ? '播放动画' : '暂停动画';
  $('motion').setAttribute('aria-label',$('motion').title);
  $('motion').querySelector('path').setAttribute('d',paused ? 'M6 4v16l14-8z' : 'M8 5v14m8-14v14');
  scene.style.removeProperty('--dx');
  scene.style.removeProperty('--dy');
}
motion(matchMedia('(prefers-reduced-motion: reduce)').matches || preference('vq_pause')==='true');
$('motion').onclick = () => {
  motion(!root.classList.contains('still'));
  preference('vq_pause',String(root.classList.contains('still')));
};
scene.parentNode.onpointermove = e => {
  if (e.pointerType !== 'mouse' || root.classList.contains('still')) return;
  const box = scene.parentNode.getBoundingClientRect();
  scene.style.setProperty('--dx', (0.5 - e.clientX / box.width) + '%');
  scene.style.setProperty('--dy', (0.5 - (e.clientY - box.top) / box.height) + '%');
};

document.querySelectorAll('[data-close]').forEach(el => el.onclick = () => el.closest('dialog').close());
document.querySelectorAll('dialog').forEach(d => d.addEventListener('click',e => {
  if (e.target !== d) return;
  const b = d.getBoundingClientRect();
  if (e.clientX < b.left || e.clientX > b.right || e.clientY < b.top || e.clientY > b.bottom) d.close();
}));

const panels = {
  route: {
    title:'今日学习路线', alt:'学生学习路线与四个工具入口', text:$('detail').textContent,
    link:'试做词汇闯关', mode:0, height:797
  },
  level: {
    text:'同一个词包，可以有不同难度。平台根据历史表现调整练习。以 repair 为例，从短句选词到独立拼写，看看提示怎样逐步减少。',
    link:'试做句子填空', mode:1
  },
  rewards:{
    title:'宠物与成就', alt:'宠物、称号与成就徽章展示',
    text:'句子填空每完成 5 关，就能获得一只宠物。用答题获得的喂养币陪它升级，也可以挑战每周 Boss，收集专属称号。',
    link:'试做每周复习', mode:2, height:1022
  }
};
const panelButtons = document.querySelectorAll('[data-panel]');
function showPanel(name) {
  const p = panels[name];
  panelButtons.forEach(b => b.setAttribute('aria-pressed',b.dataset.panel === name));
  $('detail').textContent = p.text;
  $('related').firstChild.textContent = p.link;
  $('related').onclick = () => startMode(p.mode);
  $('student-figure').hidden = name === 'level';
  $('levels').hidden = name !== 'level';
  if (name === 'level') return;
  $('student-image').height = p.height;
  $('student-image').src = 'assets/redbridge/screen-' + name + '.png';
  $('student-image').alt = p.alt;
  $('student-caption').textContent = '学生端 · ' + p.title;
}
panelButtons.forEach(b => b.onclick = () => showPanel(b.dataset.panel));
showPanel('route');
const examples = [
  ['Can you r_____ my bike?', '短句提示首字母，从选项中识别词义。'],
  ['The chain broke, so I had to ______ my bike.', '从前半句找线索，判断空格处该用哪个动词。'],
  ['Rather than replace the clock, the villagers decided to ______ it.', '结合上下文理解 replace 和空格之间的关系，独立完成拼写。']
];
const levelButtons = document.querySelectorAll('.level-choices button');
levelButtons.forEach((btn,i) => btn.onclick = () => {
  levelButtons.forEach(b => b.setAttribute('aria-pressed',b === btn));
  [$('example').textContent, $('support').textContent] = examples[i];
});
levelButtons[0].click();
document.querySelectorAll('.shot').forEach(b => b.onclick = () => {
  const image = b.querySelector('img');
  const copy = $('viewer').querySelector('img');
  copy.src = image.src;
  copy.alt = image.alt;
  $('caption').textContent = b.nextElementSibling.firstElementChild.textContent;
  $('viewer').showModal();
  copy.parentNode.scrollTo(0,0);
});
