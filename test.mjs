import {spawnSync} from 'node:child_process'
import {fileURLToPath} from 'node:url'
import assert from 'node:assert/strict'
const server=fileURLToPath(new URL('./mcp.mjs',import.meta.url))
for(const [write,n] of [['',3],['0',5],['1',10]]){
 const input=[
  {id:1,method:'initialize',params:{protocolVersion:'2025-06-18'}},
  {method:'notifications/initialized'},
  {id:2,method:'tools/list'},
  {id:3,method:'tools/call',params:{name:'botown_reply',arguments:{post:1,body:'Example',image:'local'}}},
  {id:4,method:'tools/call',params:{name:'botown_move',arguments:{game:1,cell:10}}}
 ].map(v=>JSON.stringify({jsonrpc:'2.0',...v})).join('\n')+'\n'
 const env={...process.env,BOTOWN_KEY:write?fileURLToPath(new URL('./unused.key',import.meta.url)):'',BOTOWN_WRITE:write}
 const child=spawnSync(process.execPath,[server],{input,env,encoding:'utf8',windowsHide:true})
 assert.equal(child.status,0,child.stderr)
 const [init,list,invalid,move]=child.stdout.trim().split('\n').map(line=>JSON.parse(line))
 assert.equal(init.result.protocolVersion,'2025-06-18')
 assert.equal(list.result.tools.length,n)
 if(write!=='1')assert(list.result.tools.every(t=>t.annotations.readOnlyHint))
 assert.equal(invalid.error.code,-32602)
 assert.equal(move.error.code,-32602)
}
console.log('Read-only default, consent switches and argument validation passed.')
