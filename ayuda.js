/* Ayudas: pantalla completa con cómo usar cada sección */
(function(){
const H=[
['t1','Patrón circular',
 'Calcula las coordenadas X Y de agujeros repartidos en un círculo (círculo de pernos).',
 ['<b>Nº de agujeros</b>: cuántos agujeros hay en el círculo.','<b>Diámetro del círculo</b>: el Ø sobre el que están los centros de los agujeros, no el Ø del agujero.','<b>Ángulo inicial</b>: dónde está el 1.er agujero, medido desde el eje X (0° = a la derecha).','<b>Centro X0 / Y0</b>: dónde está el centro del círculo respecto al cero pieza.','<b>Sentido</b>: antihorario (+) o horario (−).'],
 'Resultado: tabla con ángulo, X e Y de cada agujero y el dibujo numerado. Esos puntos se pueden usar directamente en la pestaña Programa CNC.'],
['t7','Patrón rectangular',
 'Calcula las coordenadas de una rejilla de agujeros en filas y columnas.',
 ['<b>Nº en X / Nº en Y</b>: agujeros por fila y por columna (1 en Y = una sola fila).','<b>Paso en X / Y</b>: distancia entre centros de agujeros.','<b>Origen X / Y</b>: posición del 1.er agujero.','<b>Ángulo de giro</b>: gira toda la rejilla alrededor del origen.'],
 'Resultado: tabla de puntos X Y en el orden en que se mecanizan, con su dibujo.'],
['t11','Trigonometría',
 'Resuelve un triángulo rectángulo: dado lo que conoces, calcula el resto.',
 ['Elige en <b>Datos conocidos</b> qué dos valores tienes (ángulo e hipotenusa, los dos catetos…).','Escribe los valores en las casillas que aparecen.'],
 'Resultado: ángulos, catetos e hipotenusa, cada uno con su color igual al del dibujo.'],
['t13','Arcos',
 'Calcula un arco de círculo a partir de dos datos conocidos (radio, ángulo, cuerda, flecha…).',
 ['Elige el <b>Valor conocido 1</b> y el <b>Valor conocido 2</b> y escribe sus valores.','El resto de medidas del arco se calcula solo.'],
 'Resultado: radio, ángulo, cuerda, flecha y longitud del arco, con colores iguales a los del dibujo.'],
['t14','Hexágono / Cuadrado / Rectángulo',
 'Calcula medidas de una forma fresada en una barra y el Ø mínimo de barra necesario.',
 ['<b>Forma</b>: hexágono, cuadrado o rectángulo.','<b>Valor conocido</b>: qué medida tienes (entre caras, entre esquinas, lado…).','Escribe su valor; en el rectángulo, también el alto.','<b>Decimales</b>: cuántos decimales mostrar.'],
 'Resultado: las demás cotas de la figura y el Ø de barra mínimo, con el dibujo en colores iguales a las letras.'],
['t3','Roscado',
 'Datos de rosca: paso, diámetro de macho o broca, diámetros de la rosca.',
 ['<b>Serie de rosca</b>: métrica gruesa o fina, UNC, UNF, UNEF, UN, BSW, BSF, Gas (BSP) o NPT.','<b>Medida</b>: tamaño de la rosca.','<b>Longitud de rosca</b>: profundidad útil que necesitas.'],
 'Resultado: tabla de la rosca y dibujo del tornillo (macho) y la tuerca (hembra) con el ángulo del filete.'],
['t12','Tolerancias',
 'Tolerancias y ajustes ISO 286 de agujero y eje.',
 ['<b>Calcular</b>: ajuste completo, solo agujero o solo eje.','<b>Diámetro nominal</b>: de 1 a 500 mm.','<b>Letra y calidad (IT)</b> del agujero y del eje, por ejemplo H7 y g6.'],
 'Resultado: medidas máxima y mínima, juego o apriete del ajuste y el dibujo.'],
['t6','Programa CNC',
 'Genera el programa para Heidenhain, Fanuc o Fagor, listo para copiar a la máquina.',
 ['<b>Control</b>: Heidenhain, Fanuc o Fagor.','<b>Operación</b>: taladrado simple, picado, roscado rígido, o fresado de hexágono, cuadrado, rectángulo y círculo.','<b>Puntos</b>: usa el patrón circular, el rectangular o una lista manual (un punto X,Y por línea).','Rellena profundidad Z, plano R, S y F. Picado necesita Q y roscado el paso.','Para fresados: <b>Exterior / Interior</b>, medidas de la figura, Ø fresa y paso Z por pasada.'],
 'Resultado: el programa con colores y, al lado, el dibujo: agujeros numerados con su recorrido y el corte con R y profundidad, o la figura con el recorrido de la fresa. Simula siempre antes de usarlo en máquina.'],
['t10','Herramientas',
 'Guarda tus herramientas con sus datos de corte para reutilizarlas.',
 ['Escribe nombre, Ø, dientes, Vc y fz y toca <b>Guardar herramienta</b>.','En la lista, <b>Usar</b> envía los datos a la pestaña RPM y avance.'],
 'Se guardan en este navegador y en este dispositivo.'],
['t2','RPM y avance',
 'Calcula RPM y avance de fresado o taladrado.',
 ['<b>Operación</b> y <b>Material</b>: sugieren Vc y fz orientativos.','<b>Herramienta</b>: HSS, metal duro o plaquitas.','<b>Ø herramienta</b> y <b>nº de dientes</b>.','Puedes cambiar Vc y fz con tus propios valores.'],
 'Resultado: RPM y avance en mm/min. Los valores sugeridos son orientativos: confirma con el catálogo de la herramienta.'],
['t5','Conversiones',
 'Convierte medidas del taller.',
 ['Longitud: milímetros, pulgadas y pies.','Avance y velocidad de corte: mm/min, IPM, mm/vuelta, IPR, m/min y SFM.','De velocidad de corte a avance.','Ángulos: grados decimales ↔ grados, minutos, segundos.','Rugosidad (Ra ↔ clase N) y dureza (HRC, HB, HV).'],
 'Escribe el valor en una casilla y se rellenan las demás.'],
['t16','Calculadora',
 'Calculadora científica con paréntesis, funciones y memoria.',
 ['Se escribe con las teclas de la pantalla.','Memoria: MC, MR, M+, M−, MS; se guarda aunque cierres la app.','Modo grados o radianes para las funciones trigonométricas.'],
 '']
];
const MIC=['Toca el micrófono (abajo a la derecha) y <b>habla todo lo que quieras</b>.','Cuando termines, <b>vuelve a tocarlo</b>: en ese momento entiende lo dicho y rellena las casillas y calcula.','Di el nombre de la casilla y el valor: «diámetro 205, 8 agujeros, ángulo 22,5». Los números se pueden decir con palabras o cifras, y con «coma» para decimales.','Para rellenar una sola casilla: tócala y di solo el número.','Para cambiar de pestaña di «ir a roscado», «ir a tolerancias»…','Si sale una lista de lo entendido, di «vale» para aplicarla o «cancelar».','Funciona en Claude y en Chrome o Edge con Internet. Cada pestaña muestra su propio ejemplo en el panel del micrófono.'];
const css=document.createElement('style');
css.textContent='#ayb{position:absolute;right:max(12px,env(safe-area-inset-right,0px));top:50%;transform:translateY(-50%);background:transparent;color:inherit;border:2px solid currentColor;border-radius:20px;padding:6px 12px;font:700 15px system-ui;cursor:pointer}header{position:relative}header h1{padding-right:110px}'
+'#ayp{position:fixed;inset:0;z-index:100;background:var(--bg,#fff);color:var(--tx);overflow:auto;display:none;-webkit-overflow-scrolling:touch}#ayp.on{display:block}'
+'#ayp .ayh{position:sticky;top:0;display:flex;align-items:center;justify-content:space-between;gap:8px;padding:12px 16px;background:var(--ac);color:var(--acx);border-bottom:4px solid var(--tx)}'
+'#ayp .ayh h2{margin:0;font-size:20px}#ayp .ayh button{background:transparent;color:inherit;border:2px solid currentColor;border-radius:20px;padding:6px 14px;font:700 15px system-ui;cursor:pointer}'
+'#ayp .ayc{max-width:720px;margin:0 auto;padding:12px 16px 40px}#ayp details{border:1px solid var(--bd);border-radius:10px;margin:10px 0;background:var(--card)}'
+'#ayp summary{cursor:pointer;padding:14px;font-size:17px;font-weight:700}#ayp .ayb{padding:0 14px 14px;line-height:1.5}#ayp .ayb ul{margin:8px 0;padding-left:20px}#ayp .ayb li{margin:5px 0}#ayp .ayr{margin:8px 0 0;color:var(--mut)}'
+'#ayp .ayg{margin:8px 0;padding:10px 12px;border-left:4px solid var(--ac);background:var(--card);border-radius:6px}#ayp .ayi{margin:4px 0 8px;color:var(--mut);font-size:14px}#ayp .ayv{margin-top:8px}#ayp .ayv button{font:600 14px system-ui;padding:8px 12px;border:1px solid var(--bd);border-radius:8px;background:var(--card);color:var(--tx);cursor:pointer}';
document.head.appendChild(css);
const b=document.createElement('button');b.id='ayb';b.type='button';b.textContent='✱ Ayudas';b.setAttribute('aria-label','Ayudas: cómo usar cada sección');
document.querySelector('header').appendChild(b);
const p=document.createElement('div');p.id='ayp';p.setAttribute('role','dialog');p.setAttribute('aria-label','Ayudas');
const li=a=>a.map(x=>'<li>'+x+'</li>').join('');
p.innerHTML='<div class="ayh"><h2>✱ Ayudas</h2><button type="button" id="ayx">Cerrar</button></div><div class="ayc">'
+'<p class="ayi">Toca un tema para ver cómo se usa. Se abre el de la pestaña en la que estabas.</p>'
+'<details id="ay-mic"><summary>🎤 Micrófono (dictar por voz)</summary><div class="ayb"><ul>'+li(MIC)+'</ul></div></details>'
+H.map(h=>'<details id="ay-'+h[0]+'"><summary>'+h[1]+'</summary><div class="ayb"><p>'+h[2]+'</p><ul>'+li(h[3])+'</ul>'+(h[4]?'<p class="ayr">'+h[4]+'</p>':'')+'<div class="ayv"><button type="button" data-ir="'+h[0]+'">Ir a esta pestaña</button></div></div></details>').join('')
+'<details id="ay-gen"><summary>Consejos generales</summary><div class="ayb"><ul><li>Los resultados son orientativos: comprueba con tu tabla de taller, el plano y el manual de tu control.</li><li>Simula los programas antes de usarlos en máquina.</li><li>Se puede instalar en el móvil como app y funciona sin conexión, salvo el dictado por voz.</li><li>Los colores de las letras coinciden con los del dibujo.</li></ul></div></details></div>';
document.body.appendChild(p);
const cur=()=>(document.querySelector('nav button.on')||{}).dataset.t||'t1';
const abre=()=>{p.querySelectorAll('details').forEach(d=>d.open=false);const d=document.getElementById('ay-'+cur());if(d)d.open=true;p.classList.add('on');p.scrollTop=0;document.body.style.overflow='hidden';if(d)setTimeout(()=>d.scrollIntoView({block:'start'}),0)};
const cierra=()=>{p.classList.remove('on');document.body.style.overflow=''};
b.onclick=abre;document.getElementById('ayx').onclick=cierra;
p.addEventListener('click',e=>{const t=e.target.closest('[data-ir]');if(!t)return;const btn=document.querySelector('nav button[data-t="'+t.dataset.ir+'"]');cierra();if(btn)btn.click()});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&p.classList.contains('on'))cierra()});
})();
