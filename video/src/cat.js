'use strict';

/**
 * Animated engineer cat. Units are SVG viewBox units, with a transparent stage.
 * phase generally completes one cycle per 2.5 - 3.5 seconds.
 */
const ink='#102C4D', fur='#F9FEFF', mint='#25D9CD';
const clamp=x=>Math.max(0,Math.min(1,+x||0));
const n=x=>Math.round(x*100)/100;
const defs=`<defs>
  <linearGradient id="coat" x1="0%" y1="0%" x2="24%" y2="100%">
    <stop stop-color="#DEF7FF"/><stop offset=".46" stop-color="#D6F8FF"/><stop offset="1" stop-color="#94D8EE"/>
  </linearGradient>
  <linearGradient id="snow" x1="0%" x2="60%" y1="24%" y2="94%">
    <stop stop-color="#FFFFFF"/><stop offset=".7" stop-color="#F8FDFF"/><stop offset="1" stop-color="#CDEFFB"/>
  </linearGradient>
  <linearGradient id="inner" x1="20%" y1="0%" x2="50%" y2="100%">
    <stop stop-color="#FF9A8B"/><stop offset="1" stop-color="#FFD1A6"/>
  </linearGradient>
  <linearGradient id="sea" x1="5%" y1="10%" x2="80%" y2="95%">
    <stop stop-color="#68F6E4"/><stop offset=".5" stop-color="#22D4CA"/><stop offset="1" stop-color="#04A3AE"/>
  </linearGradient>
  <linearGradient id="denim" x1="22%" y1="2%" x2="78%" y2="99%">
    <stop stop-color="#286694"/><stop offset=".53" stop-color="#144674"/><stop offset="1" stop-color="#0B2C56"/>
  </linearGradient>
  <linearGradient id="iris" x1="0%" y1="0%" x2="0%" y2="100%">
    <stop stop-color="#143D64"/><stop offset=".45" stop-color="#12758B"/><stop offset=".82" stop-color="#22CBC4"/><stop offset="1" stop-color="#89FEEF"/>
  </linearGradient>
</defs>`;

function ear(far,turn) {
 const outer="M77 173 Q59 98 79 44 Q86 21 109 31 Q156 47 198 108 L178 161 Z";
 return `<g transform="${far?'translate(484 -1) scale(-1 1)':''} rotate(${n(turn)} 107 145)">
  <path d="${outer}" fill="url(#coat)"/>
  <path d="M74 111 Q70 71 84 42 Q91 26 111 36 Q148 53 178 86 Q128 54 106 52 Q86 47 74 111Z" fill="#fff" stroke="none"/>
  <path d="M96 148 Q85 112 95 65 Q98 51 110 59 Q145 80 163 116Z" fill="url(#inner)" stroke="#99475D" stroke-width="4"/>
  <path d="M100 108 Q100 67 111 71 L143 91 Q128 73 110 62 Q94 49 100 108" stroke="none" fill="#F78483"/>
  <path d="M106 147 Q103 121 109 107 Q120 117 125 129 L134 113 Q143 127 141 138Z" fill="#FFF8EB" stroke="none"/>
 </g>`;
}

