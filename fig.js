/* Formas y Ø de barra: hexágono, cuadrado y rectángulo */
(()=>{
const CV={S:'--xS',H:'--xH',D:'--xD',A:'--bA',B:'--bB'};
const C=k=>`var(${CV[k]})`;
const LB={H:'Entre caras <b class="xH">H</b>',S:'Lado <b class="xS">S</b>',D:'Entre vértices <b class="xD">D</b>',Dq:'Diagonal <b class="xD">D</b>',A:'Ancho <b class="bA">A</b>',B:'Alto <b class="bB">B</b>'};
const KO={hx:[['H','H · entre caras'],['S','S · lado'],['D','D · entre vértices']],sq:[['S','S · lado'],['D','D · diagonal']],rc:[]};
const NOTE={hx:'<b class="xH">H</b> = entre caras (medida de llave) · <b class="xS">S</b> = lado · <b class="xD">D</b> = entre vértices. H = √3 × S · D = 2 × S = 1,1547 × H.',
 sq:'<b class="xS">S</b> = lado · <b class="xD">D</b> = diagonal. D = S × √2 = 1,4142 × S.',
 rc:'<b class="bA">A</b> = ancho · <b class="bB">B</b> = alto · <b class="xD">D</b> = diagonal. D = √(A² + B²).'};
let lastF='';
function fig(){
  const f=$('ff').value,nd=+$('fd').value;
  if(f!==lastF){lastF=f;$('fk').innerHTML=KO[f].map(([v,t])=>`<option value="${v}">${t}</option>`).join('');
    $('fkw').style.display=KO[f].length?'':'none';$('fw2').style.display=f==='rc'?'':'none'}
  const k=f==='rc'?'A':$('fk').value;
  $('fl1').innerHTML=(f!=='hx'&&k==='D'?LB.Dq:LB[k])+' · mm';$('fl2').innerHTML=LB.B+' · mm';
  $('fk').style.color=C(k);
  const v=+$('fv1').value,b=+$('fv2').value,ok=v>0&&(f!=='rc'||b>0);
  $('ferr').textContent=ok?'':'Introduce valores mayores que cero.';
  $('fnote').innerHTML=NOTE[f]+' El Ø de barra es el justo, sin sobremedida: elige la barra comercial inmediatamente superior para dejar material de mecanizado.';
  let o={},rows=[];
  if(ok){
    if(f==='hx'){const S=k==='S'?v:k==='H'?v/Math.sqrt(3):v/2;o={S,H:Math.sqrt(3)*S,D:2*S,Ar:1.5*Math.sqrt(3)*S*S,P:6*S}}
    else if(f==='sq'){const S=k==='S'?v:v/Math.SQRT2;o={S,D:S*Math.SQRT2,Ar:S*S,P:4*S}}
    else o={A:v,B:b,D:Math.hypot(v,b),Ar:v*b,P:2*(v+b)};
    o.E=100*o.Ar/(Math.PI*o.D*o.D/4);
  }
  const fx=x=>x.toFixed(nd),dl=f==='hx'?LB.D:LB.Dq;
  rows=(f==='hx'?[['H',LB.H],['S',LB.S]]:f==='sq'?[['S',LB.S]]:[['A',LB.A],['B',LB.B]])
    .concat([['D',dl+' = Ø mín. de barra'],['Ar','Área'],['P','Perímetro'],['E','Material aprovechado']]);
  $('fres').innerHTML=rows.map(([q,t])=>`<div data-k="${q}"${q==='D'?' style="grid-column:1/-1"':''}><b>${ok?(q==='E'?o.E.toFixed(1)+' %':fx(o[q])):'–'}</b><span>${t}${q==='E'?'':q==='Ar'?' (mm²)':' (mm)'}</span></div>`).join('');
  dib(f,ok?o:null,x=>fx(x).replace('.',','));
}
function dib(f,o,fm){
  const s=$('fsvg'),cx=150,cy=125,R=85;
  const mk=c=>`<marker id="fa${c}" viewBox="0 0 10 10" refX="10" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0,0L10,5L0,10z" fill="${C(c)}"/></marker>`;
  const ar=(c,x1,y1,x2,y2)=>`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${C(c)}" stroke-width="1.4" marker-start="url(#fa${c})" marker-end="url(#fa${c})"/>`;
  const ex=(c,x1,y1,x2,y2)=>`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${C(c)}" stroke-width=".8" opacity=".7"/>`;
  const tx=(c,x,y,t,rot)=>rot?`<text transform="translate(${x},${y}) rotate(-90)" text-anchor="middle" fill="${C(c)}">${t}</text>`:`<text x="${x}" y="${y}" text-anchor="middle" fill="${C(c)}">${t}</text>`;
  const v=q=>o?' = '+fm(o[q]):'';
  let shape,d='';
  const below=(c,x1,x2,ytop)=>ex(c,x1,ytop+3,x1,cy+R+28)+ex(c,x2,ytop+3,x2,cy+R+28)+ar(c,x1,cy+R+22,x2,cy+R+22)+tx(c,cx,cy+R+40,c+v(c));
  const dRight=()=>ex('D',cx+3,cy-R,cx+R+34,cy-R)+ex('D',cx+3,cy+R,cx+R+34,cy+R)+ar('D',cx+R+28,cy-R,cx+R+28,cy+R)+tx('D',cx+R+44,cy,'Ø D'+v('D'),1);
  if(f==='hx'){
    const h=R*Math.sqrt(3)/2,t=cy-h,b=cy+h;
    shape=`<polygon points="${[0,60,120,180,240,300].map(a=>(cx+R*Math.cos(a*Math.PI/180)).toFixed(1)+','+(cy+R*Math.sin(a*Math.PI/180)).toFixed(1)).join(' ')}"/>`;
    d=ex('S',cx-R/2,t-3,cx-R/2,t-26)+ex('S',cx+R/2,t-3,cx+R/2,t-26)+ar('S',cx-R/2,t-20,cx+R/2,t-20)+tx('S',cx,t-28,'S'+v('S'))
     +ex('H',cx-R/2-3,t,cx-R-34,t)+ex('H',cx-R/2-3,b,cx-R-34,b)+ar('H',cx-R-28,t,cx-R-28,b)+tx('H',cx-R-36,cy,'H'+v('H'),1)
     +dRight();
  }else if(f==='sq'){const h=R/Math.SQRT2;shape=`<rect x="${cx-h}" y="${cy-h}" width="${2*h}" height="${2*h}"/>`;d=below('S',cx-h,cx+h,cy+h)+dRight()}
  else{let r=o?o.B/o.A:.45;r=Math.max(.12,Math.min(r,8));const t=Math.atan(r),ha=R*Math.cos(t),hb=R*Math.sin(t);
    shape=`<rect x="${cx-ha}" y="${cy-hb}" width="${2*ha}" height="${2*hb}"/>`;
    d=below('A',cx-ha,cx+ha,cy+hb)+ex('B',cx-ha-3,cy-hb,cx-R-34,cy-hb)+ex('B',cx-ha-3,cy+hb,cx-R-34,cy+hb)+ar('B',cx-R-28,cy-hb,cx-R-28,cy+hb)+tx('B',cx-R-36,cy,'B'+v('B'),1)+dRight()}
  s.innerHTML=`<defs>${Object.keys(CV).map(mk).join('')}<pattern id="fhat" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="7" stroke="currentColor" stroke-width="1" opacity=".35"/></pattern></defs>
<circle cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="var(--xD)" stroke-width="2"/>
<g fill="url(#fhat)" stroke="currentColor" stroke-width="2.6" stroke-linejoin="round">${shape}</g>
<path d="M${cx-R-8},${cy} H${cx+R+8} M${cx},${cy-R-8} V${cy+R+8}" stroke="currentColor" stroke-width=".7" stroke-dasharray="10 3 2 3" opacity=".6"/>
<g font-weight="700" font-size="15">${d}</g>`;
}
['ff','fk','fv1','fv2','fd'].forEach(i=>{$(i).oninput=fig;$(i).onchange=fig});
fig();
})();
