import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { inflateSync } from 'node:zlib';
import { join } from 'node:path';
const hash = data => createHash('sha256').update(data).digest('hex');
export function applyGroupUXV5(outputDir, baseDir) {
  const out=join(outputDir,'index.html');
  const source=readFileSync(out);
  if(hash(source)!=='0cee53a64870a6c2a7c8de3e10d0fc86d3364bf66471c64f2d2dc1013a1dabe8') throw Error('TTH Group V5: baseline changed; review the new upstream build.');
  const folder=join(baseDir,'group-ux-v5');
  const files=readdirSync(folder).filter(f=>/^patch-\d\d\.b64$/.test(f)).sort();
  if(files.length!==10)throw Error('TTH Group V5: incomplete release parts.');
  const patch=inflateSync(Buffer.from(files.map(f=>readFileSync(join(folder,f),'utf8').trim()).join(''),'base64'));
  const i=source.lastIndexOf('</body>');
  if(i<0)throw Error('TTH Group V5: missing insertion point.');
  const published=Buffer.concat([source.subarray(0,i),patch,source.subarray(i)]);
  if(hash(published)!=='8b413d5e6c40db3db6b01ff815e76a782022142eb494c596fe8988785d9e82d4')throw Error('TTH Group V5: artwork failed integrity check.');
  writeFileSync(out,published);console.log('TTH Group V5 verified and applied.');
}
