import http from 'node:http'
import {readFile} from 'node:fs/promises'
import {execute} from './db.js'
const port=Number(process.env.PORT||5438)
const files={'/':'text/html','/style.css':'text/css','/app.js':'text/javascript','/course.js':'text/javascript'}
let busy=false
http.createServer(async(req,res)=>{
 const send=(code,v)=>{res.writeHead(code,{'Content-Type':'application/json'});res.end(JSON.stringify(v))}
 const host=req.headers.host
 if(!['localhost:'+port,'127.0.0.1:'+port].includes(host))return send(403,{error:'Use localhost'})
 res.setHeader('Content-Security-Policy',"default-src 'self'; frame-ancestors 'none'; style-src 'self' 'unsafe-inline'")
 res.setHeader('Cache-Control','no-store')
 if(req.method==='GET' && Object.hasOwn(files,req.url)){
  const body=await readFile('public'+(req.url==='/'?'/index.html':req.url))
  res.writeHead(200,{'Content-Type':files[req.url]+'; charset=utf-8'});return res.end(body)
 }
 if(req.method!=='POST'||req.url!=='/query'||req.headers.origin!=='http://'+host||req.headers['content-type']!=='application/json')return send(403,{error:'Local requests only'})
 if(busy)return send(429,{error:'Another query is running.'})
 busy=true
 try{
  let body=''
  req.setEncoding('utf8')
  for await(const part of req){body+=part;if(body.length>50000)throw Error('Request too large')}
  send(200,await execute(JSON.parse(body)))
 }catch(e){send(400,{error:e.message})}
 finally{busy=false}
}).listen(port,'127.0.0.1',()=>console.log('Open http://127.0.0.1:'+port))
