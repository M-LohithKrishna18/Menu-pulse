new MutationObserver(()=>{for(const c of document.querySelectorAll('.stack td:not([data-l])')){let i=0,p=c;while(p=p.previousElementSibling)i+=p.colSpan;c.dataset.l=c.closest('table').rows[0].cells[i]?.textContent||''}}).observe(document,{childList:true,subtree:true})
// ---- Menu Pulse model: simulation + Pol.is-style maths (PCA, K-means) + bipartite layout ----
const rngOf=seed=>{let s=seed>>>0;return()=>{s=(s+0x6D2B79F5)>>>0;let t=s;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296}};
// p = chance of "agree" for four hidden guest types: [regional explorers, veg regulars, bar & small plates, comfort classics]
const ST=[
 {t:"I'm vegetarian",s:"Vegetarian",kind:'identity',day:1,p:[.2,.95,.25,.2],imp:.3},
 {t:"I visit the restaurant at least once a month",s:"Monthly regular",kind:'identity',day:1,p:[.7,.6,.55,.6],imp:.2},
 {t:"I mostly come for the bar and cocktails",s:"Comes for the bar",kind:'identity',day:1,p:[.3,.2,.9,.3],imp:.3},
 {t:"The monsoon menu should use regional ingredients I haven't heard of",s:"Unfamiliar regional ingredients",kind:'seed',day:1,p:[.92,.5,.6,.12],imp:.6},
 {t:"The vegetarian dishes feel like an afterthought next to the meat",s:"Veg feels like an afterthought",kind:'seed',day:1,p:[.72,.95,.68,.7],imp:.7},
 {t:"Keep the classics on every menu, whatever else changes",s:"Keep the classics",kind:'seed',day:1,p:[.62,.72,.66,.95],imp:.55},
 {t:"Tell me the story behind each new dish: where the ingredient came from",s:"Story behind each dish",kind:'seed',day:1,p:[.9,.6,.5,.3],imp:.35},
 {t:"Add butter chicken and other North Indian staples",s:"Add butter chicken",kind:'seed',day:1,p:[.03,.2,.15,.96],imp:.5},
 {t:"Small plates to share work better than big mains",s:"Small plates over mains",kind:'seed',day:1,p:[.6,.5,.95,.25],imp:.4},
 {t:"Pair each new dish with a suggested cocktail",s:"Cocktail pairings",kind:'seed',day:1,p:[.5,.3,.95,.4],imp:.35},
 {t:"Too many dishes change at once and I lose my favourites",s:"Too much changes at once",kind:'guest',day:2,p:[.22,.5,.45,.92],imp:.65},
 {t:"I'd come back for a monsoon-only tasting night",s:"Monsoon tasting night",kind:'guest',day:2,p:[.88,.55,.6,.2],imp:.45},
 {t:"This isn't really about dishes. The new prices are too high for a regular visit",s:"It's about price, not dishes",kind:'reframe',day:3,p:[.35,.62,.42,.72],imp:.8},
 {t:"The menu doesn't need guests' opinions; the chef knows best",s:"Guests' opinions aren't needed",kind:'anti',day:3,p:[.4,.15,.3,.25],imp:.2},
 {t:"Spice levels should be adjustable on request",s:"Adjustable spice",kind:'guest',day:3,p:[.25,.6,.4,.85],imp:.45},
 {t:"Offer a no-onion, no-garlic version of a few dishes",s:"No onion-garlic option",kind:'guest',day:4,p:[.3,.82,.2,.4],imp:.5},
 {t:"Staff should tell me what's new before I order",s:"Staff explain what's new",kind:'guest',day:4,p:[.9,.88,.86,.86],imp:.25},
 {t:"This isn't about the menu. Weekend waiting times are the real problem",s:"It's about weekend waits",kind:'reframe',day:5,p:[.5,.55,.6,.62],imp:.6}
];
const N=120,DAYS=7,JOIN=[.26,.46,.6,.72,.84,.93,1];
function simulate(){
 const r=rngOf(20261211),share=[.3,.22,.25,.23],P=[];
 for(let i=0;i<N;i++){
  let u=r(),a=0;while(u>share[a]&&a<3){u-=share[a];a++}
  let b=(a+1+Math.floor(r()*3))%4;
  const w=r()<.78?.9+r()*.1:.45+r()*.3, f=i/N;
  let join=1;while(f>=JOIN[join-1])join++;
  const v=ST.map(s=>{
   if(r()>.8)return null;
   const pa=w*s.p[a]+(1-w)*s.p[b], x=r(), val=x<.1?0:(r()<pa?1:-1);
   let day=s.day<=join?join:(r()<.6?Math.min(DAYS,s.day+Math.floor(r()*2)):99);
   const imp=val===1&&r()<s.imp?1:0;
   return {v:val,day,imp};
  });
  P.push({id:i,join,v});
 }
 return P;
}
function power(M,S,seed){let v=Array.from({length:S},(_,j)=>Math.sin(seed+j*1.7)+1.1);
 for(let it=0;it<300;it++){const n=new Array(S).fill(0);for(let i=0;i<S;i++)for(let j=0;j<S;j++)n[i]+=M[i][j]*v[j];const L=Math.hypot(...n)||1;v=n.map(x=>x/L)}
 let l=0;for(let i=0;i<S;i++){let s=0;for(let j=0;j<S;j++)s+=M[i][j]*v[j];l+=v[i]*s}return{v,l}}
