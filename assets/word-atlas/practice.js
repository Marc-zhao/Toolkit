'use strict';

// Only this tab's sample attempts are kept. No production account or storage is used.
const words = [
  {en:'repair',cn:'修理',note:'repair the clock 表示“修好时钟”。'},
  {en:'discover',cn:'发现',note:'discover 指发现原来不知道的事物。'},
  {en:'depart',cn:'出发',note:'depart from 表示“从某处出发”。'}
];
const modes = [
  {name:'词汇闯关',desc:'看词选义，再从中文找回英文',icon:'M3 4h7l2 3 2-3h7v15h-7l-2 2-2-2H3zM12 7v14',color:'primary',
    story:'修好村口的钟后，你在钟摆里发现一张车票。背面的字慢慢显现：红桥站，日落前出发。'},
  {name:'句子填空',desc:'读语境、判断搭配、独立拼写',icon:'M12 4H4v16h16v-8m-12 4 4-1L22 5l-3-3L9 12z',color:'cyan',
    story:'红桥上的钟重新走动。列车驶过桥面，窗玻璃映出了一座地图上没有的学院。'},
  {name:'Weekly Boss',desc:'在新句子里复习本周的词',icon:'M12 2 4 6v6q0 6 8 10 8-4 8-10V6zM8 12l3 3 5-6',color:'gold',
    story:'学院的钟响了三下，古书翻到了空白页。页角写着：“下一站，由你来命名。”'},
  {name:'班级挑战',desc:'限时选词，挑战模拟对手',icon:'M8 3h8v8a4 4 0 0 1-8 0zM8 6H3q0 7 6 7m7-7h5q0 7-6 7m-3 2v6m-5 0h10',color:'purple',
    story:'星钟学院的校际赛落幕。本轮只与你的模拟对手比拼，不计入班级排名。'},
  {name:'错题强化',icon:'M4 11a8 8 0 1 1 3 7M4 4v7h7',color:'green',
    story:'复习清单已更新。下一轮，你可以在新的句子里再遇到这些词。'}
];
const wordOptions = ['repair','discover','depart','collect'];
const meaning = (id,reverse=false) => ({
  id, prompt:words[id][reverse?'cn':'en'],reverse,
  options:reverse ? wordOptions : [...words.map(w=>w.cn),'收集'],
  answer:words[id][reverse?'en':'cn']
});
const sentence = (id,prompt,options=wordOptions) => ({id,prompt,options,answer:words[id].en,sentence:true});
const bridge = 'The clock is broken. We need to ____ it before the train leaves.';
const rounds = [
  [meaning(0),meaning(1,true),meaning(2)],
  [sentence(0,bridge),sentence(0,bridge,['repaired','repairing','repair','repairs']),sentence(0,bridge,null)],
  [sentence(1,'Follow the hidden path and you may ____ a secret garden.'),
   sentence(2,'Passengers are on board. The train will ____ from platform two at noon.'),
   sentence(0,'A storm damaged the roof. Can you ____ it?')],
  [sentence(2,'When will the last train ____ from the village?'),
   sentence(0,'The wheel is broken. Please ____ it before our trip.'),
   sentence(1,'If we look under the old map, we might ____ a clue.')]
];
const progress = modes.map(() => ({xp:0,done:false}));
const weak = new Set();
const route = [0,1,4,2];
const routeNames = ['词义闯关','语境填空','错题强化','Weekly Boss'];
// Indices in VQBattleMonster's existing 3x2 atlas, in the order of modes.
const opponents = [0,1,3,4,2];
let round, timer;
const icon = m => '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+m.icon+'"/></svg>';

