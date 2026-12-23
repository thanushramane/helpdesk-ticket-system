import express from 'express';
import path from 'node:path';
export function createBase(){
 const app=express();app.disable('x-powered-by');
 app.use((req,res,next)=>{res.set('X-Content-Type-Options','nosniff');res.set('Referrer-Policy','no-referrer');if(req.path.startsWith('/api/'))res.set('Cache-Control','no-store');next()});
 app.use(express.json({limit:'32kb'}));
 return app;
}
export function finish(app){
 app.use('/api',(req,res)=>res.status(404).json({error:'Not found'}));
 app.use(express.static(path.resolve('dist')));
 app.use((err,req,res,next)=>{if(res.headersSent)return next(err);console.error(err.message);res.status(err.status===400?400:err.status===413?413:500).json({error:'Unable to process request'})});
 return app;
}
export function text(value,max,required=false){
 if(typeof(value??'')!=='string')throw Error('Expected text');
 const s=(value??'').trim();
 if(s.length>max||(required&&!s))throw Error('Invalid text length');
 return s;
}
export function date(value){
 if(typeof value!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(value)||isNaN(Date.parse(value))||new Date(value).toISOString().slice(0,10)!==value)throw Error('Invalid date');
 return value;
}
export function choice(value,options){if(!options.includes(value))throw Error('Invalid selection');return value}
export function validated(fn){return (req,res,next)=>{try{return fn(req,res,next)}catch(e){if(e.code)return next(e);return res.status(400).json({error:e.message})}}}
