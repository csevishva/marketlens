const test=require('node:test')
const assert=require('node:assert/strict')
const Market=require('../analytics.js')
test('20 and 50 day moving averages use only available observations',()=>{
 const rows=Market.enrich(Array.from({length:51},(_,i)=>({close:i+1})))
 assert.equal(rows[18].ma20,null)
 assert.equal(rows[19].ma20,10.5)
 assert.equal(rows[49].ma50,25.5)
 assert.equal(rows[50].ma50,26.5)
})
test('trend boundaries',()=>{
 for(const [close,expected] of [[10,'Bearish'],[12,'Sideways'],[14,'Sideways'],[16,'Bullish']]){
  assert.equal(Market.signal({close,ma20:12,ma50:14}),expected)
 }
})
test('all 24 selections have complete CSV exports and valid summary metrics',()=>{
 assert.equal(Market.stocks.length,8)
 for(const s of Market.stocks)for(const n of [1,3,6]){
  const m=Market.summarize(s,n)
  assert.equal(m.rows.length,21*n)
  assert.equal(Market.csv(s,n).split('\r\n').length,21*n+1)
  assert.ok(m.volume>0&&m.swing>0)
  assert.ok(m.rows.every(r=>r.close<=m.high&&r.close>=m.low&&r.ma50>0))
  assert.equal(m.last.date,'2026-12-11')
 }
})
test('dashboard event handlers and SVG markup with simulated DOM',()=>{
 const element=()=>({children:[],style:{},clientWidth:350,clientHeight:230,innerHTML:'',
   append(child){this.children.push(child)},setAttribute(k,v){this[k]=v},querySelector:()=>element(),scrollIntoView(){}})
 const els={}
 global.document={createElement:element,getElementById:id=>els[id]??=element()}
 global.Market=Market
 global.window={addEventListener(){}}
 require('../dashboard.js')
 assert.equal(els.leaders.children.length,8)
 for(const ticker of els.tickers.children)for(const period of els.ranges.children){
  ticker.onclick();period.onclick()
  assert.ok(els.quote.innerHTML.includes(ticker.textContent.split(' ').at(-1)))
  assert.equal(period['aria-pressed'],true)
  assert.equal(els.volume.innerHTML.match(/<rect /g).length,parseInt(period.textContent)*21)
  assert.doesNotMatch(els.price.innerHTML,/NaN|undefined|Infinity/)
 }
 els.leaders.children[0].onclick()
 assert.match(els.quote.innerHTML,/SBIN/)
})
