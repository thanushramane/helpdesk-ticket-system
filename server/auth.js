import {randomBytes,scryptSync,timingSafeEqual} from 'node:crypto';
import {randomUUID} from 'node:crypto';
export function credentials(username,password){
 if(typeof username!=='string'||!/^[a-zA-Z0-9_.-]{3,30}$/.test(username))throw Error('Use 3–30 letters, numbers, dots, underscores or hyphens');
 if(typeof password!=='string'||password.length<12||password.length>128)throw Error('Password must be 12–128 characters');
 return {username:username.toLowerCase(),password};
}
export function makeUser(username,password,staff=false){
 const c=credentials(username,password);const salt=randomBytes(16).toString('hex');
 return {id:randomUUID(),username:c.username,staff,salt,hash:scryptSync(c.password,salt,64).toString('hex')};
}
export function verify(user,password){if(!user||typeof password!=='string'||password.length>128)return false;return timingSafeEqual(scryptSync(password,user.salt,64),Buffer.from(user.hash,'hex'))}
export const publicUser=u=>({id:u.id,username:u.username,staff:u.staff});
