const $=s=>document.querySelector(s),app=$('#app'),esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
let lessons=[],cur=null,draft={name:'',desc:'',subject:'',raw:'',qs:null,msg:[]};
const get=k=>{try{return JSON.parse(localStorage.getItem(k))}catch{return null}},put=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{alert('Không lưu được tiến độ (bộ nhớ đầy hoặc bị chặn).')}};
const theme=t=>document.documentElement.dataset.t=t;theme(get('theme')||(matchMedia('(prefers-color-scheme:dark)').matches?'dark':'light'));
$('#theme').onclick=()=>{const t=document.documentElement.dataset.t==='dark'?'light':'dark';theme(t);put('theme',t)};
const hash=s=>{let h=5381;for(const c of s)h=(h*33^c.codePointAt(0))>>>0;return h.toString(36)};
const state=f=>({ans:{},pos:0,time:0,last:null,...get('q:'+f)});
const stats=(l,s)=>{let done=0,ok=0;for(const q of l.questions){const a=s.ans[q.id];if(a){done++;if(a===q.answer)ok++}}return{n:l.questions.length,done,ok,bad:done-ok,pct:done?Math.round(ok*100/done):0}};
const meter=t=>`<div class="prog"><div class="bar" role="progressbar" aria-valuemin="0" aria-valuemax="${t.n}" aria-valuenow="${t.done}"><i class="g" style="width:${t.n?t.ok*100/t.n:0}%"></i><i class="r" style="width:${t.n?t.bad*100/t.n:0}%"></i></div><div class="cnt"><b class="g">✓ ${t.ok}</b><b class="r">✗ ${t.bad}</b></div></div>`;
const img=u=>[].concat(u||[]).filter(Boolean).map(x=>`<a href="${esc(x)}" target="_blank" rel="noopener"><img class="pic" src="${esc(x)}" alt="Hình minh họa" loading="lazy"></a>`).join('');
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
 +Object.entries(groups).map(([g,a])=>`<details class="grp" data-g="${esc(g)}" ${(get('open')||[]).includes(g)?'open':''}><summary>${esc(g)} <span class="mut sm">(${a.length} bài, đã xong ${a.filter(([l])=>{const t=stats(l,state(l.file));return t.n&&t.done===t.n}).length})</span></summary>`+a.map(([l,i])=>{const s=state(l.file),t=stats(l,s),last=t.done?t:s.last;
 return`<div class="card"><h3>${esc(l.title)}</h3><p class="mut">${esc(l.description)}</p>${meter(t)}<p class="mut sm">${t.done}/${t.n} câu. ${!t.done?'Chưa bắt đầu':t.done<t.n?'Đang học':'Đã hoàn thành'}${last?`. Điểm gần nhất: ${last.ok}/${last.n} (đúng ${last.pct}% số câu đã làm)`:''}</p><a class="btn pri" href="#q/${i}">${t.done?'Tiếp tục / Xem lại':'Bắt đầu'}</a></div>`}).join('')+'</details>').join('');
 app.querySelectorAll('.grp').forEach(d=>d.ontoggle=()=>{const o=new Set(get('open')||[]);d.open?o.add(d.dataset.g):o.delete(d.dataset.g);put('open',[...o])});
 $('#exp').onclick=()=>{const o={};Object.keys(localStorage).filter(k=>k.startsWith('q:')).forEach(k=>o[k]=get(k));save('tien-do.json',o)};
 $('#imp').onchange=async e=>{try{const o=JSON.parse(await e.target.files[0].text()),k=Object.keys(o).filter(k=>k.startsWith('q:')&&o[k]?.ans);if(!k.length)throw 0;if(confirm(`Ghi đè tiến độ của ${k.length} bài?`)){k.forEach(x=>put(x,o[x]));home()}}catch{alert('File tiến độ không hợp lệ.')}}}
