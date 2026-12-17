const byId=id=>document.getElementById(id)
const money=n=>'₹'+n.toLocaleString('en-IN',{minimumFractionDigits:2,maximumFractionDigits:2})
const percent=(n,d=1)=>(n>0?'+':'')+n.toFixed(d)+'%'
const direction=n=>n>=0?'up':'down'
const label=d=>new Date(d+'T00:00:00Z').toLocaleDateString('en-US',{month:'short',day:'numeric',timeZone:'UTC'})
let selected=Market.stocks[0],months=3

function chart(id,rows){
  const host=byId(id),volume=id==='volume'
  const width=Math.max(240,host.clientWidth),height=host.clientHeight
  const left=volume?53:46,right=width-17,top=14,bottom=height-30
  const values=volume?rows.map(r=>r.volume):rows.flatMap(r=>[r.close,r.ma20,r.ma50])
  const step=volume?1000000:Math.max(1,Math.ceil((Math.max(...values)-Math.min(...values))/5))
  const min=volume?0:Math.floor(Math.min(...values)/step)*step
  const max=Math.ceil(Math.max(...values)/step)*step
  const x=i=>left+(i+.5)*(right-left)/rows.length
  const y=v=>bottom-(v-min)/(max-min)*(bottom-top)
  const line=key=>rows.map((r,i)=>(i?'L':'M')+x(i)+' '+y(r[key])).join(' ')
  let svg='<svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" font-size="11" fill="#696788">'
  for(let v=min;v<=max;v+=step){
    svg+=`<path d="M${left} ${y(v)}H${right}" stroke="#e4e2ef"/><text text-anchor="end" x="${left-7}" y="${y(v)+4}">${volume?v/1e6+'M':v.toLocaleString('en-US')}</text>`
  }
  const ticks=Math.max(2,Math.floor((right-left)/65))
  for(let t=0;t<=ticks;t++){
    const i=Math.round(t*(rows.length-1)/ticks)
    svg+=`<text x="${x(i)}" y="${height-8}" text-anchor="middle">${label(rows[i].date)}</text>`
  }
  if(volume){
    const w=.76*(right-left)/rows.length
    rows.forEach((r,i)=>{svg+=`<rect x="${x(i)-w/2}" width="${w}" y="${y(r.volume)}" height="${bottom-y(r.volume)}" rx="2" fill="${r.change>=0?'#09b981':'#cb1466'}"/>`})
  }else{
    svg+='<defs><linearGradient id="a" x2="0" y2="1"><stop stop-color="#2cd7e2" stop-opacity=".35"/><stop offset="1" stop-color="#2cd7e2" stop-opacity="0"/></linearGradient></defs>'
    svg+=`<path d="${line('close')} L${x(rows.length-1)} ${bottom} H${x(0)}Z" fill="url(#a)"/>`
    for(const [key,color] of [['ma20','#efa01c'],['ma50','#9056ff'],['close','#009db1']]){
      svg+=`<path d="${line(key)}" fill="none" stroke="${color}" stroke-width="2.5" stroke-dasharray="${key==='close'?'none':'6 5'}" stroke-linejoin="round"/>`
    }
  }
  host.innerHTML=svg+'<path class="guideLine" stroke="#736596" stroke-dasharray="3 3"/></svg><div class="tip" hidden></div>'
  const tip=host.querySelector('.tip'),guide=host.querySelector('.guideLine')
  host.tabIndex=0
  host.setAttribute('aria-label',selected.ticker+' '+id+' chart. Use arrow keys for daily values.')
  tip.setAttribute('aria-live','polite')
  let cursor=rows.length-1
  function show(i){
    cursor=Math.max(0,Math.min(rows.length-1,i))
    const r=rows[cursor]
    guide.setAttribute('d',`M${x(cursor)} ${top}V${bottom}`)
    tip.hidden=false
    tip.textContent=label(r.date)+'\n'+(volume?'Shares  '+r.volume.toLocaleString('en-US'):
      'Price  '+money(r.close)+'\n20-day  '+money(r.ma20)+'\n50-day  '+money(r.ma50))
    tip.style.left=Math.max(0,Math.min(width-tip.offsetWidth,x(cursor)+9))+'px'
  }
  host.onpointermove=host.onpointerdown=e=>show(Math.floor((e.clientX-host.getBoundingClientRect().left-left)*rows.length/(right-left)))
  host.onpointerleave=host.onblur=()=>{tip.hidden=true;guide.removeAttribute('d')}
  host.onfocus=()=>show(cursor)
  host.onkeydown=e=>{
    if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();show(cursor+(e.key==='ArrowLeft'?-1:1))}
    if(e.key==='Escape')host.onblur()
  }
}
function selector(parent,items,format){
  for(const item of items){
    const button=document.createElement('button')
    button.textContent=format(item)
    button.onclick=()=>{if(parent==='tickers')selected=item;else months=item;render()}
    byId(parent).append(button)
  }
}
selector('tickers',Market.stocks,s=>s.icon+' '+s.ticker)
selector('ranges',[1,3,6],n=>n+'M')
const descriptions={
  Bullish:['🚀','The price is above both rolling averages.'],
  Bearish:['🐻','The price is below both rolling averages.'],
  Sideways:['😐','The price sits between the two averages or touches one of them.']
}
function render(){
  const {rows,last,high,low,volume,signal,swing,risk}=Market.summarize(selected,months)
  Array.from(byId('tickers').children).forEach((b,i)=>b.setAttribute('aria-pressed',Market.stocks[i]===selected))
  Array.from(byId('ranges').children).forEach((b,i)=>b.setAttribute('aria-pressed',[1,3,6][i]===months))
  byId('quote').innerHTML=`<div class="label">${selected.icon} ${selected.ticker} · ${selected.sector}</div><div class="big">${money(last.close)}</div><span class="change ${direction(last.change)}">${last.change>=0?'▲':'▼'} ${percent(last.change,2)} today</span>`
  byId('signal').innerHTML=`<div class="label">Current vibe</div><div class="value">${descriptions[signal][0]} ${signal}</div><p>${descriptions[signal][1]}</p>`
  byId('stats').innerHTML=[['Highest',money(high),'Peak close in this period'],['Lowest',money(low),'Lowest close in this period'],['Avg volume',(volume/1e6).toFixed(1)+'M','Shares traded per day'],['Risk meter',risk+' '+(risk==='Low'?'😊':risk==='Medium'?'😐':'⚠️'),'Daily volatility '+swing.toFixed(2)+'%']].map(([name,value,detail],i)=>`<article><div class="label">${name}</div><div class="value">${value}</div><p>${detail}</p>${i===3?'<div class="meter"><i style="left:'+Math.min(98,swing/3*100)+'%"></i></div>':''}</article>`).join('')
  chart('price',rows);chart('volume',rows)
}
const ranked=Market.stocks.slice().sort((a,b)=>b.rows.at(-1).change-a.rows.at(-1).change)
const peak=Math.max(...ranked.map(s=>Math.abs(s.rows.at(-1).change)))
for(const stock of ranked){
  const n=stock.rows.at(-1).change,w=50*Math.abs(n)/peak
  const button=document.createElement('button')
  button.className='leader'
  button.innerHTML=`<span>${stock.icon} ${stock.ticker}</span><span class="track"><i class="${direction(n)}" style="width:${w}%;left:${n>=0?50:50-w}%"></i></span><strong class="${direction(n)}">${percent(n)}</strong>`
  button.onclick=()=>{selected=stock;render();byId('quote').scrollIntoView({block:'nearest'})}
  byId('leaders').append(button)
}
let offset=0
const segments=Object.entries({Energy:'#09b981',IT:'#7839ed',Banking:'#099ec1',FMCG:'#d79209'}).map(([name,color])=>{
  const count=Market.stocks.filter(s=>s.sector===name).length,start=offset
  offset+=100*count/Market.stocks.length
  byId('sectors').innerHTML+=`<span><i style="--c:${color}"></i>${name} · ${count}</span>`
  return color+' '+start+'% '+offset+'%'
})
byId('ring').style.background='conic-gradient('+segments.join(',')+')'
byId('export').onclick=()=>{
  const a=document.createElement('a')
  a.href=URL.createObjectURL(new Blob([Market.csv(selected,months)],{type:'text/csv'}))
  a.download=selected.ticker+'-'+months+'M-sample.csv'
  a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1500)
}
window.addEventListener('resize',render)
render()
