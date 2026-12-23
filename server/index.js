import {createApp} from './app.js';
const host=process.env.HOST||'127.0.0.1',port=Number(process.env.PORT)||3001;
createApp(process.env.DATA_FILE||'data/store.json').listen(port,host,()=>console.log('HelpDesk Pro at http://'+host+':'+port));
