(() => {
  const one = selector => document.querySelector(selector);
  const levels = {
    foundation: {description:'基础句 · 3 个选项', hints:['先看句子里的地点或时间。','找出能和前半句形成因果关系的词。'],tasks:[
      ['It is dark in the cave. Please turn on the ____.','light','snow','sea','light 在这里指灯。'],
      ['The train is leaving. Let’s ____ to the station!','run','sleep','sit','run to the station 表示跑向车站。'],
      ['My bottle is empty. Can I have some ____?','water','books','keys','empty 表示空的，瓶子里可以装 water。']
    ]},
    standard: {description:'语境判断 · 4 个选项', hints:['先判断人物的目的，再排除不合语境的动作。'],tasks:[
      ['The river is too deep to walk across, so we need to ____ a boat.','rent','sell','count','wash','rent a boat 表示租船，解决过河的问题。'],
      ['To keep the map dry, she ____ it in a plastic bag.','sealed','drew','lost','tore','sealed it in a bag 表示把它密封在袋中。'],
      ['We left before sunrise to ____ the midday heat.','avoid','create','measure','increase','avoid the heat 表示避开高温。']
    ]},
    advanced: {description:'语义辨析 · 独立作答',hints:[],tasks:[
      ['The two accounts disagree, so we must ____ the claim before publishing it.','verify','withdraw','invent','dismiss','verify 意为核实。证词矛盾时，需要先核查事实。'],
      ['The footprints ended at a solid wall, suggesting there might be a ____ passage.','concealed','crowded','familiar','public','concealed 指隐藏的，解释了脚印为何在墙边中断。'],
      ['Although the signal was faint, its steady rhythm ruled out ____ interference.','random','regular','deliberate','repeated','random 指无规律的，与 steady rhythm 构成对照。']
    ]}
  };
  const position={foundation:0,standard:0,advanced:0};
  let currentLevel='foundation', solved=false, hintIndex=0;
  function currentTask() {return levels[currentLevel].tasks[position[currentLevel]];}
  function renderSample() {
    solved=false; hintIndex=0;
    const level=levels[currentLevel];
    const [sentence, ...options]=currentTask();
    options.pop();
    const target=(position[currentLevel]+Object.keys(levels).indexOf(currentLevel)+1)%options.length;
    options.splice(target,0,options.shift());
    one('.sample-question').innerHTML=sentence.replace('____','<span class="sample-blank">?</span>');
    one('#level-description').textContent=level.description;
    one('#sample-options').innerHTML=options.map((word,index)=>'<button class="sample-option" data-sample-answer="'+word+'"><small>'+String.fromCharCode(65+index)+'</small>'+word+'</button>').join('');
    one('#sample-feedback').textContent='第 '+(position[currentLevel]+1)+' / '+level.tasks.length+' 题';
    one('#sample-hint').disabled=true;
    one('#sample-hint').textContent=level.hints.length?'查看提示':'本层级无提示';
  }
  function setTab(group,selected,attribute,panel) {
    document.querySelectorAll(group).forEach(button=>{
      const active=button.getAttribute(attribute)===selected;
      button.setAttribute('aria-selected',String(active));button.tabIndex=active?0:-1;
      if(active)one(panel).setAttribute('aria-labelledby',button.id);
    });
  }
  document.querySelectorAll('[data-level]').forEach(button=>button.addEventListener('click',()=>{
    if (currentLevel===button.dataset.level) return;
    currentLevel=button.dataset.level;
    setTab('[data-level]',currentLevel,'data-level','#sample-panel');renderSample();
  }));
  one('#sample-options').addEventListener('click',event=>{
    const button=event.target.closest('[data-sample-answer]');
    if(!button||solved)return;
    if(button.dataset.sampleAnswer===currentTask()[1]) {
      solved=true;button.classList.add('correct');
      document.querySelectorAll('[data-sample-answer]').forEach(b=>b.disabled=true);
      one('#sample-feedback').textContent='答对了。'+currentTask().at(-1);
      one('#sample-hint').disabled=true;
    } else {
      button.classList.add('wrong');button.disabled=true;
      one('#sample-feedback').textContent=levels[currentLevel].hints.length?'还不符合句意。再读一遍句子，或打开提示。':'再看上下文的逻辑关系，试试别的词。';
      one('#sample-hint').disabled=!levels[currentLevel].hints.length;
    }
  });
  one('#sample-hint').addEventListener('click',()=>{
    const hints=levels[currentLevel].hints;
    if(!hints.length||solved)return;
    one('#sample-feedback').textContent=hints[Math.min(hintIndex,hints.length-1)];
    hintIndex+=1;
    one('#sample-hint').textContent=hintIndex<hints.length?'下一条提示':'再次查看提示';
  });
  one('#sample-reset').addEventListener('click',()=>{
    position[currentLevel]=(position[currentLevel]+1)%levels[currentLevel].tasks.length;
    renderSample();
  });
  renderSample();

  document.addEventListener('vocaquest:demo-progress',event=>{
    const {count,route}=event.detail;
    one('#growth-count').textContent=String(count);
    document.querySelectorAll('[data-progress-word]').forEach(word=>word.classList.toggle('done',Number(word.dataset.progressWord)<=count));
    one('#growth-unlock').classList.toggle('active',count===3);
    one('#growth-next').classList.toggle('active',Boolean(route));
    one('#demo-achievement').classList.toggle('earned',count===3);
    one('#achievement-title').textContent=count===3?'第一段旅程 · 已点亮':'第一段旅程';
    one('#achievement-detail').textContent=count===3?'本次体验纪念章，不计入正式成就':'完成体验后点亮这枚纪念章';
    one('#growth-status').textContent=route?`已确认下一条路线：${route}。你的选择已经留在这段旅程里。`:count===3?'三个词已完成练习，红桥已经苏醒。现在可以选择下一条路线。':count?`已完成 ${count} 个词的练习，继续修复铁轨。`:'从三个词开始，让通往图书馆的红桥苏醒。';
  });

  // Fictional datasets keep the public report demonstration separate from student data.
  const classes={
    a:{name:'示例 A 班',total:28,completed:24,previous:68,current:76,errors:[['discover',8,24],['brave',6,24],['repair',4,24]]},
    b:{name:'示例 B 班',total:30,completed:18,previous:61,current:66,errors:[['discover',9,18],['repair',7,18],['brave',5,18]]}
  };
  let reportView='completion';
  function renderReport() {
    const value=one('#sample-class').value;
    const chosen=value==='all'?Object.values(classes):[classes[value]];
    let html='';
    if(reportView==='completion') {
      const pending=chosen.reduce((sum,c)=>sum+c.total-c.completed,0);
      html=`<p class="report-takeaway">${pending} 位示例学生尚未完成本期任务。</p><table class="report-table"><caption class="sr-only">示例班级任务完成情况</caption><thead><tr><th scope="col">班级</th><th scope="col">已完成 / 人数</th><th scope="col">完成率</th></tr></thead><tbody>${[...chosen].sort((a,b)=>a.completed/a.total-b.completed/b.total).map(c=>`<tr><th scope="row">${c.name}</th><td>${c.completed} / ${c.total}</td><td class="needs-attention">${Math.round(c.completed/c.total*100)}%</td></tr>`).join('')}</tbody></table><p class="report-explanation">按完成率从低到高排列，帮助老师确定优先跟进的班级。示例只展示汇总，不包含学生身份信息。</p>`;
    } else if(reportView==='errors') {
      const words=new Map();
      chosen.forEach(c=>c.errors.forEach(([word,wrong,attempts])=>{const old=words.get(word)||{word,wrong:0,attempts:0};old.wrong+=wrong;old.attempts+=attempts;words.set(word,old);}));
      const top=[...words.values()].sort((a,b)=>b.wrong-a.wrong);
      html=`<p class="report-takeaway">${top[0].word} 是当前示例中的共同难词。</p><table class="report-table"><caption class="sr-only">高频错词示例</caption><thead><tr><th scope="col">词语</th><th scope="col">错误作答</th><th scope="col">错误率</th></tr></thead><tbody>${top.map(w=>`<tr><th scope="row">${w.word}</th><td>${w.wrong} / ${w.attempts}</td><td class="needs-attention">${Math.round(w.wrong/w.attempts*100)}%</td></tr>`).join('')}</tbody></table><p class="report-explanation">高频错词 Top 20 报告的缩略示例。错误作答次数不等于出错学生人数，可结合个人记录进一步判断。</p>`;
    } else {
      html=`<p class="report-takeaway">对比两个阶段，关注变化而不只看分数。</p><table class="report-table"><caption class="sr-only">阶段练习正确率对比示例</caption><thead><tr><th scope="col">班级</th><th scope="col">前期 / 本期</th><th scope="col">变化</th></tr></thead><tbody>${chosen.map(c=>`<tr><th scope="row">${c.name}</th><td>${c.previous}% / ${c.current}%</td><td>+${c.current-c.previous} 个百分点</td></tr>`).join('')}</tbody></table><p class="report-explanation">这里展示的是练习正确率变化，不是英语能力测评，也不是产品效果承诺。实际解读还需考虑题目难度与作答数量。</p>`;
    }
    one('#report-sample-panel').innerHTML=html;
  }
  one('#sample-class').addEventListener('change',renderReport);
  document.querySelectorAll('[data-report-view]').forEach(button=>button.addEventListener('click',()=>{
    reportView=button.dataset.reportView;setTab('[data-report-view]',reportView,'data-report-view','#report-sample-panel');renderReport();
  }));
  document.querySelectorAll('.level-tabs,.report-tabs').forEach(group=>group.addEventListener('keydown',event=>{
    if(!['ArrowLeft','ArrowRight','Home','End'].includes(event.key))return;
    event.preventDefault();
    const buttons=[...group.querySelectorAll('[role="tab"]')];
    const index=buttons.indexOf(document.activeElement);
    const next=event.key==='Home'?0:event.key==='End'?buttons.length-1:(index+(event.key==='ArrowRight'?1:-1)+buttons.length)%buttons.length;
    buttons[next].click();buttons[next].focus();
  }));
  renderReport();
})();