function pca(rows,S){
 const mean=new Array(S).fill(0),cnt=new Array(S).fill(0);
 rows.forEach(r=>r.forEach((x,j)=>{if(x!==null){mean[j]+=x;cnt[j]++}}));
 for(let j=0;j<S;j++)mean[j]=cnt[j]?mean[j]/cnt[j]:0;
 const X=rows.map(r=>r.map((x,j)=>x===null?0:x-mean[j]));
 const C=Array.from({length:S},()=>new Array(S).fill(0));
 X.forEach(x=>{for(let i=0;i<S;i++)if(x[i])for(let j=0;j<S;j++)C[i][j]+=x[i]*x[j]});
 const a=power(C,S,1);const D=C.map((row,i)=>row.map((c,j)=>c-a.l*a.v[i]*a.v[j]));const b=power(D,S,4);
 return {mean,pcs:[a.v,b.v],ev:[a.l,b.l]};
}
function project(row,m){const S=row.length;let n=0,x=0,y=0;row.forEach((v,j)=>{if(v===null)return;n++;const c=v-m.mean[j];x+=c*m.pcs[0][j];y+=c*m.pcs[1][j]});const k=Math.sqrt(S/Math.max(1,n));return[x*k,y*k]}
function kmeans(pts,k,r){let best=null;
 for(let rep=0;rep<10;rep++){
  const c=[pts[Math.floor(r()*pts.length)].slice()];
  while(c.length<k){const d=pts.map(p=>Math.min(...c.map(q=>(p[0]-q[0])**2+(p[1]-q[1])**2)));const tot=d.reduce((a,b)=>a+b,0);let u=r()*tot,i=0;while(u>d[i]&&i<d.length-1){u-=d[i];i++}c.push(pts[i].slice())}
  let lab=[];for(let it=0;it<60;it++){lab=pts.map(p=>{let bi=0,bd=1e9;c.forEach((q,i)=>{const d=(p[0]-q[0])**2+(p[1]-q[1])**2;if(d<bd){bd=d;bi=i}});return bi});
   c.forEach((q,i)=>{const m=pts.filter((_,j)=>lab[j]===i);if(m.length){q[0]=m.reduce((a,p)=>a+p[0],0)/m.length;q[1]=m.reduce((a,p)=>a+p[1],0)/m.length}})}
  const inert=pts.reduce((a,p,j)=>a+(p[0]-c[lab[j]][0])**2+(p[1]-c[lab[j]][1])**2,0);
  if(!best||inert<best.inert)best={lab,c,inert}}
 return best}
