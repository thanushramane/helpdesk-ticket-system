import {jsonStore} from './store.js';
import {makeUser} from './auth.js';
// Run only while server is stopped. Password comes from stdin, not command line.
const username=process.argv[2];let password='';
for await(const chunk of process.stdin)password+=chunk;
const u=makeUser(username,password.replace(/\r?\n$/,''),true);
const store=jsonStore(process.env.DATA_FILE||'data/store.json',{users:[],tickets:[]});
if(store.read().users.some(x=>x.username===u.username))throw Error('Username is taken');
store.change(s=>s.users.push(u));console.log('Support staff account created.');
