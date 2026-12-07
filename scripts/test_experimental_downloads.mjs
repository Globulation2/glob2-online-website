import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile,mkdtemp,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {createHash, generateKeyPairSync, sign} from 'node:crypto';
import {syncExperimentalRelease} from './sync-experimental-release.mjs';
import {experimentalReleaseSchema} from '../src/data/downloads-schema.ts';
const key = generateKeyPairSync('ml-dsa-87');
const publicKeyPem = key.publicKey.export({type:'spki', format:'pem'});
const metadata=JSON.parse(await readFile('src/data/experimental-release.json','utf8'));
function fixture({draft=false,prerelease=true,corrupt=false,wrongDigest=false,wrongSha384=false,missingSha384=false,badSignature=false,unsigned=false,tag=metadata.tag,source=metadata.sourceCommit}={}) {
 const inventory={schemaVersion:1,tag,sourceCommit:metadata.sourceCommit,packages:metadata.packages.map(({filename,sha256,platform,architecture,format,minimumOs,dependencies})=>({filename,sha256,platform,architecture,format,minimumOs,...(dependencies?{dependencies}:{})})),sources:metadata.sources.map(({filename,sha256})=>({filename,sha256}))};
 const packageBytes = Buffer.from('experimental package fixture');
 const sha256 = createHash('sha256').update(packageBytes).digest('hex');
 const sha384 = createHash('sha384').update(packageBytes).digest('hex');
 for (const file of [...inventory.packages, ...inventory.sources]) Object.assign(file, {sha256, sha384});
 if (wrongSha384) inventory.packages[0].sha384 = 'c'.repeat(96);
 if (missingSha384) delete inventory.sources[0].sha384;
 if (wrongDigest) inventory.packages[0].sha256 = 'b'.repeat(64);
 const body=JSON.stringify(inventory);
 const signature = sign(null, Buffer.from(body), key.privateKey);
 if (badSignature) signature[0] ^= 1;
 const assets=[...metadata.packages,...metadata.sources].map(f=>({name:f.filename,size:packageBytes.length,digest:'sha256:'+sha256,state:'uploaded',browser_download_url:f.url}));
 assets.push({name:'package-inventory.json',size:Buffer.byteLength(body),digest:'sha256:'+createHash('sha256').update(body).digest('hex'),state:'uploaded',browser_download_url:'https://github.com/Globulation2/glob2/releases/download/'+metadata.tag+'/package-inventory.json'});
 if (!unsigned) assets.push({name:'package-inventory.json.sig',size:signature.length,state:'uploaded',browser_download_url:assets.at(-1).browser_download_url+'.sig'});
 return async url=>url.endsWith('/package-inventory.json.sig')?new Response(signature):url.includes('/git/ref/tags/')?Response.json({object:{type:'commit',sha:source}}):url.endsWith('/package-inventory.json')?new Response(corrupt?body+' ':body):url.includes('/releases/download/')?new Response(packageBytes):Response.json({draft,prerelease,tag_name:metadata.tag,html_url:metadata.releaseNotesUrl,assets});
}
test('public experimental import is idempotent and failures preserve selected downloads',async()=>{
 const directory=await mkdtemp(join(tmpdir(),'glob2-experimental-')); const filename=join(directory,'release.json');
 try {
  assert.equal(await syncExperimentalRelease(metadata.tag,{filename,publicKeyPem,fetcher:fixture()}),true);
  const original=await readFile(filename,'utf8');
  assert.equal(await syncExperimentalRelease(metadata.tag,{filename,publicKeyPem,fetcher:fixture()}),false);
  assert.equal(await syncExperimentalRelease(metadata.tag,{filename,publicKeyPem,fetcher:fixture({prerelease:false})}),false);
  for(const options of [{draft:true},{prerelease:null},{corrupt:true},{wrongDigest:true},{wrongSha384:true},{missingSha384:true},{badSignature:true},{unsigned:true},{tag:'v99.0'},{source:'a'.repeat(40)}]) {
   await assert.rejects(syncExperimentalRelease(metadata.tag,{filename,publicKeyPem,fetcher:fixture(options)}));
   assert.equal(await readFile(filename,'utf8'),original);
  }
 } finally {await rm(directory,{recursive:true,force:true});}
});
test('experimental schema permits a selected platform but rejects unsafe asset identities',()=>{
 const selected={...metadata,packages:[metadata.packages[0]]};
 assert.equal(experimentalReleaseSchema.parse(selected).packages.length,1);
 for(const mutate of [m=>m.packages[0].url='https://example.com/build.exe',m=>m.tag='v99.0',m=>m.packages.push(m.packages[0]),m=>m.sources[0].filename='../source.tar.gz']) {
  const changed=structuredClone(selected); mutate(changed); assert.equal(experimentalReleaseSchema.safeParse(changed).success,false);
 }
});
