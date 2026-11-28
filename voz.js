/* ===== Dictado por voz ===== */
(()=>{
const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
const N=s=>s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'');
const isN=t=>t!==null&&typeof t==='object';

/* --- Números dictados en palabras --- */
const U={cero:0,un:1,uno:1,una:1,dos:2,tres:3,cuatro:4,cinco:5,seis:6,siete:7,ocho:8,nueve:9,diez:10,once:11,doce:12,trece:13,catorce:14,quince:15,dieciseis:16,diecisiete:17,dieciocho:18,diecinueve:19,veinte:20,veintiun:21,veintiuno:21,veintiuna:21,veintidos:22,veintitres:23,veinticuatro:24,veinticinco:25,veintiseis:26,veintisiete:27,veintiocho:28,veintinueve:29};
const T={treinta:30,cuarenta:40,cincuenta:50,sesenta:60,setenta:70,ochenta:80,noventa:90};
const H={cien:100,ciento:100};
'dos tres cuatro quin seis sete ocho nove'.split(' ').forEach((p,i)=>{const w=p==='quin'?'quinient':p+'cient';H[w+'os']=H[w+'as']=(i+2)*100});
const STOP=new Set(['agujeros','agujero','dientes','labios','filos','taladros','hilos']);
function readInt(w,i){
  if(w[i]==='cero')return{v:0,j:i+1};
  let tot=0,cur=0,last='',j=i,any=false;
  for(;j<w.length;j++){
    const x=w[j];
    if(typeof x!=='string')break;
    if(x in H&&cur===0){cur=H[x];last='H'}
    else if(x in T&&cur%100===0){cur+=T[x];last='T'}
    else if(x==='y'&&last==='T'&&U[w[j+1]]>0&&U[w[j+1]]<10)continue;
    else if(x in U&&x!=='cero'&&(cur%100===0||(last==='T'&&U[x]<10))){cur+=U[x];last='U'}
    else if(x==='mil'&&tot===0){tot=(cur||1)*1000;cur=0;last='M'}
    else break;
    any=true;
  }
  return any?{v:tot+cur,j}:null;
}
function numTok(s){
  const m=typeof s==='string'&&s.match(/^(-?)(\d+(?:[.,]\d+)*)$/);if(!m)return null;
  let b=m[2];
  if(b.includes(','))b=b.replace(/\./g,'').replace(',','.');
  else if(/^[1-9]\d{0,2}(\.\d{3})+$/.test(b))b=b.replace(/\./g,'');
  const v=parseFloat(b);return isFinite(v)?(m[1]?-v:v):null;
}
function tokens(txt){
  const s=N(txt).replace(/ø/g,' diametro ').replace(/[º°]/g,' grados ').replace(/[–−]/g,'-')
    .replace(/([a-z])(\d)/g,'$1 $2').replace(/(\d)([a-z])/g,'$1 $2');
  const w=s.split(/[\s;:!?¿¡()"'«»]+/).map(t=>t.replace(/^[.,]+|[.,]+$/g,'')).filter(Boolean);
  const out=[];
  for(let i=0;i<w.length;){
    let k=i,neg=false;
    if((w[k]==='menos'||w[k]==='negativo')&&k+1<w.length&&(numTok(w[k+1])!==null||readInt(w,k+1))){neg=true;k++}
    let v=null,j=k;const nt=numTok(w[k]);
    if(nt!==null){v=nt;j=k+1}else{const r=readInt(w,k);if(r){v=r.v;j=r.j}}
    if(v===null){out.push(w[i]);i++;continue}
    const sp=w[j];
    if(Number.isInteger(v)&&!/[.,]/.test(w[k])&&(sp==='coma'||sp==='punto'||(sp==='con'&&!STOP.has(w[j+2]||'')))){
      let d='',q=j+1;
      while(w[q]==='cero'){d+='0';q++}
      if(/^\d+$/.test(w[q]||'')){d+=w[q];q++}
      else{const r=readInt(w,q);if(r){d+=r.v;q=r.j;if(r.v<10)while(U[w[q]]!==undefined&&U[w[q]]<10){d+=U[w[q]];q++}}}
      if(d){v=parseFloat(Math.abs(v)+'.'+d)*(v<0?-1:1);j=q}
    }
    if(w[j]==='y'&&w[j+1]==='medio'&&Number.isInteger(v)){v+=v<0?-.5:.5;j+=2}
    out.push({n:neg?-v:v});i=j;
  }
  return out;
}

/* --- Palabras clave por pestaña: "id>frase|frase" y "id=valor>frase|frase" (desplegables) --- */
function defs(f,s){
  const d=[];
  (f||'').split(';').filter(Boolean).forEach(e=>{const[id,p]=e.split('>');d.push({key:id,ph:p.split('|')})});
  (s||'').split(';').filter(Boolean).forEach(e=>{const i=e.indexOf('>'),[id,v]=e.slice(0,i).split('=');d.push({key:id,v,sel:1,ph:e.slice(i+1).split('|')})});
  return d;
}
const CFG={
 t1:{kw:defs('n>numero de agujeros|agujeros|agujero|taladros|numero;d>diametro del circulo|diametro|circulo;a0>angulo inicial|angulo de inicio|angulo|desfase|primer agujero|grados;cx>centro x|centro equis|equis|x;cy>centro y|centro i|y griega|i griega',
   'dir=1>antihorario|sentido antihorario|contrario a las agujas;dir=-1>horario|sentido horario'),
   ex:'«diámetro 205, 8 agujeros, ángulo 22,5»'},
 t2:{kw:defs('D>diametro de la herramienta|diametro de herramienta|diametro;z>numero de dientes|dientes|diente|labios|filos|cortes|zeta;vc>velocidad de corte|velocidad|vc|uve ce;fz>avance por diente|avance por vuelta|avance|fz|efe zeta',
   'op=fresa>fresado|fresar|fresa;op=broca>taladrado|taladrar|broca;her=HSS>hss|acero rapido;her=Metal duro>metal duro|widia;her=Plaquitas>plaquitas|plaquita|insertos;mat=Acero bajo carbono (C45)>bajo carbono|acero al carbono|acero normal|acero;mat=Acero aleado / bonificado>acero aleado|aleado|bonificado;mat=Inoxidable (AISI 304)>acero inoxidable|inoxidable|inox;mat=Fundición gris>fundicion gris|fundicion;mat=Aluminio>aluminio;mat=Latón / bronce>laton|bronce;mat=Titanio>titanio;mat=Plástico (POM/PA)>plastico|nylon|poliamida|delrin'),
   ex:'«aluminio, metal duro, diámetro 10, 3 dientes»'},
 t3:{kw:defs('rlen>longitud de rosca|longitud|largo|profundidad',
   'ser=Métrica fina>metrica fina|fina;ser=Métrica gruesa>metrica gruesa|gruesa|metrica normal;ser=UNC>unc|u n c;ser=UNF>unf|u n f;ser=Gas BSP (G)>gas|bsp;ser=BSW (Whitworth)>bsw|b s w|whitworth|whitworth normal;ser=BSF (Whitworth fina)>bsf|b s f|whitworth fina;ser=NPT (cónica para tubos)>npt|n p t|conica|conica para tubos'),
   sp:spRosca,ex:'«M10» · «M12 por 1,5» · «longitud 20»'},
 t5:{kw:defs('cmm>milimetros|milimetro|mm;cin>pulgadas|pulgada;cft>pies|pie'),
   ex:'«25 milímetros» · «2 pulgadas» · «3 pies»'},
 t6:{kw:defs('ghH>entre caras|lado|ancho;ghB>alto;ghD>diametro de fresa|fresa;ghP>paso z|paso en z|pasada;gn>numero de programa|programa;gt>numero de herramienta|herramienta|tool|t;gz>profundidad z|profundidad|z|zeta;gr>plano de aproximacion|aproximacion|distancia de seguridad|r|erre;gs>z de seguridad|zeta de seguridad|altura de seguridad|altura libre|seguridad;gS>revoluciones|rpm|s|ese|velocidad;gF>avance de taladrado|avance|f|efe;gq>profundidad de picado|picado|q|cu;gk>paso de rosca|paso',
   'gc=hh>heidenhain|heiden hain|haidenhain|heidenhein|aidenhain;gc=fa>fanuc|fanu|fanuk;gc=fg>fagor;go=81>taladrado simple|taladrado;go=83>taladrado picado|picado profundo;go=84>roscado rigido|roscado|rosca|macho;go=hx>fresado hexagono|hexagono|hexagonal;go=sq>fresado cuadrado|cuadrado;go=rc>fresado rectangulo|rectangulo;go=cr>fresado circulo|circulo;ghIO=ext>exterior;ghIO=int>interior;gp=pat>patron circular|circular;gp=grid>patron rectangular|rectangular;gp=man>lista manual|manual'),
   ex:'«Fanuc, roscado, profundidad 15, paso 1,25, S 800»'},
 t7:{kw:defs('lx>agujeros en x|numero en x|en x;ly>agujeros en y|agujeros en i|numero en y|en y|en i|filas;lpx>paso en x|paso x;lpy>paso en y|paso y|paso en i;lox>origen x|origen en x;loy>origen y|origen en y|origen i;lag>angulo de giro|giro|angulo|grados'),
   ex:'«4 agujeros en X, 3 en Y, paso en X 20, paso en Y 15»'},
 t10:{kw:defs('hD>diametro;hz>dientes|labios|filos|zeta;hv>velocidad de corte|velocidad|vc;hf>avance por diente|avance|fz'),
   ex:'«diámetro 12, 4 dientes, velocidad 120, avance 0,06»'},
 t11:{kw:defs('A>angulo|alfa|grados;H>hipotenusa;CA>cateto adyacente|adyacente;CO>cateto opuesto|opuesto'),virt:vTrig,
   ex:'«ángulo 30, hipotenusa 100» · «adyacente 40, opuesto 30»'},
 t12:{kw:defs('toD>diametro nominal|diametro|nominal|medida','tomo=aj>ajuste;tomo=ag>solo agujero;tomo=ej>solo eje'),sp:spTol,
   ex:'«diámetro 50, agujero H7, eje g6»'},
 t13:{kw:defs('R>radio;A>angulo|grados;W>cuerda|anchura|ancho;H>altura|flecha|alto;L>longitud de arco|longitud|desarrollo'),virt:vArco,
   ex:'«radio 50, ángulo 45» · «cuerda 80, flecha 10»'},
 t14:{kw:defs('H>entre caras|caras|medida de llave|llave|h|hache;S>lado|lados|s;D>entre vertices|vertices|diagonal|diametro|d;A>ancho|anchura;B>alto|altura|b;dec>decimales|decimal','ff=hx>hexagono|hexagonal;ff=sq>cuadrado|cuadrada;ff=rc>rectangulo|rectangular'),
   virt:(res,a)=>{const fa=a.find(x=>x.id==='ff'),f=fa?fa.v:$('ff').value;
     if(f==='rc'){if(res.has('A'))a.push({id:'fv1',v:res.get('A'),lb:'Ancho A · mm'});if(res.has('B'))a.push({id:'fv2',v:res.get('B'),lb:'Alto B · mm'})}
     else{const k=['H','S','D'].find(x=>res.has(x)&&(f==='hx'||x!=='H'));
       if(k)a.push({id:'fk',v:k},{id:'fv1',v:res.get(k),lb:{H:'Entre caras H · mm',S:'Lado S · mm',D:(f==='hx'?'Entre vértices':'Diagonal')+' D · mm'}[k]})}
     if(res.has('dec'))a.push({id:'fd',v:String(Math.max(0,Math.min(4,Math.round(res.get('dec')))))})},
   ex:'«hexágono entre caras 24» · «cuadrado lado 20» · «rectángulo ancho 30 alto 10»'},
 t16:{kw:[],ex:'en la calculadora se escribe con las teclas; di «ir a roscado» para cambiar de pestaña'}
};
const TABS=defs('t1>patron circular|circular;t2>rpm y avance|rpm|revoluciones|velocidades|avances;t3>roscado|roscas|rosca;t5>conversiones|conversion|mm pulgada|milimetros pulgadas;t11>trigonometria|triangulo;t12>tolerancias|tolerancia|ajustes;t13>arcos|arco;t7>patron rectangular|rectangular|rejilla;t6>programa cnc|programa|generador;t10>herramientas|biblioteca;t14>formas|hexagonos|hexagono|hexagonal|diametro de barra|barra|cuadrado|rectangulo;t16>calculadora|calculadora cientifica');
const TRIG=new Set(['ir','ve','vete','abre','abrir','pestana','cambia','cambiar','muestra','pasa']);
const FILL=new Set(['a','al','la','el','de','pestana']);

function compile(d){const l=[];d.forEach(x=>x.ph.forEach(p=>l.push({d:x,w:p.split(' ')})));return l.sort((a,b)=>b.w.length-a.w.length)}
Object.values(CFG).forEach(c=>c.l=compile(c.kw));const TL=compile(TABS);
const at=(tk,i,l)=>l.find(e=>e.w.every((x,k)=>tk[i+k]===x));
function hitsOf(tk,l){const h=[];for(let i=0;i<tk.length;){const m=at(tk,i,l);if(m){h.push({d:m.d,s:i,e:i+m.w.length});i+=m.w.length}else i++}return h}
/* Cada número va al campo nombrado justo antes ("diámetro 205") o, si ese ya tiene valor, al nombrado justo después ("8 agujeros") */
function assign(tk,hits){
  const res=new Map(),num=hits.filter(h=>!h.d.sel);
  for(let i=0;i<tk.length;i++){
    if(!isN(tk[i]))continue;
    const free=h=>h&&!res.has(h.d.key);
    const pv=[...num].reverse().find(h=>h.e<=i),nx=num.find(h=>h.s>i);
    let t=null;
    if(free(pv)&&i-pv.e<=3&&!tk.slice(pv.e,i).some(isN)&&!hits.some(h=>h.s>=pv.e&&h.s<i))t=pv;
    else if(free(nx)&&nx.s-i<=3&&!tk.slice(i+1,nx.s).some(isN))t=nx;
    if(t)res.set(t.d.key,tk[i].n);
  }
  return res;
}
function spRosca(tk,a){
  const R=ROSCAS;
  for(let i=0;i<tk.length;i++){
    if(!['m','eme','metrica'].includes(tk[i]))continue;
    let j=i+1;if(tk[j]==='fina'||tk[j]==='gruesa')j++;
    if(!isN(tk[j]))continue;
    const D=tk[j].n;let P=null,e=j+1;
    if((tk[e]==='x'||tk[e]==='por')&&isN(tk[e+1])){P=tk[e+1].n;e+=2}
    let ser='Métrica gruesa',ix=R[ser].findIndex(r=>r.D===D&&(P===null||Math.abs(r.P-P)<1e-6));
    if(ix<0&&P!==null){ser='Métrica fina';ix=R[ser].findIndex(r=>r.D===D&&Math.abs(r.P-P)<1e-6)}
    if(ix<0){a.push({err:'No tengo la rosca M'+fx(D)+(P!==null?'×'+fx(P):'')+' en la tabla.'})}
    else a.push({id:'ser',v:ser},{id:'med',v:String(ix),lb:'Medida',vt:R[ser][ix].n});
    for(let k=i;k<e;k++)tk[k]='';
    return;
  }
}
function spTol(tk,a){
  const L={a:'a',b:'b',be:'b',c:'c',ce:'c',cd:'cd',d:'d',de:'d',e:'e',ef:'ef',efe:'f',f:'f',fg:'fg',g:'g',ge:'g',h:'h',hache:'h',js:'js',jota:'js',j:'j',k:'k',ka:'k',m:'m',eme:'m',n:'n',ene:'n',p:'p',pe:'p',r:'r',erre:'r',s:'s',ese:'s',u:'u',x:'x',equis:'x',z:'z',zeta:'z',za:'za',zb:'zb',zc:'zc'};
  let ho=null,sh=null;
  for(let i=0;i<tk.length;i++){
    let ctx=null,j=i;
    if(tk[i]==='agujero'||tk[i]==='eje'){ctx=tk[i];j=i+1}
    const l=tk[j];if(typeof l!=='string'||!(l in L))continue;
    let len=1;if(l==='jota'&&tk[j+1]==='ese')len=2;
    if(!ctx&&['de','e','ge','efe','hache','a','be','ce','u','pe','ka','eme','ene','erre','ese','equis','zeta','jota'].includes(l))continue;
    const n=tk[j+len];if(!(isN(n)&&Number.isInteger(n.n)&&n.n>=1&&n.n<=18))continue;
    const shaft=ctx==='eje'||(!ctx&&ho);
    const lt=len===2?'js':L[l],Q=shaft?SQ[lt]:HQ[lt.toUpperCase()];
    if(!Q||n.n<Q[0]||n.n>Q[1])continue;
    const v={l:L[l],it:n.n};if(shaft)sh=v;else ho=v;
    for(let k=i;k<=j+len;k++)tk[k]='';
  }
  const mo=$('tomo').value;
  if(ho&&sh&&mo!=='aj')a.push({id:'tomo',v:'aj'});
  else if(ho&&!sh&&mo==='ej')a.push({id:'tomo',v:'ag'});
  else if(sh&&!ho&&mo==='ag')a.push({id:'tomo',v:'ej'});
  if(ho)a.push({id:'toL',v:ho.l.toUpperCase()},{id:'toI',v:String(ho.it)});
  if(sh)a.push({id:'toLs',v:sh.l},{id:'toIs',v:String(sh.it)});
}
function vTrig(res,a){
  const MO={ah:['A','H'],aa:['A','CA'],ao:['A','CO'],co:['CA','CO'],ch:['CA','H'],oh:['CO','H']};
  const q=[...res.keys()];let m=$('gmod').value;
  if(q.length>=2){const f=Object.keys(MO).find(k=>MO[k].includes(q[0])&&MO[k].includes(q[1]));if(f&&f!==m){m=f;a.push({id:'gmod',v:m})}}
  MO[m].forEach((k,i)=>{if(res.has(k))a.push({id:'gv'+(i+1),v:res.get(k),lb:GM[m][i]})});
  q.forEach(k=>{if(!MO[m].includes(k))a.push({err:'Con «'+$('gmod').selectedOptions[0].text+'» no se usa ese dato.'})});
}
function vArco(res,a){
  const q=[...res.keys()];let k1=$('ak1').value,k2=$('ak2').value;
  if(q.length>=2){k1=q[0];k2=q[1]}
  else if(q.length===1&&q[0]!==k1&&q[0]!==k2)k2=q[0];
  if(k1!==$('ak1').value)a.push({id:'ak1',v:k1});
  if(k2!==$('ak2').value)a.push({id:'ak2',v:k2});
  if(res.has(k1))a.push({id:'av1',v:res.get(k1),lb:AK[k1]});
  if(res.has(k2))a.push({id:'av2',v:res.get(k2),lb:AK[k2]});
}
const curTab=()=>(document.querySelector('nav button.on')||{}).dataset.t||'t1';
let lastF=null;
document.addEventListener('focusin',e=>{if(e.target.matches('section input'))lastF=e.target});

function plan(txt){
  let tk=tokens(txt),tab=curTab();const a=[];
  let k=0;if(TRIG.has(tk[0])){k=1;while(FILL.has(tk[k]))k++}
  const tm=at(tk,k,TL);
  if(tm&&(k>0||!at(tk,0,CFG[tab].l))){if(tm.d.key!==tab){tab=tm.d.key;a.push({tab})}tk=tk.slice(k+tm.w.length)}
  const c=CFG[tab];
  if(c.sp)c.sp(tk,a);
  const hits=hitsOf(tk,c.l);
  hits.filter(h=>h.d.sel).forEach(h=>{if(!a.some(x=>x.id===h.d.key))a.push({id:h.d.key,v:h.d.v})});
  const res=assign(tk,hits);
  if(c.virt)c.virt(res,a);
  else res.forEach((v,id)=>a.push({id,v:id==='gz'&&v>0?-v:v}));
  const nums=tk.filter(isN);
  if(!a.some(x=>x.id)&&!hits.length&&nums.length===1&&lastF&&lastF.closest('section').id===tab)a.push({id:lastF.id,v:nums[0].n});
  return{tab,a};
}

/* --- Aplicar --- */
const fx=v=>String(+(+v).toFixed(4)).replace('.',',');
function lab(x){
  if(x.tab)return['Pestaña',document.querySelector(`nav button[data-t=${x.tab}]`).textContent];
  const el=$(x.id),l=x.lb||(el.closest('div').querySelector('label')||{}).textContent||x.id;
  let v=x.vt||(el.tagName==='SELECT'?([...el.options].find(o=>o.value===x.v)||{}).text||x.v:(typeof x.v==='number'?fx(x.v):x.v));
  return[l,v];
}
function applyAll(a){
  a.forEach(x=>{
    if(x.err)return;
    if(x.tab){document.querySelector(`nav button[data-t=${x.tab}]`).click();return}
    const el=$(x.id);el.value=String(x.v);
    el.dispatchEvent(new Event('input',{bubbles:true}));el.dispatchEvent(new Event('change',{bubbles:true}));
  });
}

/* --- Interfaz (dictado de Claude) --- */
const mic=$('mic'),pan=$('vpan'),vtx=$('vtx'),vls=$('vls'),vnt=$('vnt'),vbt=$('vbt'),vau=$('vau');
try{vau.checked=localStorage.getItem('cncpro_vauto')==='1'}catch(e){}
vau.onchange=()=>{try{localStorage.setItem('cncpro_vauto',vau.checked?'1':'0')}catch(e){}};
let pend=null,D=null,buf='',tmr=null,sinIdioma=false,listo=false;
const esc=s=>String(s).replace(/[<&>]/g,c=>({'<':'&lt;','&':'&amp;','>':'&gt;'})[c]);
const ayuda=t=>'<b>Toca el micrófono para empezar, habla todo lo que quieras y vuelve a tocarlo para calcular.</b><br>Ejemplo: '+CFG[t].ex+'<br>Toca una casilla y di solo el número para rellenarla. «Ir a roscado» cambia de pestaña. Con la lista en pantalla, di «vale» o «cancelar».';
function panel(html,list,note,btns){vtx.innerHTML=html;vls.innerHTML=list||'';vnt.innerHTML=note||'';vbt.style.display=btns?'flex':'none';pan.classList.add('on')}
const cierra=()=>{pend=null;pan.classList.remove('on')};
$('vx').onclick=cierra;$('vno').onclick=cierra;
$('vok').onclick=()=>{if(pend){applyAll(pend);const p=pend;pend=null;muestra(p,true)}};
function muestra(a,hecho,txt){
  const li=a.map(x=>x.err?`<li style="color:var(--ac)">${esc(x.err)}</li>`:(([l,v])=>`<li>${esc(l)} → <b>${esc(v)}</b></li>`)(lab(x))).join('');
  if(hecho){panel((txt?'«'+esc(txt)+'» · ':'')+'<b>Aplicado</b>',li,'',false);setTimeout(()=>{if(!pend&&!(D&&D.active()))pan.classList.remove('on')},2500)}
  else panel('«'+esc(txt)+'»<br><b>Comprueba antes de aplicar:</b>',li,'',true);
}
function fin(alts){
  const t0=N(alts[0]).replace(/[.,;!?¡¿]/g,'').trim();
  if(pend&&/^(vale|si|ok|okey|aplica|aplicar|confirma|confirmar|correcto|de acuerdo|adelante)\b/.test(t0)){applyAll(pend);const p=pend;pend=null;muestra(p,true);return}
  if(/^(cancela|cancelar|no|borra|borrar|nada|cierra|cerrar)$/.test(t0)){cierra();return}
  let best=null;
  for(const s of alts){const p=plan(s);if(p.a.some(x=>x.id||x.tab)){best={p,s};break}if(!best&&p.a.length)best={p,s}}
  if(!best||!best.p.a.length){pend=null;panel('«'+esc(alts[0])+'»<br><b>No he entendido ningún dato.</b>','',ayuda(curTab()),false);return}
  const{p,s}=best;
  if(vau.checked&&!p.a.some(x=>x.err)){applyAll(p.a);muestra(p.a,true,s)}
  else{pend=p.a.some(x=>x.id||x.tab)?p.a:null;muestra(p.a,false,s);if(!pend)vbt.style.display='none'}
}
const MSG={not_granted:'Dictado no permitido para esta calculadora. Actívalo en el menú Permisos del artefacto.',dismissed:'No has respondido al permiso del micrófono. Toca el micrófono otra vez.',
 unavailable:'El dictado no está disponible aquí. Funciona en Chrome o Edge en el ordenador y en la ventana principal de la app de escritorio de Claude; en la app del móvil no.',
 rate_limited:'El dictado está ocupado. Prueba en unos segundos.',upstream_error:'Ha fallado el micrófono o el servicio de voz. Prueba otra vez.',no_gesture:'Toca el micrófono otra vez.'};
function aviso(code){panel('<b>'+esc(MSG[code]||MSG.upstream_error)+'</b>','','',false)}
const vigila=ms=>{clearTimeout(tmr);tmr=setTimeout(()=>{if(D&&D.active())D.stop().catch(()=>{})},ms)};
function conecta(d){
  D=d;listo=true;
  D.onPartial(({text})=>{if(text){vtx.innerHTML='<i>«'+esc((buf+text).trim())+'»</i>'}});
  D.onFinal(({text})=>{buf+=text;vtx.innerHTML='<i>«'+esc(buf.trim())+'»</i>'});
  D.onState(({state,reason})=>{
    mic.classList.toggle('rec',state!=='idle');
    if(state!=='idle')return;
    clearTimeout(tmr);const t=buf.trim();buf='';
    if(t){fin([t]);return}
    if(reason==='unavailable'&&!sinIdioma){sinIdioma=true;panel('<b>Toca el micrófono otra vez.</b>','','',false);return}
    if(reason==='stopped'||reason==='viewer_stopped')panel('<b>No se ha oído nada.</b>','',ayuda(curTab()),false);
    else if(reason&&reason!=='hidden')aviso(reason);
  });
}
/* Fuera de Claude (GitHub): dictado del navegador (Chrome/Edge) */
let recSR=null,busySR=false,quiereSR=false,bufSR='',errSR=false;
function escuchaSR(){
  if(quiereSR){quiereSR=false;if(recSR)try{recSR.stop()}catch(e){}return}   /* segundo toque: parar y calcular */
  quiereSR=true;bufSR='';errSR=false;mic.classList.add('rec');
  panel('<i>Escuchando… toca otra vez el micrófono para calcular.</i>','',ayuda(curTab()),false);
  arrancaSR();
}
function arrancaSR(){
  recSR=new SR();recSR.lang='es-ES';recSR.interimResults=true;recSR.continuous=true;recSR.maxAlternatives=1;busySR=true;
  recSR.onresult=e=>{let tmp='';for(let i=e.resultIndex;i<e.results.length;i++){const r=e.results[i];if(r.isFinal)bufSR+=' '+r[0].transcript;else tmp+=r[0].transcript}
    vtx.innerHTML='<i>«'+esc((bufSR+' '+tmp).trim())+'»</i>'};
  recSR.onerror=e=>{if(e.error==='no-speech'||e.error==='aborted')return;errSR=true;quiereSR=false;
    const M={'not-allowed':'Permiso de micrófono denegado. Actívalo en los ajustes del navegador para esta página.','service-not-allowed':'El navegador no permite el dictado en esta página (necesita HTTPS).','network':'Sin conexión: el dictado necesita Internet.','audio-capture':'No se encuentra el micrófono.'};
    panel('<b>'+esc(M[e.error]||('Error de dictado: '+e.error))+'</b>','','',false)};
  recSR.onend=()=>{busySR=false;
    if(quiereSR){try{arrancaSR()}catch(e){quiereSR=false}if(quiereSR)return}   /* el móvil corta en los silencios: seguimos escuchando */
    mic.classList.remove('rec');if(errSR)return;const t=bufSR.trim();bufSR='';
    if(t)fin([t]);else panel('<b>No se ha oído nada.</b>','',ayuda(curTab()),false)};
  try{recSR.start()}catch(e){busySR=false;quiereSR=false;mic.classList.remove('rec')}
}
mic.onclick=()=>{
  if(!D&&listo&&SR){escuchaSR();return}
  if(!D){panel('<b>'+(listo?(SR?esc(MSG.unavailable):'Este navegador no permite el dictado. Usa Chrome o Edge.'):'El dictado aún se está preparando. Prueba en un segundo.')+'</b>','','',false);return}
  if(D.active()){D.stop().catch(()=>{});return}
  buf='';
  const p=D.start(sinIdioma?undefined:{language:'es'});
  panel('<i>Escuchando… toca otra vez el micrófono para calcular.</i>','',ayuda(curTab()),false);
  p.catch(e=>{const c=e&&e.code;if(c==='stopped')return;if(c==='unavailable'&&!sinIdioma){sinIdioma=true;panel('<b>Toca el micrófono otra vez.</b>','','',false);return}aviso(c)});
};
(async()=>{let d=null;try{d=window.claude&&typeof window.claude.use==='function'?await window.claude.use('dictation'):null}catch(e){}listo=true;if(d)conecta(d)})();
window.VOZ={tokens,plan,applyAll,fin};
})();
