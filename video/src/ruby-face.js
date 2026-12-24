import {p, flat, oval, group, xy, rot, join, grad, ink, N} from './ruby-svg.js';

const palette = '<defs>'+join(
  grad('skin',['#ffe6d4','#ffeedb','#ffefdd','#ffedda']),
  grad('skinGlow',['#fff1dfaa','#fff0dc66','#ffe4cc00'],true),
  grad('cheek',['#ffab9390','#ffb89a6e','#ffb59900'],true),
  grad('earWarmth',['#f6ad94','#f9b399','#f6b69e']),
  grad('temple',['#f19984','#f4ab98','#fcc5a9']),
  grad('sclera',['#fff9f4','#fffdfa','#ffffff']),
  grad('iris',['#331512','#2a120e','#30130f']),
  grad('crimson',['#791f25','#942e34','#b33841']),
  grad('redLight',['#af373f','#bc4146','#b23a40']),
  grad('lash',['#311410','#421b15','#38130e']),
  grad('open',['#5f1d20','#832e34','#ac4243']),
  grad('silverBangs',['#f5f2ed','#f4f1e9','#f4f1eb','#f5f1ec']),
  grad('shine',['#fffff8','#fbfcf5'])
)+'</defs>';

const fringeShadow=flat('M224 492 Q235 421 317 325 L319 378 Q278 416 236 513Z M360 422 C357 484 382 552 416 559 Q426 563 434 555 L451 535 L469 524 Q539 466 552 376 L651 488 L545 305 L430 356Z','@temple');
const skin=shadow=>join(
  p('M224 510 Q217 402 304 314 Q417 249 553 290 Q681 349 716 574 C749 574 765 609 766 637 C768 692 697 732 647 705 C585 746 511 765 414 756 C337 750 264 728 238 694 C225 678 222 659 233 635 Z','@skin',11),
  oval(444,539,211,193,'@skinGlow'),
  // Warm shadow under the fringe and along the inside of the ear.
  shadow,
  flat('M679 658 C681 639 717 611 732 619 C747 624 740 660 730 672 C713 694 671 695 679 658Z','@earWarmth'),
  flat('M680 658 C688 637 725 603 737 622 Q737 625 732 623 C717 621 693 644 686 663 Q679 670 680 658Z',ink),
  oval(277,668,63,54,'@cheek'),oval(577,681,72,53,'@cheek'),
  p('M245 660 L254 646 M264 669 L271 651 M286 672 L292 655 M558 688 L565 668 M582 689 L588 675 M602 684 L607 673','none',6.8,'#f99e8e'),
  group(rot(32,395,645),oval(395,645,4.1,5.3,'#712125')),
  p('M231 638 Q218 667 238 694 C265 730 343 749 414 755 C509 764 587 744 647 705 Q691 726 734 695','none',9)
);

