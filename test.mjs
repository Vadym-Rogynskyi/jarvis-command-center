import fs from 'node:fs'
import assert from 'node:assert/strict'
const read = file => fs.readFileSync(new URL(file, import.meta.url), 'utf8')
const scripts = Array.from(read('index.html').matchAll(/<script src="\.\/(.*?)"/g), match=>read(match[1])).join('\n')
new Function(scripts)
const app=scripts.slice(0,scripts.indexOf("document.addEventListener('click'"))
const api=new Function('matchMedia',app+`;return {asof,metrics,home,markets,radar,system,memory,schedule,feeds,accept,prices,agenda,dates,VERIFIED,setPage:p=>page=p}`)(()=>({matches:false}))
assert.equal(Object.keys(api.prices).length,11)
assert.equal(api.dates.length,110)
assert.equal(api.dates.at(-1),api.asof)
if(api.asof==='2026-12-24'){
 assert.equal(api.metrics('NVDA').Volatility.toFixed(2),'69.50')
 assert.equal(api.metrics('NVDA').Drawdown.toFixed(2),'9.47')
}
for(const view of ['home','markets','radar','memory','schedule','system','feeds']){
 assert.doesNotMatch(api[view](),/NaN|undefined/)
}
api.setPage('Research')
assert.match(api.feeds(), /Attention Is All You Need/)
assert.equal(api.accept({}),false)
let bad=structuredClone(api.VERIFIED)
bad.NVDA.dates.pop()
assert.equal(api.accept(bad),false)
console.log('Passed view, history and risk tests')
