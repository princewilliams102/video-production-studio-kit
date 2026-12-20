import {spawn} from 'node:child_process'
import {mkdtemp,writeFile} from 'node:fs/promises'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {createReadStream as stream} from 'node:fs'
export default {
 name:'local-3d',apply:'serve',
 configureServer(server){
  let job
  server.middlewares.use('/local-3d',async(req,res)=>{
   const reply=(status,data)=>{res.writeHead(status,{'Content-Type':'application/json','Cache-Control':'no-store'});res.end(JSON.stringify(data))}
   try {
    if(!/^((127\.0\.0\.1|localhost):5173)$/.test(req.headers.host))return reply(403,{})
    if(req.method==='GET'){
      if(req.url==='/video' && job?.status==='ready'){
        res.writeHead(200,{'Content-Type':'video/mp4','Cache-Control':'no-store'})
        return stream(join(job.dir,'ad.mp4')).pipe(res)
      }
      return reply(200,{status:job?.status||'idle',id:job?.id})
    }
    if(req.method!=='POST'||req.headers.origin!=='http://'+req.headers.host||req.headers['content-type']!=='application/json')return reply(403,{})
    if(job?.status==='rendering')return reply(409,{error:'Render in progress'})
    let raw=''
    for await(const chunk of req){raw+=chunk;if(raw.length>4000)return reply(413,{})}
    const plan=JSON.parse(raw)
    if(plan.visualStyle!=='zackd-3d-explainer'||plan.aspectRatio!=='9:16'||plan.durationSec!==60||
      JSON.stringify(plan.cuts)!=='[0,6,21,48,60]'||JSON.stringify(plan.labels)!=='["Hook","Problem","Demo / Proof","CTA"]')
      return reply(400,{error:'The Frostline demo requires the default 60s beats and vertical 3D explainer.'})
    const dir=await mkdtemp(join(tmpdir(),'frostline-'))
    await writeFile(join(dir,'plan.json'),raw)
    console.log('Blender render directory',dir)
    job={dir,id:dir.split('/').pop(),status:'rendering'}
    const child=spawn('python3',['infra/frostline.py',dir],{stdio:'inherit'})
    child.on('error',()=>job.status='failed')
    child.on('close',code=>job.status=code===0?'ready':'failed')
    reply(202,{id:job.id})
   }catch{reply(400,{error:'Could not launch renderer'})}
  })
 }
}
