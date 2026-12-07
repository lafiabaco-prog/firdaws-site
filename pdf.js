/* Facture Firdaws : dessine chaque page sur un canvas A4 puis les assemble en PDF (aucune librairie) */
(function(){
var W=1240,H=1754,M=80,NAVY='#1D4664',DK='#12304A',OR='#EC7C28',YE='#F6B326',GR='#5B6672',LT='#E4EEF5',INK='#12202C';
var FONT='"Segoe UI",Roboto,"Helvetica Neue",Arial,sans-serif';
var MOIS=['janvier','février','mars','avril','mai','juin','juillet','août','septembre','octobre','novembre','décembre'];
var TELS='Tél : 78 78 22 12 / 90 50 55 65';
function fmt(n){return String(Math.round(n||0)).replace(/\B(?=(\d{3})+(?!\d))/g,' ');}
function fdate(iso){var m=/^(\d{4})-(\d\d)-(\d\d)$/.exec(iso||'');return m?(+m[3])+' '+MOIS[+m[2]-1]+' '+m[1]:(iso||'');}
function loadImg(src){return new Promise(function(res){var i=new Image();i.onload=function(){res(i);};i.onerror=function(){res(null);};i.src=src;});}
function rr(c,x,y,w,h,r,fill){c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath();if(fill){c.fillStyle=fill;c.fill();}}
function wrap(c,t,maxW){var out=[],words=String(t||'').split(/\s+/),line='';
  words.forEach(function(w){var test=line?line+' '+w:w;if(c.measureText(test).width>maxW&&line){out.push(line);line=w;}else{line=test;}});
  if(line){out.push(line);}return out.length?out:[''];}
function newPage(){var cv=document.createElement('canvas');cv.width=W;cv.height=H;var c=cv.getContext('2d');c.fillStyle='#fff';c.fillRect(0,0,W,H);c.textBaseline='alphabetic';return {cv:cv,c:c};}
function text(c,t,x,y,size,color,weight,align){c.font=(weight||'400')+' '+size+'px '+FONT;c.fillStyle=color||INK;c.textAlign=align||'left';c.fillText(t,x,y);}
function head1(p,inv,logo){var c=p.c;
  c.fillStyle=DK;c.fillRect(0,0,W,250);c.fillStyle=OR;c.fillRect(0,250,W,12);
  rr(c,M,40,170,170,26,'#fff');
  if(logo){var s=Math.min(140/logo.width,140/logo.height);c.drawImage(logo,M+15+(140-logo.width*s)/2,55+(140-logo.height*s)/2,logo.width*s,logo.height*s);}
  text(c,'FACTURE',W-M,116,62,'#fff','800','right');
  text(c,'N° '+inv.num,W-M,170,34,YE,'700','right');
  text(c,fdate(inv.date),W-M,214,30,'#dbe6ee','400','right');
  text(c,'FIRDAWS MULTI-SERVICES',M+200,100,34,'#fff','800');
  text(c,'Opter pour la meilleure qualité',M+200,146,28,YE,'600');
  text(c,TELS,M+200,196,26,'#dbe6ee','400');
  // client
  text(c,'FACTURÉ À',M,340,24,OR,'800');
  text(c,inv.client||'',M,392,44,DK,'800');
  var y=436;if(inv.tel){text(c,'Tél : '+inv.tel,M,y,30,GR,'400');y+=44;}
  if(inv.adr){c.font='400 30px '+FONT;wrap(c,inv.adr,700).slice(0,2).forEach(function(l){text(c,l,M,y,30,GR,'400');y+=40;});}
  rr(c,W-M-420,320,420,150,22,LT);
  text(c,'Mode de paiement',W-M-30,372,24,GR,'600','right');
  text(c,inv.mode||'—',W-M-30,424,36,DK,'800','right');
  return 560;
}
function head2(p,inv){var c=p.c;c.fillStyle=DK;c.fillRect(0,0,W,120);c.fillStyle=OR;c.fillRect(0,120,W,8);
  text(c,'FIRDAWS MULTI-SERVICES',M,76,36,'#fff','800');text(c,'Facture N° '+inv.num+' (suite)',W-M,76,30,YE,'700','right');return 190;}
function tableHead(p,y){var c=p.c;rr(c,M,y,W-2*M,70,16,NAVY);
  text(c,'Désignation',M+24,y+46,28,'#fff','700');text(c,'Qté',730,y+46,28,'#fff','700','center');
  text(c,'Prix unitaire',960,y+46,28,'#fff','700','right');text(c,'Montant',W-M-24,y+46,28,'#fff','700','right');return y+70;}
function rowDraw(p,y,l,i,lines,h){var c=p.c;if(i%2===0){c.fillStyle='#F4F8FB';c.fillRect(M,y,W-2*M,h);}
  var ty=y+(h-lines.length*38)/2+28;lines.forEach(function(t,k){text(c,t,M+24,ty+k*38,30,INK,'500');});
  var my=y+h/2+11;text(c,String(l.q),730,my,30,INK,'600','center');text(c,fmt(l.p),960,my,30,INK,'400','right');text(c,fmt(l.q*l.p),W-M-24,my,30,INK,'700','right');
  c.strokeStyle='#E3EAF0';c.lineWidth=2;c.beginPath();c.moveTo(M,y+h);c.lineTo(W-M,y+h);c.stroke();}
function totals(p,y,inv){var c=p.c,sub=0;inv.lines.forEach(function(l){sub+=l.q*l.p;});var rem=inv.remise||0,tot=Math.max(0,sub-rem),paid=Math.min(inv.paye||0,tot),rest=tot-paid;
  var bx=W-M-540,L=bx+24,R=W-M-24,yy=y+20;
  if(rem>0){text(c,'Sous-total',L,yy+30,30,GR,'500');text(c,fmt(sub)+' FCFA',R,yy+30,30,INK,'600','right');yy+=56;
    text(c,'Remise',L,yy+30,30,GR,'500');text(c,'− '+fmt(rem)+' FCFA',R,yy+30,30,'#C62828','600','right');yy+=64;}
  rr(c,bx,yy,540,96,20,OR);text(c,'TOTAL',L,yy+62,36,'#fff','800');text(c,fmt(tot)+' FCFA',R,yy+62,40,'#fff','800','right');yy+=96+22;
  if(paid>0){text(c,'Déjà payé',L,yy+30,30,GR,'500');text(c,fmt(paid)+' FCFA',R,yy+30,30,'#1a7a3a','700','right');yy+=56;}
  if(rest>0){rr(c,bx,yy,540,80,18,'#FDECEC');text(c,'Reste à payer',L,yy+52,32,'#C62828','800');text(c,fmt(rest)+' FCFA',R,yy+52,36,'#C62828','800','right');yy+=80;}
  else if(tot>0){rr(c,bx,yy,540,80,18,'#E7F5EC');text(c,'FACTURE PAYÉE ✓',bx+270,yy+54,34,'#1a7a3a','800','center');yy+=80;}
  if(inv.note){c.font='400 28px '+FONT;var ly=y+48;text(c,'Note',M,ly,24,OR,'800');wrap(c,inv.note,520).slice(0,6).forEach(function(t,k){text(c,t,M,ly+44+k*38,28,GR,'400');});}
  return yy;}
var INFO=[['REGISTRE DE COMMERCE (RCCM)','MA.BKO.2023.A.10015'],['COMPTE BANQUE ATLANTIQUE','M1003730'],['SIÈGE SOCIAL','Bamako Niamakoro Cité Unicef']];
function foot(p,n,tot){var c=p.c,cw=(W-2*M)/3;c.strokeStyle='#DDE5EC';c.lineWidth=2;c.beginPath();c.moveTo(M,H-240);c.lineTo(W-M,H-240);c.stroke();
  INFO.forEach(function(it,i){var x=M+i*cw;text(c,it[0],x,H-198,19,OR,'800');c.font='600 25px '+FONT;wrap(c,it[1],cw-24).slice(0,2).forEach(function(t,k){text(c,t,x,H-160+k*32,25,INK,'600');});});
  c.beginPath();c.moveTo(M,H-112);c.lineTo(W-M,H-112);c.stroke();
  text(c,'Merci de votre confiance · Opter pour la meilleure qualité',W/2,H-68,26,GR,'500','center');
  text(c,'firdawsmultiservices.com',M,H-30,22,'#8a97a3','400');text(c,'Page '+n+' / '+tot,W-M,H-30,22,'#8a97a3','400','right');}
function render(inv,logo){var pages=[],p=newPage(),y=head1(p,inv,logo);pages.push(p);y=tableHead(p,y);var LIM=H-280,TOT=420;
  var m=document.createElement('canvas').getContext('2d');m.font='500 30px '+FONT;
  inv.lines.forEach(function(l,i){var ls=wrap(m,l.d,560),h=Math.max(78,ls.length*38+36);
    if(y+h>LIM){p=newPage();pages.push(p);y=head2(p,inv);y=tableHead(p,y);}
    rowDraw(p,y,l,i,ls,h);y+=h;});
  if(y+TOT>LIM){p=newPage();pages.push(p);y=head2(p,inv);}
  totals(p,y+10,inv);
  pages.forEach(function(q,i){foot(q,i+1,pages.length);});
  return pages.map(function(q){return q.cv;});}
function bytes(u){var b=atob(u.split(',')[1]),a=new Uint8Array(b.length);for(var i=0;i<b.length;i++){a[i]=b.charCodeAt(i);}return a;}
function enc(s){var a=new Uint8Array(s.length);for(var i=0;i<s.length;i++){a[i]=s.charCodeAt(i)&255;}return a;}
function makePdf(jpgs){var parts=[],off=0,xr=[];function put(x){var u=typeof x==='string'?enc(x):x;parts.push(u);off+=u.length;}
  var n=jpgs.length,total=2+3*n;
  put('%PDF-1.4\n%\xE2\xE3\xCF\xD3\n');
  xr[1]=off;put('1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n');
  var kids=[];for(var i=0;i<n;i++){kids.push((3+3*i)+' 0 R');}
  xr[2]=off;put('2 0 obj\n<< /Type /Pages /Count '+n+' /Kids [ '+kids.join(' ')+' ] >>\nendobj\n');
  for(i=0;i<n;i++){var pid=3+3*i,cid=4+3*i,iid=5+3*i,cs='q 595.28 0 0 841.89 0 0 cm /Im0 Do Q';
    xr[pid]=off;put(pid+' 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595.28 841.89] /Resources << /XObject << /Im0 '+iid+' 0 R >> >> /Contents '+cid+' 0 R >>\nendobj\n');
    xr[cid]=off;put(cid+' 0 obj\n<< /Length '+cs.length+' >>\nstream\n'+cs+'\nendstream\nendobj\n');
    xr[iid]=off;put(iid+' 0 obj\n<< /Type /XObject /Subtype /Image /Width '+W+' /Height '+H+' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length '+jpgs[i].length+' >>\nstream\n');put(jpgs[i]);put('\nendstream\nendobj\n');}
  var xo=off,s='xref\n0 '+(total+1)+'\n0000000000 65535 f \n';
  for(i=1;i<=total;i++){s+=('0000000000'+xr[i]).slice(-10)+' 00000 n \n';}
  put(s+'trailer\n<< /Size '+(total+1)+' /Root 1 0 R >>\nstartxref\n'+xo+'\n%%EOF');
  return new Blob(parts,{type:'application/pdf'});}
window.FPDF={build:function(inv,logoSrc){return loadImg(logoSrc||'logo.png').then(function(logo){
  var cvs=render(inv,logo),urls=cvs.map(function(c){return c.toDataURL('image/jpeg',0.9);});
  return {blob:makePdf(urls.map(bytes)),previews:urls};});}};
})();
