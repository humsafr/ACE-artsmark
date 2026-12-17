'use strict';
const KEY='artsmark-team-audit-dec2026';
const $=sel=>document.querySelector(sel);
const $$=sel=>Array.from(document.querySelectorAll(sel));
const state={area:0, answers:{}};
const questionMap=Object.fromEntries(AUDIT.map(q=>[q.id,q]));
function restore(){try{const data=JSON.parse(sessionStorage.getItem(KEY)||'null');if(data&&data.answers){state.answers=Object.fromEntries(Object.entries(data.answers).filter(([id,value])=>AUDIT.some(q=>q.id===id)&&Number.isInteger(value)&&value>=1&&value<=4));state.area=Math.min(3,Math.max(0,data.area||0));}}catch(e){}}
function save(){try{sessionStorage.setItem(KEY,JSON.stringify(state));}catch(e){}}
function hasProgress(){return Object.keys(state.answers).length>0;}
function show(id){$$('.view').forEach(v=>v.classList.toggle('active',v.id===id));save();window.scrollTo(0,0);}
function esc(s){return String(s??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));}
function renderArea(){const a=AREAS[state.area];const qs=AUDIT.filter(q=>q.group===state.area);
 $('#step-counter').textContent=`Area ${state.area+1} of 4`;
 $('#step-title').textContent=`${state.area+1}. ${a.name}`;
 $('#step-criteria').textContent=`Artsmark criteria: ${a.subtitle}`;
 $('#progress-caption').textContent=`${Object.values(state.answers).filter(v=>v!==undefined).length} of 10 answered`;
 $('#progress-fill').style.width=`${(state.area+1)*25}%`;
 $('#area-nav').innerHTML=AREAS.map((ar,i)=>`<li class="${i===state.area?'current':''}">${esc(ar.name)}</li>`).join('');
 $('#step-intro').textContent='Select the statement closest to your current practice. You can go back and change your answers at any point.';
 $('#question-list').innerHTML=qs.map(q=>`<div class="question-card"><div class="question-type">${esc(q.criterion)}${q.topic!==q.criterion?' · '+esc(q.topic):''}</div><h3 id="prompt-${q.id}">${esc(q.question)}</h3><div class="option-list" role="radiogroup" aria-labelledby="prompt-${q.id}">${q.options.map((o,i)=>`<label class="choice"><input type="radio" name="${q.id}" value="${i+1}" ${state.answers[q.id]===i+1?'checked':''}><span>${esc(o)}</span></label>`).join('')}</div></div>`).join('');
 $('#next-question').textContent=state.area===3?'See your self-audit':'Continue';
 $('#back-question').textContent=state.area===0?'Back to start':'Back';
 $('#question-list').querySelectorAll('input').forEach(input=>input.addEventListener('change',()=>{state.answers[input.name]=Number(input.value);save();$('#progress-caption').textContent=`${Object.keys(state.answers).length} of 10 answered`;}));
}
function scores(){return AUDIT.map((q,i)=>({...q,num:i+1,value:Number.isInteger(state.answers[q.id])?state.answers[q.id]:null}));}
const SVGNS='http://www.w3.org/2000/svg';
function svg(tag,attrs={},txt){const el=document.createElementNS(SVGNS,tag);for(const [k,v] of Object.entries(attrs))el.setAttribute(k,String(v));if(txt!==undefined)el.textContent=txt;return el;}
function polar(cx,cy,r,angle){const theta=(angle-90)*Math.PI/180;return [cx+r*Math.cos(theta),cy+r*Math.sin(theta)];}
function drawChart(){const el=$('#profile-chart');el.replaceChildren();const cs=scores(),cx=380,cy=315,outer=225;const colors=AREAS.map(a=>a.color);
 // Four developmental reference bands.
 for(let k=1;k<=4;k++){const rad=outer*k/4;el.append(svg('circle',{cx,cy,r:rad,fill:'none',stroke:'#cfc8bf','stroke-width':k===4?2:1.2,'stroke-dasharray':k===4?'0':'4 5'}));el.append(svg('text',{x:cx+10,y:cy-rad+15,fill:'#69665f','font-size':12,'font-weight':600,stroke:'#fff','stroke-width':4,'paint-order':'stroke'},STAGES[k-1]));}
 const n=cs.length,step=360/n;
 cs.forEach((q,i)=>{const a=i*step,[x,y]=polar(cx,cy,outer,a);el.append(svg('line',{x1:cx,y1:cy,x2:x,y2:y,stroke:'#ded7cf','stroke-width':1}));const [lx,ly]=polar(cx,cy,outer+28,a);el.append(svg('text',{x:lx,y:ly+4,'text-anchor':'middle','font-size':13,'font-weight':800,fill:colors[q.group],stroke:'#fff','stroke-width':4,'paint-order':'stroke'},String(i+1)));});
 const points=cs.filter(q=>q.value!==null);if(points.length===n){const polygon=svg('polygon',{points:cs.map((q,i)=>polar(cx,cy,outer*q.value/4,i*step).join(',')).join(' '),fill:'#7659a3','fill-opacity':'.15',stroke:'#63478c','stroke-width':3.5,'stroke-linejoin':'round'});el.append(polygon);}else{ // Keep partial responses unconnected rather than misleadingly joining across unanswered areas.
 cs.forEach((q,i)=>{if(q.value===null)return;const [x,y]=polar(cx,cy,outer*q.value/4,i*step);el.append(svg('line',{x1:cx,y1:cy,x2:x,y2:y,stroke:'#7659a3','stroke-width':3,'stroke-opacity':'.55'}));});}
 cs.forEach((q,i)=>{if(q.value===null)return;const [x,y]=polar(cx,cy,outer*q.value/4,i*step);const dot=svg('circle',{cx:x,cy:y,r:8,fill:colors[q.group],stroke:'#fff','stroke-width':2.5});dot.append(svg('title',{},`${q.criterion} — ${q.topic}: ${STAGES[q.value-1]}`));el.append(dot);});
 $('#chart-key').innerHTML=cs.map(q=>`<div class="key-item"><span class="key-color" style="background:${colors[q.group]}"></span><span><strong>${q.num}. ${esc(q.topic)}</strong> · ${q.value===null?'Not plotted':esc(STAGES[q.value-1])}</span></div>`).join('');

 el.setAttribute('aria-label',`Ten-question radial profile: ${cs.map(q=>`${q.num} ${q.topic}, ${q.value===null?'no plotted answer':STAGES[q.value-1]}`).join('; ')}`);
}
function renderResults(){drawChart();$('#coaching-list').innerHTML=COACHING.map(x=>`<li>${esc(x)}</li>`).join('');
 $('#response-cards').innerHTML=scores().map(q=>{return `<article class="response-card"><div><span class="stage-label">${esc(AREAS[q.group].name)}</span><h3>${q.num}. ${esc(q.topic)}</h3></div><span class="stage-label">${esc(STAGES[q.value-1])}</span><p class="descriptor">${esc(q.options[q.value-1])}</p><p class="question-prompt"><strong>A question to consider</strong><br>${esc(q.prompts[q.value-1])}</p></article>`;}).join('');}
