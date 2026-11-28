/* Dibujo tipo plano: pieza con agujero y eje montado, con cotas ISO */
function dibAj(D,h,s,mo,ht,st){
  const g=document.getElementById('tosvg'),bd=document.getElementById('tobadge');if(!g)return;
  const showH=mo!=='ej',showS=mo!=='ag',cx=180,hw=70;
  const mm=v=>Math.abs(v)<1e-9?'0':(v>0?'+':'-')+(Math.abs(v)/1000).toFixed(4).replace(/0+$/,'').replace(/\.$/,'');
  const jmin=h.lo-s.hi,jmax=h.hi-s.lo;
  let tipo=null;if(showH&&showS)tipo=jmin>=0?'j':jmax<=0?'a':'i';
  const sw=!showH?hw:tipo==='j'?hw-9:tipo==='a'?hw+6:hw;
  const cota=(x1,x2,y,ext0,ext1,txt,dev,up)=>{
    const ty=up?y-8:y+20;
    return `<line x1="${x1}" y1="${ext0}" x2="${x1}" y2="${ext1}" stroke="currentColor" stroke-width=".8"/><line x1="${x2}" y1="${ext0}" x2="${x2}" y2="${ext1}" stroke="currentColor" stroke-width=".8"/>`
     +`<line x1="${x1}" y1="${y}" x2="${x2}" y2="${y}" stroke="currentColor" stroke-width="1.1" marker-start="url(#ama)" marker-end="url(#ama)"/>`
     +`<text x="${cx-8}" y="${ty}" text-anchor="end" font-size="15" font-weight="800" fill="currentColor">${txt}</text>`
     +`<text x="${cx}" y="${ty-8}" font-size="11.5" font-weight="700" fill="var(--ok)">${mm(dev.hi)}</text><text x="${cx}" y="${ty+5}" font-size="11.5" font-weight="700" fill="var(--ok)">${mm(dev.lo)}</text>`};
  let o=`<defs><marker id="ama" viewBox="0 0 10 10" refX="10" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0,0L10,5L0,10z" fill="currentColor"/></marker>
<pattern id="ahat" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="7" stroke="currentColor" stroke-width="1" opacity=".4"/></pattern></defs>`;
  if(showH){
    o+=`<rect x="30" y="70" width="${cx-hw-30}" height="120" fill="url(#ahat)" stroke="currentColor" stroke-width="2"/><rect x="${cx+hw}" y="70" width="${330-cx-hw}" height="120" fill="url(#ahat)" stroke="currentColor" stroke-width="2"/>`;
    o+=cota(cx-hw,cx+hw,36,68,30,'Ø'+D+' '+ht,h,true);
  }
  if(showS){
    o+=`<rect x="${cx-sw}" y="${showH?52:70}" width="${2*sw}" height="${showH?170:120}" rx="3" fill="var(--card)" stroke="currentColor" stroke-width="2"/>`;
    if(tipo==='a')o+=`<rect x="${cx-sw}" y="70" width="${sw-hw}" height="120" fill="#d00000" fill-opacity=".55"/><rect x="${cx+hw}" y="70" width="${sw-hw}" height="120" fill="#d00000" fill-opacity=".55"/>`;
    if(tipo==='i')o+=`<line x1="${cx-hw}" y1="70" x2="${cx-hw}" y2="190" stroke="#e8a800" stroke-width="4"/><line x1="${cx+hw}" y1="70" x2="${cx+hw}" y2="190" stroke="#e8a800" stroke-width="4"/>`;
    const yb=showH?222:190;
    o+=cota(cx-sw,cx+sw,yb+20,yb+2,yb+26,'Ø'+D+' '+st,s,false);
  }
  o+=`<line x1="${cx}" y1="${showH?44:62}" x2="${cx}" y2="${showS?(showH?230:198):198}" stroke="currentColor" stroke-width=".7" stroke-dasharray="10 3 2 3" opacity=".6"/>`;
  g.setAttribute('viewBox',`0 0 360 ${showS?(showH?275:245):205}`);
  g.innerHTML=o;
  if(bd){const T={j:['#2f9e44','Con juego: entra suelto · juego de '+(jmin/1000).toFixed(3)+' a '+(jmax/1000).toFixed(3)+' mm'],
    a:['#d00000','Con apriete: entra a presión · apriete de '+(-jmax/1000).toFixed(3)+' a '+(-jmin/1000).toFixed(3)+' mm'],
    i:['#e8a800','Incierto: puede entrar suelto o con apriete · juego máx. '+(jmax/1000).toFixed(3)+' · apriete máx. '+(-jmin/1000).toFixed(3)+' mm']};
    if(tipo){bd.style.display='';bd.style.background=T[tipo][0];bd.textContent=T[tipo][1]}else bd.style.display='none'}
}
