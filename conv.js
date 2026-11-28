/* Conversiones de taller: avance, Vc, ángulos, rugosidad y dureza */
(()=>{
const fx=(v,n)=>String(+v.toFixed(n));
const par=(a,b,k,n)=>{$(a).addEventListener('input',()=>{const v=$(a).value;$(b).value=v===''?'':fx(+v*k,n)});
  $(b).addEventListener('input',()=>{const v=$(b).value;$(a).value=v===''?'':fx(+v/k,n)});$(a).dispatchEvent(new Event('input'))};
par('cfm','cfi',1/25.4,3);par('cfr','cfp',1/25.4,5);par('cvm','cvf',3.28084,1);
/* Vc -> S -> F */
function kv(){const vc=+$('kvc').value,d=+$('kd').value,f=+$('kf').value;
  if(vc>0&&d>0){const S=1000*vc/(Math.PI*d);$('kS').textContent=Math.round(S);$('kF').textContent=f>0?Math.round(S*f):'–'}
  else{$('kS').textContent='–';$('kF').textContent='–'}}
['kvc','kd','kf'].forEach(i=>$(i).addEventListener('input',kv));kv();
/* Ángulos */
function dec2gms(){const v=+$('adg').value,s=v<0?-1:1,a=Math.abs(v);let g=Math.floor(a),m=Math.floor((a-g)*60),sg=(a-g-m/60)*3600;
  sg=+sg.toFixed(2);if(sg>=60){sg=0;m++}if(m>=60){m=0;g++}$('ag').value=s*g;$('am').value=m;$('as').value=sg}
function gms2dec(){const g=+$('ag').value,m=+$('am').value,s=+$('as').value,sg=g<0?-1:1;$('adg').value=fx(sg*(Math.abs(g)+m/60+s/3600),6)}
$('adg').addEventListener('input',dec2gms);['ag','am','as'].forEach(i=>$(i).addEventListener('input',gms2dec));dec2gms();
/* Rugosidad */
const NR=[.025,.05,.1,.2,.4,.8,1.6,3.2,6.3,12.5,25,50];
const AC=['Superacabado, lapeado','Superacabado, lapeado','Lapeado, pulido','Rectificado fino, bruñido','Rectificado fino, bruñido','Rectificado, torneado fino','Torneado y fresado de acabado','Torneado y fresado normal','Desbaste fino, taladrado','Desbaste','Desbaste basto, sierra','Oxicorte, forja, fundición'];
$('rn').innerHTML=NR.map((r,i)=>`<option value="${i}">N${i+1} · Ra ${String(r).replace('.',',')}</option>`).join('');
function rug(fromN){
  if(fromN)$('rra').value=NR[+$('rn').value];
  const ra=+$('rra').value;if(!(ra>0)){['rrz','rui','rac'].forEach(i=>$(i).textContent='–');return}
  let i=0,b=1e9;NR.forEach((r,k)=>{const d=Math.abs(Math.log(ra/r));if(d<b){b=d;i=k}});
  if(!fromN)$('rn').value=String(i);
  $('rrz').textContent=fx(ra*4,2).replace('.',',')+' – '+fx(ra*7,2).replace('.',',');
  $('rui').textContent=Math.round(ra*39.37);$('rac').textContent='N'+(i+1)+' · '+AC[i];
}
$('rra').addEventListener('input',()=>rug(false));$('rn').addEventListener('change',()=>rug(true));rug(false);
/* Dureza (acero): HV, HB, HRC */
const DT=[[105,100,null],[158,150,null],[210,200,null],[238,226,20],[248,235,22],[266,253,25],[286,271,28],[302,286,30],[318,301,32],[345,327,35],[372,353,38],[392,371,40],[412,390,42],[446,421,45],[484,456,48],[513,481,50],[544,505,52],[595,null,55],[653,null,58],[697,null,60],[746,null,62],[832,null,65],[940,null,68]];
const col={HV:0,HB:1,HRC:2};
function interp(xc,yc,x){const r=DT.filter(t=>t[xc]!=null&&t[yc]!=null);if(r.length<2)return null;
  if(x<r[0][xc]||x>r[r.length-1][xc])return null;
  for(let k=0;k<r.length-1;k++){const a=r[k],b=r[k+1];if(x>=a[xc]&&x<=b[xc])return a[yc]+(b[yc]-a[yc])*(x-a[xc])/(b[xc]-a[xc])}return null}
function dur(){const sc=col[$('dsc').value],v=+$('dzv').value;
  const hv=sc===0?v:interp(sc,0,v);
  const show=(id,c,n)=>{const r=hv==null||!(v>0)?null:(c===0?hv:interp(0,c,hv));$(id).textContent=r==null?'–':(+r.toFixed(n))};
  show('dHV',0,0);show('dHB',1,0);show('dHRC',2,1);
  $('dRm').textContent=hv!=null&&v>0&&hv<=650?Math.round(hv*3.2/10)*10:'–';
  $('derr').textContent=hv==null&&$('dzv').value!==''?'Fuera del rango de la tabla (HV 105–940, HB 100–505, HRC 20–68).':'';}
$('dsc').addEventListener('change',dur);$('dzv').addEventListener('input',dur);dur();
})();