// Keep the white highlights fixed on the surface of each eye as it tracks.
const eyes=[
  {
    cx:305, cy:558, base:580,
    white:'M234 529 Q271 502 354 519 Q376 571 363 613 Q357 647 320 642 C269 640 243 608 234 529Z',
    lid:'M236 525 Q282 499 354 519 L364 551 Q298 527 243 558Z',
    iris:join(
      p('M290 516 Q275 559 284 602 C292 645 325 649 347 635 C371 619 370 566 360 526Z','@iris',4.5,'#220e0b'),
      flat('M288 592 Q298 572 320 575 Q346 568 361 581 Q365 619 340 636 Q303 652 288 592Z','@crimson'),
      flat('M296 618 Q299 600 316 599 Q338 593 355 613 C345 641 315 647 296 618Z','@redLight'),
      flat('M310 563 L346 559 C348 597 344 613 331 613 Q313 613 310 563Z',ink),
      p('M291 533 C298 518 322 520 322 536 C325 552 302 571 291 559 Q283 551 291 533Z','#fff',1.5,'#200e0c'),
      group(rot(18,347,540),oval(347,540,8,5.4,'#b54147',1.2,'#250e0c'))
    ),
    lash:join(
      flat('M225 509 Q239 499 276 491 Q263 469 276 478 L284 490 Q337 493 375 517 L377 533 L375 532 L378 539 L374 538 L375 541 C329 521 266 512 232 539Z','@lash'),
      flat('M312 485 Q315 479 357 492 L356 498 L314 486Z',ink)
    ),
    shut:'M231 555 Q297 603 374 563 C351 592 266 609 231 555Z'
  },
  {
    cx:566,cy:569,base:588,
    white:'M499 527 Q574 506 649 526 C644 587 632 644 579 650 Q551 655 529 634 Q500 613 499 527Z',
    lid:'M494 516 Q567 491 652 517 L646 565 Q572 532 502 559Z',
    iris:join(
      p('M524 526 C508 577 518 650 566 650 C607 652 633 611 623 523Z','@iris',5,'#230e0b'),
      flat('M524 600 C544 571 590 575 616 597 C608 651 538 673 524 600Z','@crimson'),
      flat('M535 629 Q540 602 568 601 Q603 600 607 622 Q577 669 535 629Z','@redLight'),
      flat('M547 573 L596 569 Q597 621 573 623 C554 623 546 604 547 573Z',ink),
      p('M523 551 C531 523 560 530 566 548 C570 564 543 587 527 571 C522 566 521 558 523 551Z','#fff',1.6,'#200e0c'),
      group(rot(11,592,545),oval(592,545,8.7,6.5,'#b64046',1.3,'#200e0c'))
    ),
    lash:join(
      flat('M489 518 Q516 503 587 502 Q599 475 599 490 L596 502 Q636 503 656 513 L657 546 C631 529 539 526 491 544 L493 538 L489 540 L491 536 L489 535 L492 532 L488 534 L491 526Z','@lash'),
      flat('M498 502 Q494 496 526 493 Q552 489 554 493 L501 503Z',ink)
    ),
    shut:'M490 573 Q565 606 649 564 C625 605 526 616 490 573Z'
  }
];

function eye(e,index,blink,look,up){
  const id='ruby-eye-'+index, shift=N(blink*(e.base-e.cy+47));
  const opening=1-blink;
  if (opening<.09) return flat(e.shut,'@lash');
  // The iris retains its shape behind the upper lid; only the visible aperture changes.
  const lidTransform=xy(0,e.base*blink)+' scale(1 '+N(opening)+')';
  return join(
    '<clipPath id="'+id+'"><path transform="'+lidTransform+'" d="'+e.white+'"/></clipPath>',
    '<g clip-path="url(#'+id+')">',
    group(lidTransform,flat(e.white,'@sclera')+flat(e.lid,'#ffe2d8')),
    group(xy(look,up),e.iris),
    '</g>',
    group(xy(0,shift),e.lash)
  );
}

