const $ = (selector) => document.querySelector(selector);
const arrow = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h15m-6-6 6 6-6 6"/></svg>';
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
let motionPaused = reducedMotion.matches || preference('vq_pause') === 'true';

let lastPageTrigger = null;
function restorePageFocus() {
  if (lastPageTrigger?.isConnected) lastPageTrigger.focus({preventScroll:true});
}
const demo = { index: 0, correct: 0, answered: false, route: null, pendingRoute: null };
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
  $('#hero-portrait').dataset.portrait = id;
  $('#hero-portrait figcaption').textContent = heroes[id].name;
  $('#hero-clue').textContent = demo.route ? heroes[id][demo.route] : heroes[id].clue;
}
chooseHero(heroId);
function openDialog(id) {
  const dialog = document.getElementById(id);
  const other = $('dialog[open]');
  if (other && other !== dialog) other.close();
  if (!dialog.open) dialog.showModal();
  dialog.scrollTop = 0;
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

const worlds = {
  bridge: {
    headline:'把单词，学成一场冒险。',
    summary:'从词义到句子填空，练习随你的水平调整。<br>每学会一个词，故事就往前走一步。',
    title:'破碎星图', place:'红桥驿站', art:'star-chart', task:'修桥填空',
    intro:'暴雨冲断了最后一班列车的轨道。补全三句话，唤醒守桥者，列车才能驶向浮空城。',
    reward:'红桥守护者'
  },
  river: {
    headline:'潮水带走了王国的记忆。',
    summary:'王钟响了十二次，只剩三张残缺的档案。<br>配对英文和词义，让失落的名字重现。',
    title:'深渊王冠', place:'潮汐密库', art:'abyss-crown', task:'词义配对',
    intro:'失落王国的档案被潮水冲散了。把三个词和对应的释义配对，在王钟响起前找回印记。',
    reward:'潮汐译者'
  },
  tower: {
    headline:'追上日出前的最后一班车。',
    summary:'时刻表被改写，站长只留下两封电报。<br>读懂英文线索，找出发车时间和站台。',
    title:'太阳引擎', place:'零号车站', art:'sun-engine', task:'阅读推理',
    intro:'零号列车的时刻表被人改写了。读懂站长留下的两封电报，找到唯一能碰上日出的车。',
    reward:'黎明领航员'
  }
};
const vocab = {
  brave:['勇敢的','It was brave of you to speak up.'],
  discover:['发现','They hope to discover a hidden island.'],
  repair:['修复','Can you repair my old watch?'],
  current:['水流','A strong current swept the boat away.'],
  crown:['王冠','The crown was made of silver.'],
  shore:['岸边','We reached the shore before sunset.'],
  departure:['出发','The departure time is printed on the ticket.'],
  platform:['站台','We waited on the platform for the train.']
};
const telegrams = [
  {text:'The last train leaves at 7:50. Your train departs twenty minutes earlier. Be on board five minutes before departure.',ask:'When must you be on board?',answers:['7:25','7:30','7:45'],correct:0,word:'departure',hint:'先算发车时间，再减去提前登车的时间。',solution:'7:50 提前 20 分钟是 7:30，登车还要提前 5 分钟。'},
  {text:'Trains for the east normally use Platform 3. Today they leave from the platform directly opposite it, Platform 6. The westbound service has moved to Platform 1.',ask:'Which platform takes you toward the rising sun?',answers:['Platform 1','Platform 3','Platform 6'],correct:2,word:'platform',hint:'注意 normally 和 today 的区别，太阳从东方升起。',solution:'去东方的列车今天改在 6 号站台发车。'}
];
const pairs = ['current','crown','shore'];
const atlas = {
  current:'bridge', matched:new Set(), selected:null, telegram:0, read:false,
  mistakes:new Set(), reviewed:new Set(), endings:new Set(), archiveIndex:0
};
function progress(key) {
  if (key==='bridge') return [demo.correct,3];
  if (key==='river') return [atlas.matched.size,pairs.length];
  return [atlas.telegram,telegrams.length];
}
function cleared(key) {
  const [count,total]=progress(key);
  return count===total && (key!=='bridge' || atlas.endings.size>0);
}
function unfinished() {
  return Object.keys(worlds).find(key=>!cleared(key));
}
function score() {
  return Object.keys(worlds).reduce((xp,key)=>xp+10*progress(key)[0],0)+atlas.endings.size*10;
}
const imageURL = key=>'assets/story/'+worlds[key].art+'-map.jpg';
function selectWorld(key) {
  atlas.current=key;
  const world=worlds[key];
  $('.hero').dataset.scene=key;
  $('.hero-copy h2').textContent=world.headline;
  $('.hero-copy p').innerHTML=world.summary;
  const img=$('.landscape');
  img.src=imageURL(key);
  img.alt=world.title+' · '+world.place;
  $('#world').classList.remove('reveal');
  void img.offsetWidth;
  $('#world').classList.add('reveal');
  $('.waypoint-task span').textContent=world.place;
  document.querySelectorAll('[data-destination]').forEach(button=>{
    button.setAttribute('aria-pressed',String(button.dataset.destination===key));
  });
  refresh();
}
function refresh() {
  const n=Object.keys(worlds).filter(cleared).length;
  $('#world-total').textContent=n+' / 3';
  $('#xp-counter').textContent=score()+' XP';
  document.querySelectorAll('.xp-meter i').forEach((bar,i)=>bar.classList.toggle('on',n>i));
  document.querySelectorAll('[data-destination]').forEach(button=>{
    const key=button.dataset.destination;
    const done=cleared(key);
    button.classList.toggle('finished',done);
    button.querySelector('em').textContent=done?'已通关':worlds[key].task;
  });
  const current=atlas.current;
  const next=unfinished();
  $('#hero-start span').textContent=cleared(current) ? (next?'前往'+worlds[next].title:finale.solved?'阅读通关信':'解锁终章')
    : progress(current)[0] ? '继续'+worlds[current].task
    : current==='bridge'?'开启冒险':'开始'+worlds[current].task;
  $('#rail-play').firstChild.textContent=demo.route?(atlas.endings.has(demo.route)?'探索另一条支线':'继续支线'):demo.correct===3?'选择路线':demo.correct?'继续修桥':'进入试炼';
  if(demo.route && atlas.endings.size===2) $('#rail-play').firstChild.textContent='回看双结局';
  $('#hero-role').textContent='主角 · '+heroes[heroId].name;
}
function info(html) {
  $('#info-content').innerHTML=html;
  openDialog('info-dialog');
  const heading=$('#info-title');
  heading.tabIndex=-1;
  heading.focus({preventScroll:true});
}
const backMap='<button class="button secondary" data-action="world">世界地图</button>';
const records='<button class="button primary" data-action="journal">冒险档案</button>';
function panel(label,title,content,actions='') {
  info('<div class="eyebrow">'+label+'</div><h2 id="info-title">'+title+'</h2>'+content+(actions?'<div class="quest-bottom">'+actions+'</div>':''));
}
function showWorld() {
  panel('WORLD MAP','选择目的地',Object.entries(worlds).map(([key,w])=>
    '<button class="journal-row" data-brief="'+key+'"><strong>'+w.title+'<small>'+w.place+' · '+w.task+'</small></strong><span>'+(cleared(key)?'已通关':progress(key).join(' / '))+'</span></button>'
  ).join(''),'<button class="button secondary" data-action="library">回声图书馆</button>'+records);
}
function brief(key) {
  selectWorld(key);
  const world=worlds[key];
  const done=cleared(key);
  panel(world.title+' / '+world.task,world.place,
    '<img class="dialog-image" alt="" src="'+imageURL(key)+'"><p>'+world.intro+'</p><p>进度 '+progress(key).join(' / ')+' · '+(done?'已获得':'通关称号')+'「'+world.reward+'」</p>',
    backMap+'<button class="button primary" data-open="'+key+'">'+(done?(key==='bridge'?'分支旅程':'查看结局'):progress(key)[0]?'继续挑战':'开始挑战')+arrow+'</button>');
}
function showRoles() {
  panel('PLAYER SELECT','选择你的主角','<div class="pick-list role-picker">'+Object.entries(heroes).map(([id,h])=>
    '<button data-hero="'+id+'" aria-pressed="'+(heroId===id)+'"><span class="hero-avatar"></span><span>'+h.name+'<small>'+h.clue+'</small></span></button>'
  ).join('')+'</div><p id="role-summary" role="status">当前主角：'+heroes[heroId].name+'</p>','<button class="button primary" data-close="info-dialog">返回地图</button>');
}
function journal() {
  const rows=Object.entries(worlds).map(([key,w])=>'<button class="journal-row" data-brief="'+key+'"><strong>'+w.title+'<small>'+(cleared(key)?'已获得 · '+w.reward:'挑战中 · '+w.task)+'</small></strong><span>'+progress(key).join(' / ')+'</span></button>');
  panel('PLAYER LOG / 试玩记录',heroes[heroId].name+' · '+score()+' XP',rows.join('')+
    '<p>支线结局 '+atlas.endings.size+' / 2 · 待复习 '+pendingWords().length+' 词</p><p class="info-note">经验和称号只用于官网试玩，不影响正式账号。</p>',
    '<button class="button secondary" data-action="review">复习错词</button>'+
    (unfinished()?'<button class="button primary" data-brief="'+unfinished()+'">下一站 · '+worlds[unfinished()].title+'</button>':demo.route?'<button class="button primary" data-action="bridge">支线旅程</button>':''));
}
function library() {
  const words=Object.keys(vocab);
  const key=words[atlas.archiveIndex];
  const [meaning,example]=vocab[key];
  panel('WORD ARCHIVE','回声图书馆',
    '<div class="cards">'+words.map((word,i)=>'<button data-card="'+i+'" aria-pressed="'+(word===key)+'">'+word+'</button>').join('')+'</div>'+
    '<div class="vocab"><strong>'+key+'</strong> · '+meaning+'<p>'+example+'</p></div>',
    '<button class="button secondary" data-action="review">错词复习</button><button class="button primary" data-card="'+((atlas.archiveIndex+1)%words.length)+'">下一张 '+arrow+'</button>');
}
const pendingWords=()=>[...atlas.mistakes].filter(word=>!atlas.reviewed.has(word));
function markWrong(word) {
  atlas.mistakes.add(word);
  atlas.reviewed.delete(word);
}
function review() {
  const words=pendingWords();
  if (!words.length) {
    panel('REVIEW',atlas.mistakes.size?'错词已全部巩固':'暂时没有错词',
      '<p>'+(atlas.mistakes.size?'本次已独立拼对 '+atlas.reviewed.size+' 个词。':'世界挑战中答错的单词会收在这里。')+'</p>',
      '<button class="button secondary" data-action="library">浏览词卡</button>'+backMap);
    return;
  }
  const word=words[0];
  panel('REVIEW / 还剩 '+words.length+' 词','拼写复习',
    '<p lang="en">'+vocab[word][1].replace(word,'_____')+'</p><form class="spelling" id="review-form"><input aria-label="补全单词" autocomplete="off" autocorrect="off" spellcheck="false" required placeholder="补全单词"><button class="button primary">核对</button></form><p id="review-note" role="status"></p>',backMap);
  $('#review-form').onsubmit=e=>{
    e.preventDefault();
    if(e.target.querySelector('input').value.trim().toLowerCase()!==word) {
      $('#review-note').textContent='首字母是 '+word[0]+'，共 '+word.length+' 个字母。再试一次。';
      return;
    }
    atlas.reviewed.add(word);
    $('#review-note').textContent='正确！'+word+' · '+vocab[word][0];
    e.target.outerHTML='<button class="button primary" data-action="review">'+(pendingWords().length?'下一个词':'完成复习')+'</button>';
  };
}

function finishWorld(key) {
  refresh();
  const next=unfinished();
  const follow=next?'<button class="button primary" data-brief="'+next+'">前往'+worlds[next].title+arrow+'</button>':finaleButton();
  panel('QUEST COMPLETE / '+worlds[key].title,worlds[key].reward,
    '<img class="dialog-image" alt="" src="'+imageURL(key)+'"><p>'+(key==='river'?'潮水退去，王冠的倒影里出现了第十三座钟。你收起印记，把这一天留在了王国的记忆里。':'你在日出前登上零号列车。车票背面，那行不断消失的字终于定格：明天，照常发车。')+'</p><p>获得称号「'+worlds[key].reward+'」 · 试玩累计 '+score()+' XP</p>',
    '<button class="button secondary" data-replay="'+key+'">重玩本关</button>'+follow);
}
function matchWords() {
  if (cleared('river')) return finishWorld('river');
  function pairButton(word,col) {
    const done=atlas.matched.has(word);
    return '<button data-'+col+'="'+word+'" '+(done?'disabled':'')+' aria-pressed="'+(col==='word' && atlas.selected===word)+'">'+(col==='word'?word:vocab[word][0])+'</button>';
  }
  panel('深渊王冠 / 词义配对','潮汐密库 · '+atlas.matched.size+' / 3',
    '<img class="dialog-image" src="'+imageURL('river')+'" alt=""><div class="pairs"><div>'+pairs.map(w=>pairButton(w,'word')).join('')+'</div><div>'+[pairs[2],pairs[0],pairs[1]].map(w=>pairButton(w,'meaning')).join('')+'</div></div><p id="match-note" role="status">选择一个英文词，再找出对应的中文释义。</p>',backMap);
}
function matchMeaning(word) {
  if(!atlas.selected) {$('#match-note').textContent='先选一个英文词。'; return;}
  if(atlas.selected!==word) {
    markWrong(atlas.selected);
    $('#match-note').textContent='还差一点。'+vocab[atlas.selected][1];
    return;
  }
  atlas.matched.add(word);
  atlas.selected=null;
  refresh();
  matchWords();
  if($('#match-note')) $('#match-note').textContent='已归档：'+word+' · '+vocab[word][0];
}
function readTelegram() {
  if(cleared('tower')) return finishWorld('tower');
  const q=telegrams[atlas.telegram];
  panel('太阳引擎 / 阅读推理','站长的电报 · '+(atlas.telegram+1)+' / 2',
    '<p lang="en">'+q.text+'</p><h3 lang="en">'+q.ask+'</h3><div class="pick-list">'+q.answers.map((a,i)=>'<button data-telegram="'+i+'">'+a+'</button>').join('')+'</div><p id="telegram-note" role="status"></p>',
    backMap+'<button id="telegram-next" class="button primary" disabled>'+(atlas.telegram?'登上列车':'下一封电报')+'</button>');
  if (atlas.read) answerTelegram(q.correct);
}
function answerTelegram(index) {
  const q=telegrams[atlas.telegram];
  if(index!==q.correct) {
    markWrong(q.word);
    $('#telegram-note').textContent=q.hint;
    return;
  }
  atlas.read=true;
  document.querySelectorAll('[data-telegram]').forEach((button,i)=>{
    button.disabled=true;
    button.hidden=i!==index;
  });
  $('#telegram-note').textContent=q.solution;
  $('#telegram-next').disabled=false;
  $('#telegram-next').focus({preventScroll:true});
}
function visit(key) {
  selectWorld(key);
  if(key==='bridge') play();
  if(key==='river') matchWords();
  if(key==='tower') readTelegram();
}
function restart(key) {
  finale.solved=false;
  finale.order=[];
  if(key==='bridge') {
    Object.assign(demo,{index:0,correct:0,answered:false,route:null,pendingRoute:null});
    atlas.endings.clear();
    publishDemoProgress();
  } else if(key==='tower') {
    atlas.telegram=0;
    atlas.read=false;
  } else {
    atlas.matched.clear();
    atlas.selected=null;
  }
  visit(key);
}
function renderQuest() {
  $('#seal-fill').style.width = `${demo.correct / 3 * 100}%`;
  $('#seal-label').textContent = `修复 ${demo.correct} / 3`;
  $('#guardian-wrap').classList.toggle('cleared', demo.correct === 3);
  $('#guardian-wrap').classList.remove('hit');
  if (demo.route) return renderBranch();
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
    markWrong(q.word);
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
  $('#quest-content').innerHTML = `<div class="eyebrow">ROUTE PREVIEW</div><h2>${route.name}</h2><p class="story-text">${route.story}</p><p class="story-text">要把它选为本次体验的下一条路线吗？</p><div class="quest-bottom"><button class="button secondary" id="back-routes">返回选择</button><button class="button primary" id="confirm-route">确认出发${arrow}</button></div>`;
  focusQuestHeading();
}

function branchTitle() {
  return demo.route==='river'?'逆流的书页':'钟楼的回声';
}
function renderBranch() {
  const key=demo.route;
  if (atlas.endings.has(key)) return renderEnding();
  const river=key==='river';
  const task=river
    ? '<p class="story-text" lang="en">The page is moving against the ____ of the river.</p><form class="spelling" id="page-form"><input aria-label="书页上的单词" placeholder="c _ r r _ n t" spellcheck="false" autocomplete="off" required><button class="button primary">还原书页</button></form>'
    : '<p class="story-text" lang="en">The bell rang after the train left, but before the sun rose.</p><p>最先发生了什么？</p><div class="pick-list"><button data-event="sun">太阳升起</button><button data-event="train">列车离站</button><button data-event="bell">钟声响起</button></div>';
  $('#quest-content').innerHTML='<div class="eyebrow">CHAPTER 02 / '+heroes[heroId].name+'</div><h2>'+branchTitle()+'</h2><p class="story-text">'+heroes[heroId][key]+'</p>'+task+'<div id="branch-feedback" class="feedback" role="status"></div><div class="quest-bottom"><button class="button secondary" id="choose-again">其他路线</button></div>';
  if (river) $('#page-form').onsubmit=e=>{
    e.preventDefault();
    if(e.target.querySelector('input').value.trim().toLowerCase()==='current') resolveBranch();
    else {markWrong('current');$('#branch-feedback').textContent='表示水流的词，首字母 c，一共 7 个字母。';}
  };
  focusQuestHeading();
}
function resolveBranch() {
  atlas.endings.add(demo.route);
  renderEnding();
  syncRail();
  focusQuestHeading();
}
function renderEnding() {
  const river=demo.route==='river';
  const ending=river?'水流恢复了方向，河底升起一座倒悬的书架。第一本书的作者栏，写着你的名字。':'你拨回时针，让列车先于钟声驶出。原来失踪的守钟人一直坐在最后一节车厢里。';
  const next=unfinished();
  const button=next?'<button class="button primary" data-brief="'+next+'">前往'+worlds[next].title+arrow+'</button>':finaleButton();
  $('#quest-content').innerHTML='<div class="eyebrow">ENDING / '+atlas.endings.size+' OF 2</div><h2>'+branchTitle()+'</h2><p class="story-text">'+ending+'</p><p class="branch-status">支线完成 · 试玩累计 '+score()+' XP</p><div class="quest-bottom"><button class="button secondary" id="choose-again">'+(atlas.endings.size===2?'回看结局':'另一条支线')+'</button>'+button+'</div><button class="replay" data-replay="bridge">重玩红桥试炼</button>';
}
function play() {
  renderQuest();
  openDialog('quest-dialog');
  syncRail();
}
function routeMenu() {
  demo.pendingRoute=null;
  renderRoutes();
  focusQuestHeading();
  syncRail();
}
const finale={order:[],solved:false};
const fragments=['to the stars.','The last train','a letter','carries'];
function finaleButton() {
  return '<button class="button primary" data-action="finale">'+(finale.solved?'阅读通关信':'解锁终章')+arrow+'</button>';
}
function showFinale() {
  if(unfinished()) return;
  if(finale.solved) {
    panel('EPILOGUE / '+score()+' XP','一封寄往明天的信',
      '<p>致'+heroes[heroId].name+'：</p><p>你在红桥修好的那班车，载着潮汐密库里失而复得的名字，终于赶在日出前回到了天空。回信只有一句：</p><p lang="en">The last train carries a letter to the stars.</p><p>落款是你在'+(demo.route==='river'?'河谷捡到的书页':'钟楼听到的那个声音')+'。</p>',
      records+'<a class="button primary" href="./dashboard.html">进入学习平台</a>');
    return;
  }
  const phrase=finale.order.map(i=>fragments[i]).join(' ');
  const buttons=fragments.map((text,i)=>'<button data-fragment="'+i+'" '+(finale.order.includes(i)?'disabled':'')+'>'+text+'</button>');
  panel('FINAL QUEST / '+score()+' XP','重组最后一封信',
    '<p>三个世界的信纸拼在一起，还差一句话。按顺序选出四个片段。</p><p id="letter" role="status">'+(phrase||'____')+'</p><div class="cards">'+buttons.join('')+'</div><p id="letter-note" role="status"></p>',
    '<button class="button secondary" id="undo-letter" '+(!phrase?'disabled':'')+'>撤回</button><button class="button primary" id="send-letter" '+(finale.order.length<4?'disabled':'')+'>寄出</button>');
}
function start() {
  if(!cleared(atlas.current)) return visit(atlas.current);
  const next=unfinished();
  if (next) return visit(next);
  showFinale();
}

document.addEventListener('click', e => {
  const button=e.target.closest('button,a');
  if(!button || button.disabled) return;
  const d=button.dataset;
  if(!button.closest('dialog')) lastPageTrigger=button.closest('#mobile-menu')?$('#menu-toggle'):button;
  if(button.closest('#mobile-menu')) setMenu(false);
  if(d.close) return closeDialog(d.close);
  if(d.destination) return selectWorld(d.destination);
  if(d.hero) {
    chooseHero(d.hero);
    refresh();
    if(button.closest('.role-picker')) {
      $('#role-summary').textContent='当前主角：'+heroes[heroId].name;
    }
    return;
  }
  if(d.action==='start') return start();
  if(d.action==='finale') return showFinale();
  if(d.fragment!==undefined) {finale.order.push(Number(d.fragment));return showFinale();}
  if(button.id==='undo-letter') {finale.order.pop();return showFinale();}
  if(button.id==='send-letter') {
    if(finale.order.join()!=='1,3,2,0') {
      $('#letter-note').textContent='语序还不对。先找主语和动作，再看信要送往哪里。';
      return;
    }
    finale.solved=true;
    refresh();
    return showFinale();
  }
  if(d.action==='bridge') {
    selectWorld('bridge');
    if(demo.route && atlas.endings.has(demo.route)) {
      openDialog('quest-dialog');
      return routeMenu();
    }
    return play();
  }
  if(d.action==='roles') return showRoles();
  if(d.action==='world') return showWorld();
  if(d.action==='brief') return brief(atlas.current);
  if(d.action==='library') return library();
  if(d.action==='review') return review();
  if(d.action==='journal') return journal();
  if(d.brief) return brief(d.brief);
  if(d.open) return visit(d.open);
  if(d.replay) return restart(d.replay);
  if(d.card!==undefined) {atlas.archiveIndex=Number(d.card);return library();}
  if(d.feature==='rail') return scrollToFeature('experience');
  if(d.word) {
    atlas.selected=d.word;
    document.querySelectorAll('[data-word]').forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
    $('#match-note').textContent='为 '+d.word+' 选择释义。';
    return;
  }
  if(d.meaning) return matchMeaning(d.meaning);
  if(d.telegram!==undefined) return answerTelegram(Number(d.telegram));
  if(button.id==='telegram-next' && atlas.read) {
    atlas.read=false;
    atlas.telegram++;
    refresh();
    return readTelegram();
  }
  if(d.answer!==undefined) return answer(Number(d.answer));
  if(d.route) {confirmRoute(d.route);syncRail();return;}
  if(button.id==='next-question' && demo.answered) {
    if(demo.correct<3) demo.index++;
    demo.answered=false;
    renderQuest();
    $('#quest-dialog').scrollTop=0;
    $('#quest-content button').focus({preventScroll:true});
  }
  if(button.id==='back-routes' || button.id==='choose-again') return routeMenu();
  if(button.id==='confirm-route' && demo.pendingRoute) {
    demo.route=demo.pendingRoute;
    demo.pendingRoute=null;
    renderBranch();
    publishDemoProgress();
  }
  if(d.event==='train') resolveBranch();
  else if(d.event) $('#branch-feedback').textContent='钟声在列车离开之后响起。再看一遍 after。';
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
setTheme(preference('vq_theme') !== 'light');
const font = preference('vq_font_size');
setFont(sizes.includes(font) ? font : 'comfortable');
const hero = $('.hero');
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
  refresh();
  const branch = playing && demo.route && !$('#quest-content [data-route]') && !demo.pendingRoute;
  const art=$('.battle-art');
  const src=branch ? imageURL(demo.route) : 'assets/redbridge/battle-scene.webp';
  if(art.getAttribute('src')!==src) art.src=src;
  art.alt=branch ? branchTitle() : '红桥前的石书守桥者';
  $('.battle-scene').classList.toggle('show-rail',inScene && !branch);
  $('.battle-location span').textContent=branch?'02 / 支线故事':'01 / 红桥驿站';
  $('#quest-title').textContent=branch?branchTitle():'守桥者的试炼';
  $('#seal-label').textContent=branch?'支线结局 '+atlas.endings.size+' / 2':'修复 '+count+' / 3';
  $('#seal-fill').style.width=(branch ? atlas.endings.size/2 : count/3)*100+'%';
  if (branch) $('#scene-story').textContent=heroes[heroId].name+' · '+routes[demo.route].name;
  model.setAttribute('aria-label',status);
  railway?.update(count,demo.pendingRoute || demo.route);
}
document.addEventListener('vocaquest:demo-progress',syncRail);
$('#quest-dialog').addEventListener('close',() => { demo.pendingRoute = null; syncRail(); });
document.addEventListener('click',e => {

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


const screens={
  route:{
    title:'学生端 · 今日学习路线',alt:'今日学习路线和四个学习工具',
    description:'系统会根据词汇、填空和错词记录建议下一步。图里还有 3 个薄弱词，所以今天先复习，再开新关。',
    link:'#features',action:'试试分层练习'
  },
  rewards:{
    title:'学生端 · 宠物与成就',alt:'宠物等级、喂养币、称号和成就徽章',
    description:'每完成 5 关句子填空，就能获得一只宠物。用答题赚到的喂养币给它升级，或在这里换上新称号、查看满分与连击徽章。',
    link:'#growth',action:'查看角色和成就'
  },
  report:{
    title:'教师端 · 班级周报',alt:'班级周报中的完成率、共同难词和复教建议',
    description:'周报把词汇和填空放在一起。示例里，远航班的完成率是 60%，有 12 名学生在 discover 上遇到困难。老师可以据此安排补练和课堂复习。',
    link:'#teachers',action:'切换班级看报告'
  }
};
const screenshot=$('#screen-expand img');
document.querySelectorAll('[data-screen]').forEach(tab=>tab.addEventListener('click',()=>{
  const key=tab.dataset.screen;
  const entry=screens[key];
  document.querySelectorAll('[data-screen]').forEach(btn=>btn.setAttribute('aria-pressed',String(btn===tab)));
  screenshot.src='assets/redbridge/screen-'+key+'.png';
  screenshot.alt=entry.alt;
  $('#screen-copy').textContent=entry.description;
  $('#shot-caption').textContent=entry.title;
  $('.inside-link').href=entry.link;
  $('.inside-link').firstChild.textContent=entry.action+' ';
  label($('#screen-expand'),'放大查看'+entry.title);
}));
const scrollBox=$('.lightbox-scroll');
function screenZoom(full) {
  scrollBox.classList.toggle('zoomed',full);
  scrollBox.scrollTo(0,0);
  $('#screen-zoom').setAttribute('aria-pressed',String(full));
  label($('#screen-zoom'),full?'适应窗口':'查看原始尺寸');
}
$('#screen-expand').addEventListener('click',()=>{
  $('#large-title').textContent=$('#shot-caption').textContent+' · 示例数据';
  const full=screenshot.cloneNode();
  full.loading='eager';
  scrollBox.replaceChildren(full);
  openDialog('screen-dialog');
  screenZoom(false);
});
$('#screen-zoom').addEventListener('click',()=>screenZoom(!scrollBox.classList.contains('zoomed')));
selectWorld('bridge');
// Keep the map legible while the landscape moves beneath its controls.
const weather=$('.weather');
const ctx=weather.getContext('2d');
let timer,visible=false,tick=0;
function paintSky() {
  clearTimeout(timer);
  if(!visible || document.hidden || $('dialog[open]')) return;
  const w=weather.clientWidth, h=weather.clientHeight;
  if(weather.width!==w || weather.height!==h) {
    weather.width=w;
    weather.height=h;
  }
  ctx.clearRect(0,0,w,h);
  const snow=atlas.current==='tower';
  const light=atlas.current==='bridge'?'#ffe28e':snow?'#fff':'#68f3ff';
  for(let i=1;i<=80;i++) {
    const x=(w*(i*37%101)/101+Math.sin(tick*.012+i)*11);
    const y=(h*(i*73%89)/89+(snow?1:-1)*tick*(.16+i%4*.09)+h*500)%h;
    const size=1+i%3;
    ctx.globalAlpha=.4+.38*Math.cos(i*5+tick*.057);
    ctx.fillStyle=light;
    ctx.fillRect(x,y,size,size);
    if(i%7===0) {
      ctx.fillRect(x-3,y+1,8,1);
      ctx.fillRect(x+1,y-3,1,8);
    }
  }
  if(!motionPaused) {
    tick++;
    timer=setTimeout(paintSky,55);
  }
}
if(ctx) {
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;paintSky();}).observe(hero);
  new ResizeObserver(paintSky).observe(weather);
  const observer=new MutationObserver(paintSky);
  observer.observe(document.body,{attributes:true,attributeFilter:['class','style']});
  observer.observe(hero,{attributes:true,attributeFilter:['data-scene']});
  document.addEventListener('visibilitychange',paintSky);
}
