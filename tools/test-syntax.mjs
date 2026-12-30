// Some browser-only modules are absent from the Node navigation harness.
// Parse all project modules before spending time building or loading a GLB.
import {execFileSync} from 'node:child_process';
import {readdirSync} from 'node:fs';
import {fileURLToPath} from 'node:url';

let count=0;
for(const folder of [new URL('../',import.meta.url),new URL('./',import.meta.url)]) {
  for(const name of readdirSync(folder).filter(v=>/\.m?js$/.test(v))) {
    execFileSync(process.execPath,['--check',fileURLToPath(new URL(name,folder))],{stdio:'inherit'});
    count++;
  }
}
console.log('Parsed '+count+' JavaScript modules.');