function eyes(x,y,lookX,lookY,blink,arch,near) {
 const scale=n(1-.95*blink), scaleX=near?1:.93;
 const dx=n(lookX), dy=n(lookY);
 const eyebrow=near?"M-25 -65 Q-6 -79 19 -67":"M-24 -66 Q-9 -77 16 -67";
 const openCurve=near?"M-33 -24 Q-17 -59 16 -44 Q31 -38 42 -45 Q41 -37 34 -31 L40 -31 Q40 -24 35 -20 Q33 -7 30 -11 Q21 -42 1 -42 Q-21 -42 -33 -24":"M33 -24 Q17 -59 -16 -44 Q-31 -38 -40 -44 Q-41 -34 -33 -31 Q-37 -29 -37 -25 Q-35 -23 -33 -22 Q-27 -37 -5 -40 Q19 -43 33 -24";
 return `<g transform="translate(${x} ${y}) scale(${scaleX} 1)" stroke="none">
  <path d="${eyebrow}" transform="translate(0 ${n(-arch-blink*2)}) rotate(${n(arch*(near?-.5:.5))})" stroke="#287594" stroke-width="7.5" fill="none"/>
  <g transform="translate(0 ${n(blink*5)}) scale(1 ${scale})" opacity="${n(Math.min(1,(1-blink)*4))}">
   <ellipse cx="0" cy="3" rx="36" ry="44" fill="#87C8DA" opacity=".6"/>
   <ellipse cx="0" cy="0" rx="36" ry="44" fill="white" stroke="${ink}" stroke-width="5"/>
   <g transform="translate(${dx} ${dy})">
    <ellipse cx="0" cy="-2" rx="28" ry="38" fill="url(#iris)" stroke="#122B47" stroke-width="3.5"/>
    <ellipse cx="0" cy="-9" rx="21.5" ry="28.8" fill="#0F263E"/>
    <path d="M-18 17 Q-8 33 12 23 Q-2 38 -18 17" fill="#9DFFEF"/>
    <circle cx="-11.5" cy="-21" r="10.3" fill="white"/>
    <circle cx="11" cy="-1" r="4.8" fill="white"/>
    <path d="M13 12 L15 18 L21 20 L15 22 L13 28 L11 22 L5 20 L11 18 Z" fill="#FBFFF3"/>
   </g>
   <path d="${openCurve}" fill="#0F294A" stroke="#0F294A" stroke-width="2"/>
  </g>
  <path d="M-35 7 Q-8 -13 34 5" fill="none" stroke="${ink}" stroke-width="8" opacity="${n(Math.max(0,(blink-.64)/.36))}"/>
 </g>`;
}

function mouth(op) {
 const w=n(20+5*op), low=n(9+34*op), mid=n(4+16*op), round=n(4+13*op);
 return `<g transform="translate(210 297)" stroke-width="5.5">
  <path d="M-12 -18 Q-11 -23 0 -22 Q12 -22 12 -17 Q11 -10 0 -7 Q-10 -10 -12 -18" fill="#E57C76" stroke="#562F41" stroke-width="4.5"/>
  <path d="M-6 -18 L-3 -18" stroke="#FFE4B8" stroke-width="3"/>
  <path d="M0 -6 L0 0" fill="none"/>
  <g opacity="${n(Math.min(1,op*6))}">
   <path d="M-${w} 6 Q-${n(w-2)} ${low} 0 ${low} Q${n(w-2)} ${low} ${w} 6 Q10 12 0 0 Q-10 12 -${w} 6Z" fill="#702B47"/>
   <path d="M-${round} ${n(low-7*op)} Q0 ${n(mid)} ${round} ${n(low-7*op)} Q0 ${n(low+2.1*op)} -${round} ${n(low-7*op)}" fill="#FF847A" stroke="#FF847A" stroke-width="1.3"/>
  </g>
  <path d="M-27 1 Q-18 15 0 0 Q15 15 27 1" fill="none"/>
 </g>`;
}

