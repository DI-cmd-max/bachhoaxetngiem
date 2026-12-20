import assert from 'node:assert/strict';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { build } from 'esbuild';
import { PGlite } from '@electric-sql/pglite';

const root = fileURLToPath(new URL('..', import.meta.url));
const temporary = await mkdtemp(join(tmpdir(), 'lab-contributions-'));
const db = new PGlite();
const originalEnv = { ...process.env };
const fixture = { db, viewer: null, images: new Map(), failInsert: false };
globalThis.__labContributionFixture = fixture;
Object.assign(process.env, {
  NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY: 'test-fixture-only', CLERK_SECRET_KEY: 'test-fixture-only',
  DATABASE_URL: 'postgresql://fixture.invalid/test', BLOB_READ_WRITE_TOKEN: 'test-fixture-only',
  CONTRIBUTION_MODERATOR_EMAIL: 'moderator@example.test',
});

const mocks = {
  'server-only': '',
  '@clerk/nextjs/server': 'export async function currentUser(){return globalThis.__labContributionFixture.viewer;}',
  '@neondatabase/serverless': `export function neon(){return {query:async(text,params)=>{
    const fixture=globalThis.__labContributionFixture;
    if(fixture.failInsert && text.startsWith('INSERT')) throw new Error('simulated database failure');
    return (await fixture.db.query(text,params)).rows;
  }}}`,
  '@vercel/blob': `
    export async function put(key,bytes,options){
      if(options.access!=='private') throw new Error('Uploads must be private');
      const url='https://storage.example.test/'+key;
      globalThis.__labContributionFixture.images.set(url,new Uint8Array(bytes));return {url};
    }
    export async function get(key,options){
      if(options.access!=='private') throw new Error('Reads must use private access');
      const bytes=globalThis.__labContributionFixture.images.get(key);
      return bytes?{statusCode:200,stream:new Blob([bytes]).stream()}:null;
    }
    export async function del(key){globalThis.__labContributionFixture.images.delete(key);}
  `,
};

function setViewer(id, email = `${id}@example.test`, verified = true) {
  fixture.viewer = id ? { id, fullName: id, primaryEmailAddress: { emailAddress: email, verification: { status: verified ? 'verified' : 'unverified' } } } : null;
}
const origin = 'https://lab.example.test';
function submission(overrides = {}) {
  const form = new FormData();
  const values = { title: 'Ảnh máy trong phòng xét nghiệm', authorName: 'Người đóng góp', body: 'Chia sẻ hình ảnh và kiến thức xét nghiệm.', category: 'Thiết bị', rights: 'yes', ...overrides };
  for (const [key,value] of Object.entries(values)) {
    if (value instanceof Blob) form.set(key,value,'photo.png');
    else if (value !== null) form.set(key,String(value));
  }
  return new Request(`${origin}/api/contributions`, { method: 'POST', headers: { origin }, body: form });
}

