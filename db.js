import {execFile} from 'node:child_process'
import {promisify} from 'node:util'
import {readFile} from 'node:fs/promises'
import {lessons} from './public/course.js'

let embedded
if(process.env.PGLITE_PATH){
 const {PGlite}=await import(process.env.PGLITE_PATH)
 embedded=new PGlite()
 await embedded.exec(await readFile('seed.sql','utf8'))
 await embedded.exec('SET ROLE learner; SET search_path=practice,public')
}

export function parseCSV(raw){
 const rows=[]
 let row=[], value='', quoted=false, inQuotes=false
 for(let i=0;i<raw.length;i++){
  const c=raw[i]
  if(c==='"'){
   if(inQuotes && raw[i+1]==='"'){value+='"'; i++}
   else {inQuotes=!inQuotes;quoted=true}
  }else if(!inQuotes && (c===',' || c==='\n')){
   row.push(quoted || value ? value:null)
   value='';quoted=false
   if(c==='\n'){rows.push(row);row=[]}
  }else value+=c
 }
 return rows
}
async function query(sql,probe){
 if(embedded){
  await embedded.exec('BEGIN')
  try{
   let result=await embedded.exec(sql,{rowMode:'array'})
   if(probe) result=await embedded.exec(probe,{rowMode:'array'})
   return result.flatMap(r=>r.fields.length?[r.fields.map(f=>f.name),...r.rows.map(row=>row.map(v=>v==null?null:v instanceof Date?v.toISOString().slice(0,10):typeof v==='object'?JSON.stringify(v):String(v)))]:[])
  }finally{await embedded.exec('ROLLBACK')}
 }
 const args=['compose','exec','-T','db','psql','-X','-q','--csv','-v','ON_ERROR_STOP=1','-U','learner','-d','lab','-c','BEGIN']
 if(probe) args.push('-c','\\o /dev/null')
 args.push('-c',sql)
 if(probe) args.push('-c','\\o','-c',probe)
 args.push('-c','ROLLBACK')
 try{
  const {stdout}=await promisify(execFile)('docker',args,{timeout:15000,maxBuffer:4*1024*1024})
  return parseCSV(stdout)
 }catch(e){throw Error(e.stderr?.trim() || 'Query timed out or exceeded 4 MB. Try a LIMIT or aggregate.')}
}
const expected=new Map()
function equal(rows,ref,ordered){
 const stringify=row=>JSON.stringify(row.map(x=>typeof x==='string' && /^-?\d+\.\d+$/.test(x)?String(Number(x)):x))
 const body=r=>r.slice(1).map(stringify)
 const a=body(rows),b=body(ref)
 if(!ordered){a.sort();b.sort()}
 return JSON.stringify(rows[0])===JSON.stringify(ref[0]) && JSON.stringify(a)===JSON.stringify(b)
}
export async function execute({id,sql,check}){
 const l=lessons[id]
 if(!Number.isInteger(id)||!l||typeof sql!=='string'||!sql.trim()||sql.length>12000)throw Error('Enter SQL first (up to 12,000 characters).')
 // Guardrails for accidental transaction exits in a trusted, disposable local lab.
 if(/^\s*\\/m.test(sql)||/\b(commit|abort|prepare|copy|vacuum|discard|reset|start\s+transaction|rollback(?!\s+to\b))\b|(?:^|;)\s*(begin|end|set|do|call)\b/i.test(sql.replace(/--[^\n]*|\/\*[\s\S]*?\*\//g,'')))throw Error('The lab handles transactions and session settings. Use plain SQL or SAVEPOINT and ROLLBACK TO.')
 const t=performance.now()
 const rows=await query(sql,check&&l.probe)
 const ms=Math.round(performance.now()-t)
 let pass,message
 if(check){
  const norm=sql.replace(/--[^\n]*|\/\*[\s\S]*?\*\//g,' ').toLowerCase().replace(/\s+/g,' ')
  if(l.pattern==='plan'){
   pass=['explain','analyze','buffers','events'].every(s=>norm.includes(s))&&/shop\s*=\s*7/.test(norm)&&/actual time/i.test(rows.flat().join(' '))
   message='Include the actual plan, buffers and shop 7 filter.'
  }else{
   if(!expected.has(id))expected.set(id,await query(l.answer,l.probe))
   const ref=expected.get(id)
   pass=equal(rows,ref,l.pattern==='order by'||!!l.probe)
   message=l.probe?'The resulting database state differs. Check the requested changes.':'Expected '+(ref.length-1)+' rows with columns '+ref[0].join(', ')+'. Check values, duplicates and ordering.'
   if(l.pattern&&!norm.includes(l.pattern)){pass=false;message='Try using '+l.pattern.toUpperCase()+' for this exercise.'}
  }
 }
 return {cols:rows[0]||[],rows:rows.slice(1,101),count:Math.max(0,rows.length-1),ms,pass,message:pass?'Correct! Lesson completed.':message}
}