function headset() {
 return `<g>
  <path d="M397 186 Q414 168 426 177 Q457 192 459 243 Q457 312 420 319 Q398 322 386 298 Q366 233 397 186Z" fill="url(#sea)"/>
  <path d="M431 191 Q456 225 442 280" stroke="#89FFF3" stroke-width="6" fill="none"/>
  <ellipse cx="404" cy="246" rx="36" ry="70" fill="#1A5273"/>
  <ellipse cx="404" cy="246" rx="28" ry="58" fill="#0C344E" stroke="#3687A2" stroke-width="4"/>
  <path d="M407 218 Q420 244 408 271" stroke="#9BFFF6" stroke-width="6" fill="none"/>
  <path d="M395 230 Q401 244 396 259" stroke="#23DBD2" stroke-width="5" fill="none"/>
  <circle cx="411" cy="299" r="10" fill="#FFC95B" stroke-width="5"/>
  <path d="M405 306 Q394 353 319 353" stroke="${ink}" stroke-width="17" fill="none"/>
  <path d="M405 306 Q394 353 319 353" stroke="#2497AE" stroke-width="5" fill="none"/>
  <g transform="rotate(-7 313 350)">
   <rect x="267" y="335" width="62" height="31" rx="15" fill="#154265" stroke-width="6"/>
   <path d="M282 345 H299" stroke="#5F9FC4" stroke-width="5"/>
   <path d="M313 342 V357" stroke="#70F7DB" stroke-width="5"/>
  </g>
 </g>`;
}
function head(phase,blink,op,pose) {
 const wave=pose==='wave', point=pose==='point', think=pose==='think';
 const sway=Math.sin(phase), nod=Math.sin(phase*2-.4);
 const tilt=n( (wave?3.7:think?-5.8:point?-1.4:0)+1.55*sway+nod*.38 );
 const gaze=point?-5:think?-3.5:wave?1:-.5;
 const lookY=think?-3.5:point?-1.5:.4;
 const lookX=gaze+Math.cos(phase)*.9;
 const lift=think?6:point?3:wave?4:op*1.8;
 const wiggle=Math.pow(Math.max(0,nod),4);
 const outer="M83 173 Q105 113 170 96 Q164 83 150 79 Q171 74 190 82 C186 68 177 64 172 61 Q200 55 221 80 Q252 65 272 86 Q360 94 399 171 Q427 195 424 263 Q425 284 441 293 L423 303 L438 315 Q427 324 410 324 Q391 375 319 394 Q248 413 158 397 Q91 387 61 342 L32 340 L45 326 L19 318 Q37 305 47 270 Q42 214 83 173Z";
 return `<g transform="translate(0 ${n(nod*2.9-op*1.9)}) rotate(${tilt} 243 353)">
  <path d="M46 235 C42 7 431 -6 442 241" fill="none" stroke="${ink}" stroke-width="39"/>
  <path d="M46 235 C42 7 431 -6 442 241" fill="none" stroke="url(#sea)" stroke-width="24"/>
  <path d="M64 147 C134 8 363 27 415 135" fill="none" stroke="#BAFFF6" stroke-width="5"/>
  ${ear(false,-1+2*sway+wiggle*4)}
  ${ear(true,2-sway*2+Math.pow(Math.max(0,-nod),5)*5)}
  <path d="M75 196 Q35 158 19 218 Q2 286 40 310 Q80 323 85 276Z" fill="url(#sea)"/>
  <path d="M27 240 Q29 205 48 200" stroke="#A1FFF9" stroke-width="6" fill="none"/>
  <path d="${outer}" fill="url(#coat)"/>
  <g stroke="none">
   <path d="M65 234 Q73 161 153 159 C205 157 189 208 214 208 C242 208 229 145 309 158 Q355 164 369 228 Q366 276 392 317 Q368 369 294 380 C203 404 116 384 78 346 L50 336 L63 325 L40 320 Q73 296 65 234Z" fill="url(#snow)"/>
   <path d="M70 260 Q44 292 38 311 Q56 306 79 294 L70 311 Q93 306 110 292Z" fill="#FFF"/>
   <path d="M139 313 Q145 278 184 275 Q216 276 233 275 C289 262 290 326 255 342 Q170 364 139 313" fill="#FFF"/>
   <path d="M169 108 Q176 149 194 141 L188 108Z" fill="#80CCE2"/>
   <path d="M207 99 Q213 164 227 153 Q237 149 240 100Z" fill="#72C9E2"/>
   <path d="M254 100 Q242 158 269 134 L281 98Z" fill="#89D4E7"/>
   <path d="M118 134 Q169 93 217 109 T333 120 C277 83 181 74 118 134Z" fill="#F8FDFF"/>
   <path d="M61 265 Q70 245 91 238 L61 237Z" fill="#A9E4F0"/>
   <path d="M336 252 Q352 233 372 229 L374 247Z" fill="#B8ECF7"/>
   <path d="M347 270 Q359 260 375 259 L379 273Z" fill="#B8ECF7"/>
   <ellipse cx="112" cy="303" rx="37" ry="15" fill="#FFCDC1"/>
   <ellipse cx="309" cy="302" rx="36" ry="15" fill="#FFCDC1"/>
  </g>
  <path d="M93 298 l-5 8 m20 -8 l-5 8 m20 -8 l-5 8 M302 298 l-5 8 m20 -8 l-5 8 m20 -8 l-5 8" stroke="#F59890" stroke-width="4.5"/>
  <path d="M89 312 L49 304 M93 325 L65 330 M337 306 L368 296 M330 318 L361 321" stroke="#437492" stroke-width="4.5"/>
  ${eyes(143,244,lookX+1,lookY,blink,lift,false)}
  ${eyes(280,244,lookX-.8,lookY,blink,think?0:lift,true)}
  ${mouth(op)}
  ${headset()}
 </g>`;
}