function silhouette(pts,lab,k){let s=0;pts.forEach((p,i)=>{const d=new Array(k).fill(0),n=new Array(k).fill(0);pts.forEach((q,j)=>{if(i===j)return;d[lab[j]]+=Math.hypot(p[0]-q[0],p[1]-q[1]);n[lab[j]]++});
 const a=n[lab[i]]?d[lab[i]]/n[lab[i]]:0;let b=1e9;for(let g=0;g<k;g++)if(g!==lab[i]&&n[g])b=Math.min(b,d[g]/n[g]);s+=b===1e9?0:(b-a)/Math.max(a,b)});return s/pts.length}
function analyse(P,day,kmin){
 const S=ST.map((s,j)=>j).filter(j=>ST[j].day<=day);
 const ppl=P.filter(p=>p.join<=day).map(p=>{const row=S.map(j=>{const x=p.v[j];return x&&x.day<=day?x.v:null});return{p,row,n:row.filter(x=>x!==null).length}});
 const m=pca(ppl.map(q=>q.row),S.length);
 const ref=S.indexOf(7),ref2=S.indexOf(2);
 if(m.pcs[0][ref]<0)m.pcs[0]=m.pcs[0].map(x=>-x);if(m.pcs[1][ref2]<0)m.pcs[1]=m.pcs[1].map(x=>-x);
 ppl.forEach(q=>q.xy=project(q.row,m));
 const placed=ppl.filter(q=>q.n>=4),pts=placed.map(q=>q.xy),r=rngOf(day*31+kmin);
 let best=null;for(let k=kmin;k<=4;k++){const km=kmeans(pts,k,r),s=silhouette(pts,km.lab,k);if(!best||s>best.s+1e-9)best={k,s,...km}}
 const order=[...Array(best.k).keys()].sort((a,b)=>best.lab.filter(x=>x===b).length-best.lab.filter(x=>x===a).length);
 const rank=order.map((_,i)=>order.indexOf(i));
 placed.forEach((q,i)=>q.g=rank[best.lab[i]]);ppl.forEach(q=>{if(q.g===undefined)q.g=-1});
 const G=best.k,votes=ppl.reduce((a,q)=>a+q.n,0);
 const stats=S.map((j,c)=>{const g=Array.from({length:G},()=>({a:0,d:0,p:0,i:0}));let imp=0,ag=0;
  placed.forEach(q=>{const x=q.row[c];if(x===null)return;const o=g[q.g];if(x===1){o.a++;ag++;if(q.p.v[j].imp)imp++}else if(x===-1)o.d++;else o.p++});
  const rate=g.map(o=>{const n=o.a+o.d+o.p;return n?o.a/n:null});
  const ok=rate.filter(x=>x!==null),mn=Math.min(...ok),mx=Math.max(...ok),seen=g.reduce((a,o)=>a+o.a+o.d+o.p,0);
  const cons=g.reduce((a,o)=>a*(o.a+1)/(o.a+o.d+o.p+2),1);
  const tag=ST[j].kind==='identity'?'identity':ST[j].kind==='anti'?'anti':ST[j].kind==='reframe'?'reframe':mn>=.6?'consensus':mx-mn>=.4?'divisive':mx<.45?'low':'mixed';
  return{j,rate,mn,mx,seen,cons,tag,imp:ag?imp/ag:0,agree:seen?ag/seen:0}});
 const home=stats.map(s=>s.rate.indexOf(s.mx));
 placed.forEach(q=>{let y=0,cross=0;q.row.forEach((x,c)=>{const st=stats[c];if(x===1&&st.tag!=='identity'){y++;if(st.rate[q.g]<.45&&st.rate.some((r,h)=>h!==q.g&&r>=.55))cross++}});q.cross=y?cross/y:0});
 const bridges=placed.filter(q=>q.cross>=.3).length;
 const reps=[...Array(G).keys()].map(g=>{let b=null,bv=-1;stats.forEach(s=>{if(s.tag==='identity'||s.rate[g]===null)return;const oth=s.rate.filter((_,h)=>h!==g&&s.rate[h]!==null);const d=s.rate[g]-(oth.length?oth.reduce((a,x)=>a+x,0)/oth.length:0);if(d>bv){bv=d;b=s}});return b});
 const size=[...Array(G).keys()].map(g=>placed.filter(q=>q.g===g).length);
 return{day,kmin,S,ppl,placed,m,G,sil:best.s,stats,reps,size,votes,bridges,home};
}
// ForceAtlas2-style layout of the bipartite guest–statement network (positive votes only, as in the paper)
function bipartite(A){
 const nodes=A.placed.map(q=>({t:'p',g:q.g,q})).concat(A.S.map((j,c)=>({t:'s',c,j})));
 const np=A.placed.length,E=[];A.placed.forEach((q,i)=>q.row.forEach((x,c)=>{if(x===1)E.push([i,np+c])}));
 const deg=new Array(nodes.length).fill(0);E.forEach(([a,b])=>{deg[a]++;deg[b]++});
 const r=rngOf(99);nodes.forEach((n,i)=>{const a=r()*6.283,d=50+r()*100;n.x=Math.cos(a)*d;n.y=Math.sin(a)*d});
 for(let it=0;it<220;it++){const fx=new Array(nodes.length).fill(0),fy=fx.slice(),cool=1-it/260;
  for(let i=0;i<nodes.length;i++)for(let j=i+1;j<nodes.length;j++){const dx=nodes[i].x-nodes[j].x,dy=nodes[i].y-nodes[j].y,d2=dx*dx+dy*dy+.01,f=4*(deg[i]+1)*(deg[j]+1)/d2;fx[i]+=dx*f;fy[i]+=dy*f;fx[j]-=dx*f;fy[j]-=dy*f}
  E.forEach(([a,b])=>{const dx=nodes[b].x-nodes[a].x,dy=nodes[b].y-nodes[a].y;fx[a]+=dx*.6;fy[a]+=dy*.6;fx[b]-=dx*.6;fy[b]-=dy*.6});
  nodes.forEach((n,i)=>{fx[i]-=n.x*.004*(deg[i]+1);fy[i]-=n.y*.004*(deg[i]+1);const L=Math.hypot(fx[i],fy[i]),mx=8*cool;const k=L>mx?mx/L:1;n.x+=fx[i]*k;n.y+=fy[i]*k})}
 return{nodes,E,deg};
}
{
const $=id=>document.getElementById(id),COL=['#f2b632','#ef6a4c','#7cc3e8','#b8d86b'],L='ABCD',pct=x=>x===null?'–':Math.round(x*100)+'%';
const P=simulate(),cache={},net={};let lens='map',kmin=2,day=7,filter='all';const you={},TRY=[3,4,7,8,12,14];
const get=(d,k)=>cache[d+'-'+k]||(cache[d+'-'+k]=analyse(P,d,k));
const TAG={consensus:'Consensus',divisive:'Divisive',mixed:'Mixed',low:'Low support',identity:'Identity',reframe:'Reframes the issue',anti:'Anti-political'};
const KIND={identity:'identity seed',seed:'seed',guest:'guest-written',reframe:'guest-written',anti:'guest-written'};
function hull(p){if(p.length<3)return p;p=p.slice().sort((a,b)=>a[0]-b[0]||a[1]-b[1]);const c=(o,a,b)=>(a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0]),lo=[],up=[];
 for(const q of p){while(lo.length>1&&c(lo[lo.length-2],lo[lo.length-1],q)<=0)lo.pop();lo.push(q)}for(const q of p.slice().reverse()){while(up.length>1&&c(up[up.length-2],up[up.length-1],q)<=0)up.pop();up.push(q)}return lo.slice(0,-1).concat(up.slice(0,-1))}
