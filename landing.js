const $ = (selector) => document.querySelector(selector);
const arrow = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h15m-6-6 6 6-6 6"/></svg>';
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
let motionPaused = reducedMotion.matches || preference('vq_pause') === 'true';

let lastPageTrigger = null;
function restorePageFocus() {
  if (lastPageTrigger?.isConnected) lastPageTrigger.focus({preventScroll:true});
}
const demo = { index: 0, correct: 0, wrong: new Set(), answered: false, route: null, pendingRoute: null };
function publishDemoProgress() {
  document.dispatchEvent(new CustomEvent('vocaquest:demo-progress', {detail:{count:demo.correct,route:demo.route ? routes[demo.route].name : null}}));
}
function scrollToFeature(id) {
  document.getElementById(id).scrollIntoView({behavior:motionPaused?'instant':'smooth',block:'start'});
}
const questions = [
  { sentence: 'The bridge looked old, but she was ____ enough to cross it.', options: ['quiet', 'brave', 'empty'], correct: 1, word: 'brave', hint: '注意 but 带来的转折：桥看起来很旧，她仍然敢于通过。', explanation: 'brave 表示“勇敢的”。but 把桥的危险与她的勇气连接起来。' },
  { sentence: 'They followed the river to ____ the lost library.', options: ['discover', 'carry', 'forget'], correct: 0, word: 'discover', hint: '沿着河走，是为了找到失落的图书馆。哪个动词表示发现？', explanation: 'discover 表示“发现”。他们沿着河流，寻找失落的图书馆。' },
  { sentence: 'A storm damaged the tracks. We need to ____ them before the train arrives.', options: ['forget', 'borrow', 'repair'], correct: 2, word: 'repair', hint: '注意 damaged。想一想，火车开来之前该对受损的铁轨做什么？', explanation: 'repair 表示“修复”。三段铁轨已接好，列车可以过桥了。' }
];
const routes = {
  river: { name: '沿河谷前行', subtitle: '寻找失落的书页', story: '你沿着水声来到桥下。一页不怕水的纸正逆流而上，上面写着图书馆从未收录过的名字。你伸手，纸页自己跳进了掌心。' },
  tower: { name: '登上钟楼', subtitle: '追寻迟到的钟声', story: '钟楼的指针停在明天。你把刚刚找回的词念给守钟人听，沉默百年的钟，终于为一个尚未发生的故事敲响。' }
};