function tail(t) {
 const rt=n(Math.sin(t)*4.5+Math.sin(2*t+.4)*1.5);
 return `<g transform="rotate(${rt} 365 548)">
  <path d="M328 614 Q407 633 442 558 Q477 494 452 432 C438 397 398 412 402 442 Q416 491 404 510 Q382 556 320 549Z" fill="url(#coat)"/>
  <path d="M408 444 Q436 429 453 448 Q445 414 427 418 Q408 421 408 444" fill="#FDFEFF" stroke="none"/>
  <path d="M414 473 Q434 459 456 472 L456 495 Q436 482 412 496Z M401 528 Q422 525 444 545 L434 563 Q419 547 390 543Z" fill="#6ABED9" stroke="none"/>
  <path d="M454 489 Q456 531 430 563 Q405 596 385 601" stroke="#E8FDFF" stroke-width="4" fill="none"/>
 </g>`;
}

function feet() {
 return `<g>
 <path d="M141 552 L171 645 L225 643 L244 594 L266 640 L333 638 L348 551Z" fill="#16345D" stroke="#081E42"/>
 <path d="M219 582 L244 594 L274 595 M243 593 L246 566" stroke="#081E42" stroke-width="9" fill="none"/>
 <g transform="rotate(-4 180 648)">
  <path d="M143 613 Q178 621 226 610 L226 633 Q186 642 147 636Z" fill="url(#sea)"/>
  <path d="M151 633 Q183 639 222 631 Q233 650 225 671 Q215 691 132 684 Q110 681 116 658 Q123 638 151 633Z" fill="url(#snow)"/>
  <path d="M142 658 Q134 664 136 680 M165 657 Q156 666 159 681" stroke="#6AABC4" stroke-width="5" fill="none"/>
 </g>
 <g transform="rotate(5 288 645)">
  <path d="M266 613 Q316 621 349 609 L346 636 L269 633Z" fill="url(#sea)"/>
  <path d="M273 632 Q306 638 344 629 Q377 640 371 671 Q368 685 285 686 Q253 686 257 665 Q258 643 273 632Z" fill="url(#snow)"/>
  <path d="M285 659 Q276 670 280 681 M309 658 Q299 670 304 682" stroke="#6AABC4" stroke-width="5" fill="none"/>
 </g>
 </g>`;
}

