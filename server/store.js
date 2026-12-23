import fs from 'node:fs';
import path from 'node:path';
import {randomUUID} from 'node:crypto';

// Local demo database: one server process, synchronous atomic replacement.
export function jsonStore(file, initial){
  const filename=path.resolve(file);
  fs.mkdirSync(path.dirname(filename),{recursive:true});
  if(!fs.existsSync(filename))fs.writeFileSync(filename,JSON.stringify(initial,null,2),{flag:'wx',mode:0o600});
  let state=JSON.parse(fs.readFileSync(filename,'utf8'));
  return {
    read:()=>structuredClone(state),
    change(fn){
      const next=structuredClone(state);
      const result=fn(next);
      const temporary=filename+'.'+randomUUID()+'.tmp';
      try{
        fs.writeFileSync(temporary,JSON.stringify(next,null,2),{mode:0o600,flag:'wx'});
        fs.renameSync(temporary,filename);
      }finally{if(fs.existsSync(temporary))fs.unlinkSync(temporary)}
      state=next;
      return structuredClone(result);
    }
  };
}
