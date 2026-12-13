'use strict';

const $ = selector => document.querySelector(selector);
const all = selector => [...document.querySelectorAll(selector)];
const root = document.documentElement;
const pages = all('.page');
const scenes = all('.scene');
const panel = $('#panel');
const battle = $('#battle');
const choose = $('#choose');
const sprite = $('#traveller');
const monsters = window.VQBattleMonster;
const arrow = '<svg><use href="#arrow"/></svg>';
const places = ['学习地图', '词书工坊', '今日路线', '记忆村庄', '故事岔路'];
const features = ['英语词汇冒险', '词包与故事生成', '学生 Dashboard', '自适应练习', '分支剧情', '语境填空'];
const calls = ['翻开词书', '查看今日路线', '进入村庄', '开始练习', '查看路线', '完成终章'];

// Offline storyboards: the chapter, questions, choices and epilogues all come from the same pack.
const packs = [
  {
    title:'明天寄来的信',
    opening:'你收到一封明天寄出的信，邮戳上竟是你的名字。信里只有半句话：「别让最后一班车……」',
    turn:'信的另一半在哪里？',
    clue:'列车员捡到半张车票，林中的信箱却传来你的声音。天黑前，你只能先去一处。',
    word:['deliver','送达',['离开','送达','忘记','隐藏'],'The courier will deliver the letter.'],
    sentence:['return','返回','The train will ___ to the village after its last stop.',['borrow','choose','return','write']],
    bridge:{
      intro:'追上末班车', line:'车票背面是半张桥梁图。列车即将出发，架桥师请你读懂图纸上最后一句英文。',
      question:['repair','修复','The track is broken. We must ___ it before the train leaves.',['repair','count','follow','carry']],
      title:'一封准时抵达的信', end:'「别让最后一班车空着回来。」你修好铁轨，接回了在山那边等了一整年的邮差。下车时，他把一封写给昨天的信塞进了你的手里。'
    },
    tree:{
      intro:'追寻信箱的声音', line:'月光书屋收藏着所有没寄出的信。一本空白日记认出了你，纸上慢慢浮现一行字。',
      question:['discover','发现','Open the secret drawer to ___ who wrote the letter.',['return','build','catch','discover']],
      title:'写信的人就是你', end:'抽屉里躺着你明天的日记。「别让最后一班车带走所有故事。」你把日记留在村里，第二天，每个孩子都收到了一封未来的来信。'
    }
  },
  {
    title:'丢失的第一场雪',
    opening:'村里的冬天迟到了。风车送来一粒冰凉的种子，里面藏着去年最后一片雪花。',
    turn:'要把雪种送去哪里？',
    clue:'山顶列车正在收集云朵，月光书屋亮起了春天的灯。不同的去处，会改变村庄的季节。',
    word:['freeze','结冰',['融化','生长','呼吸','结冰'],'The lake can freeze in winter.'],
    sentence:['protect','保护','Keep the tiny seed in this box to ___ it from the heat.',['protect','forget','invite','finish']],
    bridge:{
      intro:'乘上追云列车',line:'山顶的储云罐空了。你要在火车驶过红桥前，读懂列车员给你的收集指令。',
      question:['collect','收集','Use these jars to ___ the clouds as we cross the bridge.',['paint','collect','open','visit']],
      title:'冬天从车窗落下',end:'你把云朵和雪种放在一起。汽笛响起，漫天大雪从车窗涌出。站台上，孩子们已经堆出了今年第一个雪人。'
    },
    tree:{
      intro:'敲响春天的门',line:'书屋里有一本冬天写给春天的诗集，最后一行空着。把雪种贴在纸上，读完这首诗。',
      question:['bloom','开花','When spring arrives, the flowers will ___ again.',['swim','carry','bloom','fly']],
      title:'会开花的雪',end:'雪种开出了一树白花。花瓣落下时冰凉，落地却生出嫩芽。村庄有了一个全新的季节，人们叫它「雪春」。'
    }
  }
];
const modes = {word:'词义闯关',sentence:'语境填空',review:'错题强化',boss:'Weekly Boss',bridge:'红桥列车',tree:'月光书屋'};
const kinds = {word:0,sentence:2,review:3,boss:5,bridge:1,tree:4};
const routes = ['bridge','tree'];
const records = packs.map(() => ({done:new Set(),weak:new Set(),endings:new Set(),route:null}));
let pack = packs[0], record = records[0], chapter = 0;
const hasKey = () => record.done.has('word') || record.done.has('sentence');
const route = () => record.route || 'bridge';
const complete = () => record.endings.has(route());
const level = () => record.done.size * 10;
const question = key => routes.includes(key) ? pack[key].question : pack[key];