try {
  await db.exec(await readFile(join(root,'db/migrations/001_contributions.sql'),'utf8'));
  await db.exec(await readFile(join(root,'db/migrations/003_contribution_types.sql'),'utf8'));
  await build({
    absWorkingDir: root, entryPoints: { feed: 'app/api/contributions/route.ts', review: 'app/api/contributions/[id]/route.ts', image: 'app/api/contributions/[id]/image/route.ts' },
    outdir: temporary, outExtension: { '.js': '.mjs' }, bundle: true, platform: 'node', format: 'esm', logLevel: 'silent',
    plugins: [{ name: 'isolated-service-fixtures', setup(builder) {
      builder.onResolve({filter:/^(server-only|@clerk\/nextjs\/server|@neondatabase\/serverless|@vercel\/blob)$/}, args => ({path:args.path,namespace:'fixture'}));
      builder.onLoad({filter:/.*/,namespace:'fixture'},args=>({contents:mocks[args.path],loader:'js'}));
    }}],
  });
  const feed = await import(pathToFileURL(join(temporary,'feed.mjs')));
  const review = await import(pathToFileURL(join(temporary,'review.mjs')));
  const image = await import(pathToFileURL(join(temporary,'image.mjs')));
  const list = (scope='published',suffix='') => feed.GET(new Request(`${origin}/api/contributions?scope=${scope}${suffix}`));
  const photo = id => image.GET(new Request(`${origin}/api/contributions/${id}/image`),{params:Promise.resolve({id})});
  const decide = (id,status,note='') => review.PATCH(new Request(`${origin}/api/contributions/${id}`, {method:'PATCH',headers:{origin,'content-type':'application/json'},body:JSON.stringify({status,note})}), {params:Promise.resolve({id})});

  assert.deepEqual((await (await list()).json()).items,[]);
  const spoofed = submission();
  spoofed.headers.set('oai-authenticated-user-id','owner');
  spoofed.headers.set('oai-authenticated-user-email','moderator@example.test');
  assert.equal((await feed.POST(spoofed)).status,401,'Sites headers must never grant access');
  const proxied = new Request('http://localhost:4174/api/contributions',{method:'POST',headers:{host:'lab.example.test','x-forwarded-proto':'https',origin}});
  assert.equal((await feed.POST(proxied)).status,401,'valid proxy origin reaches authentication');
  const forwardedSpoof = new Request('http://localhost:4174/api/contributions',{method:'POST',headers:{host:'lab.example.test','x-forwarded-host':'other.example.test','x-forwarded-proto':'https',origin:'https://other.example.test'}});
  assert.equal((await feed.POST(forwardedSpoof)).status,403,'forwarded host cannot replace the target host');
  assert.equal((await list('mine')).status,401);
  assert.equal((await list('review')).status,403);
  setViewer('unverified','moderator@example.test',false);
  assert.equal((await feed.POST(submission())).status,401);
  console.log('PASS anonymous access, forged identity headers, verified-email requirement');

  setViewer('alice');
  const crossOrigin = submission(); crossOrigin.headers.set('origin','https://other.example.test');
  assert.equal((await feed.POST(crossOrigin)).status,403);
  const png = await readFile(join(root,'public/images/instruments/au680.png'));
  assert.equal((await feed.POST(submission({image:new Blob([png],{type:'image/jpeg'})}))).status,400);
  assert.equal((await feed.POST(submission({image:new Blob([new Uint8Array(4*1024*1024+1)],{type:'image/png'})}))).status,413);
  assert.equal((await feed.POST(submission({rights:'no'}))).status,400);
  assert.equal((await feed.POST(submission({contentType:'image'}))).status,400);
  assert.equal((await feed.POST(submission({contentType:'article',body:'short',image:new Blob([png],{type:'image/png'})}))).status,400);
  const created = await feed.POST(submission({instrumentId:'au680',image:new Blob([png],{type:'image/png'})}));
  assert.equal(created.status,201,await created.clone().text());
  const {id} = await created.json();
  assert.equal((await (await list('mine')).json()).items[0].status,'pending');
  assert.equal((await (await list()).json()).items.length,0);
  assert.deepEqual(new Uint8Array(await (await photo(id)).arrayBuffer()),new Uint8Array(png));
  setViewer('bob'); assert.equal((await photo(id)).status,404); assert.equal((await decide(id,'approved')).status,403);
  setViewer(null); assert.equal((await photo(id)).status,404);
  console.log('PASS image validation, upload, private pending image, ownership and review protection');

  setViewer('moderator','moderator@example.test');
  assert.equal((await (await list('review')).json()).items[0].id,id);
  assert.equal((await decide(id,'approved')).status,200);
  assert.equal((await decide(id,'rejected')).status,409);
  setViewer(null);
  const published = await (await list('photos')).json();
  assert.equal(published.items[0].instrumentId,'au680');
  assert.equal(published.items[0].imageUrl,`/api/contributions/${id}/image`);
  assert.ok(!JSON.stringify(published).includes('storage.example.test'));
  assert.equal((await photo(id)).status,200);
  assert.equal((await (await list('published','&type=image')).json()).items[0].contentType,'image');
  assert.equal((await (await list('published','&type=article')).json()).items.length,0);
  console.log('PASS moderator approval, concurrent re-review prevention, approved photo publication');

  setViewer('alice');
  const rejected = await (await feed.POST(submission())).json();
  setViewer('moderator','moderator@example.test');
  assert.equal((await decide(rejected.id,'rejected','Vui lòng bổ sung nguồn.')).status,200);
  setViewer('alice');
  const own = (await (await list('mine')).json()).items.find(item=>item.id===rejected.id);
  assert.equal(own.status,'rejected'); assert.equal(own.reviewNote,'Vui lòng bổ sung nguồn.');
  assert.equal((await (await list()).json()).items.length,1);
  const countBefore = fixture.images.size;
  fixture.failInsert = true;
  assert.equal((await feed.POST(submission({image:new Blob([png],{type:'image/png'})}))).status,503);
  fixture.failInsert = false;
  assert.equal(fixture.images.size,countBefore,'failed database insert must remove uploaded image');
  console.log('PASS rejection feedback and image cleanup after database failure');

  await db.query("INSERT INTO contributions(id,author_id,author_name,title,body,category,created_at) SELECT 'quota-'||n,'limited','Test user','Test title','Body text','Khác',$1 FROM generate_series(1,20) n",[Date.now()]);
  setViewer('limited');
  assert.equal((await feed.POST(submission())).status,429);
  await db.query("INSERT INTO contributions(id,author_id,author_name,title,body,category,status,created_at) SELECT 'page-'||n,'page','Test user','Test title','Body text','Khác','approved',$1::bigint+n FROM generate_series(1,51) n",[Date.now()]);
  await db.query("UPDATE contributions SET created_at=$1 WHERE id LIKE 'page-%'",[Date.now()]);
  setViewer(null);
  const first = await (await list()).json(); assert.equal(first.items.length,50); assert.ok(first.next);
  const second = await (await list('published',`&before=${first.next}`)).json();
  const ids = [...first.items,...second.items].map(item=>item.id);
  assert.equal(new Set(ids).size,52); assert.equal(ids.length,52);
  console.log('PASS submission limit and pagination against PostgreSQL');
  console.log('Contribution integration checks passed. Live provider verification still required on Vercel Preview.');
} finally {
  await db.close();
  await rm(temporary,{recursive:true,force:true});
  delete globalThis.__labContributionFixture;
  for (const key of Object.keys(process.env)) if (!(key in originalEnv)) delete process.env[key];
  Object.assign(process.env,originalEnv);
}
