import {lessons,schema} from './course.js'
const $=s=>document.querySelector(s)
const paths={
 copy:'M9 9h12v12H9z M15 6V3H3v12h3',
 database:'M4 5a8 3 0 1 0 16 0a8 3 0 1 0 -16 0 M4 5v14a8 3 0 0 0 16 0V5 M4 12a8 3 0 0 0 16 0',
 reset:'M3 4v6h6 M3 10a9 9 0 1 1 2 8',table:'M3 4h18v16H3z M3 10h18 M10 10v10',
 left:'M15 6l-6 6 6 6',right:'M9 6l6 6-6 6',down:'M6 9l6 6 6-6',
 target:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0 M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0 M12 12h.1',
 light:'M9 17c0-4-4-4-4-9a7 7 0 1 1 14 0c0 5-4 5-4 9z M10 21h4',
 code:'M7 7l-5 5 5 5 M17 7l5 5-5 5 M14 4l-4 16',terminal:'M4 6l6 6-6 6 M12 18h8',
 play:'M6 4l13 8-13 8z',check:'M4 12l5 5 11-11',close:'M6 6l12 12M6 18L18 6',menu:'M3 5h18 M3 12h18 M3 19h18'
}
const icon=k=>'<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[k]+'"/></svg>'
document.querySelectorAll('[data-icon]').forEach(e=>e.innerHTML=icon(e.dataset.icon))
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const highlight=s=>s.split(/(--[^\n]*|'(?:''|[^'])*'|\b(?:select|from|where|by|order|as|limit|group|having|on|join|inner|left|right|full|outer|cross|lateral|not|exists|using|and|or|in|is|null|distinct|asc|desc|like|ilike|case|when|then|else|end|count|avg|sum|min|max|date_trunc|timestamp|timestamptz|date|row_number|intersect|natural|between|offset|over|partition|with|insert|into|values|update|delete|returning|set|create|table|index|view|materialized|explain|analyze|buffers|primary|key|references|unique|except|union|all)\b)/gi).map((t,i)=>i%2?'<span class="'+(t.startsWith("'")?'str':t.startsWith('--')?'comment':'kw')+'">'+esc(t)+'</span>':esc(t)).join('')
const key='pg-lab-v1'
let data=JSON.parse(localStorage.getItem(key)||'{"done":[],"drafts":{},"id":0}')
const save=()=>localStorage.setItem(key,JSON.stringify(data))
const chapters=[...new Set(lessons.map(l=>l.chapter))]
let opened=lessons[data.id].chapter
const pad=i=>String(i).padStart(2,'0')
function nav(){
 $('#score').textContent=data.done.length+' / '+lessons.length
 $('progress').value=data.done.length
 $('nav').innerHTML=chapters.map((c,n)=>{
  const active=opened===c
  return '<button class="chapter" aria-expanded="'+active+'" data-n="'+n+'"><small>'+pad(n+1)+'</small>'+c+icon(active?'down':'right')+'</button>'+
   (active?lessons.map((l,i)=>l.chapter!==c?'':'<button class="lesson '+(i===data.id?'active':'')+'" data-id="'+i+'"><b class="'+(data.done.includes(i)?'done':'')+'">'+(data.done.includes(i)?icon('check'):'')+'</b>'+l.title+'</button>').join(''):'')
 }).join('')
}
$('nav').onclick=e=>{
 const b=e.target.closest('button')
 if(!b)return
 if(b.dataset.id!=null)show(+b.dataset.id)
 else {const c=chapters[b.dataset.n];opened=c===opened?null:c;nav()}
}
const editor=$('textarea')
function paint(){
 $('#color').innerHTML=highlight(editor.value)+'\n'
 $('#lines').textContent=editor.value.split('\n').map((_,i)=>i+1).join('\n')
 editor.onscroll()
}
editor.onscroll=()=>{
 $('#lines').scrollTop=$('#color').scrollTop=editor.scrollTop
 $('#color').scrollLeft=editor.scrollLeft
}
let revision=0
editor.oninput=()=>{
 revision++
 data.drafts[data.id]=editor.value;save();paint()
 $('#message').hidden=true
}
editor.onkeydown=e=>{
 if((e.metaKey||e.ctrlKey)&&e.key==='Enter'){e.preventDefault();run(e.shiftKey)}
}
if(!/Mac/.test(navigator.platform))$('kbd').textContent='Ctrl ↵'
function blank(){
 $('#stats').textContent=''
 $('#message').hidden=true
 $('#output').innerHTML='<div class="empty">'+icon('table')+'Run a query to see your results</div>'
}
function exampleBlock(sql){
 return '<div class="example-block"><pre>'+highlight(sql)+'</pre><button class="copy-example" title="Copy example to SQL editor" aria-label="Copy example to SQL editor">'+icon('copy')+'</button></div>'
}
function show(id){
 revision++
 const l=lessons[id]
 data.id=id;opened=l.chapter;save();nav()
 document.body.classList.remove('open')
 $('#crumb').innerHTML=l.chapter+icon('right')+'<strong>Lesson '+pad(id+1)+'</strong>'
 $('#number').textContent='Lesson '+pad(id+1)+' of '+lessons.length
 $('h1').textContent=l.title
 $('#theory').textContent=l.theory
 $('#example').innerHTML=exampleBlock(l.example)
 $('#extras').innerHTML=l.extras.map(({title,description,sql})=>
  '<details><summary>'+esc(title)+'</summary><p>'+esc(description)+'</p>'+exampleBlock(sql)+'</details>'
 ).join('')
 $('#task').textContent=l.task
 $('#help').hidden=true
 $('#prev').disabled=id===0
 $('#next').disabled=id===lessons.length-1
 editor.value=data.drafts[id]??l.start
 paint();blank()
 window.scrollTo(0,0)
 if(id===0&&editor.value===l.start)run(false)
}
function help(type){
 const h=$('#help'),l=lessons[data.id]
 if(!h.hidden&&h.dataset.type===type){h.hidden=true;return}
 h.dataset.type=type;h.hidden=false
 h.innerHTML=type==='hint'?esc(l.hint):'<pre>'+highlight(l.answer)+'</pre>'
}
$('#answer').onclick=()=>help('answer')
$('#hint').onclick=()=>help('hint')
$('#prev').onclick=()=>show(data.id-1)
$('#next').onclick=()=>show(data.id+1)
function replaceSQL(sql){
 editor.value=sql
 editor.oninput()
 blank()
 editor.focus()
}
$('article').addEventListener('click',e=>{
 const button=e.target.closest('.copy-example')
 if(button)replaceSQL(button.previousElementSibling.textContent)
})
$('#restore').onclick=()=>replaceSQL(lessons[data.id].start)
$('#restart').onclick=()=>{
 if(confirm('Clear all saved answers and progress in this browser?')){
  data={id:0,done:[],drafts:{}};show(0)
 }
}
$('#menu').onclick=()=>document.body.classList.add('open')
$('#closeNav').onclick=()=>document.body.classList.remove('open')
$('#schema').onclick=()=>$('dialog').showModal()
$('#close').onclick=()=>$('dialog').close()
$('#tables').innerHTML=Object.entries(schema).map(([name,cols],i)=>'<div><h3>'+name+' <small>'+[6,4,8,'500,000'][i]+' rows</small></h3>'+cols.split(' ').map(col=>{
 const [key,type,link]=col.split(':')
 return '<div>'+key+' <small>'+type+'</small><strong>'+(link?(link==='PK'?'PK':'→ '+link):'')+'</strong></div>'
}).join('')+'</div>').join('')
async function run(check){
 if($('#run').disabled)return
 const rev=revision,id=data.id
 const msg=$('#message')
 $('#run').disabled=$('#check').disabled=true
 blank();$('#output').textContent='';$('#stats').textContent='Running…'
 try{
  const r=await (await fetch('/query',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({id,sql:editor.value,check})})).json()
  if(rev!==revision)return
  if(r.error)throw Error(r.error)
  $('#stats').textContent=(r.count>100?'100 of ':'')+r.count+' rows · '+r.ms+' ms'
  if(check){
   if(r.pass&&!data.done.includes(id)){data.done.push(id);save();nav()}
   msg.hidden=false;msg.className=r.pass?'success':'retry'
   msg.textContent=data.done.length===lessons.length&&r.pass?'Course complete! All 39 exercises passed.':r.message
  }
  $('#output').innerHTML=r.cols.length?'<table><thead><tr>'+r.cols.map(c=>'<th>'+esc(c)+'</th>').join('')+'</tr></thead><tbody>'+r.rows.map(row=>'<tr>'+row.map(v=>'<td>'+(v==null?'<em>NULL</em>':esc(v))+'</td>').join('')+'</tr>').join('')+'</tbody></table>':'<div class="empty">Statement ran. Changes rolled back.</div>'
 }catch(e){
  if(rev===revision){msg.hidden=false;msg.className='error';msg.textContent=e.message;$('#stats').textContent=''}
 }finally{
  $('#run').disabled=$('#check').disabled=false
  if(rev!==revision)blank()
 }
}
$('#run').onclick=()=>run(false)
$('#check').onclick=()=>run(true)
show(data.id)