function youXY(A){const row=A.S.map(j=>you[j]===undefined?null:you[j]);if(!row.some(x=>x!==null))return null;return project(row,A.m)}
function centroids(A){return [...Array(A.G).keys()].map(g=>{const m=A.placed.filter(q=>q.g===g);return[m.reduce((a,q)=>a+q.xy[0],0)/m.length,m.reduce((a,q)=>a+q.xy[1],0)/m.length]})}
const s=$('fig');
function draw(){const W=s.clientWidth,H=s.clientHeight,A=get(day,kmin),pad=W<520?18:30;let h='';
 if(lens==='map'){const yx=day===7?youXY(A):null,pts=A.ppl.map(q=>q.xy).concat(yx?[yx]:[]);
  const xs=pts.map(p=>p[0]),ys=pts.map(p=>p[1]),x0=Math.min(...xs),x1=Math.max(...xs),y0=Math.min(...ys),y1=Math.max(...ys);
  const sx=v=>pad+(v-x0)/((x1-x0)||1)*(W-2*pad),sy=v=>H-pad-(v-y0)/((y1-y0)||1)*(H-2*pad),S=A.S.length;
  for(let g=0;g<A.G;g++){const hp=hull(A.placed.filter(q=>q.g===g).map(q=>[sx(q.xy[0]),sy(q.xy[1])]));h+=`<path d="M${hp.map(p=>p.map(v=>v.toFixed(1)).join(' ')).join('L')}Z" fill="${COL[g]}" fill-opacity=".14" stroke="${COL[g]}" stroke-opacity=".55" stroke-linejoin="round" stroke-width="1.5"/>`}
  A.ppl.forEach(q=>{h+=`<circle cx="${sx(q.xy[0]).toFixed(1)}" cy="${sy(q.xy[1]).toFixed(1)}" r="4.5" fill="${q.g<0?'#9fb3a8':COL[q.g]}" fill-opacity="${(.3+.7*q.n/S).toFixed(2)}"/>`});
  centroids(A).forEach((c,g)=>{h+=`<text x="${sx(c[0])}" y="${sy(c[1])}" text-anchor="middle" dominant-baseline="central" font-family="Archivo,Inter,sans-serif" font-weight="800" font-size="20" fill="${COL[g]}" stroke="#0b3228" stroke-width="5" paint-order="stroke">${L[g]}</text>`});
  if(yx){const x=sx(yx[0]),y=sy(yx[1]);h+=`<path d="M${x} ${y-11}l3.2 7.3 7.8.6-6 5.1 1.9 7.7-6.9-4.2-6.9 4.2 1.9-7.7-6-5.1 7.8-.6z" fill="#fff" stroke="#0b3228" stroke-width="1.5"/><text x="${x+14}" y="${y+4}" fill="#fff" font-size="13" font-weight="600" stroke="#0b3228" stroke-width="4" paint-order="stroke">You</text>`}
 }else{const k=day+'-'+kmin,B=net[k]||(net[k]=bipartite(A)),xs=B.nodes.map(n=>n.x),ys=B.nodes.map(n=>n.y),x0=Math.min(...xs),x1=Math.max(...xs),y0=Math.min(...ys),y1=Math.max(...ys);
  const sx=v=>pad+(v-x0)/((x1-x0)||1)*(W-2*pad),sy=v=>pad+(v-y0)/((y1-y0)||1)*(H-2*pad);
  B.E.forEach(([a,b])=>{const p=B.nodes[a],q=B.nodes[b];h+=`<line x1="${sx(p.x).toFixed(1)}" y1="${sy(p.y).toFixed(1)}" x2="${sx(q.x).toFixed(1)}" y2="${sy(q.y).toFixed(1)}" stroke="${COL[p.g]}" stroke-opacity=".16" stroke-width=".8"/>`});
  B.nodes.forEach((n,i)=>{if(n.t==='p')h+=`<circle cx="${sx(n.x).toFixed(1)}" cy="${sy(n.y).toFixed(1)}" r="3.2" fill="${COL[n.g]}"/>`});
  B.nodes.forEach((n,i)=>{if(n.t!=='s')return;const r=3+Math.sqrt(B.deg[i])*.75,x=sx(n.x),y=sy(n.y);h+=`<rect x="${x-r}" y="${y-r}" width="${2*r}" height="${2*r}" rx="2" fill="#e9efe9" stroke="#0b3228"/><text x="${x}" y="${y-r-5}" text-anchor="middle" font-size="12" font-weight="600" fill="#e9efe9" stroke="#0b3228" stroke-width="4" paint-order="stroke">${n.j+1}</text>`});
 }
 s.innerHTML=h}
