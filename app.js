
const icons={Markets:'M3 19h18M5 15l5-6 4 3 6-8M15 4h5v5',Schedule:'M4 5h16v16H4zM4 10h16M8 3v4m8-4v4M8 15h3m2 0h3',Radar:'M21 12a9 9 0 1 1-9-9m5 9a5 5 0 1 1-5-5m0 5 9-9',Memory:'M6 6l11 4-7 8-4-12M6 3a3 3 0 1 0 .1 0M17 7a3 3 0 1 0 .1 0M10 15a3 3 0 1 0 .1 0',Research:'M3 4q5-1 9 2 4-3 9-2v15q-5-1-9 2-4-3-9-2zM12 6v15',Signals:'M2 12h5l3-9 4 18 3-9h5',Mic:'M9 6a3 3 0 0 1 6 0v6a3 3 0 0 1-6 0zM5 11a7 7 0 1 0 14 0M12 18v4',Voice:'M3 9v6m4-10v14m5-17v20m5-16v12m4-9v6',Refresh:'M20 9a8.5 8.5 0 1 0 0 7M20 3v6h-6'}
const icon=k=>`<svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${icons[k]}"/></svg>`
const pages=['Core','Markets','Radar','Memory','Schedule','Signals','Research','System'],syms=Object.keys(VERIFIED)
const names=['Apple','Microsoft','NVIDIA','Amazon','Alphabet','Meta','JPMorgan Chase','Exxon Mobil','Walmart','Johnson & Johnson','Caterpillar'],nameOf=k=>names[syms.indexOf(k)],sectors=['Technology','Technology','Technology','Discretionary','Communication','Communication','Financials','Energy','Staples','Health care','Industrials']
const nyse='https://www.nyse.com/trade/hours-calendars',bls='https://www.bls.gov/schedule/2027/01_sched_list.htm',fed='https://www.federalreserve.gov/monetarypolicy/fomccalendars.htm'
const bulletins=[
 ['Prices','Dec 10, 2026','US consumer prices fell 0.1% in November','The seasonally adjusted monthly decline included an 8.6% drop in gasoline prices. CPI-U rose 3.7% over the year before seasonal adjustment.','https://www.bls.gov/news.release/archives/cpi_12102026.htm','BLS'],
 ['Monetary policy','Dec 9, 2026','Fed raises its target range to 4.00–4.25%','The December decision lifted the federal funds target range by 0.25 percentage points.','https://www.federalreserve.gov/newsevents/pressreleases/monetary20261209a.htm','Federal Reserve'],
 ['Employment','Dec 4, 2026','US unemployment rate at 4.0%','Total nonfarm payrolls changed little in November, falling by 6,000 jobs.','https://www.bls.gov/news.release/archives/empsit_12042026.htm','BLS']]
const papers=[
 ['AI','2017','Attention Is All You Need','The Transformer models relationships between tokens using attention without recurrence or convolution.','https://arxiv.org/abs/1706.03762','Vaswani et al.'],
 ['AI','2020','Retrieval-Augmented Generation for Knowledge-Intensive NLP Tasks','This method combines a generative model with a searchable document index to bring external evidence into question answering.','https://arxiv.org/abs/2005.11401','Lewis et al.'],
 ['Forecasting','2022','A Time Series is Worth 64 Words','PatchTST breaks time series into short segments and processes each channel separately. The paper evaluates long-horizon forecasting across several datasets.','https://arxiv.org/abs/2211.14730','Nie et al.']]
