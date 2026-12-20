import {spawn} from 'node:child_process';
import {mkdir,writeFile,readFile} from 'node:fs/promises';
import {createReadStream,createWriteStream} from 'node:fs';
import {pipeline} from 'node:stream/promises';
import {join} from 'node:path';
import {homedir} from 'node:os';
import {randomUUID} from 'node:crypto';
const root=join(process.cwd(),'.gym-jobs'),cli=join(homedir(),'.agents/skills/gym-edits/scripts/gym.mjs');
export default {name:'gym-edits',apply:'serve',configureServer(server){
const jobs=new Map();let busy=false;
server.middlewares.use('/gym-api',async(req,res)=>{
const reply=(status,data)=>{res.writeHead(status,{'Content-Type':'application/json'});res.end(JSON.stringify(data))};
try{
if(!['localhost:5173','127.0.0.1:5173'].includes(req.headers.host))return reply(403,{});
if(req.method==='POST'&&req.headers.origin!=='http://'+req.headers.host)return reply(403,{});
const [id,action]=req.url.split('/').filter(Boolean);
if(req.method==='POST'&&!id){
const key=randomUUID(),dir=join(root,key);await mkdir(dir,{recursive:true});jobs.set(key,{dir,status:'Choose footage and song'});return reply(201,{id:key});
}
const job=jobs.get(id);if(!job)return reply(404,{error:'Job not found'});
if(req.method==='GET'){
if(action==='video'&&job.status==='Ready'){res.writeHead(200,{'Content-Type':'video/mp4'});return createReadStream(join(job.dir,'out/final.mp4')).pipe(res)}
if(action==='report'&&job.status==='Ready'){res.end(await readFile(join(job.dir,'out/CHECK.md')));return}
return reply(200,{status:job.status,error:job.error});
}
if(job.status==='Ready'||job.running)return reply(409,{error:'Job already started'});
if(action==='footage'||action==='song'){
let bytes=0;req.on('data',b=>{bytes+=b.length;if(bytes>2e9)req.destroy()});
await pipeline(req,createWriteStream(join(job.dir,action)));job[action]=true;return reply(200,{ok:true});
}
if(action==='run'){
if(busy)return reply(409,{error:'Another Gym Edit is running'});
if(!job.footage||!job.song)return reply(400,{error:'Upload both files'});
let raw='';for await(const c of req){raw+=c;if(raw.length>2048)return reply(413,{})}
const options=JSON.parse(raw);
if(!/^[A-Za-z]{1,20}$/.test(options.word)||!Number.isInteger(options.length)||options.length<20||options.length>30)return reply(400,{error:'Use one word and 20–30 seconds'});
busy=true;job.running=true;
const run=(step,args)=>new Promise((resolve,reject)=>{job.status=step;const p=spawn(process.execPath,[cli,...args],{stdio:['ignore','pipe','pipe']});let log='';p.stdout.on('data',b=>log=(log+b).slice(-10000));p.stderr.on('data',b=>log=(log+b).slice(-10000));p.on('error',reject);p.on('close',async code=>{await writeFile(join(job.dir,step+'.log'),log);code===0?resolve():reject(Error(log.slice(-1000)))})});
(async()=>{try{
await run('Preparing footage',['get',join(job.dir,'footage'),job.dir]);
await run('Analyzing song',['song',join(job.dir,'song'),job.dir,'--length',String(options.length)]);
await run('Planning cuts',['plan',job.dir,'--word',options.word.toUpperCase()]);
await run('Rendering',['build',job.dir]);
job.status='Ready';
}catch(e){job.status='Failed';job.error=e.message}finally{job.running=false;busy=false}})();
return reply(202,{ok:true});
}return reply(404,{});
}catch(e){if(!res.headersSent)reply(500,{error:e.message})}
});}};