function quiz(i){const l=lessons[i];if(!l||!l.questions.length)return home();
 if(cur?.l!==l)cur={l,s:state(l.file),wrong:false};const{s,wrong}=cur,qs=l.questions;
 const rt=s.retry?.length?s.retry:null,list=qs.map((q,k)=>k).filter(k=>rt?rt.includes(qs[k].id):(!wrong||(s.ans[qs[k].id]&&s.ans[qs[k].id]!==qs[k].answer)));
 if(!list.length){cur.wrong=false;return quiz(i)}if(!list.includes(s.pos))s.pos=list[0];
 const q=qs[s.pos],a=s.ans[q.id],at=list.indexOf(s.pos),t=stats(l,s);
 const block=(h,v)=>v?`<p class="pre"><b>${h}:</b> ${esc(v)}</p>`:'';
 app.innerHTML=`<h2>${esc(l.title)}</h2>${meter(t)}<p class="mut sm">Câu ${s.pos+1}/${t.n}${wrong?' (đang lọc câu sai)':''}. Đã làm ${t.done}, còn lại ${t.n-t.done}${t.done?`, đúng ${t.pct}%`:''}</p>${rt?`<p class="sm"><b>Đang làm lại ${rt.length} câu sai</b>, còn ${rt.filter(id=>!s.ans[id]).length} câu chưa làm lại. <button id="exit">Xem tất cả câu</button></p>`:''}
 <div class="card pre"><b>Câu ${s.pos+1}.</b> ${esc(q.q)}${img(q.img)}</div>`+[...'ABCD'].map(k=>{const c=a?(k===q.answer?'ok':k===a?'no':''):'';return`<button class="opt ${c}" data-k="${k}" ${a?'disabled':''}><span class="pre ln"><b class="L">${k}</b><span>${esc(q.options[k])}${a&&k===q.answer?' ✓':k===a?' ✗':''}</span></span>${a&&q.explain[k]?`<span class="ex pre">${esc(q.explain[k])}</span>`:''}</button>`}).join('')
 +(a?`<div class="card"><b>Đáp án đúng: ${q.answer}</b>${block('Giải thích chung',q.general)}${block('Kiến thức trọng tâm',q.key)}${block('Ghi chú',q.note)}${img(q.explainImg)}</div>`:'')
 +`<div class="row nav"><button id="prev">‹ Câu trước</button><button id="next" class="pri">Câu sau ›</button></div>
 <details><summary>Danh sách câu (✓ đúng, ✗ sai)</summary><div class="row grid">${qs.map((x,k)=>{const v=s.ans[x.id];return`<button data-n="${k}" class="${v?(v===x.answer?'ok':'no'):''} ${k===s.pos?'cur':''}">${k+1}${v?(v===x.answer?'✓':'✗'):''}</button>`}).join('')}</div></details>
 <div class="row"><button id="filter">${wrong?'Xem tất cả':'Xem lại câu sai'}</button>${t.bad&&!rt?'<button id="redo" class="pri">Làm lại câu sai</button>':''}<a class="btn" href="#s/${i}">Tổng kết</a><button id="reset">Làm lại từ đầu</button></div>`;
 const keep=()=>put('q:'+l.file,s),go=k=>{if(k==null)return;s.pos=k;keep();quiz(i);scrollTo(0,0)};keep();
 app.querySelectorAll('.opt').forEach(b=>b.onclick=()=>{s.ans[q.id]=b.dataset.k;keep();quiz(i)});
 app.querySelectorAll('[data-n]').forEach(b=>b.onclick=()=>{cur.wrong=false;go(+b.dataset.n)});
 $('#prev').onclick=()=>go(list[at-1]);$('#next').onclick=()=>at<list.length-1?go(list[at+1]):location.hash='s/'+i;
 $('#filter').onclick=()=>{if(!wrong&&!t.bad)return alert('Chưa có câu sai.');cur.wrong=!wrong;quiz(i)};$('#reset').onclick=()=>reset(i);$('#redo')&&($('#redo').onclick=()=>redo(i));$('#exit')&&($('#exit').onclick=()=>{s.retry=null;keep();quiz(i)})}
function redo(i){const l=lessons[i],s=state(l.file),t=stats(l,s),ids=l.questions.filter(q=>s.ans[q.id]&&s.ans[q.id]!==q.answer).map(q=>q.id);if(!ids.length)return alert('Không có câu sai để làm lại.');ids.forEach(id=>delete s.ans[id]);s.retry=ids;s.pos=l.questions.findIndex(q=>q.id===ids[0]);s.last=t;put('q:'+l.file,s);cur=null;location.hash='q/'+i;route()}
function reset(i){const l=lessons[i],s=state(l.file),t=stats(l,s);if(!confirm('Xoá câu trả lời của bài này và làm lại?'))return;put('q:'+l.file,{ans:{},pos:0,time:0,last:t.done?t:s.last});cur=null;location.hash='q/'+i;route()}
function summary(i){const l=lessons[i];if(!l)return home();const s=state(l.file);if(s.retry?.length&&s.retry.every(id=>s.ans[id])){s.retry=null;put('q:'+l.file,s)}const t=stats(l,s);
 app.innerHTML=`<h2>Tổng kết: ${esc(l.title)}</h2><div class="card">${meter(t)}Tổng số: ${t.n}<br>Đúng: ${t.ok}<br>Sai: ${t.bad}<br>Chưa làm: ${t.n-t.done}<br>Tỷ lệ đúng (trên câu đã làm): ${t.pct}%<br>Thời gian: ${clock(s.time)}</div><h3>Câu làm sai</h3><div>${l.questions.map((q,k)=>s.ans[q.id]&&s.ans[q.id]!==q.answer?`<button class="opt" data-n="${k}">Câu ${k+1}. ${esc(q.q)}</button>`:'').join('')||'Không có.'}</div><div class="row">${t.bad?`<button id="redo" class="pri">Làm lại ${t.bad} câu sai</button>`:''}<a class="btn" href="#q/${i}">Quay lại bài</a><button id="reset">Làm lại từ đầu</button></div>`;
 app.querySelectorAll('[data-n]').forEach(b=>b.onclick=()=>{s.pos=+b.dataset.n;put('q:'+l.file,s);cur=null;location.hash='q/'+i});$('#reset').onclick=()=>reset(i);$('#redo')&&($('#redo').onclick=()=>redo(i))}
