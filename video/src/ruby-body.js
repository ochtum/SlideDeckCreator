import {flat, grad, group, ink, join, oval, p, rot} from './ruby-svg.js';

const palette = '<defs>'+join(
  grad('suit', ['#534541','#50433f','#524642']),
  grad('tie', ['#bdb0aa','#c3b7b1','#bbafa8']),
  grad('collar', ['#c5b4bd','#e4d7d7','#fffef8']),
  grad('ring', ['#b7444a','#ba4047','#b63e44']),
  grad('neck', ['#af5c53','#d68476','#e09084'])
)+'</defs>';

const uniform = join(
  // The bottom of the portrait has a soft curved edge between the sleeves.
  flat('M249 966 C246 952 324 828 357 784 L380 750 L578 739 Q613 762 621 784 C644 827 709 944 712 966 C714 982 641 992 579 993 Q432 997 315 991 C287 989 252 976 249 966Z',ink),
  flat('M273 936 Q308 871 360 797 L376 813 L556 810 L604 788 C637 838 661 894 685 936 Q632 947 582 969 L586 992 Q463 996 321 990 L331 954Z','@suit'),
  flat('M267 947 Q291 960 315 966 L311 981 Q284 974 260 960Z M587 978 Q632 961 691 947 L697 961 L588 990Z','#fffefb'),
  flat('M311 983 Q330 903 359 822 C362 814 371 818 367 827 Q338 923 321 990 L313 990Z M576 993 L562 911 Q551 894 544 870 Q542 857 551 872 L557 885 L555 872 C552 863 562 860 565 873 Q578 939 588 992Z M548 831 L566 805 L558 853 Q555 862 551 850 L553 830Z',ink)
);

const neckline = join(
  p('M412 692 L535 692 L531 769 L476 817 L413 808Z','@neck',9),
  flat('M416 729 L529 729 L505 777 Q456 788 423 771Z',ink),
  p('M414 788 C444 805 494 797 511 794 L446 844Z','@suit',9),
  // Narrow folded tabs follow the two sloping sides of the sailor collar.
  p('M373 795 Q375 843 398 863 L423 841 L460 869 Q509 877 555 816 L496 792 L447 841Z','@tie',8),
  p('M375 755 L421 753 Q423 794 438 832 L418 841 Q374 817 356 778Z','@collar',10),
  flat('M363 777 Q387 790 424 798 L435 826 Q401 817 363 777Z','#fffcf7'),
  flat('M377 755 L386 754 C399 793 417 810 435 825 L434 833 C409 821 390 797 377 755Z',ink),
  p('M450 834 Q485 813 544 741 L557 735 Q594 749 615 776 C560 824 503 844 452 847Z','@collar',10),
  flat('M455 824 Q540 784 605 776 Q533 832 457 842Z','#fffdfa'),
  flat('M449 824 C503 809 557 783 587 753 L595 758 C562 789 506 820 453 831Z',ink)
);

const tails = join(
  p('M400 903 Q376 914 351 947 Q346 956 371 956 Q373 984 384 983 Q406 970 421 923Z','@tie',8),
  p('M419 921 C425 952 434 986 443 989 Q451 991 461 972 Q486 992 482 956 Q480 933 467 914Z','@tie',8)
);

const brooch = join(
  oval(436,880,49,46,'#fffefb'),
  flat('M421 837 Q442 830 462 842 L449 864 L430 861Z M454 879 L483 878 Q483 900 465 915 L446 897Z M398 907 Q385 888 390 869 L416 875 L421 894Z','@ring'),
  oval(436,880,49,46,'none',9.5),
  oval(435,880,19.5,19,'@tie',9)
);

export function sailor({sway=0}={}){
  return join(palette,uniform,neckline,group(rot(2.1*sway,435,880),tails),brooch);
}
