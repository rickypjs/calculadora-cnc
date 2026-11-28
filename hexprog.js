/* Programa CNC: fresado de contornos exterior o interior (hexágono, cuadrado, rectángulo, círculo).
   Compensación de radio y fresado en concordancia (exterior: horario; interior: antihorario).
   Polígonos exteriores: entrada y salida tangentes por la esquina superior izquierda.
   Interiores: baja en el centro y entra hacia la esquina superior izquierda (o hacia arriba en el círculo). */
const FIGL={hx:'Entre caras H (mm)',sq:'Lado S (mm)',rc:'Ancho A en X (mm)',cr:'Ø del círculo (mm)'};
const FIGS=['hx','sq','rc','cr'];
function figUI(k){$('ghHl').textContent=FIGL[k]||FIGL.hx;$('ghBw').style.display=k==='rc'?'':'none';
  const a=$('ghA');if(a)a.parentElement.style.display=k==='cr'?'none':''}
function genHex(kind){kind=kind||'hx';
  const side=($('ghIO')&&$('ghIO').value)||'ext',ext=side==='ext';
  const c=$('gc').value,nm=$('gn').value||'1000',T=+$('gt').value||1,Z=Math.abs(+$('gz').value||0),ZS=+$('gs').value||100,
    Rp=Math.abs(+$('gr').value||2),S=Math.round(+$('gS').value||0),F=Math.round(+$('gF').value||0);
  const H=+$('ghH').value,Bv=+$('ghB').value,Dt=+$('ghD').value,ap=+$('ghP').value,cx=+$('ghX').value||0,cy=+$('ghY').value||0,
    ang=kind==='cr'?0:(+$('ghA').value||0)*Math.PI/180,Fz=Math.round(+$('ghFz').value||F/3);
  window.lastFig=null;
  if(!(H>0&&Dt>0&&Z>0&&ap>0&&(kind!=='rc'||Bv>0)))return '(Introduce la medida de la figura, el Ø de fresa, la profundidad Z y el paso Z mayores que cero)';
  const minIn=kind==='rc'?Math.min(H,Bv):H;
  if(!ext&&Dt>=minIn)return '(La fresa tiene que ser menor que la medida interior de la figura)';
  const f3=v=>(Math.abs(v)<5e-4?0:v).toFixed(3),sg=v=>(v>=0?'+':'')+f3(v),r=Dt/2;
  const rot=(x,y)=>[cx+x*Math.cos(ang)-y*Math.sin(ang),cy+x*Math.sin(ang)+y*Math.cos(ang)];
  const n=Math.ceil(Z/ap-1e-9),zs=[...Array(n)].map((_,i)=>-(i+1)*Z/n);
  const NOM={hx:'HEXAGONO',sq:'CUADRADO',rc:'RECTANGULO',cr:'CIRCULO'}[kind]+(ext?' EXTERIOR':' INTERIOR');
  let txt,avisos=[],G;
  if(!ext)avisos.push('LA FRESA BAJA EN EL CENTRO: HACE FALTA AGUJERO PREVIO O FRESA DE CORTE AL CENTRO');
  if(kind==='cr'){
    const R=H/2,top=[cx,cy+R];txt=`${NOM} D${H} FRESA D${Dt}`;
    G=ext?{kind,ext,R,top,St:[cx-(r+5),cy+R],Ex:[cx+(r+5),cy+R],cx,cy,Dt,tool:[cx,cy+R+r],arc:true}
         :{kind,ext,R,top,St:[cx,cy],Ex:[cx,cy],cx,cy,Dt,tool:[cx,cy+R-r],arc:true};
  }else{
    let pts,Rc,minHalf;
    if(kind==='hx'){Rc=H/Math.sqrt(3);minHalf=H/2;pts=[[-Rc/2,H/2],[Rc/2,H/2],[Rc,0],[Rc/2,-H/2],[-Rc/2,-H/2],[-Rc,0]];
      txt=`${NOM} H${H}`+(ext?` D${(2*Rc).toFixed(3)}`:'')+` FRESA D${Dt}`}
    else{const a=H/2,b=kind==='rc'?Bv/2:H/2;Rc=Math.hypot(a,b);minHalf=Math.min(a,b);pts=[[-a,b],[a,b],[a,-b],[-a,-b]];
      txt=(kind==='rc'?`${NOM} ${H}X${Bv}`:`${NOM} S${H}`)+(ext?` D${(2*Rc).toFixed(3)}`:'')+` FRESA D${Dt}`}
    if(ext&&Dt<Rc-minHalf)avisos.push('LA FRESA NO CUBRE TODO EL SOBRANTE DE LA BARRA, HACEN FALTA PASADAS LATERALES');
    if(!ext)avisos.push('LAS ESQUINAS INTERIORES QUEDAN CON RADIO IGUAL AL RADIO DE LA FRESA');
    if(!ext)pts=[pts[0]].concat(pts.slice(1).reverse());          /* interior: sentido antihorario */
    const P=pts.concat([pts[0]]).map(p=>rot(p[0],p[1])),V0=P[0],V1=P[1],Vl=P[P.length-2];
    const nrm=(a,b)=>{const dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy);return[-dy/l,dx/l]}; /* normal izquierda = lado de la fresa */
    let St,Ex,tool;
    if(ext){
      const u=[V1[0]-V0[0],V1[1]-V0[1]],ul=Math.hypot(...u),w=[V0[0]-Vl[0],V0[1]-Vl[1]],wl=Math.hypot(...w);
      const far=p=>Math.hypot(p[0]-cx,p[1]-cy)>=Rc+r+2;
      let L=r+2;do{St=[V0[0]-u[0]/ul*L,V0[1]-u[1]/ul*L];L+=1}while(!far(St)&&L<1000);
      L=r+2;do{Ex=[V0[0]+w[0]/wl*L,V0[1]+w[1]/wl*L];L+=1}while(!far(Ex)&&L<1000);
      const n2=nrm(V0,V1);tool=[V0[0]+r*n2[0],V0[1]+r*n2[1]];
    }else{
      St=[cx,cy];Ex=[cx,cy];const n1=nrm(Vl,V0),n2=nrm(V0,V1),d=1+n1[0]*n2[0]+n1[1]*n2[1];
      tool=[V0[0]+r*(n1[0]+n2[0])/d,V0[1]+r*(n1[1]+n2[1])/d];
    }
    G={kind,ext,P,St,Ex,Rc,H,Bv,Dt,cx,cy,ang,tool};
  }
  window.lastFig=G;
  const aviso=avisos;
  const L=[],xyH=p=>`X${sg(p[0])} Y${sg(p[1])}`,xy=p=>`X${f3(p[0])} Y${f3(p[1])}`,circ=kind==='cr',R=G.R;
  const dirH=ext?'DR-':'DR+',dirI=ext?'G2':'G3';
  if(c==='hh'){
    const nmh=String(nm).replace(/\W/g,'_');let k=1;const a=s=>L.push((k++)+' '+s);
    L.push('0 BEGIN PGM '+nmh+' MM');a(';'+txt);aviso.forEach(t=>a(';'+t));
    a(`TOOL CALL ${T} Z S${S}`);a(`L Z${sg(ZS)} R0 FMAX M3`);if(circ)a(`CC X${sg(cx)} Y${sg(cy)}`);
    zs.forEach((z,i)=>{a(`;PASADA ${i+1} DE ${n}  Z${sg(z)}`);a(`L ${xyH(G.St)} R0 FMAX`);a(`L Z${sg(Rp)} R0 FMAX`);a(`L Z${sg(z)} R0 F${Fz}`);
      if(circ){a(`L ${xyH(G.top)} RL F${F}`);a(`C ${xyH(G.top)} ${dirH}`)}
      else{a(`L ${xyH(G.P[0])} RL F${F}`);G.P.slice(1).forEach(p=>a(`L ${xyH(p)}`))}
      a(`L ${xyH(G.Ex)} R0`);a(`L Z${sg(Rp)} R0 FMAX`)});
    a(`L Z${sg(ZS)} R0 FMAX M5`);a('M30');L.push(k+' END PGM '+nmh+' MM');
  }else{
    const fa=c==='fa',num=String(nm).replace(/\D/g,'')||'1000';
    if(fa)L.push('%',`O${num} (${txt})`,'G21 G17 G40 G49 G80 G90',`T${T} M6`,`G54 G0 ${xy(G.St)}`,`S${S} M3`,`G43 H${T} Z${f3(ZS)}`);
    else L.push(`%${num} (${txt})`,'G71 G90 G40 G17 G94',`T${T} D${T} M6`,'G54',`S${S} M3`,`G0 Z${f3(ZS)}`);
    aviso.forEach(t=>L.push(`(${t})`));
    zs.forEach((z,i)=>{L.push(`(PASADA ${i+1} DE ${n})`,`G0 ${xy(G.St)}`,`G0 Z${f3(Rp)}`,`G1 Z${f3(z)} F${Fz}`);
      if(circ)L.push(`G41${fa?' D'+T:''} G1 ${xy(G.top)} F${F}`,`${dirI} ${xy(G.top)} I0 J${f3(-R)}`);
      else{L.push(`G41${fa?' D'+T:''} G1 ${xy(G.P[0])} F${F}`);G.P.slice(1).forEach(p=>L.push(xy(p)))}
      L.push(`G40 G1 ${xy(G.Ex)}`,`G0 Z${f3(Rp)}`)});
    L.push(`G0 Z${f3(ZS)}`,'M5');
    if(fa)L.push('G91 G28 Z0','G28 Y0','M30','%');else L.push('M30');
  }
  return L.join('\n');
}
['ghH','ghB','ghD','ghP','ghX','ghY','ghA','ghFz','ghIO'].forEach(i=>{const e=$(i);if(e){e.oninput=genera;e.onchange=genera}});