const heroes = {
  star: {
    name: '星图师',
    clue: '桥上的灯排成一幅星图，缺的那颗星正好落在图书馆。',
    river: '你将纸页迎着月光举起，透出的星图标出了河底的第二座桥。',
    tower: '你把星盘拨到明天。十二声钟响后，塔尖出现了一条悬在空中的铁轨。'
  },
  rune: {
    name: '符文学者',
    clue: '桥墩上刻着三个残缺的词，每修好一段铁轨，刻痕就会发光。',
    river: '你读出水印里的小字。原来这张纸是一份借书单，借走的是整条河。',
    tower: '你认出钟面上的符文。把最后两个字对调，时间就从明天倒回了昨天。'
  },
  memory: {
    name: '记忆游侠',
    clue: '桥下回荡着汽笛声，最后一声却来自一百年前。',
    river: '你听出水声中的旋律，那是小时候有人在这条河边唱给你的歌。',
    tower: '你听见钟声里夹着自己的声音。未来的你说：“别让那班车空着回来。”'
  }
};
let heroId = 'star';
function chooseHero(id) {
  heroId = id;
  document.querySelectorAll('[data-hero]').forEach(button => {
    button.setAttribute('aria-pressed',String(button.dataset.hero === id));
  });
  $('#hero-clue').textContent = demo.route ? heroes[id][demo.route] : heroes[id].clue;
}
chooseHero(heroId);
function chapter(id) {
  return routes[id].story + heroes[heroId][id];
}
function openDialog(id) {
  const dialog = document.getElementById(id);
  if (!dialog.open) dialog.showModal();
  document.body.style.overflow = 'hidden';
}
function closeDialog(id) {
  document.getElementById(id).close();
  if (!document.querySelector('dialog[open]')) { document.body.style.overflow = ''; restorePageFocus(); }
}
function focusQuestHeading() {
  const heading = $('#quest-content h2');
  if (heading) { heading.tabIndex = -1; heading.focus({preventScroll:true}); }
}
document.querySelectorAll('dialog').forEach(dialog => {
  dialog.addEventListener('close', () => { if (!document.querySelector('dialog[open]')) { document.body.style.overflow = ''; restorePageFocus(); } });
  dialog.addEventListener('click', e => {
    if (e.target !== dialog) return;
    const r = dialog.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) dialog.close();
  });
});
function info(html) { $('#info-content').innerHTML = html; openDialog('info-dialog'); }
function showWorld() {
  info(`<div class="eyebrow">THE VALLEY OF WORDS</div><h2 id="info-title">世界很大，从这里出发。</h2><p>沿着词语留下的线索，走向下一段故事。</p><div class="world-stops"><button data-place="bridge"><span>01</span><span><strong>红桥驿站</strong><small>${demo.correct === 3 ? '试炼已完成' : '三个词，修复一座桥'}</small></span>${arrow}</button><button data-place="library"><span>02</span><span><strong>回声图书馆</strong><small>${demo.route ? '已解锁：' + routes[demo.route].name : '下一段故事，由你选择'}</small></span>${arrow}</button></div>`);
}
function showPlace(place) {
  if (place === 'bridge') info(`<div class="eyebrow">CHAPTER 01 / 红桥驿站</div><h2 id="info-title">桥在等一个答案。</h2><p>一场暴雨冲断了山谷的铁路。帮它在三个句子里找回失落的词，让通往图书馆的路重新出现。</p><button class="button primary" data-action="play">${demo.correct === 3 ? '查看冒险进度' : '进入试炼'}${arrow}</button><p class="info-note">体验关卡 · 3 道题 · 不影响真实学习进度</p>`);
  else info(`<div class="eyebrow">CHAPTER 02 / 回声图书馆</div><h2 id="info-title">每本书，都记得你。</h2><p>${demo.route ? chapter(demo.route) : '传说这座图书馆收藏的不是书，而是人们忘记的故事。穿过红桥后，你可以沿河谷寻找书页，也可以登上钟楼追寻线索。'}</p><button class="button primary" data-action="play">${demo.route ? '查看本次旅程' : '从红桥开始'}${arrow}</button><p class="info-note">这里展示的是官网体验故事，不会切换现有词包。</p>`);
}
function renderQuest() {
  $('#seal-fill').style.width = `${demo.correct / 3 * 100}%`;
  $('#seal-label').textContent = `修复 ${demo.correct} / 3`;
  $('#guardian-wrap').classList.toggle('cleared', demo.correct === 3);
  $('#guardian-wrap').classList.remove('hit');
  if (demo.route) return renderComplete();
  if (demo.correct === 3 && !demo.answered) return renderRoutes();
  const q = questions[demo.index];
  $('#quest-content').innerHTML = `<div class="quest-topline"><span>${heroes[heroId].name} · 语境试炼</span><span>0${demo.index + 1} / 03</span></div><p class="question" id="question-text">${q.sentence.replace('____', '<span class="blank">&nbsp;?&nbsp;</span>')}</p><div class="answers" role="group" aria-labelledby="question-text">${q.options.map((option, i) => `<button class="answer" data-answer="${i}" ${demo.answered ? 'disabled' : ''}><span class="answer-key">${String.fromCharCode(65+i)}</span><span>${option}</span></button>`).join('')}</div><div class="feedback" id="feedback" role="status" aria-live="polite">选择最符合句意的词，接回一段铁轨。</div><div class="quest-bottom"><small>体验关卡 · 不记录正式成绩</small><button class="button primary" id="next-question" ${demo.answered ? '' : 'disabled'}>${demo.index === 2 ? '选择路线' : '下一题'}${arrow}</button></div>`;
  if (demo.answered) {
    document.querySelector(`[data-answer="${q.correct}"]`).classList.add('correct');
    $('#feedback').textContent = q.explanation;
    $('#feedback').className = 'feedback success';
  }
}
function answer(index) {
  if (demo.answered || demo.correct === 3) return;
  const q = questions[demo.index];
  const button = document.querySelector(`[data-answer="${index}"]`);
  if (index !== q.correct) {
    demo.wrong.add(demo.index);
    button.classList.add('wrong');
    button.disabled = true;
    $('#feedback').className = 'feedback error';
    $('#feedback').textContent = `再想一想。${q.hint}`;
    return;
  }
  demo.answered = true;
  demo.correct += 1;
  publishDemoProgress();
  document.querySelectorAll('[data-answer]').forEach(option => { option.disabled = true; });
  button.classList.add('correct');
  $('#feedback').textContent = q.explanation;
  $('#feedback').className = 'feedback success';
  $('#next-question').disabled = false;
  $('#seal-fill').style.width = `${demo.correct / 3 * 100}%`;
  $('#seal-label').textContent = `修复 ${demo.correct} / 3`;
  $('#guardian-wrap').classList.remove('hit');
  void $('#guardian-wrap').offsetWidth;
  $('#guardian-wrap').classList.add('hit');
  $('#next-question').focus({preventScroll:true});
}
function renderRoutes() {
  $('#guardian-wrap').classList.add('cleared');
  $('#scene-story').textContent = '列车驶过了红桥。图书馆的钟声从远处传来。';
  $('#quest-content').innerHTML = `<div class="eyebrow">CHAPTER COMPLETE</div><h2>红桥，因你而苏醒。</h2><p class="story-text">桥的另一端，两条路通往同一个秘密。你想从哪里继续这段故事？</p><div class="routes">${Object.entries(routes).map(([id, route]) => `<button class="route-option" data-route="${id}"><span><strong>${route.name}</strong><small>${route.subtitle}</small></span>${arrow}</button>`).join('')}</div><div class="quest-bottom"><small>先预览剧情，确认后才会决定路线。</small></div>`;
}
function confirmRoute(id) {
  demo.pendingRoute = id;
  const route = routes[id];
  $('#quest-content').innerHTML = `<div class="eyebrow">ROUTE PREVIEW</div><h2>${route.name}</h2><p class="story-text">${chapter(id)}</p><p class="story-text">要把它选为本次体验的下一条路线吗？</p><div class="quest-bottom"><button class="button secondary" id="back-routes">返回选择</button><button class="button primary" id="confirm-route">确认出发${arrow}</button></div>`;
  focusQuestHeading();
}
function renderComplete() {
  const route = routes[demo.route];
  $('#quest-content').innerHTML = `<div class="eyebrow">A NEW CHAPTER AWAITS</div><h2>你的下一章：${route.name}</h2><p class="story-text">${chapter(demo.route)}</p><div class="result-words"><span>brave</span><span>discover</span><span>repair</span></div><p class="story-text">3 个词已完成练习${demo.wrong.size ? `，其中 ${demo.wrong.size} 个值得再巩固一下。` : '，这次全部一次答对。'}这只是旅程的开始。</p><div class="quest-bottom"><button class="button secondary" id="restart-demo">再体验一次</button><button class="button primary" data-close="quest-dialog">返回世界${arrow}</button></div>`;
  $('#traveler-caption').textContent = `下一站：${route.name}`;
  $('.waypoint-library .waypoint-label').innerHTML = `已解锁 · 图书馆 ${arrow}`;
}
function play() {
  closeDialog('info-dialog');
  renderQuest();
  openDialog('quest-dialog');
  $('#quest-dialog').scrollTop = 0;
  syncRail();
}