function renderReview(){$('#review-list').innerHTML=AREAS.map((a,i)=>`<article class="review-card"><div class="review-card-title"><h2>${esc(a.name)}</h2><button class="button outline edit-area" data-area="${i}">Edit this area</button></div>${AUDIT.filter(q=>q.group===i).map(q=>`<div class="review-answer ${!state.answers[q.id]?'missing':''}"><strong>${esc(q.topic)}</strong><p>${Number.isInteger(state.answers[q.id])?esc(q.options[state.answers[q.id]-1]):'Not answered'}</p></div>`).join('')}</article>`).join('');$$('.edit-area').forEach(btn=>btn.onclick=()=>{state.area=Number(btn.dataset.area);renderArea();show('questions-view');});}
restore();$('#resume').hidden=!hasProgress();
$('#start').onclick=()=>{state.area=0;renderArea();show('questions-view');};
$('#resume').onclick=()=>{renderArea();show('questions-view');};
$('#question-form').onsubmit=e=>{
 e.preventDefault();
 const missing=AUDIT.filter(q=>q.group===state.area&&!Number.isInteger(state.answers[q.id]));
 $$('.question-card').forEach(card=>card.classList.remove('needs-answer'));
 const oldError=$('#answer-error');if(oldError)oldError.remove();
 if(missing.length){
   const first=missing[0];
   missing.forEach(q=>{const prompt=$('#prompt-'+q.id);if(prompt)prompt.closest('.question-card').classList.add('needs-answer');});
   const error=document.createElement('p');error.id='answer-error';error.className='answer-error';error.setAttribute('role','alert');
   error.textContent=`Please select a response for ${missing.length===1?'the remaining question':'the remaining '+missing.length+' questions'} before continuing.`;
   $('#question-list').prepend(error);
   const firstPrompt=$('#prompt-'+first.id);if(firstPrompt){firstPrompt.scrollIntoView({behavior:'smooth',block:'center'});}
   return;
 }
 if(state.area<3){state.area++;renderArea();show('questions-view');}
 else{renderResults();show('results-view');}
};
$('#back-question').onclick=()=>{if(state.area>0){state.area--;renderArea();show('questions-view');}else show('welcome');};
$('#review-button').onclick=()=>{renderReview();show('review-view');};
$('#return-to-results').onclick=()=>{renderResults();show('results-view');};
$$('[data-placeholder]').forEach(btn=>btn.onclick=()=>{const toast=$('#toast');toast.hidden=false;toast.textContent=`Prototype placeholder: ${btn.dataset.placeholder}. Link to be supplied by the team.`;window.clearTimeout(window.toastTimer);window.toastTimer=window.setTimeout(()=>toast.hidden=true,4500);});