const sched=[['2027-01-01','','New Year’s Day · NYSE closed','NYSE',nyse],['2027-01-05','10:00','US job openings · November','BLS',bls],['2027-01-08','08:30','US employment · December','BLS',bls],['2027-01-13','08:30','US consumer prices · December','BLS',bls],['2027-01-14','08:30','US producer prices · December','BLS',bls],['2027-01-26','','FOMC meeting · Jan 26–27','Federal Reserve',fed]]
const esc=x=>String(x??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]))
const link=(url,label)=>/^https:\/\//.test(url)?`<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(label)}</a>`:''
const get=(key,d)=>{try{return JSON.parse(localStorage.getItem('jarvis-command-v1-'+key))??d}catch{return d}}
const put=(key,d)=>{try{localStorage.setItem('jarvis-command-v1-'+key,JSON.stringify(d))}catch{toast('Browser storage unavailable. Changes will last for this session.')}} 
const zone='America/New_York',et=(d,o)=>d.toLocaleString('en-US',{timeZone:zone,...o}),clock=(d=new Date())=>et(d,{hour:'2-digit',minute:'2-digit',hourCycle:'h23'}),date=(d=new Date())=>d.toLocaleDateString('sv-SE',{timeZone:zone}),short=d=>new Date(d+'T12:00:00Z').toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric',timeZone:'UTC'})
const fmt=x=>x.toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2}),pct=x=>(x>0?'+':'')+x.toFixed(2)+'%',tone=x=>x<0?'down':x>0?'up':'',delta=(v,n=1)=>100*(v.at(-1)/v.at(-1-n)-1)
let page='Core',stock='NVDA',period=20,mode='Stocks',risk='Volatility',feed='Economy',saved=get('notes',[]),events=get('events',[]),mem=0,cluster=0,w=get('weather',null),stories=get('stories',[]),prices={},dates=[],asof='2026-12-24',busy=false,health={},timer,newsTime=get('newsTime',0)
move=get('motion',!matchMedia('(prefers-reduced-motion: reduce)').matches)
function accept(a){
 if(!a||!a.AAPL||!syms.every(k=>a[k]?.s===k&&a[k].dates?.length===110&&a[k].dates.join()===a.AAPL.dates.join()&&a[k].v.length===110&&a[k].v.every(x=>Number.isFinite(x)&&x>0)))return false
 const d=a.AAPL.dates
 if(d.some(x=>!/^\d{4}-\d{2}-\d{2}$/.test(x))||d.at(-1)<asof||d.at(-1)>date()||d.some((x,i)=>i&&x<=d[i-1]))return false
 dates=d;asof=d.at(-1);prices=Object.fromEntries(syms.map(k=>[k,a[k].v]));return true
}
accept(VERIFIED)
accept(get('quotes',null))
const change=k=>delta(prices[k]),rank=()=>syms.slice().sort((x,y)=>change(y)-change(x))
function toast(t){clearTimeout(timer);$('#toast').textContent=t;$('#toast').style.display='block';timer=setTimeout(()=>$('#toast').style.display='none',3600)}
function show(t,body){$('#dialogTitle').textContent=t;$('dialog section').innerHTML=body;$('dialog').showModal()}
const btn=(k,t,cls='tool')=>`<button class="${cls}" data-act="${k}">${t}</button>`
const go=(k,t,cls='subtle')=>`<button class="${cls}" data-go="${k}">${t||k}</button>`
const head=(t,sub,buttons='')=>`<div class="title row"><div><div class="cap">J.A.R.V.I.S. / ${page}</div><h1>${t}</h1><p>${sub}</p></div><div class="flex">${buttons}</div></div>`
const chips=(k,items,val)=>`<div class="chips">${items.map(x=>btn(k+':'+x,x,'chip '+(val==x?'on':''))).join('')}</div>`
const fresh=()=>w&&Math.abs(Date.now()/1000-w.time)<7200
function updateClock(){
 $('#clock').textContent=clock()+' ET';$('#cal').textContent=et(new Date(),{weekday:'short',month:'short',day:'numeric'})
 $('#weather').innerHTML=fresh()?`${Math.round(w.temperature_2m)}°F · ${condition(w.weather_code)}<small>New York, NY</small>`:'New York, NY'
}
function condition(n){return n===0?'Clear':n<=2?'Partly cloudy':n===3?'Overcast':n<=48?'Fog':n<=57?'Drizzle':n<=67?'Rain':n<=77?'Snow':n<=82?'Showers':n<=86?'Snow':'Storms'}
function spark(v,color,area=false){
 const hi=Math.max(...v),lo=Math.min(...v),pts=v.map((p,i)=>[100*i/(v.length-1),38-(p-lo)*36/(hi-lo||1)].join(',')).join(' ')
 return `<svg class="spark" viewBox="0 0 100 40" preserveAspectRatio="none" aria-hidden="true">${area?`<defs><linearGradient id="fill" x1="0" x2="0" y1="0" y2="1"><stop stop-color="${color}" stop-opacity=".25"/><stop offset="1" stop-color="${color}" stop-opacity="0"/></linearGradient></defs>${[5,15,25,35].map(y=>`<path d="M0 ${y} H100" stroke="#9eceff28" vector-effect="non-scaling-stroke"/>`).join('')}<polygon points="0,40 ${pts} 100,40" fill="url(#fill)"/>`:''}<polyline points="${pts}" fill="none" stroke="${color}" stroke-width="${area?2.2:1.45}" vector-effect="non-scaling-stroke" stroke-linejoin="round"/></svg>`
}
const exchangeHolidays=new Set(['2027-01-01','2027-01-18','2027-02-15','2027-03-26','2027-05-31','2027-06-18','2027-07-05','2027-09-06','2027-11-25','2027-12-24'])
function agenda(){
 const list=events.map((e,i)=>[e.day,e.at,e.name,'Personal',null,i]).concat(sched)
 for(let j=0;j<10;j++){
 const d=new Date(date()+'T12:00Z');d.setUTCDate(d.getUTCDate()+j);const day=d.getUTCDay(),ds=date(d)
 if(day>0&&day<6&&!exchangeHolidays.has(ds)&&ds<='2027-12-31'){
 list.push([ds,'09:30','NYSE core session opens','NYSE',nyse],[ds,ds==='2027-11-26'?'13:00':'16:00','NYSE core session closes','NYSE',nyse])
 }
 }
 return list.filter(e=>e[0]>date()||e[0]===date()&&(!e[1]||e[1]>=clock())).sort((a,b)=>(a[0]+a[1]).localeCompare(b[0]+b[1]))
}
function timeline(){if(!agenda().length)return '<p>No upcoming events. Add an event to get started.</p>';return agenda().slice(0,4).map(([d,t,n,s])=>`<button class="event" data-go="Schedule"><time>${t||'Day'}</time><div>${esc(n)}<small>${d===date()?'Today':short(d).split(',')[0]} · ${s}</small></div></button>`).join('')}
function home(){
 const count=syms.filter(k=>change(k)>0).length,k=rank()[0]
 return `<div class="core"><div class="stack"><section class="panel"><div class="row"><div class="eye">Breadth</div><small>US stocks</small></div><div class="big">${count} / 11</div><small>Advancing · ${short(asof)}</small><div class="progress">${rank().map(k=>`<i class="${tone(change(k))}"></i>`).join('')}</div><small>${syms.filter(k=>change(k)<0).length} declining · ${syms.filter(k=>change(k)===0).length} unchanged</small></section>
 <section class="panel"><div class="row"><div class="eye">Watchlist</div><small>1D %</small></div>
 ${['AAPL','MSFT','NVDA','AMZN','GOOGL','WMT'].map(s=>`<button class="quote" data-act="stock:${s}"><b>${s}</b>${spark(prices[s].slice(-20),change(s)<0?'#ff8883':'#6ddfba')}<span>${fmt(prices[s].at(-1))}</span><span class="${tone(change(s))}">${pct(change(s))}</span></button>`).join('')}
 <div class="row end">${go('Markets','All 11 stocks')}<small>20 closes</small></div></section></div>
 <div class="stage"><canvas aria-label="Rotating particle sphere. Drag to rotate."></canvas><div class="center"><b>J.A.R.V.I.S.</b><small>COMMAND CORE</small></div>
 ${['Markets','Schedule','Signals','Radar','Research','Memory'].map((n,i)=>`<button class="sat" data-go="${n}" style="--x:${50+41*Math.sin(i*T/6)}%;--y:${50-40*Math.cos(i*T/6)}%"><span>${icon(n)}</span>${n}</button>`).join('')}</div>
 <div class="stack"><section class="panel"><div class="row"><div class="eye">Up next</div>${btn('event','+ Add','subtle')}</div><div class="timeline end">${timeline()}</div><div class="row end">${go('Schedule','Full schedule')}<small>Eastern</small></div></section>
 <section class="panel"><div class="row"><div class="eye">Daily signal</div>${icon('Signals')}</div><button class="lead" data-act="stock:${k}">${nameOf(k)} leads your watchlist at <span class="${tone(change(k))}">${pct(change(k))}</span></button><small>Close to close · ${short(asof)}</small><div class="row end">${go('Signals','Read signals')}</div></section></div></div>`
}
function metrics(k){
 const v=prices[k].slice(-21),r=v.slice(1).map((p,i)=>Math.log(p/v[i])),avg=r.reduce((a,b)=>a+b)/r.length
 return {Volatility:100*Math.sqrt(252*r.reduce((a,b)=>a+(b-avg)**2,0)/19),Drawdown:100*(1-v.at(-1)/Math.max(...v)),Move:Math.abs(change(k))}
}
function markets(){
 const v=prices[stock].slice(-period-1),n=syms.indexOf(stock),x=delta(v,period),m=metrics(stock)
 const groups=mode==='Stocks'?syms:[...new Set(sectors)]
 const tiles=groups.map(k=>{
 const ids=mode==='Stocks'?[k]:syms.filter((s,i)=>sectors[i]===k)
 const a=ids.map(s=>prices[s].slice(-period-1)),series=a[0].map((_,i)=>a.reduce((sum,d)=>sum+d[i]/d[0],0)/a.length),ret=delta(series,period)
 const color=ret<0?'255,108,103':'47,219,169'
 return `<button class="tile ${ids.includes(stock)?'selected':''}" style="background:linear-gradient(135deg,rgba(${color},${.09+Math.min(.33,Math.abs(ret)*.017)}),rgba(${color},.04))" data-act="${mode==='Stocks'?'stock:'+k:'sector:'+k}"><div class="row"><b>${k}</b><span class="${tone(ret)}">${pct(ret)}</span></div>${spark(series,ret<0?'#ff9289':'#63ebc1')}<small>${mode==='Stocks'?'$'+fmt(a[0].at(-1)):ids.join(' · ')}</small></button>`
 }).join('')
 return head('Market desk','USD closes through '+short(asof)+' · '+('Yahoo Finance history'),btn('refresh',icon('Refresh')+' Refresh')+link('https://finance.yahoo.com/','Yahoo Finance'))+
 `<div class="split"><section class="panel"><div class="row"><div class="eye">${stock} / ${names[n]}</div><small>${period} sessions</small></div>
 <div class="flex"><div class="big">$${fmt(v.at(-1))}</div><h2 class="${tone(x)}">${pct(x)}</h2></div>
 ${chips('period',[1,5,20,60,100],period)}
 <div class="chart">${spark(v,x<0?'#ff8782':'#7dd7ff',true)}<i hidden></i><output>Low $${fmt(Math.min(...v))} · High $${fmt(Math.max(...v))}</output></div>
 <div class="row"><small>${dates.length?short(dates.at(-1-period)):period+' sessions ago'}</small><small>${short(asof)}</small></div></section>
 <section class="panel"><div class="eye">Price movement</div><div class="stats"><div><small>1 day</small><b class="${tone(change(stock))}">${pct(change(stock))}</b></div><div><small>Volatility</small><b>${fmt(m.Volatility)}%</b></div><div><small>Drawdown</small><b>${fmt(m.Drawdown)}%</b></div></div>
 <p>${sectors[n]} · ${names[n]}</p><p>Volatility uses 20 daily log returns, annualized. Drawdown measures the drop from the highest of 21 closes.</p>
 <div class="flex">${go('Radar','Inspect risk','tool')}${link('https://finance.yahoo.com/quote/'+stock+'/history/','Price history')}</div>
 <p><small>Selected period</small>From $${fmt(v[0])} to $${fmt(v.at(-1))} over ${period} trading session${period===1?'':'s'}.</p></section></div>
 <div class="row" style="margin:24px 0 14px;flex-wrap:wrap"><h2>Heatmap · ${period} sessions</h2>${chips('mode',['Stocks','Sectors'],mode)}</div>
 <div class="tiles">${tiles}</div><p>Returns use closing prices and exclude dividends. Sector tiles average the selected stocks’ returns equally and cover this watchlist only. A sector can contain a single stock.</p>`
}
function inspect(){
 const chart=$('.chart')
 chart.onpointermove=e=>{const p=chart.getBoundingClientRect(),i=Math.max(0,Math.min(period,Math.round((e.clientX-p.left)/p.width*period))),n=period-i
 const cursor=chart.querySelector('i');cursor.hidden=false;cursor.style.left=100*i/period+'%';chart.querySelector('output').textContent=(dates.length?short(dates.at(-1-n)):n?n+' sessions ago':short(asof))+' · $'+fmt(prices[stock].at(-1-n))}
 chart.onpointerleave=()=>{chart.querySelector('i').hidden=true}
}
function radar(){
 const scale={Volatility:[20,40,70],Drawdown:[5,10,20],Move:[1,3,6]}[risk],level=m=>m>=scale[1]?'down':m>=scale[0]?'gold':'up'
 const points=syms.map((k,i)=>{const m=metrics(k)[risk],a=T*i/11-PI/2,r=19+Math.min(1,m/scale[2])*24
 return `<button data-act="pick:${k}" class="point ${level(m)} ${k===stock?'active':''}" style="left:${50+r*Math.cos(a)}%;top:${50+r*Math.sin(a)}%">${k}</button>`}).join('')
 return head('Risk radar','Watchlist · '+short(asof)+' · Larger values appear farther from center.',chips('risk',['Volatility','Drawdown','Move'],risk))+
 `<div class="split"><div class="panel"><div class="board"><canvas></canvas>${points}</div><div class="flex" style="justify-content:center"><small class="up">Below ${scale[0]}%</small><small class="gold">${scale[0]} to &lt;${scale[1]}%</small><small class="down">${scale[1]}% or more</small></div>
 <p>${risk==='Volatility'?'Sample standard deviation of 20 close-to-close log returns multiplied by √252.':risk==='Drawdown'?'Percentage below the highest of the last 21 closes.':'Absolute percentage change since the previous close.'}</p><small>Display bands are illustrative. Radius caps at ${scale[2]}%. These measurements describe past prices.</small></div>
 <div class="panel"><div class="row"><div class="eye">${stock}</div>${btn('stock:'+stock,'View chart','subtle')}</div><div class="big">${fmt(metrics(stock)[risk])}%</div><small>${nameOf(stock)} · ${risk}</small>
 ${syms.slice().sort((a,b)=>metrics(b)[risk]-metrics(a)[risk]).map(k=>`<button class="item" data-act="pick:${k}"><b class="${stock===k?'gold':''}">${k}</b><span>${nameOf(k)}</span><b class="${level(metrics(k)[risk])}">${fmt(metrics(k)[risk])}%</b></button>`).join('')}</div></div>`
}