document.addEventListener('click', e => {
  const button = e.target.closest('button,a');
  if (!button) return;
  if (!button.closest('dialog')) lastPageTrigger = button.closest('#mobile-menu') ? $('#menu-toggle') : button;
  if (button.closest('#mobile-menu')) setMenu(false);
  if (button.dataset.close) return closeDialog(button.dataset.close);
  if (button.dataset.hero) return chooseHero(button.dataset.hero);
  if (button.dataset.place) return showPlace(button.dataset.place);
  if (button.dataset.feature) return scrollToFeature({practice:'features',progress:'growth',report:'teachers'}[button.dataset.feature]);
  if (button.dataset.answer !== undefined) return answer(Number(button.dataset.answer));
  if (button.dataset.route) return confirmRoute(button.dataset.route);
  if (button.id === 'next-question' && demo.answered) {
    if (demo.correct < 3) demo.index += 1;
    demo.answered = false;
    renderQuest();
    $('#quest-dialog').scrollTop = 0;
    const target = $('#quest-content button');
    if (target) target.focus({preventScroll:true});
  }
  if (button.id === 'back-routes') { demo.pendingRoute = null; renderRoutes(); focusQuestHeading(); }
  if (button.id === 'confirm-route' && demo.pendingRoute) { demo.route = demo.pendingRoute; renderComplete(); focusQuestHeading(); publishDemoProgress(); }
  if (button.id === 'restart-demo') {
    Object.assign(demo, {index:0,correct:0,wrong:new Set(),answered:false,route:null,pendingRoute:null});
    publishDemoProgress();
    $('#scene-story').textContent = '找回三个词，修复三段铁轨。';
    $('#traveler-caption').textContent = '下一站：红桥驿站';
    $('.waypoint-library .waypoint-label').innerHTML = `回声图书馆 ${arrow}`;
    $('#guardian-wrap').classList.remove('hit','cleared');
    renderQuest();
    $('#quest-dialog').scrollTop = 0;
    $('#quest-content button').focus({preventScroll:true});
  }
  const action = button.dataset.action;
  if (action === 'play') play();
  if (action === 'world') showWorld();
});
function setMenu(open) {
  $('#mobile-menu').hidden = !open;
  $('#menu-toggle').setAttribute('aria-expanded', String(open));
  $('#menu-toggle').setAttribute('aria-label', open ? '关闭菜单' : '打开菜单');
}
$('#menu-toggle').addEventListener('click', () => setMenu($('#mobile-menu').hidden));
document.addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });
function preference(key) {
  try { return localStorage.getItem(key); } catch { return null; }
}
function save(key,value) {
  try { localStorage.setItem(key, value); } catch {}
}
function label(control, description) {
  control.title = description;
  control.setAttribute('aria-label', description);
}
function setTheme(night) {
  document.body.classList.toggle('night', night);
  const toggle = $('#theme-toggle');
  toggle.setAttribute('aria-pressed', String(night));
  label(toggle, night ? '切换白天模式' : '切换夜晚模式');
  toggle.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true">' + (night
    ? '<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/>'
    : '<path d="M20 14A8 8 0 0 1 10 4 8 8 0 1 0 20 14Z"/>') + '</svg>';
}
$('#theme-toggle').addEventListener('click', () => {
  const night = !document.body.classList.contains('night');
  setTheme(night);
  save('vq_theme', night ? 'dark' : 'light');
});
const sizes = ['standard','comfortable','large'];
function setFont(size) {
  document.body.dataset.font = size;
  document.body.classList.toggle('large-type', size === 'large');
  const names = ['标准','舒适','大'];
  const i = sizes.indexOf(size);
  label($('#font-toggle'), names[i] + '字号，切换到' + names[(i+1)%3] + '字号');
  $('#font-toggle').removeAttribute('aria-pressed');
}
$('#font-toggle').addEventListener('click', () => {
  const size = sizes[(sizes.indexOf(document.body.dataset.font)+1)%3];
  setFont(size);
  save('vq_font_size',size);
});
function setMotion(paused) {
  motionPaused = paused;
  document.body.classList.toggle('motion-paused', paused);
  $('#motion-toggle').setAttribute('aria-pressed', String(paused));
  $('#motion-toggle').setAttribute('aria-label', paused ? '播放场景动态' : '暂停场景动态');
  $('#motion-toggle').title = paused ? '播放场景动态' : '暂停场景动态';
  $('#motion-toggle').innerHTML = paused ? '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m8 4 12 8-12 8Z"/></svg>' : '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5v14M15 5v14"/></svg>';
  label($('#rail-motion'),$('#motion-toggle').title);
  $('#rail-motion').innerHTML = $('#motion-toggle').innerHTML;
}
$('#rail-motion').addEventListener('click', () => setMotion(!motionPaused));
$('#motion-toggle').addEventListener('click', () => {
  setMotion(!motionPaused);
  save('vq_pause',String(motionPaused));
});
reducedMotion.addEventListener('change', e => setMotion(e.matches));
setMotion(motionPaused);
const hour = new Date().getHours();
document.body.classList.toggle('dusk', hour >= 16 && hour < 19);
const theme = preference('vq_theme');
setTheme(theme ? theme === 'dark' : hour < 6 || hour >= 19);
const font = preference('vq_font_size');
setFont(sizes.includes(font) ? font : 'comfortable');
const hero = $('.hero');
new ResizeObserver(entries => { hero.style.setProperty('--world-h', `${entries[0].contentRect.height}px`); }).observe(hero);
hero.addEventListener('pointermove', e => {
  if (motionPaused || reducedMotion.matches || e.pointerType !== 'mouse') return;
  const r = hero.getBoundingClientRect();
  $('#world').style.setProperty('--mx', `${(e.clientX / r.width - .5) * -14}px`);
  $('#world').style.setProperty('--my', `${((e.clientY-r.top) / r.height - .5) * -10}px`);
});
hero.addEventListener('pointerleave', () => { $('#world').style.setProperty('--mx','0px'); $('#world').style.setProperty('--my','0px'); });


