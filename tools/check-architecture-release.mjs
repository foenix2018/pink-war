import {readFile} from 'node:fs/promises';
const m=JSON.parse(await readFile(new URL('../docs/campaign-architecture-review.json',import.meta.url),'utf8'));
const expected=[...Array.from({length:20},(_,i)=>i+1),'planque'];
const bad=expected.filter(n=>{const r=m.levels.find(x=>x.chapter===n);return !r||r.state!=='approved'||!r.reviewer||!r.evidence?.length;});
if(bad.length||m.unresolved.length){console.error('PRODUCTION BLOCKED: unreviewed levels',bad,'unresolved zones',m.unresolved);process.exitCode=1;}else console.log('Architecture review complete for all 20 levels and hideout.');