function schedule(){
 const items=agenda(),days=[...new Set(items.map(t=>t[0]))]
 return head('Schedule','Eastern time · Upcoming market sessions, economic dates and personal events.',btn('event','+ Add event','tool solid'))+
 `<div class="grid">${days.map(d=>`<section class="panel"><div class="eye">${d===date()?'Today · ':''}${short(d)}</div>${items.filter(t=>t[0]===d).map(([day,t,n,s,url,i])=>`<div class="item"><b class="gold">${t||'Day'}</b><span style="flex:1">${esc(n)}<small>${url?link(url,s):s}</small></span>${i!=null?btn('remove:'+i,'Remove','subtle'):''}</div>`).join('')}</section>`).join('')}</div>
 <p>Upcoming NYSE core hours cover the next ten calendar days through 2027. Unscheduled closures can change these times. Public economic highlights run through January 2027. Personal events stay in this browser.</p>`
}
function newEvent(){
 show('New event',`<form id="eventForm" class="stack"><label>Event<input name="name" maxlength="80" required autofocus></label><label>Eastern date<input type="date" name="day" value="${date()}" min="${date()}" required></label><label>Eastern time<input type="time" name="at" value="${clock()}" required></label><small>Saved here only. No reminder will be sent.</small><button class="tool solid">Add to schedule</button></form>`)
 $('#eventForm').onsubmit=e=>{e.preventDefault();const a=Object.fromEntries(new FormData(e.target));a.name=a.name.trim()
 if(!a.name||a.day+a.at<date()+clock()){e.target.elements.name.setCustomValidity('Enter a name and a future time.');e.target.reportValidity();e.target.oninput=()=>e.target.elements.name.setCustomValidity('');return}
 events.push(a);put('events',events);$('dialog').close();nav('Schedule')}
}
const articles=()=>page==='Research'?papers:feed==='Economy'?bulletins:stories.map(s=>['Hacker News',short(date(new Date(s.created_at))),s.title,s.points+' points at retrieval. Open the discussion for the original link and community comments.','https://news.ycombinator.com/item?id='+s.objectID,'Discussion'])
function feeds(){
 const research=page==='Research'
 return head(research?'Research library':'Signals',research?'Selected papers on AI, retrieval and forecasting.':feed==='Economy'?'Official US releases · December 2026':newsTime?'Community headlines · retrieved '+new Date(newsTime).toLocaleString('en-US',{timeZone:zone})+' ET':'Community headlines · Hacker News',research?'':chips('feed',['Economy','Technology'],feed)+btn('refresh',icon('Refresh')+' Refresh'))+
 `<div class="grid">${articles().map(([type,d,t,desc,url,s],i)=>`<article class="panel story"><div class="eye">${type} · ${d}</div><h2>${esc(t)}</h2><p>${esc(desc)}</p><div class="flex">${link(url,s)}${btn('save:'+i,saved.some(q=>q.url===url)?'In memory':'+ Save')}</div></article>`).join('')||`<div class="panel">Technology feed ${busy?'loading…':'unavailable.'} ${link('https://news.ycombinator.com/','Open Hacker News')}</div>`}</div>`
}
function notes(){return [{title:'Watchlist',tag:'Finance',body:'An 11-stock US watchlist. Open Markets to inspect close-to-close returns or Radar to compare risk.',url:"https://finance.yahoo.com/"},{title:'Market dates',tag:'Finance',body:'NYSE holidays and early closing times. Economic releases are listed under Schedule.',url:nyse},{title:'AI research',tag:'Learning',body:'Read the original Transformer, retrieval and forecasting papers in Research. Save a paper here to revisit it.',url:papers[0][4]},...saved]}
function memory(){
 const arr=notes(),n=arr[mem]||arr[0],batch=arr.slice(cluster*8,cluster*8+8)
 sky=[]
 const dots=batch.map((q,i)=>{
 const a=T*i/batch.length-PI/2,r=i%2?37:29,j=i+cluster*8,x=Math.cos(a)*r,y=Math.sin(a)*r
 sky.push({x,y,link:batch.findIndex((v,l)=>l<i&&v.tag===q.tag)})
 return `<button class="star ${mem===j?'active gold':'blue'}" style="left:${50+x}%;top:${50+y}%" data-act="mem:${j}">${esc(q.title.slice(0,17))}${q.title.length>17?'…':''}</button>`})
 return head('Memory sky','Select a star to open a note. Stars with matching tags share a connection.',btn('note','+ New note','tool solid'))+
 `<div class="split"><div class="panel"><div class="board"><canvas></canvas><div class="star gold" style="left:50%;top:50%">CORE</div>${dots.join('')}</div>${arr.length>8?chips('cluster',Array.from({length:Math.ceil(arr.length/8)},(_,i)=>i+1),cluster+1):''}</div>
 <div class="stack"><div class="panel notes"><div class="eye">${esc(n.tag)}</div><h2 style="margin-top:12px">${esc(n.title)}</h2><p>${esc(n.body)}</p><div class="flex">${n.url?link(n.url,'Open source'):''}${mem>=3?btn('edit','Edit')+btn('delete','Delete'):''}</div></div><div class="panel"><input id="filter" aria-label="Search memory" placeholder="Search memory"><div id="results">${memoryList('')}</div></div></div></div>`
}
function memoryList(query){return notes().map((q,i)=>[q,i]).filter(([q])=>[q.title,q.tag,q.body].join(' ').toLowerCase().includes(query.toLowerCase())).map(([q,i])=>`<button class="item" data-act="mem:${i}"><span>${esc(q.title)}</span><small>${esc(q.tag)}</small></button>`).join('')||'<p>No matching notes.</p>'}
function note(edit=false,text=''){
 const q=edit?notes()[mem]:{title:text,tag:'Personal',body:''}
 show(edit?'Edit note':'New memory',`<form id="noteForm" class="stack"><label>Title<input name="title" maxlength="180" value="${esc(q.title)}" required autofocus></label><label>Tag<input name="tag" maxlength="28" value="${esc(q.tag)}" required></label><label>Note<textarea name="body" maxlength="5000">${esc(q.body)}</textarea></label><small>Saved on this browser. Avoid passwords and sensitive information.</small><button class="tool solid">Save note</button></form>`)
 $('#noteForm').onsubmit=e=>{e.preventDefault();const n={...q,...Object.fromEntries(new FormData(e.target))};if(!n.title.trim())return
 if(edit)saved[mem-3]=n;else{saved.push(n);mem=saved.length+2}
 put('notes',saved);cluster=Math.floor(mem/8);$('dialog').close();nav('Memory')}
}
function system(){
 return head('System & sources','New York, NY · Eastern time',btn('refresh',icon('Refresh')+(busy?' Checking…':' Refresh feeds')))+
 `<div class="grid"><section class="panel"><div class="eye">Weather / New York</div>
 ${w?`<div class="big">${Math.round(w.temperature_2m)}°F</div><h2>${condition(w.weather_code)}</h2><p>Feels like ${Math.round(w.apparent_temperature)}°F · Wind ${Math.round(w.wind_speed_10m)} mph · Humidity ${w.relative_humidity_2m}%</p><small>${short(date(new Date(w.time*1000)))} · ${clock(new Date(w.time*1000))} ET</small>`:'<p>No recent reading available.</p>'}
 <p>${link('https://open-meteo.com/','Open-Meteo')} · Model estimate for New York City.</p>${link('https://forecast.weather.gov/MapClick.php?lat=40.713&lon=-74.006','National Weather Service forecast')}</section>
 <section class="panel"><div class="eye">Feed status</div>
 ${['Prices','Weather','Headlines'].map(n=>`<div class="item"><span>${n}</span><small>${health[n]||'Checking…'}</small></div>`).join('')}
 <p>Prices refresh as a group after all 11 symbols return matching session dates. This public version uses saved closes when the data provider blocks browser requests. Quotes may be delayed.</p><small>Checks run every 15 minutes while visible. All times are Eastern.</small></section>
 <section class="panel"><div class="eye">Controls</div><p>Voice commands use browser speech recognition when supported. Your browser may process audio online. The microphone starts only on request.</p>
 <div class="flex">${btn('motion',move?'Pause motion':'Resume motion')+btn('help','Commands')+btn('boot','Replay startup')+btn('brief','Read briefing')}</div><p>Notes and personal events are stored in this browser.</p>${btn('export','Export notes & events')}</section>
 <section class="panel"><div class="eye">Market data</div><p>The app includes 110 daily closes per stock through Dec 24, 2026. If browser access to Yahoo Finance is unavailable, it keeps the latest complete history. No brokerage connection is required.</p><p>Last price date · ${short(asof)}</p>${link('https://finance.yahoo.com/','Yahoo Finance')}</section>
 <section class="panel"><div class="eye">Schedule sources</div><p>Published exchange hours and selected US economic dates. Personal entries are stored in this browser.</p><div class="flex">${link(nyse,'NYSE')+link(fed,'FOMC')+link(bls,'BLS')}</div></section>
 <section class="panel"><div class="eye">Signals & research</div><p>Economic releases and papers are dated selections with direct sources. Technology discussions refresh from the Hacker News front page via Algolia.</p><div class="flex">${link('https://hn.algolia.com/api','HN Search API')+link('https://arxiv.org/','arXiv')}</div></section></div>`
}
function nav(to,scroll=true){
 if(!pages.includes(to))return
 page=to;if(location.hash!=='#'+to)history.replaceState(null,'','#'+to)
 $('nav').innerHTML=pages.map(n=>go(n,n,n===page?'on':'')).join('')
 cancelAnimationFrame(frame);$('main').innerHTML=({Core:home,Markets:markets,Memory:memory,Radar:radar,Schedule:schedule,Signals:feeds,Research:feeds,System:system})[page]()
 if(page==='Core')sphere()
 if(page==='Markets')inspect()
 if(page==='Radar')animate(sweep)
 if(page==='Memory'){animate(galaxy);$('#filter').oninput=e=>$('#results').innerHTML=memoryList(e.target.value)}
 if(scroll){window.scrollTo(0,0);$('nav').scrollLeft=$('nav .on').offsetLeft-$('nav').offsetLeft-35}
}
function remember(i){
 let [tag,d,title,body,url]=articles()[i],j=saved.findIndex(q=>q.url===url)
 if(j===-1){saved.push({title,body,tag,url});j=saved.length-1;put('notes',saved);toast('Saved to Memory sky')}
 mem=j+3;cluster=Math.floor(mem/8);nav('Memory')
}
function help(){
 show('Command palette',`<p>Type a command or use the microphone. Press / to focus the command bar.</p><div class="flex">${pages.map(n=>go(n,n,'tool')).join('')}</div>
 ${[['brief','Read the daily briefing'],['NVDA','Open a ticker chart'],['heatmap','Compare sectors'],['note','Create a memory'],['event','Add a scheduled event'],['refresh','Check feeds'],['pause','Pause animation']].map(([k,t])=>`<button class="item" data-act="run:${k}"><b class="gold">${k}</b>${t}</button>`).join('')}<small>Commands use keyword matching. Type “note” followed by a title to start a draft.</small>`)
}
function brief(){
 const top=rank()[0],next=agenda()[0],text=`Welcome. It is ${clock()} Eastern. ${fresh()?'New York is '+Math.round(w.temperature_2m)+' degrees Fahrenheit.':''} As of ${short(asof)}, ${syms.filter(s=>change(s)>0).length} of 11 stocks rose. ${nameOf(top)} had the strongest daily return at ${change(top).toFixed(2)} percent. ${next?'Next on the schedule, '+next[2]+', '+short(next[0])+' '+next[1]:''}`
 if(!window.speechSynthesis){show('Daily briefing',`<p>${esc(text)}</p>`);return}
 if(speechSynthesis.speaking){speechSynthesis.cancel();$('#voice').classList.remove('active');return}
 let u=new SpeechSynthesisUtterance(text);u.lang='en-US';u.onend=()=>$('#voice').classList.remove('active');u.onerror=e=>{u.onend();if(!['canceled','interrupted'].includes(e.error))show('Daily briefing',`<p>${esc(text)}</p>`)}
 $('#voice').classList.add('active');speechSynthesis.speak(u)
}
function command(t){
 const s=t.trim().toLowerCase().replace(/^(hey )?jarvis[, ]*/,'').replace(/^(open|show|go to) (me )?(the )?/,'').replace(/[.!?]$/,'')
 const p=pages.find(n=>s===n.toLowerCase())||({home:'Core','risk radar':'Radar','memory sky':'Memory',news:'Signals',market:'Markets',calendar:'Schedule',weather:'System',settings:'System'})[s]
 if(p)return nav(p)
 const tick=syms.find((k,i)=>s===k.toLowerCase()||s===names[i].toLowerCase())
 if(tick){stock=tick;return nav('Markets')}
 if(s==='note'||s.startsWith('note '))return note(false,s.slice(5))
 if(s==='event'||s==='add event')return newEvent()
 if(['brief','daily briefing','briefing'].includes(s))return brief()
 if(s==='heatmap'){mode='Sectors';return nav('Markets')}
 if(s==='refresh')return refresh(true)
 if(['pause','resume'].includes(s)){move=s==='resume';put('motion',move);nav(page,false);return}
 if(s==='technology'){feed='Technology';return nav('Signals')}
 help()
}
let rec=null
function listen(){
 const R=window.SpeechRecognition||window.webkitSpeechRecognition
 if(!R)return show('Voice input unavailable','<p>This browser does not support speech recognition. Use the command bar or try Chrome with microphone access.</p>'+btn('help','See commands'))
 if(rec){rec.stop();return}
 rec=new R();rec.lang='en-US';rec.onstart=()=>{$('#mic').classList.add('active');toast('Listening…')}
 rec.onend=()=>{$('#mic').classList.remove('active');rec=null}
 rec.onerror=()=>toast('Voice unavailable. Check microphone permission or type a command.')
 rec.onresult=e=>{const s=e.results[0][0].transcript;toast(s);command(s)}
 try{rec.start()}catch{rec=null;toast('Use the command bar on this browser.')}
}