// Reuse one renderer between the page and the encounter, even across retries.
const model = $('#rail-model');
const stage = $('#rail-stage');
let railway;
let loading;
function loadRail() {
  if (!loading) {
    loading = import('./assets/redbridge/railway.js').then(module => {
      railway = module.makeRailway(model);
      railway.update(demo.correct, demo.pendingRoute || demo.route);
    }).catch(() => {
      model.classList.add('illustrated');
    });
  }
}
const nearStage = new IntersectionObserver(entries => {
  if (entries.some(entry => entry.isIntersecting)) {
    nearStage.disconnect();
    loadRail();
  }
}, {rootMargin:'140px'});
nearStage.observe(stage);
function syncRail() {
  const count = demo.correct;
  const playing = $('#quest-dialog').open;
  const inScene = playing && count > 0;
  if (playing) loadRail();
  const host = inScene ? $('#rail-slot') : stage;
  if (model.parentNode !== host) host.prepend(model);
  $('.battle-scene').classList.toggle('show-rail',inScene);
  $('#track-count').textContent = '已修复 ' + count + ' / 3';
  document.querySelectorAll('.track-count i').forEach((bar, i) => bar.classList.toggle('built', i<count));
  const route = demo.route ? routes[demo.route].name : null;
  chooseHero(heroId);
  const status = route ? '列车到站。下一段旅程：' + route + '。'
    : count === 3 ? '红桥已通车，接下来去河谷还是钟楼？'
    : count ? '已修好 ' + count + ' 段铁轨，再找回 ' + (3-count) + ' 个词就能通车。'
    : '暴雨冲断了山谷的铁路。帮守桥者找回三个词，把三段铁轨拼回去。';
  $('#rail-story').textContent = status;
  $('#scene-story').textContent = count ? status : '找回三个词，修复三段铁轨。';
  $('#rail-play').firstChild.textContent = route ? '查看结局' : count ? '继续冒险' : '进入试炼';
  model.setAttribute('aria-label',status);
  railway?.update(count,demo.pendingRoute || demo.route);
}
document.addEventListener('vocaquest:demo-progress',syncRail);
$('#quest-dialog').addEventListener('close',() => { demo.pendingRoute = null; syncRail(); });
document.addEventListener('click',e => {
  if (e.target.closest('[data-route],#back-routes')) syncRail();
  if (!e.target.closest('.header')) setMenu(false);
});
function showChapters() {
  const words = Number($('#pack-size').value);
  const chapters = Math.ceil(words / 10);
  const max = Math.ceil(words / chapters);
  const min = Math.floor(words / chapters);
  $('#pack-count').value = words + ' 词';
  $('#pack-result').textContent = chapters + ' 个故事章节，每章 ' + (min === max ? max : min + ' 至 ' + max) + ' 个词。';
}
$('#pack-size').addEventListener('input',showChapters);
showChapters();
const legacySections = {'#teacher':'teachers','#map':'growth'};
function openSection() {
  const target = legacySections[location.hash];
  if (target) document.getElementById(target).scrollIntoView({behavior:'instant'});
}
openSection();
window.addEventListener('hashchange',openSection);