function renderMap() {
  $('#bookName').textContent = pack.title;
  $('#firstLine').textContent = pack.opening;
  $('#decision').textContent = pack.turn;
  const words = ['word','sentence',...routes].map(key => question(key)[0]);
  $('#map').innerHTML = '<strong>《' + pack.title + '》 · 2 条路线 · 2 个结局</strong>' +
    '<div class="nodes"><b>' + words[0] + '</b><i></i><b>' + words[1] +
    '</b><i></i><span><b>' + words[2] + '</b><b>' + words[3] + '</b></span></div>';
  all('.nodes b').forEach((node,index) => node.style.animationDelay = index * .16 + 's');
}
function update() {
  const last = pack[route()];
  $('#stage').classList.toggle('bridge', route() === 'bridge');
  $('#stage').style.setProperty('--exit',route() === 'bridge' ? '20%' : '85%');
  $('#brief').textContent = level() + ' XP · ' + record.weak.size + ' 个待复习';
  $('#clue').textContent = pack.clue;
  $('#lastPlace').textContent = '04  /  ' + modes[route()] + (complete() ? ' · 结局' : ' · 终章');
  $('#lastTitle').textContent = complete() ? last.title : last.intro;
  $('#lastLine').textContent = complete() ? last.end : last.line;
  $('#lastAction').innerHTML = (complete() ? '查看学习成果' : '完成语境填空') + arrow;
  $('#rewardLine').hidden = $('#rewardDetail').hidden = !complete();
  $('#rewardLine').textContent = '本次体验已收集 ' + record.endings.size + '/2 个结局。登录后，通关记录还会解锁伙伴与徽章。';
  if (chapter === 2) {
    $('#deskStats').textContent = '体验 · ' + level() + ' XP';
    $('#suggestion').textContent = '推荐：' + renderTiles($('#todayTiles'));
  }
  $('#station').textContent = chapter === 5 ? modes[route()] : places[chapter];
  $('#sub').textContent = chapter === 5 && complete() ? '故事结局' : features[chapter];
  $('#next span').textContent = chapter === 5 && complete() ? '学习成果' :
    chapter === 4 ? (hasKey() ? '选择路线' : '答题解锁') :
    chapter === 3 && hasKey() ? '前往岔路' : calls[chapter];
  $('#previous').hidden = !chapter;
  $('#scrollCue').hidden = chapter >= 4;
  all('nav button').forEach((btn,i) => {
    if (i === Math.min(4,chapter)) btn.setAttribute('aria-current','page');
    else btn.removeAttribute('aria-current');
  });
}