function recommend(){
  if (weak.size) return 4;
  const next = progress.findIndex((p,i)=>!p.done && i<4);
  return next < 0 ? 0 : next;
}
function renderDesk(){
  const next = recommend();
  $('xp').textContent = progress.reduce((sum,p)=>sum+p.xp,0)+' XP';
  $('rec').textContent = weak.size ?
    '先复习 '+[...weak].map(i=>words[i].en).join('、')+'，再继续闯关。' :
    ['从词义识别开始，熟悉今天的 3 个词。','试试句子填空，把刚学的词用在句子里。','用新语境检查这几个词是否真的掌握了。','参加一场模拟班级挑战，看看你的答题速度。'][next];
  if (progress.slice(0,4).every(p=>p.done) && !weak.size) $('rec').textContent = '四项体验已完成。你可以重练任意一项，或往下看看正式学习记录。';

  function item(id,index,tool){
    const m = modes[id], p = progress[id];
    const btn=document.createElement('button');
    btn.style.setProperty('--tint','var(--'+m.color+')');
    btn.onclick = () => startMode(id);
    if (tool){
      btn.className='tool-card';
      const status = p.done?'已完成':id===3?'模拟赛':'可体验';
      btn.innerHTML=icon(m)+'<small>'+status+'</small><strong>'+m.name+'</strong><span>'+m.desc+'</span><b>'+p.xp+' XP　→</b>';
    } else {
      const meta = id===4 ? (weak.size ? weak.size+' 个词待强化' : '暂无薄弱词') :
        p.done ? p.xp+' XP 已积累' : ['从词义识别开始','在句子中运用单词','周末综合复习'][id];
      btn.className='route-step'+(id===next?' current':p.done?' done':'');
      btn.innerHTML=icon(m)+'<strong>'+routeNames[index]+'</strong><span>'+meta+'</span>';
    }
    return btn;
  }
  $('path').replaceChildren(...route.map((id,i)=>item(id,i,false)));
  $('tools').replaceChildren(...rounds.map((_,id)=>item(id,id,true)));
  pins.forEach((b,id)=>b.classList.toggle('done',progress[id].done));
}

function shuffle(values) {
  const copy = values.slice();
  for(let i=copy.length-1;i>0;i--){
    const j=Math.floor(Math.random()*(i+1));
    [copy[i],copy[j]]=[copy[j],copy[i]];
  }
  return copy;
}
function startMode(id){
  clearInterval(timer);
  if (id < 3) selectPlace(id);
  const list = id===4 ? [...weak].map(i=>meaning(i,true)) : rounds[id];
  round = {id,list,index:0,correct:0,score:0,streak:0,answered:false,seconds:30};
  $('mode').textContent=modes[id].name;
  if (!$('quiz').open) $('quiz').showModal();
  $('result').hidden=true;
  $('play').hidden=false;
  if (!list.length) return finish(true);
  VQBattleMonster.mount($('opponent'),{index:opponents[id]});
  $('monster').textContent=$('opponent').firstElementChild.getAttribute('aria-label');
  $('rival').hidden=id!==3;
  renderQuestion();
}
function stopTimer(){clearInterval(timer)}
$('quiz').addEventListener('close',()=>{
  stopTimer();
  renderDesk();
});

