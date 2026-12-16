function parseQuiz(text){
 const qs=[],errors=[];let q=null,set=null,title='';
 const lines=text.normalize('NFC').replace(/\u00a0/g,' ').split(/\r?\n|\u000b/).flatMap(l=>/^\s*\*?A\s*[.)]/.test(l)?l.split(/\s+(?=\*?[B-D][.)]\s)/):[l]);
 lines.forEach((raw,i)=>{const l=raw.trim();let m;if(!l)return;
  const put=(o,k,v)=>{o[k]=v.trim();set=x=>o[k]+=(o[k]?'\n':'')+x};
  if(m=l.match(/^(?:Câu|Question)\s*(?:hỏi\s*)?\d+\s*[.:)\-–]?\s*(.*)$/i)){q={q:'',options:{},answer:'',explain:{},general:'',key:'',note:''};qs.push(q);put(q,'q',m[1])}
  else if(!q){if(!title&&/^(Bài|Chương|Chuyên đề)/i.test(l))title=l;else errors.push(`Dòng ${i+1} không nằm trong câu nào: “${l}”`)}
  else if(m=l.match(/^(?:Đáp án(?:\s*đúng|\s*chính xác)?|ĐA|Answer)\s*[:.\-–]\s*([A-D])(?![\p{L}])/iu)){q.answer=m[1].toUpperCase();set=null}
  else if(/^(Đáp án[^:]*|ĐA|Answer)\s*:/i.test(l)){errors.push(`Dòng ${i+1}: đáp án không hợp lệ: “${l}”`);set=null}
  else if(m=l.match(/^(?:Giải thích|GT)\s*(?:(?:đáp án|phương án)\s*)?([A-D])\s*[:.)\-–]\s*(.*)$/i))put(q.explain,m[1].toUpperCase(),m[2]);
  else if(m=l.match(/^(?:Giải thích(?:\s*chung|\s*tổng quát)?|Phân tích(?:\s*chung)?)\s*[:\-–]\s*(.*)$/i))put(q,'general',m[1]);
  else if(m=l.match(/^(?:Kiến thức(?:\s*trọng tâm)?|Trọng tâm|Cần nhớ|Ghi nhớ)[^:]*:\s*(.*)$/i))put(q,'key',m[1]);
  else if(m=l.match(/^Ghi chú[^:]*:\s*(.*)$/i))put(q,'note',m[1]);
  else if(m=l.match(/^(\*)?\s*([A-Da-d])\s*[.)]\s*(.*)$/)){const k=m[2].toUpperCase();if(k in q.options)errors.push(`Câu ${qs.length}: lặp phương án ${k} (dòng ${i+1})`);put(q.options,k,m[3]);if(m[1])q.answer=k}
  else if(set)set(l);else errors.push(`Dòng ${i+1} không nhận diện được: “${l}”`)});
 if(!qs.length)errors.push('Không tìm thấy câu nào. Mỗi câu cần bắt đầu bằng “Câu 1.” hoặc “Câu 1:”.');
 return{title,questions:qs,errors}}
function checkQuiz(qs){const e=[],seen={};qs.forEach((q,i)=>{const n=`Câu ${i+1}`,o=q.options||{};
 if(!String(q.q||'').trim())e.push(n+': thiếu nội dung');
 for(const k of 'ABCD')if(!String(o[k]||'').trim())e.push(`${n}: thiếu phương án ${k}`);
 if(!/^[A-D]$/.test(q.answer))e.push(n+': thiếu đáp án đúng (A–D)');
 const h=String(q.q).toLowerCase().replace(/\s+/g,' ')+JSON.stringify(o);if(seen[h])e.push(`${n}: trùng với câu ${seen[h]}`);else seen[h]=i+1});return e}
if(typeof module!=='undefined')module.exports={parseQuiz,checkQuiz};
