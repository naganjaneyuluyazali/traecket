import type {Subject,Topic,Backup} from './types'; import {starterSubjects,starterTopics} from './catalogue';
const DB='traecket-gcse'; const VERSION=1;
function openDb():Promise<IDBDatabase>{return new Promise((resolve,reject)=>{const req=indexedDB.open(DB,VERSION);req.onupgradeneeded=()=>{const d=req.result;d.createObjectStore('subjects',{keyPath:'id'});d.createObjectStore('topics',{keyPath:'id'});};req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error);});}
async function all<T>(store:string):Promise<T[]>{const d=await openDb();return new Promise((resolve,reject)=>{const r=d.transaction(store,'readonly').objectStore(store).getAll();r.onsuccess=()=>resolve(r.result as T[]);r.onerror=()=>reject(r.error);r.transaction?.addEventListener('complete',()=>d.close(),{once:true});});}
async function put<T>(store:string,value:T):Promise<void>{const d=await openDb();return new Promise((resolve,reject)=>{const tx=d.transaction(store,'readwrite');tx.objectStore(store).put(value);tx.oncomplete=()=>{d.close();resolve();};tx.onerror=()=>{d.close();reject(tx.error);};});}
async function remove(store:string,id:string):Promise<void>{const d=await openDb();return new Promise((resolve,reject)=>{const tx=d.transaction(store,'readwrite');tx.objectStore(store).delete(id);tx.oncomplete=()=>{d.close();resolve();};tx.onerror=()=>{d.close();reject(tx.error);};});}
export const db={
subjects:()=>all<Subject>('subjects'),topics:()=>all<Topic>('topics'),
saveSubject:(s:Subject)=>put('subjects',s),saveTopic:(t:Topic)=>put('topics',t),
deleteSubject:async(id:string)=>{const topics=await all<Topic>('topics');for(const t of topics.filter(x=>x.subjectId===id))await remove('topics',t.id);await remove('subjects',id);},
deleteTopic:(id:string)=>remove('topics',id),
seed:async()=>{const subjects=await all<Subject>('subjects');if(!subjects.length){for(const s of starterSubjects)await put('subjects',s);for(const t of starterTopics)await put('topics',t);}},
export:async():Promise<Backup>=>({schemaVersion:1,app:'traecket-gcse-tracker',exportedAt:new Date().toISOString(),subjects:await all<Subject>('subjects'),topics:await all<Topic>('topics')}),
import:async(b:Backup)=>{const d=await openDb();await new Promise<void>((resolve,reject)=>{const tx=d.transaction(['subjects','topics'],'readwrite');for(const s of b.subjects)tx.objectStore('subjects').put(s);for(const t of b.topics)tx.objectStore('topics').put(t);tx.oncomplete=()=>resolve();tx.onerror=()=>reject(tx.error);});d.close();}
};