// Pin waterfall streaks, reflected highlights and lights to the panorama's image coordinates.
const weather = $('.weather');
const ctx = weather.getContext('2d');
let timer = 0, visible = false, tick = 0;
function paintSky() {
  clearTimeout(timer);
  const night = document.body.classList.contains('night');
  const w = weather.clientWidth, h = weather.clientHeight;
  if (weather.width !== w || weather.height !== h) {
    weather.width = w;
    weather.height = h;
  }
  const scale = Math.max(w/1672,h/941);
  ctx.clearRect(0,0,w,h);
  ctx.setTransform(scale,0,0,scale,(w-1672*scale)/2,(h-941*scale)/2);
  for (let i=0; i<95; i++) {
    const s = (i * 17.37 + tick * 9) % 185;
    ctx.fillStyle = 'rgba(224,251,255,' + (0.24*Math.sin(Math.PI*s/185)) + ')';
    ctx.fillRect(1519+(i*43)%47-s*.12,491+s,1+(i%3),6+(i%17));
    ctx.fillStyle = 'rgba(255,251,211,' + (.3 + .29*Math.sin(i*9+tick/5)) + ')';
    ctx.fillRect(1020+i*61%199,861+i*33%77,2+i%10,2);
    if (night) {
      ctx.fillRect((i*73)%1150,12+i*151%310,2.5,2.5);
      ctx.fillStyle = 'rgba(255,227,142,.95)';
      if (i<8) ctx.fillRect(1352+i*8,207,3,8);
      if (i<6) ctx.fillRect(1243+i*9,536,3,6);
    }
  }
  for (let i=0;i<10;i++) {
    const s = (tick*.012+i/10)%1;
    ctx.fillStyle = 'rgba(255,255,255,' + (.46*(1-s)) + ')';
    ctx.beginPath();
    ctx.arc(990+72*s+6*Math.cos(i+tick*.04),599-56*s,5+15*s,0,Math.PI*2);
    ctx.fill();
  }
  ctx.resetTransform();
  if (visible && !document.hidden && !motionPaused && !$('dialog[open]')) {
    tick++;
    timer = setTimeout(paintSky, 65);
  }
}
if (ctx) {
  new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; paintSky(); }).observe(hero);
  new ResizeObserver(paintSky).observe(weather);
  new MutationObserver(paintSky).observe(document.body,{attributes:true,attributeFilter:['class','style']});
  document.addEventListener('visibilitychange',paintSky);
}