function save(name,o){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(o,null,2)],{type:'application/json'}));a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)}
const slug=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/gi,'d').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')||'bai-hoc';
function tool(){const d=draft,area=(i,p,v,h)=>`<label>${h}<textarea data-i="${i}" data-p="${p}">${esc(v)}</textarea></label>`;
 app.innerHTML=`<h2>Công cụ tạo bộ câu hỏi</h2><input id="name" placeholder="Tên bài học" value="${esc(d.name)}"><input id="desc" placeholder="Mô tả" value="${esc(d.desc)}"><input id="subject" placeholder="Môn học / nhóm chủ đề" value="${esc(d.subject)}"><textarea id="raw" placeholder="Dán nội dung từ Word vào đây">${esc(d.raw)}</textarea>
 <div class="row"><button id="view" class="pri">Xem trước</button><button id="check">Kiểm tra lỗi</button><button id="out">Xuất file</button></div><div class="card pre" ${d.msg.length?'':'hidden'}>${esc(d.msg.join('\n'))}</div>`
 +(d.qs||[]).map((q,i)=>`<details class="card"><summary>Câu ${i+1}. ${esc(q.q)}</summary>${area(i,'q',q.q,'Câu hỏi')}${[...'ABCD'].map(k=>area(i,'options.'+k,q.options[k],'Phương án '+k)+area(i,'explain.'+k,q.explain[k],'Giải thích '+k)).join('')}${area(i,'answer',q.answer,'Đáp án đúng (A–D)')}${area(i,'general',q.general,'Giải thích chung')}${area(i,'key',q.key,'Kiến thức trọng tâm')}${area(i,'note',q.note,'Ghi chú')}<button data-del="${i}">Xoá câu này</button></details>`).join('');
 for(const k of['name','desc','subject','raw'])$('#'+k).oninput=e=>d[k]=e.target.value;
 app.querySelectorAll('[data-p]').forEach(e=>e.oninput=()=>{const q=d.qs[e.dataset.i],[a,b]=e.dataset.p.split('.');if(b)q[a][b]=e.value;else q[a]=a==='answer'?e.value.trim().toUpperCase():e.value});
 app.querySelectorAll('[data-del]').forEach(b=>b.onclick=()=>{if(confirm('Xoá câu này?')){d.qs.splice(b.dataset.del,1);d.parse=[];d.msg=['Đã xoá. Bấm “Kiểm tra lỗi” để xem lại.'];tool()}});
 const parse=()=>{const r=parseQuiz(d.raw);d.qs=r.questions;d.parse=r.errors;d.name||=r.title;d.from=d.raw},
 check=()=>{const e=[...(d.parse||[]),...checkQuiz(d.qs)];d.msg=e.length?e:[`Không phát hiện lỗi (${d.qs.length} câu).`];return e};
 $('#view').onclick=()=>{if(!d.qs||d.from===d.raw||confirm('Phân tích lại văn bản? Các chỉnh sửa bên dưới sẽ mất.')){parse();check();tool()}};
 $('#check').onclick=()=>{if(!d.qs)parse();check();tool()};
 $('#out').onclick=()=>{if(!d.qs)parse();const e=checkQuiz(d.qs);if(!d.name.trim())e.push('Chưa nhập tên bài học');if(!d.qs.length)e.push('Chưa có câu hỏi');
  if(e.length){d.msg=['Chưa xuất được:',...e];return tool()}
  if(d.parse?.length&&!confirm(`Còn ${d.parse.length} cảnh báo khi đọc văn bản (có thể mất nội dung). Vẫn xuất?`))return;
  save(slug(d.name)+'.json',{title:d.name.trim(),description:d.desc,subject:d.subject,questions:d.qs})}}
function route(){const[p,i]=location.hash.slice(1).split('/');if(p!=='q')cur=null;p==='q'?quiz(+i):p==='s'?summary(+i):p==='tool'?tool():home()}
onhashchange=()=>{route();scrollTo(0,0)};
onkeydown=e=>{if(cur&&!e.target.matches('input,textarea'))$(e.key==='ArrowLeft'?'#prev':e.key==='ArrowRight'?'#next':null)?.click()};
setInterval(()=>{if(cur&&!document.hidden&&stats(cur.l,cur.s).done<cur.l.questions.length){cur.s.time++;put('q:'+cur.l.file,cur.s)}},1000);
if('serviceWorker'in navigator)navigator.serviceWorker.register('service-worker.js');
load().then(route);
navigator.serviceWorker?.ready.then(()=>setTimeout(()=>lessons.forEach(l=>fetch('data/'+encodeURIComponent(l.file))),2000));
