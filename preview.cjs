const http=require('node:http'),fs=require('node:fs')
const port=Number(process.env.PORT||8180)
const index=process.env.GARAGE_HTML||'index.html'
http.createServer((req,res)=>{
 const path=req.url.split('?')[0]
 if(path==='/garage'){res.writeHead(308,{Location:'/garage/'});return res.end()}
 const manifest=path==='/garage/version.json'||path==='/version.json'
 if(!manifest&&!['/','/index.html','/garage/'].includes(path)){res.writeHead(404);return res.end()}
 const file=manifest?require('node:path').join(require('node:path').dirname(index),'version.json'):index
 fs.readFile(file,(e,buf)=>{
  if(e){res.writeHead(503);return res.end('Run npm run build first.')}
  res.writeHead(200,{'Content-Type':manifest?'application/json':'text/html; charset=utf-8','Cache-Control':'no-store'})
  res.end(buf)
 })
}).listen(port,'127.0.0.1',()=>console.log('Preview at http://127.0.0.1:'+port+'/garage/'))