// A continuous outline around the curl and both side locks stops the background
// from showing through when the head tilts.
const hair=join(
 p('M155 322 C108 314 80 253 112 222 Q127 207 133 213 Q137 216 131 229 C113 269 171 294 244 249 C345 185 401 170 478 175 Q582 182 661 243 C775 333 798 507 776 593 Q766 587 752 504 C748 573 699 650 604 670 C640 626 662 549 650 481 C609 432 574 386 544 335 Q528 453 454 529 L459 493 Q434 534 417 557 Q371 514 356 422 Q356 469 357 506 Q311 480 316 343 C284 381 237 467 230 514 L226 586 L239 631 Q152 620 120 497 L105 552 C88 520 85 420 155 322Z','@silverBangs',6.6),
 // Along the outside, vary the line weight independently from the fine partings.
 flat('M187 270 C147 279 115 255 135 225 C149 203 128 197 108 219 C72 257 95 313 145 325 C104 390 84 444 90 530 Q92 560 103 559 Q113 560 120 521 C131 581 179 630 238 636 L240 627 C160 614 115 507 132 436 Q108 500 105 531 C99 434 141 347 182 306 C126 330 77 255 126 218 Q90 293 186 280Z',ink),
 flat('M224 588 L232 537 Q249 587 238 620 Q231 608 224 588Z','#c9bcc5'),
 p('M233 533 Q249 590 238 625','none',6),
 flat('M119 508 Q127 436 154 379 Q160 372 159 381 Q129 444 133 501 L121 513Z',ink),
 flat('M141 542 Q170 614 233 627 L237 635 Q163 625 141 542Z',ink),
 flat('M155 268 C218 286 274 202 391 171 Q548 151 674 244 Q761 324 784 472 L778 463 C751 348 692 249 589 208 C483 162 376 173 267 242 Q204 284 155 281Z',ink),
 flat('M233 632 C211 603 205 540 207 521 Q208 515 210 520 Q226 605 241 619 L242 634Z M223 583 C220 506 243 391 283 322 Q285 319 282 328 Q246 409 232 517 L228 587Z',ink),
 flat('M228 505 Q265 396 318 329 Q329 274 363 235 Q370 232 366 239 C312 306 306 409 343 480 L354 504 Q302 461 313 353 Q265 419 228 505Z',ink),
 flat('M236 492 Q277 397 311 355 L311 385 C281 416 256 461 234 504Z','#f1a58f'),
 flat('M228 513 Q253 427 317 334 L314 352 C269 411 245 479 228 513Z',ink),
 flat('M352 491 Q351 406 359 387 Q364 382 363 392 C354 486 403 540 416 553 Q437 525 458 486 Q465 476 464 488 L456 525 C529 449 555 348 533 277 Q534 273 537 277 Q544 298 546 322 Q596 405 638 461 C636 433 620 370 598 326 Q597 320 602 326 Q642 399 651 495 L639 465 L547 346 C539 434 490 515 455 533 L450 531 L453 506 Q425 562 416 560 Q378 538 360 457 L360 502Z',ink),
 flat('M658 520 Q654 586 628 634 Q620 649 608 666 Q729 641 748 516 Q751 478 742 434 Q742 429 746 433 C760 470 752 503 777 588 L775 598 Q765 595 753 526 Q730 650 611 673 Q595 680 600 668 C633 631 649 572 649 500Z',ink),
 flat('M776 596 Q789 542 774 435 L786 466 Q797 560 778 595Z',ink),
 group(rot(38,220,313),oval(220,313,22,34,'@shine')),
 group(rot(20,353,323),oval(353,323,16.4,24,'@shine')),
 group(rot(19,462,322),oval(462,322,24.8,28,'@shine')),
 group(rot(-40,664,328),oval(664,328,14.4,22,'@shine'))
);

function pout(open){
  if (open<.075) return p('M400 702 L415 683 Q439 696 444 704','none',7.2,'#681f22');
  const h=N(702+open*29), w=N(19+9*open);
  const mouth='M'+(420-w)+' 701 Q409 '+N(674+11*open)+' 422 '+N(686+2*open)+' Q442 694 '+(420+w)+' 702 Q443 '+h+' 420 '+h+' Q401 '+h+' '+(420-w)+' 701Z';
  return join(
    p(mouth,'@open',6,'#601c20'),
    open>.35?flat('M404 '+(h-8)+' Q419 '+(h-19)+' 436 '+(h-8)+' Q421 '+(h+1)+' 404 '+(h-8)+'Z','#ff958b'):''
  );
}
export function face({open=0,blink=0,look=0,up=0,brow=0}={},
  {fringe=hair,shadow=fringeShadow,mouth=pout,eyebrows}={}){
 return join(palette,skin(shadow),eyes.map((e,i)=>eye(e,i,blink,look,up)).join(''),mouth(open),fringe,
    eyebrows ? eyebrows(brow) : join(
      group(xy(0,-brow),p('M297 429 Q328 446 354 454','none',6.5)),
      group(xy(0,brow*.35),p('M514 459 Q552 449 589 431','none',6.3)))
 );
}