const ro=new ResizeObserver(draw);ro.observe(s);
function board(){const A=get(day,kmin);
 $('status').textContent=`Day ${day} of 7 · ${A.ppl.length} guests · ${A.votes.toLocaleString('en-IN')} votes · ${A.G} opinion groups`;
 $('days').innerHTML='<span style="margin-inline-end:6px">Groups found each day</span>'+[1,2,3,4,5,6,7].map(d=>`<b class="${d===day?'on':''}" title="Day ${d}">${get(d,kmin).G}</b>`).join('');
 $('cap').textContent=lens==='map'?'Each dot is one simulated guest; closer dots voted more alike (PCA). Shaded shapes are the K-means opinion groups. Fainter dots saw fewer statements.':'Squares are statements, numbered as in the table below; dots are guests; lines are agree votes, coloured by the guest\'s group. On agree votes alone the groups blur together, as they did in the paper, whose authors suggest the split may come more from disagree votes (pp. 981–982).';
 $('groups').innerHTML=A.size.map((n,g)=>`<div class="gc" style="border-color:${COL[g]}"><h3>Group ${L[g]} · ${n} guests</h3><p>Stands out on: “${ST[A.reps[g].j].s}” (${pct(A.reps[g].rate[g])} agree)</p></div>`).join('')+`<div class="gc" style="border-color:#cfe2d8"><h3>Between groups · ${A.placed.filter(q=>q.cross>=.25).length} guests</h3><p>A quarter or more of their agree votes went to statements their own group mostly rejects. Labels are provisional.</p></div>`;
 ['map','net'].forEach(v=>$('l-'+v).setAttribute('aria-pressed',lens===v));[2,3].forEach(v=>$('k'+v).setAttribute('aria-pressed',kmin===v));
 draw();table();hidden();brief();}
