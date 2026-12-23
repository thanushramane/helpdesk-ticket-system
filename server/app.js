import {randomBytes,randomUUID} from 'node:crypto';
import {createBase,finish,text,choice,validated} from './common.js';
import {jsonStore} from './store.js';
import {makeUser,verify,publicUser} from './auth.js';
const priorities=['Low','Normal','High'],statuses=['Open','In progress','Resolved'];
export function createApp(file){
 const store=jsonStore(file,{users:[],tickets:[]}),sessions=new Map();const app=createBase();
 // Non-simple request header blocks cross-origin form submissions; no CORS is enabled.
 app.use('/api',(req,res,next)=>{if(!['GET','HEAD','OPTIONS'].includes(req.method)&&req.get('X-Requested-With')!=='HelpDesk')return res.status(403).json({error:'Invalid request origin'});next()});
 const token=req=>(req.headers.cookie||'').split(';').map(x=>x.trim()).find(x=>x.startsWith('session='))?.slice(8);
 function user(req){const id=token(req),s=sessions.get(id);if(!s)return null;if(s.expires<Date.now()){sessions.delete(id);return null}return store.read().users.find(u=>u.id===s.uid)||null}
 function login(req,res,u){
  sessions.delete(token(req));for(const [id,s] of sessions)if(s.expires<Date.now())sessions.delete(id);
  const id=randomBytes(32).toString('hex');sessions.set(id,{uid:u.id,expires:Date.now()+8*3600000});
  res.cookie('session',id,{httpOnly:true,sameSite:'strict',secure:process.env.SECURE_COOKIES==='1',maxAge:8*3600000,path:'/'}).json(publicUser(u));
 }
 app.get('/api/me',(req,res)=>{const u=user(req);res.json(u?publicUser(u):null)});
 app.post('/api/register',validated((req,res)=>{const u=makeUser(req.body.username,req.body.password);if(store.read().users.some(x=>x.username===u.username))return res.status(409).json({error:'Username is taken'});store.change(s=>s.users.push(u));login(req,res,u)}));
 app.post('/api/login',(req,res)=>{const u=store.read().users.find(x=>x.username===String(req.body?.username||'').toLowerCase());if(!verify(u,req.body?.password))return res.status(401).json({error:'Invalid username or password'});login(req,res,u)});
 app.post('/api/logout',(req,res)=>{sessions.delete(token(req));res.clearCookie('session',{httpOnly:true,sameSite:'strict',secure:process.env.SECURE_COOKIES==='1',path:'/'}).sendStatus(204)});
 app.use('/api/tickets',(req,res,next)=>{req.user=user(req);if(!req.user)return res.status(401).json({error:'Sign in first'});next()});
 const visible=(u,t)=>u.staff||t.ownerId===u.id;
 app.get('/api/tickets',(req,res)=>res.json(store.read().tickets.filter(t=>visible(req.user,t)).sort((a,b)=>b.updated.localeCompare(a.updated))));
 app.post('/api/tickets',validated((req,res)=>{const row={id:randomUUID(),title:text(req.body.title,150,true),description:text(req.body.description,3000,true),priority:choice(req.body.priority,priorities),status:'Open',ownerId:req.user.id,owner:req.user.username,created:new Date().toISOString(),updated:new Date().toISOString(),comments:[]};store.change(s=>s.tickets.push(row));res.status(201).json(row)}));
 app.put('/api/tickets/:id',validated((req,res)=>{const row=store.read().tickets.find(t=>t.id===req.params.id&&visible(req.user,t));if(!row)return res.status(404).json({error:'Ticket not found'});if(!req.user.staff)return res.status(403).json({error:'Only support staff can update status'});row.status=choice(req.body.status,statuses);row.priority=choice(req.body.priority,priorities);row.updated=new Date().toISOString();store.change(s=>{s.tickets=s.tickets.map(t=>t.id===row.id?row:t)});res.json(row)}));
 app.post('/api/tickets/:id/comments',validated((req,res)=>{const row=store.read().tickets.find(t=>t.id===req.params.id&&visible(req.user,t));if(!row)return res.status(404).json({error:'Ticket not found'});row.comments.push({id:randomUUID(),author:req.user.username,body:text(req.body.body,2000,true),created:new Date().toISOString()});row.updated=new Date().toISOString();store.change(s=>{s.tickets=s.tickets.map(t=>t.id===row.id?row:t)});res.status(201).json(row)}));
 return finish(app);
}
