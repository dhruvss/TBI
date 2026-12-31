function exposureIntro() {
  return '<h1>' + copyText("PBPK", "Title") + '</h1><p>' + copyText("PBPK", "Explanation") + '</p>' +
    '<div id="ratio" aria-live="polite">' + ratioValues() + '</div><p class="support">' + copyText("PBPK", "Interpretation") + '</p>';
}
function exposureNote() {
  return copyText("PBPK", "Below the animation") + " " +
  '<a href="./brain-plasma.csv" download>Download the three time points</a>.';
}
function ratioValues() {
  const ix = minute / 30 - 1;
  const cmp = candidate === ac ? "A7" : ac;
  const v = pkSim[candidate][ix], b = pkSim[cmp][ix];
  const x = i => (v[i]/b[i]).toFixed(2) + "×";
  return '<div class="pkread">Simulated brain / plasma · ' + minute + ' min</div>' +
    '<div class="pkvalues"><strong>' + candidate + ' <span>' + v[2].toFixed(5) + '</span></strong><span>' + cmp + ' &nbsp;' + b[2].toFixed(5) + '</span><span class="pkfactor">' + x(2) + '</span></div>' +
    '<div class="pkdivide">Relative to ' + cmp + ', ' + candidate + ' has ' + x(0) + ' the brain concentration and ' + x(1) + ' the plasma concentration.</div>';
}
function refreshExposure() {
  $("#ratio").innerHTML=ratioValues();
  document.querySelectorAll("[data-do^='minute:']").forEach(b => b.setAttribute("aria-pressed",String(b.dataset.do === "minute:" + minute)));
}
function flowControl() {
  const b=$('[data-do="flow"]');
  b.title = flow ? "Pause circulation" : "Play circulation";
  b.setAttribute("aria-label",b.title);
  b.innerHTML = icon(flow ? "pause" : "play",18);
}
function exposureView() {
  return '<div class="viewer biology"><div class="filmbar"><span><i></i>Tracer · schematic</span><div class="vtools">'+
    ib("flow",flow?"pause":"play",flow?"Pause circulation":"Play circulation")+ib("rewind","rotation","Replay circulation")+ib("expand","expand","Expand illustration")+
    '</div></div>' + anatomy() +
    '<div class="cap">'+dropdown('exposure',ids,candidate,'PBPK compound')+'<div class="chips" aria-label="Model sampling time">' +
    [30,60,90].map(t=>'<button class="chip" data-do="minute:'+t+'" aria-pressed="'+ (minute===t) +'">'+t+' min</button>').join('') + '</div></div></div>';
}
function anatomy() {
  return `<svg id="flow-stage" role="img" aria-labelledby="bioTitle bioDesc" viewBox="0 0 690 446" xmlns="http://www.w3.org/2000/svg">
  <title id="bioTitle">Illustration of intravenous delivery to a brain capillary</title>
  <desc id="bioDesc">An orange tracer travels from a peripheral vein through cardiopulmonary circulation to the brain. A magnified capillary shows red cells remaining inside and a possible path for the tracer across an endothelial cell into brain tissue. Illustrative timing only.</desc>
  <defs>
    <radialGradient id="ery" cx=".49" cy=".5" r=".54" gradientTransform="rotate(-13 .5 .5)">
      <stop stop-color="#c04335"/><stop offset=".34" stop-color="#dd5945"/><stop offset=".56" stop-color="#ff9880"/><stop offset=".78" stop-color="#e76450"/><stop offset=".95" stop-color="#ad3027"/><stop offset="1" stop-color="#872722"/>
    </radialGradient>
    <linearGradient id="cell" x2="0" y2="1"><stop stop-color="#dc997d"/><stop offset=".35" stop-color="#ffc9ad"/><stop offset=".9" stop-color="#eba285"/><stop offset="1" stop-color="#bb776f"/></linearGradient>
    <linearGradient id="vein" x2="0" y2="1"><stop stop-color="#b46870"/><stop offset=".5" stop-color="#eab9b4"/><stop offset="1" stop-color="#ac6875"/></linearGradient>
    <linearGradient id="lumen" x2="0" y2="1"><stop stop-color="#eb8270" stop-opacity=".41"/><stop offset=".48" stop-color="#f2a07c" stop-opacity=".11"/><stop offset="1" stop-color="#e4775b" stop-opacity=".34"/></linearGradient>
    <linearGradient id="glia" x2=".4" y2="1"><stop stop-color="#ae92af" stop-opacity=".62"/><stop offset="1" stop-color="#b299ba" stop-opacity=".05"/></linearGradient>
    <radialGradient id="dot" cx=".32" cy=".25" r=".79"><stop stop-color="#ffe6a5"/><stop offset=".4" stop-color="#ffb126"/><stop offset="1" stop-color="#ed5600"/></radialGradient>
    <linearGradient id="fade"><stop stop-color="white" stop-opacity="0"/><stop offset=".11" stop-color="white"/><stop offset=".9" stop-color="white"/><stop offset="1" stop-color="white" stop-opacity="0"/></linearGradient>
    <mask id="edgefade"><rect width="690" height="446" fill="url(#fade)"/></mask>
    <g id="rbc"><ellipse rx="37" ry="20" fill="url(#ery)" stroke="#b73b28" stroke-width=".9"/><path d="M-30 -6Q-14 -21 12 -15" fill="none" stroke="#ffe1c6" stroke-width="2.8" opacity=".45" stroke-linecap="round"/><path d="M-14 1Q4 8 19 -2" fill="none" stroke="#991a12" stroke-width="2.5" opacity=".29" stroke-linecap="round"/></g>
    <g id="bead"><circle r="17" fill="#ff9b1d" opacity=".17"/><circle r="10" fill="url(#dot)" stroke="#fff9e8" stroke-width="2"/></g>
    <g id="junction" stroke="#824b52" fill="none" stroke-width="2"><path d="M-3 -10l1 4 -4 6 4 6 -2 5M3 -10l2 5 -4 6 4 5 -2 6"/><path d="M-3 -7H4M-5 0H2M-2 6H5" stroke-width="3.2"/></g>
    <path id="endo" d="M-5 237 Q65 243 100 235 C133 226 139 219 165 224 S194 239 232 241 Q278 245 315 237 C350 230 395 239 429 239 S494 215 533 231 Q579 247 698 229 L698 260 Q603 272 538 259 Q488 254 428 263 C345 269 353 255 307 264 Q250 275 197 262 T106 260 Q65 270 -5 260Z"/>
    <g id="nucleus"><ellipse rx="29" ry="10" fill="#b9676c" stroke="#a95860"/><ellipse cx="4" cy="1" rx="23" ry="7" fill="#8c4353" opacity=".48"/><circle cx="-14" r="4" fill="#773a51" opacity=".62"/><path d="M-21 -4Q-8 -11 12 -6" stroke-width="2.4" fill="none" stroke="#f0b3b1" opacity=".75"/></g>
  </defs>
  <g stroke-linecap="round" stroke-linejoin="round">
  <g fill="none" stroke="var(--mute)" stroke-width="1.35">
    <path d="M143 45H274m-8 -5 8 5 -8 5M396 45H524m-8 -5 8 5 -8 5" opacity=".61"/>
    <path d="M606 65L663 143 M547 66L355 135" stroke-dasharray="3 6" opacity=".42"/>
  </g>
  <g transform="translate(96 46)">
    <path d="M-48 7 Q-18 3 4 8 T44 8 L44 21 Q30 26 2 21 T-48 20Z" fill="url(#vein)" stroke="#955461" stroke-width="1.3"/>
    <g transform="translate(0,12) rotate(42)" stroke="var(--ink)" stroke-width="1.8" fill="var(--bg)">
      <path d="M0 0H-19M-19 -2v4h-6v-4zM-25 -8v16h-32V-8zM-57 -12v24M-58 0h-11m0 -8v16"/>
      <rect x="-45" y="-5" width="18" height="10" fill="#f48d27" stroke="none"/><path d="M-32 -8v4m6 -4v4m-12 -4v4m-6 -4v4"/>
    </g>
  </g>
  <g transform="translate(334 43)" stroke-linejoin="round" stroke-width="1.45">
    <g fill="#edb0a4" stroke="#ac635b">
      <path d="M-7 -20 Q-16 -32 -29 -15 C-46 4 -45 28 -38 28 Q-21 23 -13 19 Q-6 17 -6 8Z"/>
      <path d="M9 -19Q23 -31 33 -13C45 6 47 32 37 28L20 23Q8 20 8 11Z"/>
    </g>
    <g stroke="#a35c5a" fill="none"><path d="M0 -31v22L-24 3l-5 11M-19 1l-9 -6m25 -6L23 0l7 9M20 -2l6 -6" stroke-width="3.2"/><path d="M-24 3l4 9m-6 -15v-6m51 11l-1 10"/></g>
    <g transform="translate(2 8) rotate(-22)"><path d="M-6 -9v-9q1 -7 6 -6t6 8v6M-3 -9Q1 -22 16 -16" fill="none" stroke="#a14c42" stroke-width="4"/>
    <path d="M-6 -9C-14 -14 -21 -3 -15 8Q-10 20 4 26Q11 24 14 7C17 -5 9 -16 0 -9Z" fill="#c8493f" stroke="#923431"/><path d="M-14 -2Q4 -6 4 18M-4 1l-4 6" fill="none" stroke="#f8b5a4"/></g>
  </g>
  <g transform="translate(578 42)" stroke-width="1.6" stroke="#9c5954">
    <path d="M9 8Q38 2 35 15Q33 29 18 21L14 31H8L7 19Z" fill="#db9786"/>
    <path d="M-35 11Q-47 -2 -35 -13Q-32 -23 -20 -22Q-10 -32 3 -26Q17 -29 22 -20Q35 -19 36 -9Q46 -4 39 9Q36 16 26 14Q10 10 0 21Q-13 29 -20 15Q-29 18 -35 11Z" fill="#f2b6a1"/>
    <path d="M-20 -22Q-12 -18 -16 -12T-11 -4M-34 -13Q-23 -11 -24 -5Q-23 1 -32 3M-20 15Q-25 5 -14 4T-6 -3Q-2 -10 5 -7M3 -26Q-6 -20 -2 -13M20 -20Q8 -21 11 -12T4 1M-8 17Q-11 6 -3 7T12 5Q23 6 19 13M35 -8Q22 -15 21 -5T30 6M21 -3L14 0M26 18l7 -2M19 20l7 1" fill="none"/>
  </g>
  <g class="pklabel" text-anchor="middle"><text x="96" y="98">IV dose</text><text x="334" y="98">Heart &amp; lungs</text><text x="578" y="98">Brain</text></g>
  <use id="pulse" href="#bead" transform="translate(98 58) scale(.76)"/>
  <g mask="url(#edgefade)">
    <path fill="url(#lumen)" d="M-10 160 H690 V248H-10Z"/>
    <g id="cells">${[0,1,2,3,4,5,6].map(i=>'<use id="red'+i+'" href="#rbc"/>').join("")}</g>
    <path d="M-10 245 Q92 255 144 240 T283 250 Q362 239 441 247 T532 242 Q611 252 700 239" stroke="#b69785" stroke-width="39" opacity=".4" fill="none"/>
    <g fill="url(#cell)" stroke="#b37363" stroke-width="1.35">
      <use href="#endo"/><use href="#endo" transform="translate(690 402) scale(-1 -1)"/>
    </g>
    <use href="#nucleus" transform="translate(154 239) rotate(-3)"/>
    <use href="#nucleus" transform="translate(505 243) rotate(-4) scale(.95 .91)"/>
    <use href="#nucleus" transform="translate(538 162) rotate(3)"/>
    <use href="#nucleus" transform="translate(184 158) rotate(2) scale(.92 .9)"/>
    <use href="#junction" transform="translate(252 255)"/>
    <use href="#junction" transform="translate(441 250)"/>
    <use href="#junction" transform="translate(343 154)"/>
    <path d="M-8 262Q134 250 192 266T331 265Q377 270 433 265 T582 265L690 263" fill="none" stroke="#ac877c" stroke-width="2" opacity=".8"/>
    <g fill="url(#glia)" stroke="#a487a6" stroke-width="1.3">
      <path d="M13 400Q122 363 136 318 C142 292 57 317 65 281 C68 269 181 263 201 274C219 290 167 296 157 314Q139 356 197 391Q142 368 133 348T75 393 M690 411 Q558 392 571 319 C573 296 656 291 636 276 Q621 265 506 267 C474 267 475 284 515 296 C555 312 576 362 482 395 Q541 384 566 357Q595 409 690 411"/>
      <path d="M427 407Q485 377 496 323T527 381Q523 350 509 320Q486 289 471 345T401 402" opacity=".55"/>
      <path d="M-15 333Q47 307 60 296Q51 316 -10 352M625 355Q597 310 649 304T696 306Q677 327 641 325T650 369" opacity=".55"/>
    </g>
    <g fill="#bc8893" opacity=".32">${Array.from({length:38},(_,i)=>'<circle cx="'+(i*89%680)+'" cy="'+(279+((i*53)%120))+'" r="'+(1.6+(i%5)*.48)+'"/>').join("")}</g>
  </g>
  <g fill="none" stroke="var(--mute)" stroke-width="1.3">
    <path d="M120 127h47l22 16M80 313h28l16 -57M231 326l21 -40V264M589 336L569 301M431 372h-17l-27 -24"/>
  </g>
  <g class="pklabel bioText"><text x="27" y="129">Capillary</text>
    <text x="23" y="318">BBB</text><text x="21" y="339" class="subbio">Endothelium</text>
    <text x="184" y="346">Tight junction</text><text x="588" y="350" text-anchor="middle">Astrocyte</text><text class="subbio" x="588" y="370" text-anchor="middle">endfoot</text>
    <text x="435" y="379">Brain tissue</text>
  </g>
  <path d="M36 201 C112 198 199 202 270 200 S355 209 355 248S342 310 378 345" fill="none" stroke="var(--accent)" stroke-width="2.1" stroke-dasharray="4 6" opacity=".7" />
  <path d="M367 342L379 346L377 333" stroke-width="2.2" fill="none" stroke="var(--accent)"/>
  <use id="crossing" href="#bead" opacity="0"/>
  <text id="flow-state" class="pklabel" x="345" y="431" text-anchor="middle"></text>
  </g></svg>`;
}
function paintFlow() {
  const t=flowMs/1000;
  const p=$("#pulse"), b=$("#crossing");
  if(!p || !b) return;
  const ramp=(from,to)=>clamp((t-from)/(to-from));
  let x=98+236*soft(ramp(.4,2.3))+244*soft(ramp(2.6,4.55)), y=58-13*ramp(.45,1.4);
  p.setAttribute("transform","translate("+x+" "+y+") scale(.78)");
  p.style.opacity=String(1-ramp(4.6,5.15));
  for(let i=0;i<7;i++) {
    const u=((i*114+57*t+50)%798)-54;
    const v=201+8*Math.sin(i*41+u*.01);
    const r=11*Math.sin(.011*u+i*2)+4;
    const z=.91+.11*Math.cos(i*7.4);
    $("#red"+i).setAttribute("transform","translate("+u+" "+v+") rotate("+r+") scale("+z+" "+(1.1+.13*Math.cos(.04*u))+")");
  }
  const enter=ramp(4.8,8.3), exit=ramp(8.3,12.4);
  x = 36+319*(1-(1-enter)**1.34) - 5*Math.sin(exit*Math.PI)+23*(exit**5);
  y = 201 + 21*enter**9 + 123*exit;
  b.setAttribute("transform","translate("+x+" "+y+")");
  b.style.opacity=String(ramp(4.72,5.13)*(1-ramp(13.2,14)));
  const msg=t<1.5?"Peripheral vein":t<3?"Cardiopulmonary circulation":t<4.8?"Arterial delivery":t<8.4?"Flow through the capillary":t<10.6?"Possible passage across the barrier":"Distribution in brain tissue";
  const box=$("#flow-state");
  if (box.textContent!==msg) box.textContent=msg;
}