// Native page snapping handles trackpads, touch and keyboard scrolling. The camera
// uses fractional page positions so a swipe can reverse hands-free mid-transition.
history.scrollRestoration = 'manual';
let reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
let position = 0, goal = 0, frame = 0, previousTime = 0, stride = 0;
const clamp = n => Math.min(1,Math.max(0,n));
const ease = n => n*n*(3-2*n);
const pageHeight = () => $('#track div').getBoundingClientRect().height;
const lastPage = () => record.route ? 5 : 4;
function paint(move) {
  const near = Math.floor(position);
  const f = position - near;
  scenes.forEach((scene,i) => {
    const delta = position - i;
    const visible = Math.abs(delta) < 1;
    scene.style.visibility = visible ? 'visible' : 'hidden';
    if (!visible) return;
    scene.style.opacity = delta >= 0 ? 1 : ease(clamp((1+delta-.22)/.68));
    const zoom = reduced ? 1 : 1 + (delta >= 0 ? .92*delta*delta : .22*delta*delta);
    scene.style.transform = 'scale(' + zoom + ')';
  });
  const active = Math.round(position);
  if (active !== chapter) {
    pages[chapter].classList.remove('active');
    pages[chapter].inert = true;
    chapter = active;
    pages[chapter].inert = false;
    pages[chapter].classList.add('active');
    $('#live').textContent = chapter === 5 ? modes[route()] : places[chapter];
    if (chapter === 1) renderMap();
    update();
  }
  pages[chapter].style.opacity = clamp((.46 - Math.abs(position - chapter)) * 4);
  // Each pair is the courier's contact point on the illustrated ground.
  const bridge = route() === 'bridge';
  const coords = [[30,89],[43,89],[47,86],[49,83],[57,88],[bridge ? 29 : 72,90]];
  const at = (idx) => coords[near][idx] + ((coords[near+1] || coords[near])[idx]-coords[near][idx])*f;
  stride += Math.abs(move)*15;
  sprite.style.left = at(0) + '%';
  sprite.style.top = at(1) + '%';
  // The train vista already has a back-facing courier on its lookout.
  sprite.style.opacity = clamp((position-.43)*3) * clamp(Math.abs(position-2)*2) * (bridge ? clamp((4.64-position)*3) : 1);
  sprite.firstElementChild.style.backgroundPositionX = (move && !reduced ? [1,2,3,0][Math.floor(stride)%4]*100/3 : 0) + '%';
  const walksLeft = near === 4 && bridge ? move > 0 : move < 0;
  sprite.firstElementChild.style.transform = walksLeft ? 'scaleX(-1)' : 'none';
}
function tick(now) {
  const before = position;
  // The browser may timestamp this frame just before the scroll event.
  const dt = Math.max(0, Math.min(50,now-previousTime));
  previousTime = now;
  position += (goal-position) * (1-Math.exp(-dt/125));
  if (Math.abs(position-goal) < .002 || reduced) position = goal;
  const moving = position !== goal;
  paint(moving ? position-before : 0);
  frame = moving ? requestAnimationFrame(tick) : 0;
}
function syncScroll() {
  goal = Math.max(0,Math.min(lastPage(),scrollY/pageHeight()));
  if (!frame) { previousTime = performance.now(); frame = requestAnimationFrame(tick); }
}
function go(index) {
  all('dialog[open]').forEach(el => el.close());
  const to = Math.min(lastPage(),Math.max(0,index));
  window.scrollTo({top:to*pageHeight(),behavior:reduced || Math.abs(to-position)>1.1 ? 'instant' : 'smooth'});
  syncScroll();
}
function onLast() {
  if (complete()) dashboard('today');
  else start(route());
}
function forward() {
  if (chapter < 3) go(chapter+1);
  else if (chapter === 3 && !hasKey()) start('word');
  else if (chapter === 3) go(4);
  else if (chapter === 4 && !hasKey()) start('word');
  else if (chapter === 4) previewRoute();
  else onLast();
}
window.addEventListener('scroll',syncScroll,{passive:true});
window.addEventListener('resize',syncScroll);
window.addEventListener('keydown',ev => {
  if ($('dialog[open]') || ev.target.matches('select') || ev.altKey || ev.ctrlKey || ev.metaKey) return;
  if (['ArrowRight','ArrowLeft'].includes(ev.key)) {
    ev.preventDefault(); go(chapter + (ev.key === 'ArrowRight' ? 1 : -1));
  }
});
$('#previous').onclick = () => go(chapter-1);
$('#next').onclick = forward;
$('#scrollCue').onclick = () => go(chapter+1);
$('#lastAction').onclick = onLast;
$('#sample').onchange = () => {
  pack = packs[$('#sample').value];
  record = records[$('#sample').value];
  $('#track').replaceChildren(...Array.from({length:lastPage()+1},() => document.createElement('div')));
  renderMap(); update();
};
$('#make').onclick = () => {
  $('#mapHeading').textContent = pack.title;
  $('#mapLead').textContent = pack.opening;
  $('#trail').innerHTML = '<div class="paths">' +
    '<button data-quiz="word">词义闯关<b>' + pack.word[0] + '</b></button>' +
    '<button data-quiz="sentence">语境填空<b>' + pack.sentence[0] + '</b></button></div>' +
    '<div class="junction">答对一题 · 选择故事走向</div>' +
    '<div class="paths">' + routes.map(key =>
      '<div>' + modes[key] + '<b>' + question(key)[0] + '</b>' + pack[key].intro + '</div>').join('') +
    '</div>';
  show($('#storyMap'));
};
function preference(name,active,icon) {
  root.classList.toggle(name,active);
  const btn = $({reduce:'#motion',night:'#theme',large:'#type'}[name]);
  btn.setAttribute('aria-pressed',String(active));
  if (icon) btn.querySelector('use').setAttribute('href','#'+icon);
}
function setMotion() {
  preference('reduce',reduced,reduced?'play':'pause');
  $('#motion').title = reduced ? '恢复动效' : '减少动效';
  syncScroll();
}
function setting(key,value) {
  try {
    if (value === undefined) return localStorage.getItem(key);
    localStorage.setItem(key,value);
  } catch { /* Preferences are optional in private browsing. */ }
}
function setNight(night) {
  preference('night',night,night?'moon':'sun');
  $('#theme').title = night ? '白天模式' : '夜间模式';
}
const sizes = ['standard','comfortable','large'];
function setSize(size) {
  root.dataset.size = size;
  preference('large',size === 'large');
  $('#type').title = '字号：' + ['标准','舒适','大'][sizes.indexOf(size)];
  $('#type').setAttribute('aria-label', $('#type').title + '，切换字号');
}
$('#motion').onclick = () => {
  reduced = !reduced;
  setMotion();
  setting('vq_pause',String(reduced));
};
$('#theme').onclick = () => {
  const night = !root.classList.contains('night');
  setNight(night);
  setting('vq_theme',night?'dark':'light');
};
$('#type').onclick = () => {
  setSize(sizes[(sizes.indexOf(root.dataset.size)+1)%sizes.length]);
  setting('vq_font_size',root.dataset.size);
};

