function dibRosca(D,P,brc,ang,len,zmin){
  const s=$('rsvg');if(!s)return;
  const n=v=>String(+(+v).toFixed(2)).replace('.',',');
  const cf=75,R1=30,r1=23,yt=30,yr=115,yb=160,tip=yb+r1*Math.tan(31*Math.PI/180),cm=275;
  const zz=(xa,xb,y0,y1)=>{const p=[];let k=0;for(let y=y0;y<=y1+.01;y+=5,k++)p.push((k%2?xb:xa)+','+y);return p};
  const hL=zz(cf-R1,cf-r1,yt,yr),hR=zz(cf+R1,cf+r1,yt,yr).reverse();
  const hole=[...hL,`${cf-r1},${yb}`,`${cf},${tip.toFixed(1)}`,`${cf+r1},${yb}`,...hR].join(' ');
  const mL=zz(cm-R1,cm-r1,95,180),mR=zz(cm+R1,cm+r1,95,180).reverse();
  const bolt=[`${cm-R1},55`,...mL,`${cm-r1+2},188`,`${cm+r1-2},188`,...mR,`${cm+R1},55`].join(' ');
  const dim=(x1,y1,x2,y2)=>`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="currentColor" stroke-width="1" marker-start="url(#rma)" marker-end="url(#rma)"/>`;
  const ext=(x1,y,x2)=>`<line x1="${x1}" y1="${y}" x2="${x2}" y2="${y}" stroke="currentColor" stroke-width=".7" stroke-dasharray="3 2" opacity=".6"/>`;
  const vt=(x,y,t)=>`<text transform="translate(${x},${y}) rotate(-90)" text-anchor="middle">${t}</text>`;
  s.innerHTML=`<defs><pattern id="rhat" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="6" stroke="currentColor" stroke-width="1" opacity=".3"/></pattern>
<marker id="rma" viewBox="0 0 10 10" refX="10" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M0,0L10,5L0,10z" fill="currentColor"/></marker></defs>
<rect x="20" y="${yt}" width="110" height="175" fill="url(#rhat)" stroke="currentColor" stroke-width="1.2"/>
<polygon points="${hole}" fill="var(--card)" stroke="var(--ac)" stroke-width="1.8" stroke-linejoin="round"/>
<line x1="${cf}" y1="22" x2="${cf}" y2="${tip+8}" stroke="currentColor" stroke-width=".6" stroke-dasharray="8 3 2 3" opacity=".5"/>
<g font-size="10.5" fill="currentColor" font-weight="600">
${dim(cf-R1,22,cf+R1,22)}<text x="${cf}" y="15" text-anchor="middle">Ø ${n(D)}</text>
${dim(cf-r1,142,cf+r1,142)}<text x="${cf}" y="155" text-anchor="middle">Ø ${n(brc)}</text>
${ext(cf+R1,yr,150)}${ext(cf+r1,yb,172)}${ext(130,yt,172)}
${dim(146,yt,146,yr)}${vt(141,(yt+yr)/2,'L '+n(len))}
${dim(168,yt,168,yb)}${vt(163,(yt+yb)/2,'Prof. '+n(zmin))}
<text x="${cf}" y="219" text-anchor="middle">Hembra (agujero roscado)</text>
<rect x="${cm-35}" y="30" width="70" height="25" fill="var(--card)" stroke="currentColor" stroke-width="1.2"/>
<polygon points="${bolt}" fill="var(--card)" stroke="var(--ac)" stroke-width="1.8" stroke-linejoin="round"/>
<line x1="${cm}" y1="24" x2="${cm}" y2="196" stroke="currentColor" stroke-width=".6" stroke-dasharray="8 3 2 3" opacity=".5"/>
${dim(cm-R1,75,cm+R1,75)}<text x="${cm}" y="70" text-anchor="middle">Ø ${n(D)}</text>
<polyline points="${cm-R1},125 ${cm-r1},130 ${cm-R1},135" fill="none" stroke="currentColor" stroke-width="2.4"/>
<text x="${cm-R1-4}" y="134" text-anchor="end">${ang}°</text>
${ext(cm+R1,135,334)}${ext(cm+R1,145,334)}
<line x1="330" y1="123" x2="330" y2="135" stroke="currentColor" stroke-width="1" marker-end="url(#rma)"/><line x1="330" y1="157" x2="330" y2="145" stroke="currentColor" stroke-width="1" marker-end="url(#rma)"/><text x="${cm+R1+4}" y="162">P ${n(P)}</text>
<text x="${cm}" y="219" text-anchor="middle">Macho (tornillo)</text></g>`;
}