function torso() {
 return `<g>
   <path d="M155 397 C121 382 118 441 137 459 Q168 471 145 508 Q121 578 159 590 Q234 611 339 590 Q365 580 353 524 L349 433 Q377 387 339 378 L174 378Z" fill="url(#denim)" stroke="#4DABC5" stroke-width="6"/>
   <path d="M132 430 Q150 451 182 455 L149 510 M302 443 Q283 465 314 509 L343 556 L345 422Z" fill="#0E305B" stroke="none" opacity=".73"/>
   <path d="M162 545 L183 523 L262 523 L292 544 Q315 571 280 571 H175 Q136 565 162 545Z" fill="#173F6D" stroke="#3574A0" stroke-width="4"/>
   <path d="M151 564 Q233 580 342 564 L346 585 Q238 616 148 581Z" fill="#1F5B83" stroke-width="6"/>
   <path d="M151 567 Q230 582 341 567" stroke="#49D7CE" stroke-width="5" fill="none"/>
   <path d="M143 369 Q111 374 116 409 Q127 435 199 448 L228 430 Q150 411 143 369" fill="url(#sea)"/>
   <path d="M338 367 Q383 352 381 398 Q378 435 250 450 L222 425 Q326 407 338 367" fill="url(#sea)"/>
   <path d="M128 399 Q132 418 183 428 M316 425 Q358 418 366 400" fill="none" stroke="#A3FFF0" stroke-width="5"/>
   <path d="M190 438 L186 468 M269 442 L275 461" stroke="#9BEEEA" stroke-width="5"/>
   <path d="M186 462 L186 470 M275 457 L276 465" stroke="#F9C465" stroke-width="7"/>
   <path d="M202 475 L182 491 L202 507 M250 475 L269 491 L250 507" stroke="#D7FCFF" stroke-width="10" fill="none"/>
   <path d="M231 472 L219 510" stroke="#FFBD4F" stroke-width="8"/>
   <path d="M346 423 Q391 438 396 493 Q398 519 364 547 L322 513 Q350 496 332 477" fill="url(#denim)" stroke="#1F688F" stroke-width="6"/>
   <path d="M391 478 Q388 452 366 437" stroke="#56B4CC" stroke-width="5" fill="none"/>
   <path d="M328 493 Q366 502 380 535 L366 552 Q351 526 314 516Z" fill="url(#sea)"/>
   <path d="M317 509 Q340 512 360 539 Q356 568 330 565 Q316 572 306 562 Q282 560 286 541 Q280 525 300 511 Q308 505 317 509" fill="url(#snow)"/>
   <path d="M314 538 Q302 547 307 561 M337 545 Q326 550 329 562" stroke="#5897B7" stroke-width="4.5" fill="none"/>
  </g>`;
}
function arm(pose,t) {
 const wave=pose==='wave', point=pose==='point', think=pose==='think';
 const drape= Math.sin(t*2)*3;
 if(point) return `<g transform="rotate(${n(2.5*Math.sin(t*2))} 155 460)">
  <path d="M158 439 Q136 449 100 428 L83 483 Q122 521 155 490 Q171 470 161 452" fill="url(#denim)" stroke="#1F688F"/>
  <path d="M139 451 Q119 453 104 447" stroke="#6EC5D8" stroke-width="5" fill="none"/>
  <path d="M89 418 Q106 416 120 441 L98 491 Q74 491 64 469Z" fill="url(#sea)"/>
  <path d="M95 424 Q91 406 67 402 L40 395 Q13 387 12 405 Q9 419 42 426 Q30 444 44 451 Q45 464 61 466 Q74 474 85 464 Q103 442 95 424Z" fill="url(#snow)"/>
  <path d="M39 427 L58 431 M43 450 L54 452 M77 420 Q55 411 55 426 Q54 440 73 441" fill="none" stroke="#5E96B3" stroke-width="5"/>
  <path d="M21 373 L11 365 M42 372 L43 355" stroke="#FFC954" stroke-width="7"/>
 </g>`;
 if(wave) return `<g transform="rotate(${n(4.1*Math.sin(t*2))} 160 458)">
  <path d="M162 437 Q129 461 109 426 L63 468 Q95 513 135 500 Q163 492 164 465" fill="url(#denim)" stroke="#1D628C"/>
  <path d="M135 454 Q114 454 105 441" fill="none" stroke="#6BBDDA" stroke-width="5"/>
  <g transform="rotate(${n(10*Math.sin(t*3))} 91 441)">
   <path d="M60 474 L43 444 L107 409 L124 437 Q111 462 60 474Z" fill="url(#sea)"/>
   <path d="M115 420 C127 411 123 388 110 381 Q109 360 91 359 Q77 339 60 352 Q38 344 32 365 Q10 373 28 398 C22 425 44 444 63 444 Q89 442 115 420Z" fill="url(#snow)"/>
   <g stroke="none" fill="#FA937F" transform="rotate(-22 67 392)">
    <path d="M44 414 Q36 403 51 396 Q58 378 73 389 Q84 390 87 407 Q85 420 72 417 Q67 414 63 415 Q53 421 44 414"/>
    <ellipse cx="41" cy="381" rx="7" ry="10" transform="rotate(-24 41 381)"/>
    <ellipse cx="63" cy="370" rx="8" ry="10"/>
    <ellipse cx="85" cy="376" rx="7" ry="10" transform="rotate(21 85 376)"/>
    <ellipse cx="101" cy="397" rx="6.5" ry="9" transform="rotate(25 101 397)"/>
   </g>
  </g>
 </g>`;
 if(think) return `<g transform="rotate(${n(Math.sin(t)*1.6)} 160 467)">
  <path d="M170 432 Q130 438 123 462 Q104 504 142 513 Q172 525 192 469 L194 441Z" fill="url(#denim)" stroke="#22668F"/>
  <path d="M130 458 Q128 432 158 410 L202 420 Q214 448 182 473 Q148 481 130 458Z" fill="url(#denim)"/>
  <path d="M152 424 L166 397 L216 421 L205 451 Q162 447 152 424Z" fill="url(#sea)"/>
  <path d="M162 406 Q155 384 168 365 Q169 351 185 351 Q195 341 213 351 Q230 352 230 369 Q242 390 219 417 Q198 429 162 406Z" fill="url(#snow)"/>
  <path d="M185 352 Q178 360 180 368 M213 352 Q199 357 202 370 M229 375 Q205 358 198 378" fill="none" stroke="#5897B7" stroke-width="5"/>
 </g>`;
 return `<g transform="rotate(${n(drape)} 150 452)">
  <path d="M139 428 Q95 449 94 509 L141 523 Q144 501 164 472" fill="url(#denim)" stroke="#20628C"/>
  <path d="M104 480 Q109 453 130 444" stroke="#70C2D9" stroke-width="5" fill="none"/>
  <path d="M84 499 Q102 481 150 499 L153 520 Q113 524 92 532Z" fill="url(#sea)"/>
  <path d="M96 523 Q64 551 96 572 Q106 586 126 574 Q144 576 149 560 Q166 551 144 517 Q121 511 96 523Z" fill="url(#snow)"/>
  <path d="M111 554 Q105 565 113 576 M132 551 Q129 562 138 569" stroke-width="4.5" fill="none" stroke="#6AABC4"/>
 </g>`;
}

export default function frame({open=0,blink=0,pose='rest',phase=0}={}){
 const t=2*Math.PI*(+phase||0),breath=n(3.1*Math.sin(t));
 const op=clamp(open), b=clamp(blink);
 return `<svg xmlns="http://www.w3.org/2000/svg" width="480" height="720" viewBox="0 0 480 720">
 ${defs}
 <g transform="translate(10 14) scale(.965)"><ellipse cx="243" cy="677" rx="169" ry="21" fill="#001025" opacity=".68"/>
 <g stroke="${ink}" stroke-width="8" stroke-linecap="round" stroke-linejoin="round" fill="none">
  ${tail(t)}
  ${feet()}
  <g transform="translate(0 ${breath})">
   ${torso()}
   ${head(t,b,op,pose)}
   ${arm(pose,t)}
  </g>
 </g>
 </g></svg>`;
};
