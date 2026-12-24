import {p,flat,group,rot,join,grad,oval} from './ruby-svg.js';
const mint={
 navy:['#334569','#233555','#182946'], lining:['#aff9de','#63e4c9','#32bfb0'], shade:['#358397','#205a79'],
 sleeve:'#344970',fold:'#25b1a9',edge:'#cbffeb',thread:'#a0f9e4'
};
const lavender={
 navy:['#514875','#39345e','#2e2a4d'], lining:['#f3dcff','#c4a3fa','#9672de'], shade:['#846ab0','#544477'],
 sleeve:'#51497b',fold:'#8e69d4',edge:'#f8ebff',thread:'#dfcaff'
};
const palette=colors=>'<defs>'+join(
 grad('navy',colors.navy),
 grad('lining',colors.lining),
 grad('shade',colors.shade)
)+'</defs>';

const jacket=colors=>join(
 p('M255 852 C200 806 211 729 248 682 Q280 639 379 672 L648 657 Q729 648 769 699 C819 762 783 815 748 847 Q809 903 816 955 C785 1002 247 1018 179 955 Q189 906 255 852Z','@navy',15),
 flat('M201 945 Q218 904 264 867 L301 878 L285 967 Q233 965 201 945Z M738 850 Q781 885 803 946 L726 965 L691 870Z',colors.sleeve),
 p('M266 954 L284 911 M740 958 L719 910','none',10),
 p('M447 989 L447 849','none',17),
 p('M447 989 L447 849','none',6,'#8eabbf'),
 p('M263 799 Q234 738 281 715 L653 687 Q776 712 727 805 L567 866 L396 854Z','@shade',10),
 p('M362 697 L537 669 L543 777 L450 847 Q383 807 363 779Z','#ffd3b5',9),
 flat('M357 723 L541 687 L539 755 Q430 790 356 751Z','#dc8d80'),
 p('M338 766 Q431 828 553 773 L452 868 L348 837Z','#fdf7ef',9),
 // A soft folded hood with a gathered center and contrasting edge piping.
 p('M239 735 Q228 708 269 683 C211 679 186 735 204 785 C226 858 350 878 437 872 L438 839 C373 786 276 796 239 735Z','@lining',11),
 p('M451 842 C532 791 666 792 711 722 Q726 697 700 661 C777 658 819 732 770 803 C730 867 565 894 451 869Z','@lining',11),
 flat('M220 770 C285 851 397 839 428 864 Q252 868 220 770Z M467 861 Q665 852 773 777 Q715 880 467 861Z',colors.fold),
 p('M233 787 Q260 821 322 831 M523 839 Q666 825 717 782','none',7,colors.edge),
 p('M444 858 L467 874 L454 911 L431 906 L425 873Z','@honey',7.5),
 p('M446 878 L444 892','none',5.5,'#864424'),
 // Small embroidered developer mark on the wearer's left.
 p('M619 911 L600 927 L619 943 M663 911 L682 927 L663 943','none',10,colors.thread),
 p('M647 907 L634 946','none',8.5,'#ffd06c')
);

function drawstring(x,y,direction,sway){
 const cord='M'+x+' '+y+' q'+(direction*12)+' 41 '+(direction*6)+' 83';
 return join(oval(x,y,14,12,'#173652',5),
   group(rot(direction*2+3*sway,x,y),join(
    p(cord,'none',21),p(cord,'none',10,'#fff9ed'),
    p('M'+(x+direction*6)+' '+(y+76)+' v17','none',23),
    p('M'+(x+direction*6)+' '+(y+76)+' v17','none',12,'#ffc24e')
   )));
}
const jackets={mint:palette(mint)+jacket(mint),lavender:palette(lavender)+jacket(lavender)};
export function hoodie(sway,theme='mint'){
 return join(jackets[theme],drawstring(363,841,-1,sway),drawstring(529,843,1,sway));
}
