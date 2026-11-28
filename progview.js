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
window.progView=function(fig){
  const v=$('gview');if(v)v.innerHTML=$('gout').value.split('\n').map(linea).join('\n');
  const w=$('gfig');if(w)w.style.display=fig?'':'none';
  if(fig)dibFig();
};
progView(['hx','sq','rc','cr'].includes($('go').value));
})();
