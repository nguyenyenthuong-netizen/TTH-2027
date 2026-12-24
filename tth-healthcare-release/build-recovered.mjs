import {execFileSync} from 'node:child_process';
import {cpSync,readFileSync,renameSync,writeFileSync} from 'node:fs';
import {dirname,join} from 'node:path';
import {fileURLToPath} from 'node:url';
const base=dirname(fileURLToPath(import.meta.url)),out=join(base,'public');
execFileSync(process.execPath,[join(base,'build-navigation.mjs'),out],{stdio:'inherit'});
renameSync(join(out,'index.html'),join(out,'__tth_base.html'));
cpSync(join(base,'recovered'),out,{recursive:true});
const html=readFileSync(join(out,'__tth_base.html'),'utf8');
if(!html.includes('id="tth-healthcare-shell"'))throw Error('Missing shell');
if(!html.includes('id="pagesData"'))throw Error('Missing pages data');
// Wrapper expects absolute same-origin paths. No external deployment dependency.
writeFileSync(join(out,'__tth_base.html'),html.replace('</head>','<meta name="robots" content="noindex,nofollow"></head>'));
console.log('PASS: self-contained recovery and source assets');
