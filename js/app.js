const $=s=>document.querySelector(s),app=$('#app'),esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
let lessons=[],cur=null,draft={name:'',desc:'',subject:'',raw:'',qs:null,msg:[]};
const get=k=>{try{return JSON.parse(localStorage.getItem(k))}catch{return null}},put=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{alert('Không lưu được tiến độ (bộ nhớ đầy hoặc bị chặn).')}};
const theme=t=>document.documentElement.dataset.t=t;theme(get('theme')||(matchMedia('(prefers-color-scheme:dark)').matches?'dark':'light'));
$('#theme').onclick=()=>{const t=document.documentElement.dataset.t==='dark'?'light':'dark';theme(t);put('theme',t)};
const hash=s=>{let h=5381;for(const c of s)h=(h*33^c.codePointAt(0))>>>0;return h.toString(36)};
const state=f=>({ans:{},pos:0,time:0,last:null,...get('q:'+f)});
const stats=(l,s)=>{let done=0,ok=0;for(const q of l.questions){const a=s.ans[q.id];if(a){done++;if(a===q.answer)ok++}}return{n:l.questions.length,done,ok,bad:done-ok,pct:done?Math.round(ok*100/done):0}};
const meter=t=>`<div class="stats"><span class="chip ok">✓ Đúng ${t.ok}</span><span class="chip no">✗ Sai ${t.bad}</span><span class="chip">Còn lại ${t.n-t.done}</span></div><div class="bar" role="progressbar" aria-valuemin="0" aria-valuemax="${t.n}" aria-valuenow="${t.done}"><i class="g" style="width:${t.n?t.ok*100/t.n:0}%"></i><i class="r" style="width:${t.n?t.bad*100/t.n:0}%"></i></div>`;
const clock=t=>`${Math.floor(t/60)} phút ${t%60} giây`;
async function files(){const set=new Set();
 try{const m=await(await fetch('data/manifest.json',{cache:'no-cache'})).json();m.forEach(f=>set.add(f))}catch{}
 if(location.hostname.endsWith('.github.io'))try{const o=location.hostname.split('.')[0],r=location.pathname.split('/')[1]||location.hostname;
  const res=await fetch(`https://api.github.com/repos/${o}/${r}/contents/data`);if(!res.ok)throw 0;
  const live=(await res.json()).map(x=>x.name).filter(n=>n.endsWith('.json')&&n!=='manifest.json');set.clear();live.forEach(n=>set.add(n));put('files',live)}catch{(get('files')||[]).forEach(f=>set.add(f))}
 return[...set].sort((a,b)=>a.localeCompare(b,'vi',{numeric:true}))}
async function load(){const bad=[];lessons=(await Promise.all((await files()).map(async f=>{try{const d=await(await fetch('data/'+encodeURIComponent(f),{cache:'no-cache'})).json();
 const qs=d.questions.filter(q=>!checkQuiz([q]).length).map(q=>({...q,explain:q.explain||{},id:hash(q.q+JSON.stringify(q.options))}));
 if(qs.length<d.questions.length)bad.push(`${f}: bỏ qua ${d.questions.length-qs.length} câu lỗi`);return{...d,file:f,questions:qs}}catch{bad.push(f+': không đọc được');return null}}))).filter(Boolean);lessons.bad=bad}
function home(){const groups={};lessons.forEach((l,i)=>(groups[l.subject||'Chung']??=[]).push([l,i]));
 app.innerHTML=`<div class="row"><a class="btn pri" href="#tool">Công cụ tạo bộ câu hỏi</a><button id="exp">Xuất tiến độ</button><label class="btn">Nhập tiến độ<input id="imp" type="file" accept=".json" hidden></label></div>`
 +(lessons.bad||[]).map(b=>`<p class="mut">⚠ ${esc(b)}</p>`).join('')+(lessons.length?'':'<p>Chưa có bài nào. Thêm file JSON vào thư mục data.</p>')
 +Object.entries(groups).map(([g,a])=>`<h2>${esc(g)}</h2>`+a.map(([l,i])=>{const s=state(l.file),t=stats(l,s),last=t.done?t:s.last;
 return`<div class="card"><h3>${esc(l.title)}</h3><p class="mut">${esc(l.description)}</p>${meter(t)}<p class="mut sm">${t.done}/${t.n} câu. ${!t.done?'Chưa bắt đầu':t.done<t.n?'Đang học':'Đã hoàn thành'}${last?`. Điểm gần nhất: ${last.ok}/${last.n} (đúng ${last.pct}% số câu đã làm)`:''}</p><a class="btn pri" href="#q/${i}">${t.done?'Tiếp tục / Xem lại':'Bắt đầu'}</a></div>`}).join('')).join('');
 $('#exp').onclick=()=>{const o={};Object.keys(localStorage).filter(k=>k.startsWith('q:')).forEach(k=>o[k]=get(k));save('tien-do.json',o)};
 $('#imp').onchange=async e=>{try{const o=JSON.parse(await e.target.files[0].text()),k=Object.keys(o).filter(k=>k.startsWith('q:')&&o[k]?.ans);if(!k.length)throw 0;if(confirm(`Ghi đè tiến độ của ${k.length} bài?`)){k.forEach(x=>put(x,o[x]));home()}}catch{alert('File tiến độ không hợp lệ.')}}}
function quiz(i){const l=lessons[i];if(!l||!l.questions.length)return home();
 if(cur?.l!==l)cur={l,s:state(l.file),wrong:false};const{s,wrong}=cur,qs=l.questions;
 const list=qs.map((q,k)=>k).filter(k=>!wrong||(s.ans[qs[k].id]&&s.ans[qs[k].id]!==qs[k].answer));
 if(!list.length){cur.wrong=false;return quiz(i)}if(!list.includes(s.pos))s.pos=list[0];
 const q=qs[s.pos],a=s.ans[q.id],at=list.indexOf(s.pos),t=stats(l,s);
 const block=(h,v)=>v?`<p class="pre"><b>${h}:</b> ${esc(v)}</p>`:'';
 app.innerHTML=`<h2>${esc(l.title)}</h2>${meter(t)}<p class="mut sm">Câu ${s.pos+1}/${t.n}${wrong?' (đang lọc câu sai)':''}. Đã làm ${t.done}${t.done?`, đúng ${t.pct}%`:''}</p>