const CH=[['all','All'],['consensus','Consensus'],['divisive','Divisive'],['reframe','Reframes & flags'],['guest','Guest-written']];
function table(){const A=get(day,kmin);$('chips').innerHTML=CH.map(([k,t])=>`<button data-f="${k}" aria-pressed="${filter===k}">${t}</button>`).join('');
 const rows=A.stats.filter(st=>filter==='all'||filter===st.tag||(filter==='reframe'&&(st.tag==='reframe'||st.tag==='anti'))||(filter==='guest'&&KIND[ST[st.j].kind]==='guest-written'));
 $('tbl').innerHTML=`<thead><tr><th>Statement</th>${[...Array(A.G).keys()].map(g=>`<th>Group ${L[g]}</th>`).join('')}<th>Important to me</th><th>Reading</th></tr></thead><tbody>`+
  rows.map(st=>`<tr><td><strong>${st.j+1}.</strong> ${ST[st.j].t}<br><span class="kind">${KIND[ST[st.j].kind]} · day ${ST[st.j].day}</span></td>${st.rate.map((r,g)=>`<td><span class="pc"><i style="width:${Math.round((r||0)*60)}px;background:${COL[g]}"></i>${pct(r)}</span></td>`).join('')}<td><span class="pc">${st.tag==='identity'?'–':pct(st.imp)}</span></td><td><span class="tag t-${st.tag}">${TAG[st.tag]}</span></td></tr>`).join('')+'</tbody>';
 $('tbl-n').textContent=rows.length?`${rows.length} of ${A.stats.length} statements live on day ${day}. “Important to me” is the share of agree voters who also tapped it.`:'No statements match this filter on this day.';}
function hidden(){const A=get(day,kmin),n=A.placed.filter(q=>q.cross>=.25).length;$('br-n').textContent=Math.round(n/A.placed.length*100)+'%';
 $('br-t').textContent=`of placed guests on day ${day} (${n} of ${A.placed.length}) gave at least a quarter of their agree votes to statements their own group mostly rejects (under 45% agree) but another group backs (55% or more).`}
