/* Programa CNC: vista con colores por letra y dibujo de la figura */
(()=>{
const CL={X:'X',I:'X',Y:'Y',J:'Y',Z:'Z',K:'Z',F:'F',S:'S',T:'T',M:'M',G:'G',D:'D',H:'D',Q:'Q',R:'Q',P:'Q',A:'Q',B:'Q',C:'Q',O:'N',N:'N'};
const esc=s=>s.replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'})[c]);
function linea(l){
  let code=l,com='';const ci=l.search(/[;(]/);if(ci>=0){code=l.slice(0,ci);com=l.slice(ci)}
  code=esc(code).replace(/(TOOL CALL|CYCL DEF|BEGIN PGM|END PGM|FMAX|\bR[LR0]\b|\bL\b(?=\s))|\b([A-Z])([+-]?\d*\.?\d+)/g,
    (m,kw,L,n)=>kw?`<span class="cK">${kw}</span>`:`<span class="c${CL[L]||'Q'}">${L}${n}</span>`);
  code=code.replace(/^(\s*)(\d+)(?=\s|$)/,'$1<span class="cN">$2</span>');
  return code+(com?`<span class="cC">${esc(com)}</span>`:'');
}
const n1=v=>String(+v.toFixed(2)).replace('.',',');
function dibFig(){
  const g=$('pfsvg'),f=window.lastFig;if(!g)return;if(!f){g.innerHTML='';return}
  const r=f.Dt/2,circ=f.kind==='cr',Ro=circ?f.R:f.Rc;
  const ext=Math.max(Ro+(f.ext?f.Dt:Ro*.35),Math.hypot(f.St[0]-f.cx,f.St[1]-f.cy))+3,k=125/ext,C=150;
  const T=(x,y)=>[+(C+(x-f.cx)*k).toFixed(1),+(C-(y-f.cy)*k).toFixed(1)];
  let dS,shp;
  if(circ){const R=f.R*k;dS=`M${C-R},${C} a${R},${R} 0 1,0 ${2*R},0 a${R},${R} 0 1,0 ${-2*R},0Z`;shp=`<circle cx="${C}" cy="${C}" r="${R.toFixed(1)}"/>`}
  else{const pts=f.P.slice(0,-1).map(p=>T(p[0],p[1]));dS='M'+pts.map(p=>p.join(',')).join(' L')+'Z';shp=`<polygon points="${pts.map(p=>p.join(',')).join(' ')}"/>`}
  const fr=(Ro+(f.ext?0:Ro*.3))*k,frame=`M${C-fr},${C-fr}H${C+fr}V${C+fr}H${C-fr}Z`;
  const tc=T(f.tool[0],f.tool[1]),st=T(f.St[0],f.St[1]);
  let arrow;
  if(circ){const Ra=f.ext?f.R+2*r+ext*.05:f.R-r,a1=f.ext?62:118,a2=f.ext?22:158,pp=[];
    for(let t=0;t<=8;t++){const a=(a1+(a2-a1)*t/8)*Math.PI/180;pp.push(T(f.cx+Ra*Math.cos(a),f.cy+Ra*Math.sin(a)).join(','))}
    arrow=`<polyline points="${pp.join(' ')}" fill="none" stroke="var(--ac)" stroke-width="2" marker-end="url(#garr)"/>`}
  else{const p1=f.P[2],p2=f.P[3],dx=p2[0]-p1[0],dy=p2[1]-p1[1],dl=Math.hypot(dx,dy)||1,lx=-dy/dl,ly=dx/dl,off=f.ext?r*2+ext*.06:r;
    const d1=T(p1[0]+dx*.25+off*lx,p1[1]+dy*.25+off*ly),d2=T(p1[0]+dx*.75+off*lx,p1[1]+dy*.75+off*ly);
    arrow=`<line x1="${d1[0]}" y1="${d1[1]}" x2="${d2[0]}" y2="${d2[1]}" stroke="var(--ac)" stroke-width="2" marker-end="url(#garr)"/>`}
  const lab=circ?['var(--xD)','Ø '+n1(f.R*2)]:f.kind==='hx'?['var(--xH)','H '+n1(f.H)]:f.kind==='sq'?['var(--xS)','S '+n1(f.H)]:['var(--bA)','A '+n1(f.H)+' × B '+n1(f.Bv)];
  g.innerHTML=`<defs><clipPath id="gclip"><path clip-rule="evenodd" d="${f.ext?'M0,0H300V300H0Z ':''}${dS}"/></clipPath>
<marker id="garr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0L10,5L0,10z" fill="var(--ac)"/></marker>
<pattern id="ghat" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="7" stroke="currentColor" stroke-width="1" opacity=".3"/></pattern></defs>
${f.ext?`<g fill="url(#ghat)" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round">${shp}</g>`:`<path d="${frame} ${dS}" fill="url(#ghat)" fill-rule="evenodd" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round"/>`}
<path d="M8,${C} H292 M${C},8 V292" stroke="currentColor" stroke-width=".7" stroke-dasharray="10 3 2 3" opacity=".5"/>
${f.ext&&!circ?`<circle cx="${C}" cy="${C}" r="${(f.Rc*k).toFixed(1)}" fill="none" stroke="var(--xD)" stroke-width="1.6" stroke-dasharray="6 4"/>`:''}
<path d="${dS}" fill="none" stroke="var(--ac)" stroke-opacity=".22" stroke-width="${(4*r*k).toFixed(1)}" stroke-linejoin="round" clip-path="url(#gclip)"/>
<line x1="${st[0]}" y1="${st[1]}" x2="${tc[0]}" y2="${tc[1]}" stroke="var(--ac)" stroke-width="1.5" stroke-dasharray="4 3"/>
<circle cx="${tc[0]}" cy="${tc[1]}" r="${(r*k).toFixed(1)}" fill="var(--ac)" fill-opacity=".18" stroke="var(--ac)" stroke-width="1.8"/>
<circle cx="${tc[0]}" cy="${tc[1]}" r="2" fill="var(--ac)"/><circle cx="${st[0]}" cy="${st[1]}" r="3.5" fill="var(--ac)"/>
${arrow}
<g font-weight="800" font-size="13">
<text x="8" y="18" font-size="14" fill="${lab[0]}">${lab[1]}</text><text x="8" y="34" font-size="11.5" fill="currentColor">${f.ext?'Exterior':'Interior'}</text>
<text x="${C+5}" y="${C+14}" font-size="10.5" fill="currentColor" opacity=".8">X${n1(f.cx)} Y${n1(f.cy)}</text>
<text x="${(st[0]+(f.ext?-6:8)).toFixed(1)}" y="${(st[1]+(f.ext?-7:-8)).toFixed(1)}" text-anchor="${f.ext?'end':'start'}" font-size="11" fill="var(--ac)">Inicio</text>
${f.ext&&!circ?`<text x="8" y="292" font-size="11" fill="var(--xD)">Ø barra ${n1(2*f.Rc)}</text>`:''}
<text x="292" y="292" text-anchor="end" font-size="11" fill="var(--ac)">Fresa Ø${n1(f.Dt)}</text></g>`;
}
function dibDrill(){
  const g=$('pfsvg');if(!g)return;g.setAttribute('viewBox','0 0 300 340');
  let pts=[];try{pts=puntosGen()||[]}catch(e){pts=[]}
  const op=$('go').value,Z=+$('gz').value||0,R=+$('gr').value||0,Q=+$('gq').value||0,Pk=+$('gk').value||0;
  const nom={81:'Taladrado simple',83:'Taladrado picado',84:'Roscado rígido'}[op]||'';
  let o=`<defs><marker id="dma" viewBox="0 0 10 10" refX="10" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0,0L10,5L0,10z" fill="currentColor"/></marker>
<marker id="dmr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0,0L10,5L0,10z" fill="var(--ac)"/></marker>
<pattern id="dhat" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="7" stroke="currentColor" stroke-width="1" opacity=".35"/></pattern></defs>`;
  /* Vista en planta */
  o+=`<rect x="4" y="4" width="292" height="186" rx="6" fill="none" stroke="currentColor" opacity=".15"/>`;
  if(pts.length){
    const xs=pts.map(p=>p[0]).concat([0]),ys=pts.map(p=>p[1]).concat([0]);
    const x0=Math.min(...xs),x1=Math.max(...xs),y0=Math.min(...ys),y1=Math.max(...ys);
    const k=Math.min(240/Math.max(x1-x0,1e-6),128/Math.max(y1-y0,1e-6),40);
    const T=(x,y)=>[+(150+(x-(x0+x1)/2)*k).toFixed(1),+(112-(y-(y0+y1)/2)*k).toFixed(1)];
    const c0=T(0,0);
    o+=`<path d="M${c0[0]-14},${c0[1]} H${c0[0]+14} M${c0[0]},${c0[1]-14} V${c0[1]+14}" stroke="currentColor" stroke-width="1.2"/><text x="${c0[0]+5}" y="${c0[1]+14}" font-size="10" font-weight="700" fill="currentColor">X0 Y0</text>`;
    const tp=pts.map(p=>T(p[0],p[1]));
    o+=`<polyline points="${tp.map(p=>p.join(',')).join(' ')}" fill="none" stroke="var(--ac)" stroke-width="1.2" stroke-dasharray="4 3" opacity=".8"/>`;
    const num=tp.length<=40;
    tp.forEach((p,i)=>{o+=`<circle cx="${p[0]}" cy="${p[1]}" r="${i?5:6.5}" fill="${i?'var(--card)':'var(--ac)'}" stroke="var(--ac)" stroke-width="2"/>`;
      if(num)o+=`<text x="${p[0]+7}" y="${p[1]-6}" font-size="10" font-weight="800" fill="currentColor">${i+1}</text>`});
    o+=`<text x="10" y="20" font-size="12" font-weight="800" fill="var(--ac)">${pts.length} agujero${pts.length>1?'s':''} · ${nom}</text>`;
  }else o+=`<text x="150" y="100" text-anchor="middle" font-size="12" fill="currentColor">Sin puntos</text>`;
  /* Corte del agujero */
  const ys=246,yr=228,yb=320,cx=110,hw=13,dz=Math.abs(Z);
  o+=`<text x="10" y="212" font-size="11" font-weight="800" fill="currentColor">Corte del agujero</text>`;
  o+=`<rect x="30" y="${ys}" width="160" height="${yb-ys+16}" fill="url(#dhat)" stroke="none"/><line x1="30" y1="${ys}" x2="190" y2="${ys}" stroke="currentColor" stroke-width="2"/>`;
  const tipH=op==='84'?0:hw*Math.tan(31*Math.PI/180);
  if(op==='84'){const n=9,st=(yb-ys)/n;let L=`M${cx-hw},${ys}`,Rr=`M${cx+hw},${ys}`;
    for(let i=0;i<n;i++){const y=ys+i*st;L+=` L${cx-hw-4},${y+st/2} L${cx-hw},${y+st}`;Rr+=` L${cx+hw+4},${y+st/2} L${cx+hw},${y+st}`}
    o+=`<path d="M${cx-hw-4},${ys} V${yb} H${cx+hw+4} V${ys}Z" fill="var(--card)"/><path d="${L} M${cx-hw},${yb} H${cx+hw} ${Rr}" fill="none" stroke="var(--ac)" stroke-width="1.8"/>`;}
  else o+=`<path d="M${cx-hw},${ys} V${yb-tipH} L${cx},${yb} L${cx+hw},${yb-tipH} V${ys}Z" fill="var(--card)" stroke="var(--ac)" stroke-width="1.8"/>`;
  if(op==='83'&&Q>0&&dz>0){const n=Math.min(Math.ceil(dz/Q),12);for(let i=1;i<n;i++){const y=ys+(yb-tipH-ys)*Math.min(i*Q/dz,1);o+=`<line x1="${cx-hw+2}" y1="${y}" x2="${cx+hw-2}" y2="${y}" stroke="var(--ac)" stroke-width="1" stroke-dasharray="3 2"/>`}}
  o+=`<line x1="${cx}" y1="${yr-10}" x2="${cx}" y2="${yb+8}" stroke="currentColor" stroke-width=".6" stroke-dasharray="8 3 2 3" opacity=".6"/>`;
  o+=`<line x1="30" y1="${yr}" x2="190" y2="${yr}" stroke="var(--xD)" stroke-width="1.2" stroke-dasharray="5 3"/>`;
  o+=`<line x1="60" y1="${ys}" x2="60" y2="${yb}" stroke="currentColor" stroke-width="1" marker-start="url(#dma)" marker-end="url(#dma)"/>`;
  o+=`<path d="M${cx+hw+22},${yr+2} V${yb-2}" stroke="var(--ac)" stroke-width="1.6" marker-end="url(#dmr)"/>`;
  const f=v=>String(+(+v).toFixed(3)).replace('.',',');
  o+=`<g font-size="11" font-weight="800"><text x="196" y="${yr+4}" fill="var(--xD)">R ${f(R)}</text><text x="196" y="${ys+4}" fill="currentColor">Z0 superficie</text>`
    +`<text transform="translate(55,${(ys+yb)/2}) rotate(-90)" text-anchor="middle" fill="currentColor">Z ${f(Z)}</text>`
    +(op==='83'?`<text x="196" y="${(ys+yb)/2+4}" fill="var(--ac)">Q ${f(Q)}</text>`:op==='84'?`<text x="196" y="${(ys+yb)/2+4}" fill="var(--ac)">Paso ${f(Pk)}</text>`:'')
    +`<text x="196" y="${yb+4}" fill="currentColor">Fondo</text></g>`;
  g.innerHTML=o;
}
window.progView=function(fig){
  const v=$('gview');if(v)v.innerHTML=$('gout').value.split('\n').map(linea).join('\n');
  const w=$('gfig');if(w)w.style.display='';
  const nt=$('gfnote'),g=$('pfsvg');
  if(fig){if(g)g.setAttribute('viewBox','0 0 300 300');dibFig();if(nt)nt.textContent='Vista desde arriba (X derecha, Y arriba). Zona naranja: lo que barre la fresa; línea discontinua azul: Ø de barra; flecha: sentido del recorrido.'}
  else{dibDrill();if(nt)nt.textContent='Arriba: los agujeros vistos desde arriba, numerados en el orden en que se mecanizan (el 1 relleno es el primero). Abajo: corte de un agujero con el plano R, la profundidad Z y el ciclo. Esquema, no a escala.'}
};
progView(['hx','sq','rc','cr'].includes($('go').value));
})();