async function read(url){
 const r=await fetch(url,{signal:AbortSignal.timeout(10000),cache:'no-store'})
 if(!r.ok)throw Error();return r.json()
}
async function historyFor(s){
 const a=(await read('https://query1.finance.yahoo.com/v8/finance/chart/'+s+'?interval=1d&range=6mo')).chart.result[0]
 if(a.meta.symbol!==s||a.meta.currency!=='USD')throw Error()
 let v=[],dates=[]
 const opt={timeZone:'America/New_York'},now=new Date(),day=now.toLocaleDateString('sv-SE',opt),hour=+now.toLocaleString('en-US',{...opt,hour:'2-digit',hourCycle:'h23'})
 for(const [i,t] of a.timestamp.entries()){
 const d=new Date(t*1000).toISOString().slice(0,10),x=a.indicators.quote[0].close[i]
 if(d>day||d===day&&hour<16)continue
 if(!Number.isFinite(x)||x<=0||d<=dates.at(-1))throw Error()
 dates.push(d);v.push(+x.toFixed(2))
 }
 if(v.length<110)throw Error()
 return {s,v:v.slice(-110),dates:dates.slice(-110)}
}
async function refresh(manual=false){
 if(busy){if(manual)toast('Already checking sources');return}
 busy=true
 if(manual)toast('Checking weather, prices and technology headlines…')
 const market=async()=>{
 const data=await Promise.allSettled(syms.map(historyFor))
 let a={}
 for(const row of data){if(row.status!=='fulfilled')throw Error()
 const v=row.value;a[v.s]=v}
 if(!accept(a))throw Error()
 put('quotes',a);health.Prices='Checked '+clock()
 }
 const forecast=async()=>{
 let v
 v=(await read('https://api.open-meteo.com/v1/forecast?latitude=40.713&longitude=-74.006&current=temperature_2m,apparent_temperature,weather_code,wind_speed_10m,relative_humidity_2m&temperature_unit=fahrenheit&wind_speed_unit=mph&timezone=America%2FNew_York&timeformat=unixtime')).current
 if(!v||!['temperature_2m','weather_code','relative_humidity_2m','apparent_temperature','wind_speed_10m','time'].every(k=>Number.isFinite(v[k]))||Math.abs(Date.now()/1000-v.time)>7200)throw Error()
 w=v;put('weather',w);health.Weather='Checked '+clock();updateClock()
 }
 const news=async()=>{
 let a
 a=(await read('https://hn.algolia.com/api/v1/search?tags=front_page&hitsPerPage=25')).hits
 a=a.filter(t=>t.title&&/^\d+$/.test(t.objectID)&&Number.isFinite(t.points)&&!isNaN(Date.parse(t.created_at))).slice(0,15)
 if(!a.length)throw Error()
 stories=a;newsTime=Date.now();put('stories',a);put('newsTime',newsTime);health.Headlines='Checked '+clock()
 }
 await Promise.all([market().catch(()=>health.Prices='Saved · '+short(asof)),forecast().catch(()=>health.Weather=w?'Saved reading':'Unavailable'),news().catch(()=>health.Headlines=stories.length?'Saved headlines':'Unavailable')])
 busy=false
 if(['System','Core','Markets','Radar','Signals'].includes(page))nav(page,false)
 if(manual)toast(Object.values(health).filter(x=>x.startsWith('Checked')).length+' of 3 feeds responded. See System for details.')
}
function startup(){
 const el=$('#boot');el.classList.remove('hide')
 $('#bootTime').textContent=clock()+' ET';$('#check').innerHTML='SYSTEM CHECK'
 const lines=['CORE / READY','MEMORY / '+notes().length+' ITEMS','MARKETS / 11 SYMBOLS','SCHEDULE / READY']
 lines.forEach((s,i)=>setTimeout(()=>$('#check').innerHTML+='<br>'+s,200+i*270))
 setTimeout(()=>el.classList.add('hide'),1700)
}
function handle(a){
 const [k,v]=a.split(':')
 switch(k){
 case 'event':return newEvent()
 case 'save':return remember(+v)
 case 'note':return note()
 case 'edit':return note(true)
 case 'delete':case 'remove':return show('Remove this '+(k==='delete'?'note':'event')+'?',`<p>${esc(k==='delete'?notes()[mem].title:events[+v].name)}</p>${btn(k==='delete'?'del':'delEvent:'+v,'Confirm removal')}`)
 case 'del':saved.splice(mem-3,1);mem=cluster=0;put('notes',saved);break
 case 'delEvent':events.splice(+v,1);put('events',events);break
 case 'mem':mem=+v;cluster=Math.floor(mem/8);break
 case 'cluster':cluster=+v-1;mem=cluster*8;break
 case 'stock':stock=v;return nav('Markets')
 case 'pick':stock=v;break
 case 'sector':return show(v,syms.filter((s,i)=>sectors[i]===v).map(s=>btn('stock:'+s,s+' · '+pct(delta(prices[s],period)),'item')).join(''))
 case 'period':period=+v;break
 case 'mode':mode=v;break
 case 'risk':risk=v;break
 case 'feed':feed=v;break
 case 'refresh':return refresh(true)
 case 'help':return help()
 case 'run':return command(v)
 case 'brief':return brief()
 case 'motion':move=!move;put('motion',move);break
 case 'boot':nav('Core');return startup()
 case 'export':{const tag=document.createElement('a');tag.href=URL.createObjectURL(new Blob([JSON.stringify({saved,events},null,2)],{type:'application/json'}));tag.download='Jarvis-'+date()+'.json';tag.click();setTimeout(()=>URL.revokeObjectURL(tag.href),3000);return}
 }
 nav(page,false)
}
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-act],[data-go]');if(!b)return
 if(b.closest('dialog'))$('dialog').close()
 if(b.dataset.go)nav(b.dataset.go);else handle(b.dataset.act)
})
$('#skip').onclick=()=>$('#boot').classList.add('hide')
$('#close').onclick=()=>$('dialog').close()
$('#cmd').onsubmit=e=>{e.preventDefault();const s=$('#ask').value;$('#ask').value='';$('#ask').blur();command(s)}
$('#mic').innerHTML=icon('Mic');$('#mic').onclick=listen;$('#voice').innerHTML=icon('Voice');$('#voice').onclick=brief;$('#help').onclick=help
document.onkeydown=e=>{if(e.key==='Escape')$('#boot').classList.add('hide');if(e.key==='/'&&!$('dialog').open&&e.target.tagName!=='INPUT'){e.preventDefault();$('#ask').focus()}}
updateClock();let lastMinute=clock()
setInterval(()=>{updateClock();if(clock()!==lastMinute){lastMinute=clock();if(page==='Schedule')nav(page,false);if(page==='Core')$('.timeline').innerHTML=timeline()}},5000)
nav(pages.includes(location.hash.slice(1))?location.hash.slice(1):'Core')
if(move)startup();else $('#boot').classList.add('hide')
refresh();setInterval(()=>{if(!document.hidden)refresh()},900000)

