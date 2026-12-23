import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import path from 'node:path';
import {createApp} from './app.js';
import {jsonStore} from './store.js';
import {makeUser} from './auth.js';
test('authentication, access control, ticket lifecycle, comments, persistence',async()=>{
 const dir=mkdtempSync(path.join(tmpdir(),'helpdesk-')),file=path.join(dir,'store.json');let server;
 const pass='Strong-demo-password-123';const db=jsonStore(file,{users:[],tickets:[]});db.change(s=>s.users.push(makeUser('staff',pass,true)));
 async function start(){server=createApp(file).listen(0,'127.0.0.1');await new Promise(r=>server.once('listening',r));return 'http://127.0.0.1:'+server.address().port+'/api'}
 async function stop(){await new Promise(r=>server.close(r))}
 try{let url=await start();const req=(method,p,b,cookie='',header=true)=>fetch(url+p,{method,headers:{'Content-Type':'application/json',...(header?{'X-Requested-With':'HelpDesk'}:{}),Cookie:cookie},body:JSON.stringify(b)});
 const auth=async(p,username)=>{const r=await req('POST',p,{username,password:pass});assert.equal(r.status,200);const u=await r.json();assert.equal(u.hash,undefined);return r.headers.get('set-cookie').split(';')[0]};
 assert.equal((await req('GET','/tickets')).status,401);
 assert.equal((await req('POST','/register',{username:'owner',password:pass},'',false)).status,403);
 const owner=await auth('/register','owner'),other=await auth('/register','other'),staff=await auth('/login','staff');
 const added=await req('POST','/tickets',{title:'VPN',description:'No access',priority:'High'},owner);assert.equal(added.status,201);const t=await added.json();
 assert.equal((await(await req('GET','/tickets',undefined,other)).json()).length,0);
 assert.equal((await req('POST','/tickets/'+t.id+'/comments',{body:'No'},other)).status,404);
 assert.equal((await req('PUT','/tickets/'+t.id,{status:'Resolved',priority:'High'},owner)).status,403);
 assert.equal((await req('PUT','/tickets/'+t.id,{status:'Resolved',priority:'High'},staff)).status,200);
 assert.equal((await req('POST','/tickets/'+t.id+'/comments',{body:'Thank you'},owner)).status,201);
 await stop();url=await start();const login=await auth('/login','owner');
 const [row]=await(await req('GET','/tickets',undefined,login)).json();assert.equal(row.status,'Resolved');assert.equal(row.comments[0].body,'Thank you');
 assert.equal((await req('POST','/logout',undefined,login)).status,204);
 assert.equal((await req('GET','/tickets',undefined,login)).status,401);
 }finally{if(server?.listening)await stop();rmSync(dir,{recursive:true,force:true})}
});