function renderMeter(){
  const r=round, size=r.list.length;
  $('hp').max=size;
  $('hp').value=size-r.correct;
  $('hp-text').textContent=(size-r.correct)+' / '+size;
  $('hearts').textContent='♥'.repeat(Math.max(0,3-r.index-Number(r.answered)+r.correct));
  $('score').textContent='SCORE: '+r.score+(r.streak>=2?' · '+r.streak+' 连击':'');
  $('count').textContent=(r.index+1)+' / '+size;
}
function renderQuestion(){
  const r=round,q=r.list[r.index];
  r.answered=false;
  renderMeter();
  $('quiz').scrollTop=0;
  document.querySelector('.stage').className='stage';
  $('message').textContent='';
  $('forward').hidden=true;
  $('spell').hidden=!!q.options;
  $('options').replaceChildren();
  const card = $('question');
  if (q.sentence){
    const label = r.id===1 ? ['STEP 1 · 阅读英文语境，选择最合适的词语','STEP 2 · 根据搭配和语法再次判断','STEP 3 · 根据英文语境拼写缺失单词'][r.index] : '阅读句子，选择最合适的词语';
    card.className='sent-box';
    card.innerHTML='<small>'+label+'</small><div class="sent-en" lang="en">'+q.prompt.replace('____','<span class="blank" aria-label="blank"></span>')+'</div>';
  } else {
    card.className='q-card';
    card.innerHTML='<small>'+(q.reverse?'看中文 → 选英文':'看英文 → 选中文')+'</small><div class="q-text">'+q.prompt+'</div><small>选出正确的'+(q.reverse?'英文单词':'中文意思')+'</small>';
  }
  if (q.options) {
    shuffle(q.options).forEach((label,i)=>{
      const b=document.createElement('button');
      b.className='opt';
      b.dataset.value=label;
      if(q.sentence) b.innerHTML='<span class="opt-key">'+'ABCD'[i]+'</span>';
      b.append(label);
      b.onclick=()=>checkAnswer(label);
      $('options').append(b);
    });
    card.focus({preventScroll:true});
  } else {
    $('answer').value='';
    $('answer').disabled=false;
    $('spell').querySelector('button').disabled=false;
    $('answer').focus();
  }
  if (r.id===3){
    const until=Date.now()+r.seconds*1000;
    const tick = () => {
      r.seconds=Math.max(0,Math.ceil((until-Date.now())/1000));
      $('rival').textContent='对手 2 / 3 · '+r.seconds+' 秒';
      if (!r.seconds) checkAnswer('');
    };
    timer=setInterval(tick,250);
    tick();
  }
}
$('spell').onsubmit = event => {
  event.preventDefault();
  const value=$('answer').value.trim().toLowerCase();
  if(value) checkAnswer(value);
};
function checkAnswer(value) {
  const r=round,q=r.list[r.index];
  if (r.answered) return;
  stopTimer();
  r.answered=true;
  const ok=value===q.answer;
  for (const b of $('options').children){
    b.disabled=true;
    if (b.dataset.value===q.answer) b.classList.add('correct');
    else if(b.dataset.value===value) b.classList.add('wrong');
  }
  $('answer').disabled=true;
  $('spell').querySelector('button').disabled=true;
  if(ok){
    r.correct++;
    r.streak++;
    r.score+=r.id===1?5:r.id===2?10*r.streak:10+5*r.streak;
    if (r.id===4) weak.delete(q.id);
  } else {
    r.streak=0;
    weak.add(q.id);
  }
  renderMeter();
  const hint=r.id===1 ? ['修好坏掉的钟，用 repair。','need to 后接动词原形 repair。','repair：修理。注意结尾是 air。'][r.index] : words[q.id].note;
  $('message').textContent=(ok?'回答正确！':(value?'正确答案：':'时间到，答案：')+q.answer+'。')+hint;
  $('message').className=ok?'correct':'wrong';
  document.querySelector('.stage').classList.add(ok?'hurt':'attack');
  if(ok) VQBattleMonster.hurt($('opponent'));
  else VQBattleMonster.attack($('opponent'));
  $('forward').textContent=r.index===r.list.length-1 || r.seconds===0 ? '查看结果' : '下一题';
  $('forward').hidden=false;
  $('forward').focus({preventScroll:true});
  $('forward').scrollIntoView({block:'nearest'});
}
$('forward').onclick = () => {
  if(!round.answered) return;
  round.index++;
  if(round.index>=round.list.length || !round.seconds) finish(false);
  else renderQuestion();
};
function finish(empty){
  stopTimer();
  const r=round, size=r.list.length;
  $('play').hidden=true;
  $('result').hidden=false;
  $('count').textContent='';
  $('quiz').scrollTop=0;
  if(!empty){
    const p=progress[r.id];
    p.xp+=r.score;
    p.done=r.index===size;
  }
  renderDesk();
  const heading = empty?'暂无薄弱词':r.id===3?['再接再厉','再接再厉','模拟赛平局','模拟赛获胜'][r.correct]:
    r.correct===size?'完美通关':'本轮结束';
  const stats=empty?'答错过的词会出现在这里。':'答对 '+r.correct+' / '+size+' 题　+'+r.score+' XP';
  const story=empty?'先从词汇闯关开始吧。':modes[r.id].story;
  const log=weak.size?'<p>待复习：'+[...weak].map(i=>words[i].en).join('、')+'</p>':'';
  $('result').innerHTML='<h3>'+heading+'</h3><b>'+stats+'</b><p>'+story+'</p>'+log+'<div class="result-actions"></div>';
  const actions=$('result').lastElementChild;
  function add(label,action,cls='pixel'){
    const btn=document.createElement('button');
    btn.textContent=label;
    btn.className=cls;
    btn.onclick=action;
    actions.append(btn);
  }
  add('返回学习中心',()=>{$('quiz').close();$('practice').scrollIntoView();},'quit');
  if (!empty) add('再练一次',()=>startMode(r.id),'quit');
  const next=recommend();
  if(next!==r.id) add(modes[next].name+' →',()=>startMode(next));
  actions.lastElementChild.focus({preventScroll:true});
}
renderDesk();
