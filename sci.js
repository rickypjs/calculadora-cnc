/* Calculadora científica (sin eval: analizador propio) */
(()=>{
let ans=0,deg=true,mem=0;const hist=[];
try{mem=+localStorage.getItem('cncpro_mem')||0}catch(e){}
const R=Math.PI/180;
const FN={sin:x=>Math.sin(deg?x*R:x),cos:x=>Math.cos(deg?x*R:x),tan:x=>Math.tan(deg?x*R:x),
 asin:x=>Math.asin(x)/(deg?R:1),acos:x=>Math.acos(x)/(deg?R:1),atan:x=>Math.atan(x)/(deg?R:1),
 sqrt:Math.sqrt,raiz:Math.sqrt,ln:Math.log,log:Math.log10,abs:Math.abs,exp:Math.exp};
function calc(src){
  const s=src.replace(/,/g,'.').replace(/×/g,'*').replace(/÷/g,'/').replace(/[−–]/g,'-').replace(/π/g,'pi').replace(/√/g,'sqrt').replace(/²/g,'^2').replace(/³/g,'^3').toLowerCase();
  const tk=[];const re=/\s*(\d+\.?\d*(?:e[+-]?\d+)?|\.\d+|[a-z]+|[-+*/^()!%])/y;let m,p=0;
  while(p<s.length){re.lastIndex=p;m=re.exec(s);if(!m){if(/^\s*$/.test(s.slice(p)))break;throw 0}tk.push(m[1]);p=re.lastIndex}
  let i=0;const pk=()=>tk[i],nx=()=>tk[i++];
  const isStart=t=>t!==undefined&&(/^[\d.]/.test(t)||/^[a-z]/.test(t)||t==='(');
  function expr(){let v=term();while(pk()==='+'||pk()==='-'){const o=nx(),r=term();v=o==='+'?v+r:v-r}return v}
  function term(){let v=unary();for(;;){if(pk()==='*'||pk()==='/'){const o=nx(),r=unary();v=o==='*'?v*r:v/r}else if(isStart(pk()))v*=unary();else return v}}
  function unary(){if(pk()==='-'){nx();return -unary()}if(pk()==='+'){nx();return unary()}return power()}
  function power(){const b=post();if(pk()==='^'){nx();return Math.pow(b,unary())}return b}
  function post(){let v=prim();while(pk()==='!'||pk()==='%'){const o=nx();if(o==='%')v/=100;else{if(v<0||v>170||v%1)throw 0;let f=1;for(let k=2;k<=v;k++)f*=k;v=f}}return v}
  function prim(){const t=nx();if(t===undefined)throw 0;
    if(/^[\d.]/.test(t))return parseFloat(t);
    if(t==='('){const v=expr();if(nx()!==')')throw 0;return v}
    if(t==='pi')return Math.PI;if(t==='e')return Math.E;if(t==='ans')return ans;
    if(FN[t]){let a;if(pk()==='('){nx();a=expr();if(nx()!==')')throw 0}else a=power();return FN[t](a)}
    throw 0}
  const v=expr();if(i<tk.length)throw 0;return v;
}
const fmt=v=>{if(!isFinite(v))return 'Error';const r=+v.toPrecision(12);return String(Math.abs(r)<1e-12?0:r)};
const X=$('scx'),Rz=$('scr');
function ver(){try{const v=calc(X.value);Rz.textContent=X.value.trim()?'= '+fmt(v):'';Rz.style.opacity='.6'}catch(e){Rz.textContent=''}}
function igual(){if(!X.value.trim())return;let v;try{v=calc(X.value)}catch(e){Rz.textContent='Error de sintaxis';Rz.style.opacity='1';return}
  try{const r=fmt(v);if(r==='Error'){Rz.textContent='Error: división por cero o fuera de rango';Rz.style.opacity='1';return}
  hist.unshift(X.value+' = '+r);hist.length=Math.min(hist.length,5);ans=+r;X.value=r;Rz.textContent='= '+r;Rz.style.opacity='1';
  $('sch').innerHTML=hist.map(h=>`<div>${h.replace(/[<&>]/g,'')}</div>`).join('')}
  catch(e){Rz.textContent='Error de sintaxis';Rz.style.opacity='1'}}
function ins(t){const a=X.selectionStart??X.value.length,b=X.selectionEnd??X.value.length;X.value=X.value.slice(0,a)+t+X.value.slice(b);const c=a+t.length;X.focus({preventScroll:true});try{X.setSelectionRange(c,c)}catch(e){}ver()}
$('sck').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const k=b.dataset.k;
  if(k==='=')igual();else if(k==='C'){X.value='';Rz.textContent=''}
  else if(k==='DEL'){const a=X.selectionStart??X.value.length;if(a>0){X.value=X.value.slice(0,a-1)+X.value.slice(a);try{X.setSelectionRange(a-1,a-1)}catch(e){}}ver()}
  else if(k==='MODO'){deg=!deg;b.textContent=deg?'GRA':'RAD';ver()}
  else if(k==='NEG')ins('-(');
  else if(k[0]==='M'&&k.length<=2){
    const cur=()=>{try{return X.value.trim()?calc(X.value):ans}catch(e){return null}};
    if(k==='MC')mem=0;else if(k==='MR'){ins(fmt(mem));return}
    else{const v=cur();if(v==null||!isFinite(v)){Rz.textContent='Error de sintaxis';return}
      if(k==='MS')mem=v;else if(k==='M+')mem+=v;else if(k==='M-')mem-=v;}
    memShow();}
  else ins(k)});
function memShow(){try{localStorage.setItem('cncpro_mem',String(mem))}catch(e){}
  const m=$('scmem');m.textContent=mem?'M = '+fmt(mem):'';m.style.visibility=mem?'visible':'hidden'}
memShow();
function modo(n){$('sck').classList.toggle('normal',n==='normal');
  document.querySelectorAll('#scmode button').forEach(b=>b.classList.toggle('on',b.dataset.m===n));
  try{localStorage.setItem('cncpro_scmode',n)}catch(e){}}
$('scmode').addEventListener('click',e=>{const b=e.target.closest('button');if(b)modo(b.dataset.m)});
let m0='cientifica';try{m0=localStorage.getItem('cncpro_scmode')||m0}catch(e){}modo(m0);
X.addEventListener('input',ver);X.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();igual()}});
$('sch').addEventListener('click',e=>{const d=e.target.closest('div');if(d){X.value=d.textContent.split(' = ')[1]||'';ver()}});
})();