function show(el) {
  if (!el.open) el.showModal();
  el.scrollTop = 0;
}
function previewRoute(key) {
  const unlocked = hasKey();
  const body = $('#choiceBody');
  if (!key) {
    body.innerHTML = '<h2 id="choiceTitle">' + pack.turn + '</h2><p>' + pack.clue +
      '</p><div class="pack"><button class="primary" data-route="bridge">红桥列车</button>' +
      '<button class="primary" data-route="tree">月光书屋</button></div>';
  } else {
    body.innerHTML = '<h2 id="choiceTitle">' + modes[key] + ' · ' + pack[key].intro +
      '</h2><p>' + pack[key].line + '</p><button class="primary" id="confirm">' +
      (unlocked ? '确认前往' + modes[key] : '答对一题，解锁路线') + arrow + '</button>';
    $('#confirm').onclick = () => {
      choose.close();
      if (!unlocked) return start('word',key);
      record.route = key;
      if ($('#track').children.length === 5) $('#track').append(document.createElement('div'));
      update(); go(5);
    };
  }
  show(choose);
}

const guides = {
  route:['学生主页 · 今日学习路线与工具','打开主页，先看词汇和填空的经验值，再看还有哪些词值得复习。',
    '先补薄弱词','答错的单词进入强化练习。重新答对后，再用完整句子检验自己会不会用。',
    '同一词包，不同进度','老师布置同一个词包，学生根据自己的学习记录继续练习。故事选路只改变情节，不决定能力等级。'],
  rewards:['成就收藏 · 伙伴与徽章','把一次次练习变成看得见的成长记录。学习伙伴、称号和徽章都能在学生主页找到。',
    '伙伴怎么成长','完成句子填空关卡、挑战 Weekly Boss 可以收集伙伴。答对题目获得的喂养币可以用来升级伙伴。',
    '徽章记录了什么','第一次通关、满分、连续答对等表现会点亮不同徽章。已获得的称号还可展示在个人资料中。'],
  report:['教师周报 · 班级学习报告','老师可以按班级、时间和练习类型查看学习情况，把词义记忆和语境应用放在一起比较。',
    '从班级看到个人','比较班级完成率和掌握率，查看没有完成任务的学生，再打开个人档案，区分漏练和反复出错。',
    '把共性错词带回课堂','结合高频错词与难度分布，挑出需要重讲的词。周报可以导出为 PDF，方便备课和交流。']
};
function renderTiles(container) {
  const weak = [...record.weak].map(key => question(key)[0]);
  const next = weak.length ? 'review' : !record.done.has('word') ? 'word' :
    !record.done.has('sentence') ? 'sentence' : 'boss';
  const tiles = {word:record.done.has('word')?'已完成 · 10 XP':'学习单词', sentence:record.done.has('sentence')?'已完成 · 10 XP':'读句子选词',
    review:weak.length ? weak.length + ' 词待强化' : '无错词 · 温习',boss:'综合复习 · 2 题'};
  container.innerHTML = Object.keys(tiles).map(key =>
    '<button class="' + (next === key ? 'advised' : '') + '" data-quiz="' + key + '"><i></i><strong>' +
    modes[key] + '</strong><span>' + tiles[key] + '</span></button>').join('');
  container.querySelectorAll('button').forEach(btn => monsters.mount(btn.querySelector('i'),{index:kinds[btn.dataset.quiz]}));
  return weak.length ? '先巩固刚才答错的词：' + weak.join('、') :
    {word:'先记住词义，再把单词放回句子里。',sentence:'词义已过关，试着在完整句子里认出单词。',boss:'基础关已完成，可以试试综合复习。'}[next];
}
function dashboard(tab) {
  const body = $('#panelBody');
  all('.tabs button').forEach(btn => {
    if (btn.dataset.panel === tab) btn.setAttribute('aria-current','page');
    else btn.removeAttribute('aria-current');
  });
  if (tab !== 'today') {
    const [title,intro,label1,detail1,label2,detail2] = guides[tab];
    body.innerHTML = '<h2>' + title + '</h2><p>' + intro + '</p>' +
      '<div class="guide"><p><strong>' + label1 + '</strong>' + detail1 + '</p><p><strong>' + label2 + '</strong>' + detail2 + '</p></div>' +
      '<small>Dashboard 实景 · 示例数据</small>' +
      '<div class="capture"><button title="放大查看" aria-pressed="false"><img alt="' +
      title + '截图" src="assets/redbridge/screen-' + tab + '.png"></button></div>';
    const zoom = $('.capture button');
    zoom.onclick = () => {
      const enlarged = zoom.classList.toggle('zoomed');
      zoom.title = enlarged ? '缩小' : '放大查看';
      zoom.setAttribute('aria-pressed',String(enlarged));
    };
  } else {
    body.innerHTML = '<h2>今日学习路线 · ' + pack.title + '</h2><p class="metrics">本次体验　' + level() +
      ' XP　·　答对 ' + record.done.size + ' 题　·　' + record.weak.size + ' 词待复习</p>' +
      '<div class="routes"></div><p class="hint"></p>' +
      '<div class="guide"><p><strong>从认识到会用</strong>词义闯关练英汉对应，语境填空只给英文句子。答对任意一题，就能选择下一段故事。</p>' +
      '<p><strong>下次练什么</strong>错题强化优先练本次答错的词。Weekly Boss 把词义和填空放在一起，检验两种题型是否都能答对。</p></div>' +
      '<div class="summary"><p class="earned">' + (record.endings.size ?
        '已收集 ' + record.endings.size + '/2 个结局 · ' + [...record.endings].map(k => pack[k].title).join('、') :
        hasKey() ? '已解锁故事岔路' : '答对一题，解锁故事岔路') + '</p><button class="lit" data-go="' +
      (hasKey() ? 4 : 3) + '">' + (hasKey() ? '前往故事岔路' : '走进村庄') + arrow + '</button></div>';
    $('#panelBody .hint').textContent = '推荐：' + renderTiles($('#panelBody .routes'));
  }
  body.insertAdjacentHTML('beforeend','<div class="panelLogin"><span>官网体验不计入账号进度</span><a href="./dashboard.html">登录学习平台 ' + arrow + '</a></div>');
  show(panel);
}

