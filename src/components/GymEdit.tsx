import {useState} from 'react';
export function GymEdit(){
const [footage,F]=useState<File>(),[song,S]=useState<File>(),[word,W]=useState('DISCIPLINE'),[length,L]=useState(24),[status,T]=useState(''),[id,I]=useState(''),[busy,B]=useState(false);
async function run(){
B(true);T('Uploading');
try{
const call=async(url:string,body?:BodyInit)=>{const r=await fetch('/gym-api'+url,{method:'POST',body});const data=await r.json();if(!r.ok)throw Error(data.error||'Request failed');return data};
const j=await call('');I(j.id);
await call('/'+j.id+'/footage',footage);await call('/'+j.id+'/song',song);
await call('/'+j.id+'/run',JSON.stringify({word,length}));
for(;;){await new Promise(r=>setTimeout(r,2000));const r=await fetch('/gym-api/'+j.id);const data=await r.json();T(data.status);if(data.status==='Failed')throw Error(data.error);if(data.status==='Ready')break}
}catch(e){T(String(e))}finally{B(false)}
}
return <section className="space-y-4 rounded-2xl border border-white/10 bg-[#151917] p-5">
<h2 className="text-xl font-semibold">Gym Edit · Footage + music</h2>
<p className="text-sm text-gray-400">Automatic shot selection, subject cutouts, beat cuts and red title. Review the quality report after rendering. Runs on this computer.</p>
<label className="block">Workout footage <input className="block" type="file" accept="video/*" disabled={busy} onChange={e=>F(e.target.files?.[0])}/></label>
<label className="block">Song <input className="block" type="file" accept="audio/*,video/*" disabled={busy} onChange={e=>S(e.target.files?.[0])}/></label>
<label>Title word <input className="bg-black p-2" value={word} disabled={busy} onChange={e=>W(e.target.value)} maxLength={20}/></label>
<label className="block">Seconds <input type="number" className="bg-black p-2" min={20} max={30} value={length} disabled={busy} onChange={e=>L(Number(e.target.value))}/></label>
<button className="rounded bg-[#DFFF00] px-4 py-2 text-black disabled:opacity-40" type="button" disabled={busy||!footage||!song||!/^[A-Za-z]{1,20}$/.test(word)} onClick={run}>Render Gym Edit</button>
<p role="status">{status}</p>
{status==='Ready'&&<><video className="w-full" controls src={'/gym-api/'+id+'/video'}/><a href={'/gym-api/'+id+'/video'} download="Gym-Edit.mp4">Download MP4</a><a className="ml-4" href={'/gym-api/'+id+'/report'} target="_blank">Quality report</a></>}
</section>
}
