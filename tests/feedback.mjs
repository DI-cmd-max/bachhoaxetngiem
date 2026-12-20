import assert from 'node:assert/strict';
import {mkdtemp,readFile,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {pathToFileURL,fileURLToPath} from 'node:url';
import {build} from 'esbuild';
import {PGlite} from '@electric-sql/pglite';
const root=fileURLToPath(new URL('..',import.meta.url)),dir=await mkdtemp(join(tmpdir(),'feedback-check-'));
const db=new PGlite(),original={...process.env};
globalThis.__feedbackFixture={db,viewer:null,fail:false};
const fixture=globalThis.__feedbackFixture;
Object.assign(process.env,{DATABASE_URL:'postgresql://fixture.invalid/lab',VERCEL:'1',NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY:'fixture-only',CLERK_SECRET_KEY:'fixture-only',CONTRIBUTION_MODERATOR_EMAIL:'owner@example.test'});
const mocks={
  'server-only':'',
  '@clerk/nextjs/server':'export async function currentUser(){return globalThis.__feedbackFixture.viewer;}',
  '@neondatabase/serverless':'export const neon = '+function(){
    const run=async(text,params)=>{const f=globalThis.__feedbackFixture;if(f.fail)throw new Error('simulated unavailable');return (await f.db.query(text,params)).rows;};
    return {
      query(text,params=[]){return {text,params,then(resolve,reject){return run(text,params).then(resolve,reject);}};},
      async transaction(queries){const db=globalThis.__feedbackFixture.db;await db.exec('BEGIN');try{const rows=[];for(const q of queries)rows.push(await run(q.text,q.params));await db.exec('COMMIT');return rows;}catch(error){await db.exec('ROLLBACK');throw error;}}
    };
  }.toString(),
};
try{
  await db.exec(await readFile(join(root,'db/migrations/002_feedback.sql'),'utf8'));
  await build({absWorkingDir:root,entryPoints:{feed:'app/api/feedback/route.ts',review:'app/api/feedback/[id]/route.ts'},outdir:dir,outExtension:{'.js':'.mjs'},bundle:true,format:'esm',platform:'node',logLevel:'silent',plugins:[{name:'fixtures',setup(builder){
    builder.onResolve({filter:/^(server-only|@clerk\/nextjs\/server|@neondatabase\/serverless)$/},args=>({path:args.path,namespace:'fixture'}));
    builder.onLoad({filter:/.*/,namespace:'fixture'},args=>({contents:mocks[args.path],loader:'js'}));
  }}]});
  const feed=await import(pathToFileURL(join(dir,'feed.mjs'))),review=await import(pathToFileURL(join(dir,'review.mjs')));
  const origin='https://lab.example.test';
  function request(data={},ip='198.51.100.1',requestOrigin=origin){
    return new Request(origin+'/api/feedback',{method:'POST',headers:{origin:requestOrigin,'content-type':'application/json','x-vercel-forwarded-for':ip},body:JSON.stringify({id:crypto.randomUUID(),kind:'tai-lieu',message:'Cần cập nhật nguồn tham khảo của văn bản này.',name:'',email:'',source:'/van-ban-bo-y-te#qd-5530-2015',website:'',...data})});
  }
  const list=(query='status=all')=>feed.GET(new Request(origin+'/api/feedback?'+query));
  const update=(id,status)=>review.PATCH(new Request(origin+'/api/feedback/'+id,{method:'PATCH',headers:{origin,'content-type':'application/json'},body:JSON.stringify({status})}),{params:Promise.resolve({id})});
  const viewer=(email,verified=true)=>{fixture.viewer=email?{id:'fixture-user',fullName:'Moderator',primaryEmailAddress:{emailAddress:email,verification:{status:verified?'verified':'unverified'}}}:null;};
  const id=crypto.randomUUID(),created=await feed.POST(request({id,email:'visitor@example.test'}));
  assert.equal(created.status,201,await created.clone().text());
  assert.equal((await created.json()).reference,'GY-'+id.slice(0,8).toUpperCase());
  assert.match(created.headers.get('cache-control'),/no-store/);
  assert.equal((await list()).status,403);
  const forged=new Request(origin+'/api/feedback',{headers:{'oai-authenticated-user-email':'owner@example.test','oai-authenticated-user-id':'owner'}});
  assert.equal((await feed.GET(forged)).status,403,'Sites identity headers cannot authenticate Vercel');
  assert.equal((await feed.POST(request({id,email:'visitor@example.test'}))).status,200);
  assert.equal(Number((await db.query('SELECT count(*) AS n FROM website_feedback')).rows[0].n),1,'retry is not inserted twice');
  console.log('PASS anonymous submission, durable SQL insert, receipt, retry deduplication, private inbox');
  assert.equal((await feed.POST(request({},'test','https://other.example.test'))).status,403);
  assert.equal((await feed.POST(request({message:'short'}))).status,400);
  assert.equal((await feed.POST(request({email:'invalid'}))).status,400);
  assert.equal((await feed.POST(request({source:'//evil.example.test'}))).status,400);
  assert.equal((await feed.POST(request({website:'spam.example.test'}))).status,400);
  assert.equal((await feed.POST(request({message:'x'.repeat(17000)}))).status,413);
  assert.equal((await update(id,'done')).status,403);
  viewer('visitor@example.test');assert.equal((await list()).status,403);
  viewer('owner@example.test',false);assert.equal((await list()).status,403);
  viewer('owner@example.test');
  const page=await (await list()).json();assert.equal(page.items[0].email,'visitor@example.test');assert.ok(!('sender_key' in page.items[0]));
  assert.equal((await update(id,'published')).status,400);
  assert.equal((await update(id,'in_progress')).status,200);
  assert.equal((await (await list('status=in_progress')).json()).items[0].status,'in_progress');
  assert.equal((await list('status=toString')).status,400);
  console.log('PASS origin, bounds, contact/source validation, honeypot, verified moderator and review status');
  for(let i=0;i<10;i++)assert.equal((await feed.POST(request({},'198.51.100.2'))).status,201);
  assert.equal((await feed.POST(request({},'198.51.100.2'))).status,429);
  assert.equal(Number((await db.query('SELECT count(*) AS n FROM website_feedback')).rows[0].n),11);
  const now=Date.now();
  for(let i=0;i<35;i++)await db.query("INSERT INTO website_feedback(id,sender_key,kind,message,created_at) VALUES($1,'pagination','khac','Nội dung kiểm tra phân trang đủ dài',$2)",[crypto.randomUUID(),now]);
  const first=await (await list()).json();assert.equal(first.items.length,30);assert.ok(first.next);
  const second=await (await list('status=all&before='+encodeURIComponent(first.next))).json();
  const ids=[...first.items,...second.items].map(row=>row.id);assert.equal(ids.length,46);assert.equal(new Set(ids).size,46);
  fixture.fail=true;assert.equal((await feed.POST(request({},'198.51.100.3'))).status,503);fixture.fail=false;
  console.log('PASS persistent rate limit, keyset pagination with tied timestamps, recoverable database failure');
  console.log('Feedback integration passed against PostgreSQL-compatible storage.');
}finally{
  await db.close();await rm(dir,{recursive:true,force:true});delete globalThis.__feedbackFixture;
  for(const key of Object.keys(process.env))if(!(key in original))delete process.env[key];Object.assign(process.env,original);
}
