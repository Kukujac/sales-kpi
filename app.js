var C=CONFIG,$=function(i){return document.getElementById(i)},S={kpi:[],daily:[],mix:[],mon:[]},F={month:'',country:'All',cluster:'All'},OV={},charts={},K=[],DD=[],
FLD=[['MTDTarget','mt'],['MTDActual','ma'],['YTDTarget','yt'],['YTDActual','ya'],['PriorMonth','pm'],['PriorYear','py']],
DF=[['OpeningBalance','o'],['TotalNewEnables','e'],['TotalNewNews','n'],['TotalReconnects','r'],['TotalDisconnects','x'],['UpGrades','u'],['DownGrades','g'],['ClosingBalance','c']];
/* ---------- data layer ---------- */
function num(v){return v===''||v==null||isNaN(+v)?null:+v}
function sum(a){a=a.filter(function(x){return x!=null});return a.length?a.reduce(function(p,q){return p+q},0):null}
var KN=['Month','Country','Cluster','Metric','MTDTarget','MTDActual','YTDTarget','YTDActual','PriorMonth','PriorYear','ActualDate','OpeningBalance','TotalNewEnables','TotalNewNews','TotalReconnects','TotalDisconnects','UpGrades','DownGrades','ClosingBalance','Product','Share','Target','Actual'],DM=['Sales','Inactive Renewals','Churn','Active Portfolio EoM','Monthly Growth'],SNAP={};
function csv(t){var L=t.replace(/\r/g,'').split('\n').filter(function(l){return l.trim()});
if(L.length>1&&/^ActualDate$/i.test(L[0].trim())&&/^OpeningBalance/i.test(L[1].trim())){L[0]=L[0].trim()+' '+L[1].trim();L.splice(1,1)}
var d=L[0].indexOf('\t')>-1?'\t':L[0].indexOf(';')>-1?';':L[0].indexOf(',')>-1?',':/\s+/,
sp=function(l){return l.trim().split(d).map(function(s){return s.trim().replace(/^"|"$/g,'')})},
h=sp(L[0]).map(function(x){return KN.filter(function(n){return n.toLowerCase()==x.toLowerCase()})[0]||x});
return L.slice(1).map(function(l){var c=sp(l),o={};h.forEach(function(k,i){o[k]=c[i]});return o}).filter(function(o){return o.ActualDate===undefined||/^\d{4}-\d{2}-\d{2}/.test(o.ActualDate)})}
function fixDaily(){S.daily=S.daily.filter(function(r){return r.ActualDate}).map(function(r){r.Country=r.Country||C.defaultCountry;return r})}
/* month-end snapshot per country and month, from the Daily Movement data */
function snaps(){var m={};S.daily.forEach(function(r){var d=r.ActualDate.slice(0,10),k=r.Country+'|'+d.slice(0,7),s=m[k];if(!s||d>s.d)m[k]={d:d,o:num(r.OpeningBalance),e:num(r.TotalNewEnables),r:num(r.TotalReconnects),x:num(r.TotalDisconnects),cl:num(r.ClosingBalance)}});return m}
function sh(m,n){var d=new Date(m+'-01T00:00:00Z');d.setUTCMonth(d.getUTCMonth()+n);return d.toISOString().slice(0,7)}
function val(s,id){return !s?null:id=='Monthly Growth'?s.cl-s.o:id=='Active Portfolio EoM'?s.cl:{'Sales':s.e,'Inactive Renewals':s.r,'Churn':s.x}[id]}
var MN=['jan','feb','mar','apr','may','jun','jul','aug','sep','oct','nov','dec'],SER={},CS=[];
function curYear(){var y=S.daily.map(function(r){return r.ActualDate.slice(0,4)}).sort().pop();return y||String(C.defaultYear||new Date().getFullYear())}
function fixMon(){var y=curYear(),al=C.aliases||{};S.mon=S.mon.map(function(r){var m=String(r.Month||'').trim(),i=MN.indexOf(m.slice(0,3).toLowerCase()),nn=function(v){return num(String(v==null?'':v).replace(/[,'"\s]/g,''))};
if(i>-1&&!/^\d{4}/.test(m))m=y+'-'+('0'+(i+1)).slice(-2);var mt=String(r.Metric||'').trim();return {Country:r.Country||C.defaultCountry,Month:m,Metric:al[mt.toLowerCase()]||mt,Target:nn(r.Target),Actual:nn(r.Actual)}}).filter(function(r){return /^\d{4}-\d{2}$/.test(r.Month)&&r.Metric})}
function parseBlocks(t){var out=[],p=t.split(/^\s*['"]?(Base|New Acquisition|Revenue)['"]?\s*$/im);for(var i=1;i<p.length;i+=2){var tk=p[i+1].replace(/['"]/g,'').split(/\s+/).filter(function(x){return x&&!/^(month|target|actual)$/i.test(x)});for(var j=0;j+2<tk.length;j+=3)out.push({Month:tk[j],Metric:p[i],Target:tk[j+1],Actual:tk[j+2]})}return out}
/* value of one KPI in month m, summed over the selected countries: t='a' actual (daily report first, then monthly file), t='t' target */
function mv(id,m,t){var out=[];for(var i=0;i<CS.length;i++){var c=CS[i],v=null;if(t=='a'){if(DM.indexOf(id)>-1)v=val(SNAP[c+'|'+m],id);if(v==null){var s=SER[c+'|'+m+'|'+id];v=s?s.a:null}}else{var q=SER[c+'|'+m+'|'+id];v=q?q.t:null}if(v==null)return null;out.push(v)}return out.length?sum(out):null}
function derive(id,d,o){var m=F.month,v;
var put=function(k,x){if(x!=null&&!(C.actualsFrom!='daily'&&o[k]!=null))o[k]=x};put('ma',mv(id,m,'a'));put('mt',mv(id,m,'t'));put('pm',mv(id,sh(m,-1),'a'));put('py',mv(id,sh(m,-12),'a'));
if(id=='Monthly Growth'){var P='Active Portfolio EoM',cu=mv(P,m,'t'),pr=mv(P,sh(m,-1),'t');if(o.mt==null&&cu!=null&&pr!=null)o.mt=cu-pr;if(o.ma==null){var a1=mv(P,m,'a'),a0=mv(P,sh(m,-1),'a');if(a1!=null&&a0!=null)o.ma=a1-a0}}
if(d.ytd=='last'){put('ya',o.ma);put('yt',o.mt)}
else if(d.ytd=='sum'){var y0=m.slice(0,4)+'-01',A=o.ma,T=o.mt,x=sh(m,-1),ok=A!=null&&T!=null;while(ok&&x>=y0){var a=mv(id,x,'a'),t=mv(id,x,'t');if(a==null||t==null)ok=false;else{A+=a;T+=t}x=sh(x,-1)}if(ok){put('ya',A);put('yt',T)}}}
function uniq(a,k){return a.map(function(r){return r[k]}).filter(function(v,i,s){return v&&s.indexOf(v)==i}).sort()}
function load(k){return fetch(C.sources[k]).then(function(r){if(!r.ok)throw 0;return r.text()}).catch(function(){return (window.EMBEDDED||{})[k]||''}).then(function(t){S[k]=t?csv(t):[];if(k=='daily')fixDaily()})}
function match(r){return (!F.month||r.Month==F.month)&&(F.country=='All'||r.Country==F.country)&&(F.cluster=='All'||r.Cluster==F.cluster)}
function compute(){SNAP=snaps();SER={};S.mon.forEach(function(r){SER[r.Country+'|'+r.Month+'|'+r.Metric]={t:r.Target,a:r.Actual}});CS=uniq(S.daily.concat(S.mon,S.kpi),'Country').filter(function(c){return F.country=='All'||c==F.country});var rows=S.kpi.filter(match),ids=C.metrics.map(function(m){return m.id});uniq(rows,'Metric').forEach(function(i){if(ids.indexOf(i)<0)ids.push(i)});
K=ids.map(function(id){var d=C.metrics.filter(function(m){return m.id==id})[0]||{},o={n:id,inv:d.inv,nm:d.nm,usd:d.usd},rs=rows.filter(function(r){return r.Metric==id});
FLD.forEach(function(p){o[p[1]]=sum(rs.map(function(r){return num(r[p[0]])}))});if(F.month)derive(id,d,o);FLD.forEach(function(p){var q=OV[id+'|'+p[1]];if(q!=null)o[p[1]]=q});return o}).filter(function(o){return o.ma!=null||o.mt!=null});
var m={};S.daily.filter(function(r){return F.country=='All'||r.Country==F.country}).forEach(function(r){var d=r.ActualDate.slice(0,10),o=m[d]||(m[d]={d:d,o:0,e:0,n:0,r:0,x:0,u:0,g:0,c:0});DF.forEach(function(p){o[p[1]]+=num(r[p[0]])||0})});
DD=Object.keys(m).sort().map(function(d){return m[d]})}
function g(n){return K.filter(function(x){return x.n==n})[0]||{}}
/* ---------- formatting ---------- */
function css(v){return getComputedStyle(document.documentElement).getPropertyValue(v).trim()}
function f(v,r){if(v==null||isNaN(v))return '–';var s=Math.abs(Math.round(v)).toLocaleString('en-US');if(r&&r.usd)s='$'+s;return (v<0?'−':'')+s}
function ach(a,t,r){return r.nm||t==null||t<=0||a==null?null:a/t*100}
function st(p,r){if(p==null)return '';if(r.inv)return p<=100?'good':p<=120?'amb':'bad';return p>=100?'good':p>=80?'amb':'bad'}
function colr(c){return {good:css('--good'),amb:css('--amb'),bad:css('--bad')}[c]||css('--mut')}
function mlabel(m){return m?new Date(m+'-01').toLocaleString('en-US',{month:'long',year:'numeric',timeZone:'UTC'}):'All months'}
function mk(id,cfg){if(charts[id])charts[id].destroy();cfg.options=cfg.options||{};cfg.options.maintainAspectRatio=false;cfg.options.animation={duration:300};charts[id]=new Chart($(id),cfg)}
function theme(){Chart.defaults.color=css('--lab');Chart.defaults.borderColor=css('--bd');Chart.defaults.font.size=12;Chart.defaults.font.weight='500';Chart.defaults.plugins.legend.labels.boxWidth=8;Chart.defaults.plugins.legend.labels.boxHeight=8;Chart.defaults.font.family="'IBM Plex Sans',system-ui,sans-serif"}
function range(){var a=$('fr').value,b=$('to').value;return DD.filter(function(r){return r.d>=a&&r.d<=b})}
/* ---------- views ---------- */
function ring(p,c){var L=2*Math.PI*21,d=Math.min(p,100)/100*L;return '<svg class="rg" viewBox="0 0 54 54"><circle cx="27" cy="27" r="21" fill="none" stroke="'+css('--bd')+'" stroke-width="6"/><circle cx="27" cy="27" r="21" fill="none" stroke="'+colr(c)+'" stroke-width="6" stroke-linecap="round" stroke-dasharray="'+d+' '+L+'" transform="rotate(-90 27 27)"/><text x="27" y="31" text-anchor="middle" font-size="11" font-weight="600" fill="'+css('--tx')+'">'+Math.round(p)+'%</text></svg>'}
function pill(r){var c=st(ach(r.ma,r.mt,r),r);return c?'<span class="pill pill-'+c+'">'+{good:'ON TRACK',amb:'AT RISK',bad:'OFF TARGET'}[c]+'</span>':'<span class="pill pill-n">N/M</span>'}
function cards(){$('cards').innerHTML=C.cards.filter(function(x){return g(x.m).n}).map(function(x){var r=g(x.m),p=ach(r.ma,r.mt,r),c=st(p,r),d=(r.ma||0)-(r.mt||0),fav=(r.inv?-d:d)>=0,sub=x.open&&r.pm?'Opening '+f(r.pm)+' ('+((r.ma-r.pm)/r.pm*100).toFixed(2).replace('-','−')+'%)':'Target '+f(r.mt,r);
return '<div class="col-6 col-md-4 col-xl-2"><div class="kc"><div class="kl">'+x.t+'</div><div class="kb">'+(p==null?'':ring(p,c))+'<div><div class="kv">'+f(r.ma,r)+'</div><div class="ks">'+sub+'</div></div></div><div class="kd '+(fav?'good':'bad')+'">'+(d>=0?'↑ ':'↓ ')+f(Math.abs(d),r)+' vs target</div></div></div>'}).join('')}
function insights(){var o=[];K.forEach(function(r){var p=ach(r.ma,r.mt,r),c=st(p,r),y=ach(r.ya,r.yt,r);if(r.nm){if(r.ma<0)o.push({c:'bad',t:r.n+' is negative',b:f(r.ma,r)+' this month against a target of '+f(r.mt,r)});return}
o.push({c:c||'amb',t:r.n+(c=='good'?' on target':c=='amb'?' at risk':' off target'),b:'MTD '+f(r.ma,r)+' vs '+f(r.mt,r)+(p==null?'':' ('+p.toFixed(0)+'%)')})});
var w={bad:0,amb:1,good:2};o.sort(function(x,y){return w[x.c]-w[y.c]});
$('ins').innerHTML=o.slice(0,3).map(function(x){return '<div class="al al-'+x.c+'"><b>'+x.t+'</b><div>'+x.b+'</div></div>'}).join('')||'<div class="mut">No data for this selection.</div>'}
function table(){var h='<thead><tr class="grp"><th></th><th colspan="4" class="g1">Month to date</th><th colspan="4" class="g2">Year to date</th><th colspan="3" class="g3">Comparatives</th></tr><tr><th>KPI</th><th class="text-end">Monthly target</th><th class="text-end">MTD actual</th><th class="text-end">Variance</th><th>Achievement</th><th class="text-end">YTD target</th><th class="text-end">YTD actual</th><th class="text-end">Variance</th><th>Achievement</th><th class="text-end">Prior month</th><th class="text-end">Prior year</th><th>Status</th></tr></thead><tbody>';
function pc(a,t,r){if(a==null||t==null)return '<td class="text-end mut">–</td><td class="mut">–</td>';var p=ach(a,t,r),d=a-t,fav=(r.inv?-d:d)>=0;return '<td class="text-end '+(fav?'good':'bad')+'">'+(d>0?'+':'')+f(d,r)+'</td><td>'+(p==null?'<span class="mut">n/m</span>':'<span class="'+st(p,r)+'">'+p.toFixed(1)+'%</span><div class="progress"><div class="progress-bar" style="width:'+Math.min(p,100)+'%;background:'+colr(st(p,r))+'"></div></div>')+'</td>'}
function inp(r,k){return '<input type="number" class="form-control form-control-sm tgt ms-auto" data-m="'+r.n+'" data-k="'+k+'" value="'+(r[k]==null?'':r[k])+'" aria-label="'+r.n+' '+k+'">'}
K.forEach(function(r){h+='<tr><td class="fw-semibold">'+r.n+'</td><td>'+inp(r,'mt')+'</td><td class="text-end">'+f(r.ma,r)+'</td>'+pc(r.ma,r.mt,r)+'<td>'+inp(r,'yt')+'</td><td class="text-end">'+f(r.ya,r)+'</td>'+pc(r.ya,r.yt,r)+'<td class="text-end">'+f(r.pm,r)+'</td><td class="text-end">'+f(r.py,r)+'</td><td>'+pill(r)+'</td></tr>'});
$('t').innerHTML=K.length?h+'</tbody>':'<tbody><tr><td class="mut">No KPI data for this selection.</td></tr></tbody>'}
function chartsKpi(){if(!K.length)return;var L=K.filter(function(r){return !r.nm}),line={id:'l',afterDraw:function(c){var x=c.scales.x.getPixelForValue(100),a=c.chartArea,q=c.ctx;q.save();q.strokeStyle=css('--bad');q.setLineDash([4,3]);q.beginPath();q.moveTo(x,a.top);q.lineTo(x,a.bottom);q.stroke();q.restore()}};
mk('cA',{type:'bar',plugins:[line],data:{labels:L.map(function(r){return r.n}),datasets:[{label:'Month to date',data:L.map(function(r){return ach(r.ma,r.mt,r)}),backgroundColor:css('--c1')},{label:'Year to date',data:L.map(function(r){return ach(r.ya,r.yt,r)}),backgroundColor:css('--c2')}]},options:{indexAxis:'y',scales:{x:{min:0,max:200,ticks:{callback:function(v){return v+'%'}}}},plugins:{tooltip:{callbacks:{label:function(c){return c.dataset.label+': '+c.parsed.x.toFixed(1)+'%'}}}}}});
var r=K[+$('mx').value]||K[0],ds=[{label:'Target',data:[r.mt,r.yt],backgroundColor:css('--mut')},{label:'Actual',data:[r.ma,r.ya],backgroundColor:css('--c1')},{label:'Prior month',data:[r.pm,null],backgroundColor:css('--c3')}];if(r.py!=null)ds.push({label:'Prior year',data:[r.py,null],backgroundColor:css('--c2')});
mk('cB',{type:'bar',data:{labels:['Month to date','Year to date'],datasets:ds},options:{scales:{y:{ticks:{callback:function(v){return (r.usd?'$':'')+v.toLocaleString('en-US')}}}},plugins:{tooltip:{callbacks:{label:function(c){return c.dataset.label+': '+f(c.parsed.y,r)}}}}}});
bridge();mix()}
function bridge(){var B=C.bridge,b=g(B.open).pm,e=g(B.close).ma;if(charts.cE){charts.cE.destroy();delete charts.cE}if(b==null||e==null)return;var run=b,it=[];
B.add.forEach(function(n){var v=g(n).ma||0;it.push({l:n,a:[run,run+v],c:css('--good')});run+=v});B.sub.forEach(function(n){var v=g(n).ma||0;it.push({l:n,a:[run-v,run],c:css('--bad')});run-=v});
var lo=Math.floor(Math.min.apply(null,[b,e].concat(it.map(function(x){return x.a[0]})))*0.85/1000)*1000,na=B.add.length;
mk('cE',{type:'bar',data:{labels:['Opening'].concat(it.map(function(x){return x.l.split(' ')}),['Closing']),datasets:[{data:[[lo,b]].concat(it.map(function(x){return x.a}),[[lo,e]]),backgroundColor:[css('--c1')].concat(it.map(function(x){return x.c}),[css('--c1')])}]},options:{plugins:{legend:{display:false},tooltip:{callbacks:{label:function(c){var v=c.raw,i=c.dataIndex;return i==0||i>it.length?f(v[1]):(i<=na?'+':'−')+f(v[1]-v[0])}}}},scales:{y:{min:lo},x:{ticks:{maxRotation:0}}}}})}
function mix(){var rows=S.mix.filter(match),P=uniq(rows,'Product');if(charts.cF){charts.cF.destroy();delete charts.cF}$('mixT').innerHTML='';if(!P.length)return;
var d=P.map(function(p){var v=rows.filter(function(r){return r.Product==p}).map(function(r){return num(r.Share)});return sum(v)/v.length}),col=[css('--c1'),css('--c3'),css('--c4'),css('--c2')];
mk('cF',{type:'doughnut',data:{labels:P,datasets:[{data:d,backgroundColor:col,borderColor:css('--card')}]},options:{cutout:'66%',plugins:{legend:{display:false},tooltip:{callbacks:{label:function(c){return c.label+': '+c.parsed.toFixed(2)+'%'}}}}}});
$('mixT').innerHTML=P.map(function(p,i){return '<div class="mr"><span><i style="background:'+col[i%4]+'"></i>'+p+'</span><b>'+d[i].toFixed(2)+'%</b></div>'}).join('')}
function chartsDaily(){var R=range(),lb=R.map(function(r){return r.d.slice(5)});
mk('cC',{type:'bar',data:{labels:lb,datasets:[{type:'bar',yAxisID:'y',label:'Closing balance',data:R.map(function(r){return r.c}),backgroundColor:css('--c1'),borderRadius:2,order:2},{type:'line',label:'Disconnects (MTD)',data:R.map(function(r){return r.x}),borderColor:css('--c3'),backgroundColor:css('--c3'),yAxisID:'y1',pointRadius:2,tension:.3,order:1}]},options:{scales:{y:{position:'left',beginAtZero:true},y1:{position:'right',beginAtZero:true,grid:{drawOnChartArea:false}},x:{ticks:{maxRotation:0,autoSkip:true,maxTicksLimit:8}}}}});
mk('cD',{type:'line',data:{labels:lb,datasets:[{label:'Enables',data:R.map(function(r){return r.e}),borderColor:css('--good'),pointRadius:0,tension:.25},{label:'Reconnects',data:R.map(function(r){return r.r}),borderColor:css('--amb'),pointRadius:0,tension:.25},{label:'Disconnects',data:R.map(function(r){return r.x}),borderColor:css('--bad'),pointRadius:0,tension:.25}]},options:{scales:{x:{ticks:{maxRotation:0,autoSkip:true,maxTicksLimit:8}}}}})}
/* ---------- controls ---------- */
function opts(a){return a.map(function(v){return '<option value="'+v+'">'+v+'</option>'}).join('')}
function filters(keep){var ms=uniq(S.kpi.concat(S.mon,S.daily.map(function(r){return {Month:r.ActualDate.slice(0,7)}})),'Month').reverse();if(!keep||ms.indexOf(F.month)<0)F.month=ms[0]||'';
$('fm').innerHTML=ms.map(function(m){return '<option value="'+m+'">'+mlabel(m)+'</option>'}).join('')||'<option value="">All months</option>';$('fm').value=F.month;
var cs=['All'].concat(uniq(S.kpi.concat(S.daily,S.mon),'Country'));$('fc').innerHTML=opts(cs);if(cs.indexOf(F.country)<0)F.country='All';$('fc').value=F.country;
var ks=['All'].concat(uniq(S.kpi,'Cluster'));$('fk').innerHTML=opts(ks);if(ks.indexOf(F.cluster)<0)F.cluster='All';$('fk').value=F.cluster}
function refresh(){var prev=$('mx').value;compute();$('sub').textContent=(F.country=='All'?'All countries':F.country)+(F.cluster!='All'?', '+F.cluster+' cluster':'')+', '+mlabel(F.month);
$('mx').innerHTML=K.map(function(r,i){return '<option value="'+i+'">'+r.n+'</option>'}).join('');if(prev&&K[+prev])$('mx').value=prev;
var o=opts(DD.map(function(r){return r.d}));$('fr').innerHTML=o;$('to').innerHTML=o;if(DD.length){$('fr').value=DD[0].d;$('to').value=DD[DD.length-1].d}
draw()}
function draw(){theme();cards();insights();table();chartsKpi();chartsDaily()}
['fm','fc','fk'].forEach(function(id){$(id).onchange=function(){F.month=$('fm').value;F.country=$('fc').value;F.cluster=$('fk').value;OV={};refresh()}});
$('mx').onchange=function(){theme();chartsKpi()};
$('fr').onchange=$('to').onchange=function(){theme();chartsDaily()};
$('t').addEventListener('change',function(e){var t=e.target;if(t.dataset.k){OV[t.dataset.m+'|'+t.dataset.k]=t.value===''?null:+t.value;compute();draw()}});
$('rs').onclick=function(){OV={};Promise.all(['kpi','daily','mix','mon'].map(load)).then(function(){fixMon();filters();refresh();$('msg').textContent='Data reloaded from source.'})};
function setTheme(t){document.documentElement.setAttribute('data-theme',t);document.documentElement.setAttribute('data-bs-theme',t);if(K.length||DD.length)draw()}
$('up').onchange=function(e){var fr=new FileReader();fr.onload=function(){try{var t=fr.result,blk=/^\s*['"]?(Base|New Acquisition|Revenue)['"]?\s*$/im.test(t),rows=blk?parseBlocks(t):csv(t),ks=Object.keys(rows[0]||{}),k=blk?'mon':ks.indexOf('ActualDate')>-1?'daily':ks.indexOf('Target')>-1&&ks.indexOf('Actual')>-1?'mon':ks.indexOf('Metric')>-1?'kpi':ks.indexOf('Share')>-1?'mix':null;
if(!k)throw 0;S[k]=rows;if(k=='daily')fixDaily();if(k=='mon'){fixMon();rows=S.mon}OV={};filters(true);refresh();$('msg').textContent='Loaded '+rows.length+' '+k+' rows from the file.'}catch(err){$('msg').textContent='That file was not recognised. Check the column headers in the README.'}};fr.readAsText(e.target.files[0]);e.target.value=''};
/* ---------- start ---------- */
setTheme('light');
Promise.all(['kpi','daily','mix','mon'].map(load)).then(function(){fixMon();filters();refresh()});