function brief(){const A=get(7,kmin),G=[...Array(A.G).keys()],li=(t,sm)=>`<li>${t}<small>${sm}</small></li>`,ul=a=>a.length?'<ul>'+a.join('')+'</ul>':'<p class="note">Nothing this week.</p>';
 const fix=A.stats.filter(s=>s.tag==='consensus').sort((a,b)=>b.imp-a.imp).map(s=>li(ST[s.j].s,`${pct(s.mn)} or more agree in every group · ${pct(s.imp)} say it matters`));
 const one=A.stats.filter(s=>s.tag==='divisive'&&s.mx>=.6&&s.rate.filter(r=>r!==null&&r!==s.mx).every(r=>r<=.3));
 const skip=one.map(s=>{const g=s.rate.indexOf(s.mx);return li(ST[s.j].s,`Group ${L[g]} ${pct(s.mx)}; every other group ${pct(Math.max(...s.rate.filter((r,h)=>h!==g)))} or less`)});
 const opt=A.stats.filter(s=>s.tag==='divisive'&&!one.includes(s)).map(s=>{const g=s.rate.indexOf(s.mx);return li(ST[s.j].s,`Strong in Group ${L[g]} (${pct(s.mx)}), weak in Group ${L[s.rate.indexOf(s.mn)]} (${pct(s.mn)})`)});
 const read=A.stats.filter(s=>s.tag==='reframe'||s.tag==='anti').map(s=>li(ST[s.j].s,s.tag==='anti'?'Anti-political: flagged, kept visible':`Reframes the issue · ${pct(s.imp)} of supporters say it matters`));
 $('brief').innerHTML=[['Fix before launch',fix],['Skip with confidence',skip],['Offer as an option',opt],['Read in full first',read]].map(([t,a])=>`<div class="bc"><h3>${t}</h3>${ul(a)}</div>`).join('');
 $('brief-l').textContent=`Generated from the simulated day-7 results with ${kmin===3?'at least 3 groups':'best-fit groups'} (${A.G} groups). It's a reading list for the chef, not a verdict. Try the grouping switch above and watch it change.`}
function tryit(){$('qs').innerHTML=TRY.map(j=>`<div class="q"><span>${ST[j].t}</span><div class="vb">${[[1,'Agree'],[-1,'Disagree'],[0,'Pass']].map(([v,t])=>`<button data-j="${j}" data-v="${v}" aria-pressed="${you[j]===v}">${t}</button>`).join('')}</div></div>`).join('');
 const A=get(7,kmin),xy=youXY(A),n=Object.keys(you).length;
 if(!xy){$('res').innerHTML='<p class="note" style="color:#b9d3c6;margin:0">Your result</p><p class="big">Vote on any statement to see where you land</p><p>Pol.is places people only by how they vote, not by who they are.</p>';return}
 const c=centroids(A),g=c.map((p,i)=>[Math.hypot(p[0]-xy[0],p[1]-xy[1]),i]).sort((a,b)=>a[0]-b[0])[0][1];
 const agreed=Object.keys(you).filter(j=>you[j]===1).map(Number),other=agreed.filter(j=>{const st=A.stats.find(s=>s.j===j);return st&&A.home[A.stats.indexOf(st)]!==g});
 $('res').innerHTML=`<p class="note" style="color:#b9d3c6;margin:0">Your result · ${n} of 6 voted</p><p class="big" style="color:${COL[g]}">You'd sit in Group ${L[g]}</p><p>Group ${L[g]} stands out on “${ST[A.reps[g].j].s}”.</p><p>${other.length?`But ${other.length} of your agree votes went to statements another group backs most, so you sit on one of the fuzzy edges.`:'All your agree votes went to statements your group backs most.'}</p><p class="note" style="color:#b9d3c6">${day===7&&lens==='map'?'Your star is on the opinion map above.':'Set the board to day 7 and the opinion map to see your star.'}</p>`}
$('l-map').onclick=()=>{lens='map';board()};$('l-net').onclick=()=>{lens='net';board()};$('k2').onclick=()=>{kmin=2;board();tryit()};$('k3').onclick=()=>{kmin=3;board();tryit()};
$('day').oninput=e=>{day=+e.target.value;board()};
$('chips').onclick=e=>{const b=e.target.closest('button');if(b){filter=b.dataset.f;table()}};
$('qs').onclick=e=>{const b=e.target.closest('button');if(!b)return;const j=+b.dataset.j,v=+b.dataset.v;if(you[j]===v)delete you[j];else you[j]=v;tryit();draw()};
board();tryit();
}