let session;
function start(mode,afterChoice) {
  const fromDashboard = panel.open;
  if (fromDashboard) panel.close();
  if ($('#storyMap').open) go(3);
  const queue = mode === 'boss' ? ['word','sentence'] : mode === 'review' ?
    (record.weak.size ? [...record.weak] : [[...record.done].at(-1) || 'word']) : [mode];
  session = {mode,queue,fromDashboard,afterChoice};
  present();
  show(battle);
}
function present() {
  const {mode,queue} = session;
  const key = queue[0];
  const q = question(key);
  $('#mode').textContent = modes[mode];
  $('#score').textContent = level() + ' XP';
  $('#ask').textContent = key === 'word' ? '选择正确的中文释义' : '选择最恰当的单词填空';
  $('#prompt').textContent = key === 'word' ? q[0] : q[2];
  const options = key === 'word' ? q[2] : q[3];
  const correct = key === 'word' ? q[1] : q[0];
  $('#answers').replaceChildren();
  $('#advance').hidden = true;
  $('#result').textContent = '';
  $('#result').className = '';
  $('#lessonTip').hidden = true;
  battle.dataset.place = key;
  monsters.mount('#enemy',{index:kinds[mode]});
  $('#guardian').textContent = $('#enemy span').getAttribute('aria-label');
  const shuffled = [...options];
  for (let i=shuffled.length-1;i>0;i--) {
    const j = Math.floor(Math.random()*(i+1));
    [shuffled[i],shuffled[j]] = [shuffled[j],shuffled[i]];
  }
  let missed = false;
  shuffled.forEach((answer,i) => {
    const button = document.createElement('button');
    button.innerHTML = '<b>' + 'ABCD'[i] + '</b>' + answer;
    button.onclick = () => {
      button.disabled = true;
      if (answer !== correct) {
        button.classList.add('wrong');
        missed = true;
        record.weak.add(key);
        monsters.attack('#enemy');
        $('#result').textContent = '再试一次。这个词已加入错题强化。';
        update();
        return;
      }
      monsters.hurt('#enemy');
      button.classList.add('right');
      all('#answers button').forEach(el => el.disabled = true);
      const earned = !record.done.has(key);
      record.done.add(key);
      if (!missed) record.weak.delete(key);
      if (routes.includes(mode)) record.endings.add(mode);
      update();
      $('#score').textContent = level() + ' XP';
      $('#result').textContent = (earned ? '+10 XP · ' : '答对了 · ') + q[0] + ' · ' + q[1] + (key === 'word' ? '　'+q[3] : '');
      $('#result').className = 'good';
      $('#lessonTip').hidden = false;
      $('#lessonTip').textContent = record.weak.size ?
        '今日路线已更新：还有 ' + record.weak.size + ' 个词待强化。下次独立答对后，就能移出复习列表。' :
        '今日路线已更新：' + level() + ' XP。每道体验题只在首次答对时计分。';
      $('#advance').hidden = false;
      $('#advance').textContent = queue.length>1 ? '下一题' : session.fromDashboard ? '回到学习面板' :
        routes.includes(mode) ? '揭晓结局' : '选择剧情';
      $('#advance').focus({preventScroll:true});
      if (battle.scrollHeight > battle.clientHeight) battle.scrollTop = battle.scrollHeight;
    };
    $('#answers').append(button);
  });
}
$('#advance').onclick = () => {
  session.queue.shift();
  if (session.queue.length) {
    present();
    battle.scrollTop = 0;
    $('#answers button').focus({preventScroll:true});
    return;
  }
  battle.close();
  if (session.fromDashboard) return dashboard('today');
  if (routes.includes(session.mode)) return;
  go(4);
  if (session.afterChoice) previewRoute(session.afterChoice);
};

document.addEventListener('click',event => {
  const btn = event.target.closest('button');
  if (!btn) return;
  const data = btn.dataset;
  if (btn.matches('.exit')) btn.closest('dialog').close();
  else if (data.go !== undefined) go(Number(data.go));
  else if (data.quiz) start(data.quiz);
  else if (data.panel) dashboard(data.panel);
  else if (data.route) previewRoute(data.route);
});
for (let i=0;i<28;i++) {
  const dot = document.createElement('i');
  dot.style.cssText = 'left:' + Math.random()*100 + '%;top:' + (30+Math.random()*78) +
    '%;animation-delay:-' + Math.random()*7 + 's;animation-duration:' + (4+Math.random()*5) + 's';
  $('#motes').append(dot);
}
monsters.mount('#shopMonster',{index:0});
monsters.mount('#millMonster',{index:2});
renderMap();
update();
reduced = reduced || setting('vq_pause') === 'true';
setNight(setting('vq_theme') === 'dark');
const size = setting('vq_font_size');
setSize(sizes.includes(size) ? size : 'comfortable');
setMotion();
paint(0);
