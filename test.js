import assert from 'node:assert/strict'
import {execute,parseCSV} from './db.js'
import {lessons} from './public/course.js'
assert.deepEqual(parseCSV('a,b,c\n,"","x,\n""y"\n'),[['a','b','c'],[null,'','x,\n"y']])
for(const [id,l] of lessons.entries()){
 try{
  await execute({id,sql:l.example})
  for(const {sql} of l.extras) await execute({id,sql})
  const r=await execute({id,sql:l.answer,check:true})
  assert.ok(r.pass && r.count>0,l.title)
  console.log(l.title,r.count)
 }catch(e){console.error(l.title,e.message);process.exitCode=1}
}
assert.equal((await execute({id:0,sql:'SELECT * FROM customers',check:true})).pass,false)
await assert.rejects(execute({id:0,sql:'COMMIT;'}))
await assert.rejects(execute({id:0,sql:'DELETE FROM products WHERE id=1'}))
assert.equal((await execute({id:0,sql:'SELECT * FROM products'})).count,4)
for(const [id,l] of lessons.entries()){
 if(!l.probe || l.probe.includes('reviews') || l.probe.includes('daily')) continue
 assert.equal((await execute({id,sql:'SELECT 1',check:true})).pass,false,l.title)
}
console.log('All negative checks passed')
