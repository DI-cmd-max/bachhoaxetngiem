import assert from 'node:assert/strict';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { build } from 'esbuild';

const temp = await mkdtemp(join(tmpdir(), 'sigma-planning-'));
const near = (actual, expected, tolerance = 2e-6) => assert.ok(Math.abs(actual-expected) < tolerance, `${actual} != ${expected}`);
try {
  await build({ entryPoints:['lib/sigma-planning.ts','lib/qc.ts'], outdir:temp, bundle:true, platform:'node', format:'esm', outExtension:{'.js':'.mjs'} });
  const { normalCdf, normalizedSigmaPoint, singleRuleRejection } = await import(pathToFileURL(join(temp,'sigma-planning.mjs')));
  const { sigmaScore } = await import(pathToFileURL(join(temp,'qc.mjs')));
  // Independent normal-distribution reference values (standard tables / erf).
  near(normalCdf(0), 0.5);
  near(normalCdf(1.96), 0.9750021048517795);
  near(normalCdf(-3), 0.0013498980316301);
  near(singleRuleRejection(3,1,0), 0.0026997960632602);
  near(singleRuleRejection(2,2,0), 0.08893025377807862);
  near(singleRuleRejection(3,2,0), 0.0053923032277372);
  near(singleRuleRejection(3,1,3), 0.5000000009865877);
  near(singleRuleRejection(3,2,3), 0.7500000009865877);
  near(singleRuleRejection(2,4,0), 0.16995191851912367);
  assert.ok(singleRuleRejection(3,4,2) > singleRuleRejection(3,2,2));
  near(singleRuleRejection(3,2,-2), singleRuleRejection(3,2,2));
  assert.deepEqual(normalizedSigmaPoint(10,-1,2), {x:20,y:10});
  near(sigmaScore(10,-1,2), 4.5);
  for (const sigma of [2,3,4,5,6]) {
    const p=normalizedSigmaPoint(10,1,9/sigma);
    near(p.y,100-sigma*p.x);
  }
  near(sigmaScore(10,12,2), -1);
  assert.equal(normalizedSigmaPoint(0,1,2), null);
  assert.equal(normalizedSigmaPoint(10,1,0), null);
  assert.equal(normalizedSigmaPoint(1e-308,1,1e308), null);
  for (const args of [[0,1,2],[10,1,0],[10,Infinity,2],[1e308,0,1e-308]]) assert.throws(()=>sigmaScore(...args));
  for (const args of [[3,0,1],[3,1.5,1],[0,2,1],[3,2,NaN]]) assert.throws(()=>singleRuleRejection(...args));
  console.log('PASS: Gaussian reference probabilities, N/shift effects, normalized Sigma boundaries, signed bias and invalid inputs.');
} finally {
  await rm(temp, {recursive:true,force:true});
}
