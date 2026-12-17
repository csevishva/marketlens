// Synthetic examples, not quotes. The final percentage changes mirror the demo.
const Market = (() => {
  const stocks = [
    ['RELIANCE','Energy','⚡',3205.80,-0.2],
    ['TCS','IT','💻',4200.69,-1.26],
    ['INFY','IT','🖥️',1912.36,-1.34],
    ['HDFCBANK','Banking','🏦',1720.30,1.28],
    ['ICICIBANK','Banking','🏦',1254.61,-0.16],
    ['SBIN','Banking','🏦',722.13,1.40],
    ['ITC','FMCG','🌿',512.84,-0.10],
    ['WIPRO','IT','💻',307.23,0.42]
  ].map(([ticker,sector,icon,last,change],index) => {
    let seed = 8123 + index
    const random = () => ((seed = (Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
    const rows = []
    const date = new Date('2026-12-11T00:00:00Z')
    let price = last
    while(rows.length < 190){
      if(date.getUTCDay() !== 0 && date.getUTCDay() !== 6){
        rows.push({date:date.toISOString().slice(0,10),close:+price.toFixed(2),
          volume:Math.round(1600000+random()*4300000)})
        price = rows.length===1 ? last/(1+change/100) : price*(1+(random()-.5)*.028)
      }
      date.setUTCDate(date.getUTCDate()-1)
    }
    return {ticker,sector,icon,rows:enrich(rows.reverse())}
  })
  function enrich(rows){
    return rows.map((r,i)=>{
      const ma = n => i+1<n ? null : rows.slice(i+1-n,i+1).reduce((s,d)=>s+d.close,0)/n
      return {...r,ma20:ma(20),ma50:ma(50),change:i?100*(r.close/rows[i-1].close-1):null}
    })
  }
  function signal({close,ma20,ma50}){
    if(ma20===null || ma50===null) return 'Unavailable'
    if(close>Math.max(ma20,ma50))return 'Bullish'
    if(close<Math.min(ma20,ma50))return 'Bearish'
    return 'Sideways'
  }
  function summarize(stock,months){
    const rows=stock.rows.slice(-21*months)
    const last=rows.at(-1)
    const prices=rows.map(r=>r.close)
    const mean=key=>rows.reduce((s,r)=>s+r[key],0)/rows.length
    const avg=mean('change')
    const swing=Math.sqrt(rows.reduce((s,r)=>s+(r.change-avg)**2,0)/rows.length)
    return {rows,last,high:Math.max(...prices),low:Math.min(...prices),volume:mean('volume'),
      signal:signal(last),swing,risk:swing<1?'Low':swing<2?'Medium':'High'}
  }
  function csv(stock,months){
    const {rows}=summarize(stock,months)
    return ['ticker,date,close_inr,volume,ma20,ma50,daily_change_pct',
      ...rows.map(r=>[stock.ticker,r.date,r.close.toFixed(2),r.volume,r.ma20.toFixed(2),
        r.ma50.toFixed(2),r.change.toFixed(4)].join(','))].join('\r\n')
  }
  return {stocks,enrich,signal,summarize,csv}
})()
if(typeof module!=='undefined')module.exports=Market
