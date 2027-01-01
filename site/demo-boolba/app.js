/* Images absentes : on retire l'emplacement (remplace les onerror en ligne, bloqués par la sécurité du site). */
document.querySelectorAll("img").forEach(i => {
  const gone = () => { if (i.id) i.hidden = true; else i.remove(); };
  if (i.getAttribute("src") && i.complete && !i.naturalWidth) gone();
  else i.addEventListener("error", gone);
});
(function(){
  'use strict';
  document.documentElement.classList.add('js');
  var $=function(s,r){return (r||document).querySelector(s)}, $$=function(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s))};
  var toast=$('#toast'), tt;
  function say(msg){toast.textContent=msg;toast.classList.add('show');clearTimeout(tt);tt=setTimeout(function(){toast.classList.remove('show')},3600)}
  function shake(el){el.classList.remove('shake');void el.offsetWidth;el.classList.add('shake')}
  function money(n){return Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g,'\u202f')+' $'}
  function norm(s){return String(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9 ]/g,' ').replace(/\s+/g,' ').trim()}
  function el(tag,cls,text){var e=document.createElement(tag);if(cls)e.className=cls;if(text!=null)e.textContent=text;return e}

  // Menu mobile
  var burger=$('.burger'), mm=$('.mobile-menu');
  burger.addEventListener('click',function(){var o=mm.classList.toggle('open');burger.setAttribute('aria-expanded',o)});
  $$('a',mm).forEach(function(a){a.addEventListener('click',function(){mm.classList.remove('open');burger.setAttribute('aria-expanded',false)})});

  // Apparition au défilement
  if('IntersectionObserver' in window){
    var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{threshold:.1});
    $$('.reveal').forEach(function(x){io.observe(x)});
    var links=$$('.links a');
    var so=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){links.forEach(function(l){l.classList.toggle('on',l.getAttribute('href')==='#'+e.target.id)})}})},{rootMargin:'-45% 0px -50% 0px'});
    $$('main section[id]').forEach(function(s){so.observe(s)});
  } else { $$('.reveal').forEach(function(x){x.classList.add('in')}) }

  // WhatsApp (démo : on montre le message qui partirait)
  function wa(msg){say('Démo : WhatsApp de Boolba s\'ouvrira avec ce message :\n« '+msg+' »')}
  $$('[data-wa]').forEach(function(b){b.addEventListener('click',function(){wa(b.dataset.wa)})});

  // ===================== SUIVI =====================
  var SHIP={
    'BLB24817':{title:'Toyota Land Cruiser Prado',img:'photos/suivi-vehicule.jpg',meta:'Véhicule acheté au Japon le 2 déc.',status:['En route',''],cur:3,balance:1250,
      steps:[['Acheté et payé','2 déc. · Japon'],['Expédié par bateau','6 déc. · via Singapour'],['Arrivé à Dar es Salaam','24 déc. · chargé sur camion'],['Frontière de Kasumbalesa','Dédouanement en cours'],['Arrivée à Lubumbashi','Prévue vers le 8 janv.'],['Remis au client','Vous signez à la remise']]},
    'BLB31052':{title:'Colis · 3 cartons, 42 kg',img:'',meta:'Pièces auto commandées à Dubaï le 28 nov.',status:['Prêt à retirer','ok'],cur:5,balance:0,
      steps:[['Acheté et payé','28 nov. · Dubaï'],['Expédié par bateau','1er déc. · Jebel Ali'],['Arrivé à Dar es Salaam','19 déc. · chargé sur camion'],['Frontière de Kasumbalesa','26 déc. · dédouané'],['Arrivé à Lubumbashi','30 déc. · entrepôt Boolba'],['Prêt à retirer','Ou livraison sur demande']]},
    'BLB10933':{title:'Toyota Hilux',img:'photos/hilux.jpg',meta:'Commande passée le 29 déc.',status:['En préparation','wait'],cur:0,balance:8400,
      steps:[['Achat en cours au Japon','Acompte reçu · inspection du véhicule'],['Expédition par bateau','Départ prévu mi-janvier'],['Arrivée à Dar es Salaam','À venir'],['Frontière de Kasumbalesa','À venir'],['Arrivée à Lubumbashi','À venir'],['Remise au client','À venir']]}
  };
  var miniIdx=[0,1,2,3,4,4];
  var trForm=$('#track-form'), trIn=$('#track-in'), trBox=trIn.closest('.f'), current=null;
  function setMini(cur){var stops=$$('#mini-stops li'), k=miniIdx[cur];
    stops.forEach(function(li,i){li.classList.toggle('done',i<k||(cur===5&&i===4));li.classList.toggle('cur',i===k&&cur!==5)});
    $('#mini-prog').style.width=(k/4*100)+'%';}
  function renderShip(key){
    var s=SHIP[key];current={key:key,s:s};
    $('#track-empty').hidden=true;var res=$('#track-result');res.hidden=false;
    res.style.animation='none';void res.offsetWidth;res.style.animation='';
    var img=$('#tr-img');
    if(s.img){img.hidden=false;img.src=s.img;img.alt=s.title}else{img.hidden=true;img.removeAttribute('src')}
    $('#tr-cap').textContent=s.img?'':'Photo du colis à la réception';
    $('#tr-num').textContent='BLB-'+key.slice(3);
    $('#tr-title').textContent=s.title;$('#tr-meta').textContent=s.meta;
    var st=$('#tr-status');st.textContent=s.status[0];st.className='status'+(s.status[1]?' '+s.status[1]:'');
    var pay=$('#tr-pay');
    if(s.balance>0){$('#pay-open').hidden=false;$('#pay-amt').textContent=money(s.balance);pay.querySelector('p').textContent=s.cur===0?'Solde à payer avant l\'expédition':'Solde à payer avant la remise'}
    else{$('#pay-open').hidden=true;pay.querySelector('p').textContent='Tout est payé · merci !'}
    var tl=$('#timeline');while(tl.firstChild)tl.removeChild(tl.firstChild);
    s.steps.forEach(function(step,i){
      var done=i<s.cur||(s.cur===5&&i===5), cur=i===s.cur&&s.cur!==5;
      var li=el('li',done?'done':(cur?'cur':'todo'));li.style.animationDelay=(i*.09)+'s';
      var dot=el('span','tl-dot');
      if(done){var svg=document.createElementNS('http://www.w3.org/2000/svg','svg');svg.setAttribute('viewBox','0 0 24 24');var p=document.createElementNS('http://www.w3.org/2000/svg','path');p.setAttribute('d','M6 12l4 4 8-8');svg.appendChild(p);dot.appendChild(svg)}
      li.appendChild(dot);li.appendChild(el('strong',null,step[0]));li.appendChild(el('span','when',step[1]));tl.appendChild(li);
    });
    setMini(s.cur);
  }
  function track(raw,scroll){
    var key=String(raw||'').toUpperCase().replace(/[^A-Z0-9]/g,'');
    if(/^\d{5}$/.test(key))key='BLB'+key;
    var msg='';
    if(!key)msg='Entrez votre numéro de suivi, par exemple BLB-24817.';
    else if(!/^BLB\d{5}$/.test(key))msg='Le numéro commence par BLB suivi de 5 chiffres.';
    else if(!SHIP[key])msg='Numéro introuvable. Vérifiez-le ou écrivez-nous sur WhatsApp.';
    trBox.querySelector('.err').textContent=msg;trBox.classList.toggle('bad',!!msg);
    if(msg){shake(trForm);return}
    trBox.classList.add('ok');trIn.value='BLB-'+key.slice(3);renderShip(key);
    if(scroll)setTimeout(function(){$('#suivi').scrollIntoView({behavior:'smooth'})},450);
  }
  trForm.addEventListener('submit',function(e){e.preventDefault();track(trIn.value,true)});
  trIn.addEventListener('input',function(){if(trBox.classList.contains('bad')){trBox.classList.remove('bad');trBox.querySelector('.err').textContent=''}trBox.classList.remove('ok')});
  $$('[data-demo]').forEach(function(b){b.addEventListener('click',function(){trIn.value=b.dataset.demo;track(b.dataset.demo,true)})});
  $('#tr-wa').addEventListener('click',function(){if(current)wa('Bonjour Boolba, je veux recevoir les étapes de mon colis '+$('#tr-num').textContent+' sur WhatsApp.')});
  setMini(3);setTimeout(function(){$('#mini-prog').style.width='75%'},300);
  $('#mini-prog').style.width='0%';

  // Paiement (démo)
  var pay=$('#pay'), op='Airtel Money';
  function openPay(){if(!current)return;var s=current.s;$('#pay-for').textContent=$('#tr-num').textContent+' · '+s.title;$('#pay-go').textContent='Payer '+money(s.balance);$('#pay-form').hidden=false;$('#pay-done').hidden=true;pay.hidden=false;document.body.classList.add('lock')}
  function closePay(){pay.hidden=true;document.body.classList.remove('lock')}
  $('#pay-open').addEventListener('click',openPay);$('#pay-close').addEventListener('click',closePay);$('#pay-ok').addEventListener('click',closePay);
  pay.addEventListener('click',function(e){if(e.target===pay)closePay()});
  document.addEventListener('keydown',function(e){if(e.key==='Escape'&&!pay.hidden)closePay()});
  $$('.op').forEach(function(b){b.addEventListener('click',function(){op=b.dataset.op;$$('.op').forEach(function(x){var on=x===b;x.classList.toggle('on',on);x.setAttribute('aria-checked',on)})})});
  function telErr(v){var d=v.replace(/\D/g,'');return d.length<12||d.length>13||d.indexOf('243')!==0?'Numéro incomplet, exemple : +243 97 000 0000.':''}
  function fieldCheck(input,fn){var box=input.closest('.f'),m=fn(input.value);box.querySelector('.err').textContent=m;box.classList.toggle('bad',!!m);box.classList.toggle('ok',!m);return !m}
  var payTel=$('#pay-tel');
  payTel.addEventListener('blur',function(){fieldCheck(payTel,telErr)});
  $('#pay-form').addEventListener('submit',function(e){e.preventDefault();
    if(!fieldCheck(payTel,telErr)){shake($('#pay-form'));return}
    $('#pay-summary').textContent=op+' · '+money(current.s.balance)+' · '+payTel.value.trim()+'. Confirmez sur votre téléphone avec votre code secret.';
    $('#pay-form').hidden=true;$('#pay-done').hidden=false;});

  // ===================== ACHETEZ POUR MOI =====================
  var kind='lien';
  $$('#buy-form .seg button').forEach(function(b){b.addEventListener('click',function(){kind=b.dataset.kind;
    $$('#buy-form .seg button').forEach(function(x){var on=x===b;x.classList.toggle('on',on);x.setAttribute('aria-checked',on)});
    $('#f-lien').classList.toggle('off',kind!=='lien');$('#f-photo').classList.toggle('off',kind!=='photo');preview();})});
  var photoIn=$('#b-photo'), photoOk=false;
  photoIn.addEventListener('change',function(){var f=photoIn.files[0], box=$('#f-photo');photoOk=false;
    if(!f){$('#b-photo-name').textContent='Choisir une photo (JPG ou PNG)';return}
    var okType=/^image\/(jpeg|png|webp)$/.test(f.type)&&/\.(jpe?g|png|webp)$/i.test(f.name);
    var m=!okType?'Envoyez une image JPG, PNG ou WebP.':(f.size>8e6?'Photo trop lourde (8 Mo maximum).':'');
    box.querySelector('.err').textContent=m;box.classList.toggle('bad',!!m);box.classList.toggle('ok',!m);
    $('#b-photo-name').textContent=m?'Choisir une autre photo':f.name;photoOk=!m;preview();});
  var buyRules={
    'b-lien':function(v){if(kind!=='lien')return '';v=v.trim();if(!v)return 'Collez le lien de l\'article.';return /^https?:\/\/[^\s.]+\.[^\s]{2,}/i.test(v)?'':'Ce lien ne semble pas valide. Il commence par https://'},
    'b-desc':function(v){return v.trim().length<3?'Dites en quelques mots ce que vous voulez.':''},
    'b-qte':function(v){var n=Number(v);return !Number.isInteger(n)||n<1?'Au moins 1.':(n>500?'500 au maximum par demande.':'')},
    'b-tel':telErr
  };
  Object.keys(buyRules).forEach(function(id){var i=$('#'+id);
    i.addEventListener('blur',function(){if(i.value.trim()&&i.value.trim()!=='+243')fieldCheck(i,buyRules[id])});
    i.addEventListener('input',function(){if(i.closest('.f').classList.contains('bad'))fieldCheck(i,buyRules[id]);preview()});});
  $('#b-ville').addEventListener('change',preview);
  function buyText(){var parts=[],d=$('#b-desc').value.trim(),q=$('#b-qte').value,l=$('#b-lien').value.trim();
    if(d)parts.push((q&&q!=='1'?q+' × ':'')+d);
    if(kind==='lien'&&l)parts.push('Lien : '+l);
    if(kind==='photo'&&photoOk)parts.push('Photo jointe : '+photoIn.files[0].name);
    parts.push('Livraison à '+$('#b-ville').value);return parts}
  function preview(){var p=buyText();$('#pv-text').textContent=p.length>1?p.join('\n'):'Votre demande s\'affiche ici pendant que vous écrivez.'}
  $('#buy-form').addEventListener('submit',function(e){e.preventDefault();
    var ok=Object.keys(buyRules).map(function(id){return fieldCheck($('#'+id),buyRules[id])}).every(Boolean);
    if(kind==='photo'&&!photoOk){var b=$('#f-photo');b.classList.add('bad');b.querySelector('.err').textContent='Choisissez une photo de l\'article.';ok=false}
    if(!ok){shake($('.buy-card'));return}
    $('#buy-summary').textContent=buyText().join(' · ');
    $('#buy-form').hidden=true;$('#buy-done').hidden=false;});
  $('#buy-again').addEventListener('click',function(){var f=$('#buy-form');f.reset();$('#b-tel').value='+243 ';photoOk=false;$('#b-photo-name').textContent='Choisir une photo (JPG ou PNG)';
    $$('.f',f).forEach(function(x){x.classList.remove('ok','bad');var er=x.querySelector('.err');if(er)er.textContent=''});preview();$('#buy-done').hidden=true;f.hidden=false;});
  function askFor(name){var d=$('#b-desc');d.value=name;if(kind!=='photo'){$('#b-lien').closest('.f').classList.remove('bad')}preview();
    $('#buy-done').hidden=true;$('#buy-form').hidden=false;$('#acheter').scrollIntoView({behavior:'smooth'});setTimeout(function(){say('« '+name+' » ajouté à votre demande.')},500)}

  // ===================== VÉHICULES =====================
  var cars=$$('.car'), filt='tous', q=$('#q');
  function lev(a,b){if(Math.abs(a.length-b.length)>2)return 9;var m=[],i,j;for(i=0;i<=a.length;i++)m[i]=[i];for(j=0;j<=b.length;j++)m[0][j]=j;
    for(i=1;i<=a.length;i++)for(j=1;j<=b.length;j++)m[i][j]=Math.min(m[i-1][j]+1,m[i][j-1]+1,m[i-1][j-1]+(a[i-1]===b[j-1]?0:1));return m[a.length][b.length]}
  function wordHit(w,keys){return keys.some(function(k){return k.indexOf(w)===0||(w.length>3&&lev(w,k.slice(0,w.length+1))<=1)||(w.length>3&&lev(w,k)<=1)})}
  function applyCars(){var words=norm(q.value).split(' ').filter(Boolean),shown=0;
    cars.forEach(function(c){var keys=norm(c.dataset.key).split(' ');var okF=filt==='tous'||c.dataset.cat===filt;var okQ=words.every(function(w){return wordHit(w,keys)});
      var show=okF&&okQ;c.classList.toggle('hide',!show);if(show){shown++;c.classList.add('in')}});
    $('#no-res').hidden=shown>0;}
  $$('#vehicules .chip').forEach(function(c){c.addEventListener('click',function(){filt=c.dataset.f;$$('#vehicules .chip').forEach(function(x){x.classList.toggle('on',x===c)});applyCars()})});
  q.addEventListener('input',applyCars);
  // Vus récemment
  var RK='boolba-recents';
  function getRec(){try{return JSON.parse(localStorage.getItem(RK))||[]}catch(e){return []}}
  function drawRec(){var r=getRec().filter(function(n){return typeof n==='string'&&n.length<60}).slice(0,4),box=$('#recent-list');while(box.firstChild)box.removeChild(box.firstChild);
    r.forEach(function(n){var b=el('button',null,n);b.type='button';b.addEventListener('click',function(){q.value=n.replace('Toyota ','');applyCars()});box.appendChild(b)});$('#recent').hidden=!r.length}
  function addRec(n){var r=getRec().filter(function(x){return x!==n});r.unshift(n);try{localStorage.setItem(RK,JSON.stringify(r.slice(0,4)))}catch(e){}drawRec()}
  drawRec();
  $$('[data-ask]').forEach(function(b){b.addEventListener('click',function(){addRec(b.dataset.ask);askFor(b.dataset.ask)})});

  // ===================== CALCULATEUR =====================
  // Tarifs fictifs de démonstration (à remplacer par ceux de Boolba)
  var ORIG={colis:[['chine','Chine'],['dubai','Dubaï'],['japon','Japon'],['singapour','Singapour'],['afsud','Afrique du Sud']],vehicule:[['japon','Japon'],['singapour','Singapour'],['dubai','Dubaï']]};
  var KG={chine:{bateau:[6,'45 à 60 jours'],avion:[14,'10 à 15 jours']},dubai:{bateau:[5.5,'35 à 50 jours'],avion:[12,'8 à 12 jours']},japon:{bateau:[7,'45 à 60 jours'],avion:[15,'10 à 15 jours']},singapour:{bateau:[6.5,'40 à 55 jours'],avion:[14,'10 à 14 jours']},afsud:{bateau:[3.5,'7 à 12 jours (route)'],avion:[9,'3 à 5 jours']}};
  var M3={chine:240,dubai:220,japon:260,singapour:250,afsud:150};
  var VSEA={japon:{berline:1700,suv:2000,pickup:2200,d:'45 à 60 jours'},singapour:{berline:1800,suv:2100,pickup:2300,d:'50 à 65 jours'},dubai:{berline:1500,suv:1800,pickup:1950,d:'35 à 50 jours'}};
  var ctype='colis', measure='kg', dep=$('#c-dep');
  function fillDep(){var keep=dep.value;while(dep.firstChild)dep.removeChild(dep.firstChild);ORIG[ctype].forEach(function(o){var op=el('option',null,o[1]);op.value=o[0];dep.appendChild(op)});
    if(ORIG[ctype].some(function(o){return o[0]===keep}))dep.value=keep;else dep.value=ctype==='colis'?'chine':'japon'}
  function segOn(sel,b){$$(sel).forEach(function(x){var on=x===b;x.classList.toggle('on',on);x.setAttribute('aria-checked',on)})}
  $$('[data-type]').forEach(function(b){b.addEventListener('click',function(){ctype=b.dataset.type;segOn('[data-type]',b);
    var v=ctype==='vehicule';$('#colis-fields').hidden=v;$('#f-mode').classList.toggle('off',v);$('#f-vtype').classList.toggle('off',!v);$('#f-vprix').classList.toggle('off',!v);fillDep();calc();})});
  $$('[data-measure]').forEach(function(b){b.addEventListener('click',function(){measure=b.dataset.measure;segOn('[data-measure]',b);
    var qi=$('#c-qty');$('#lab-qty').textContent=measure==='kg'?'Poids (kg)':'Volume (m³)';qi.value=measure==='kg'?'35':'0.5';
    var mo=$('#c-mode');if(measure==='m3'){mo.value='bateau';mo.disabled=true}else mo.disabled=false;calc();})});
  function num(id){var v=$('#'+id).value;return v===''?NaN:Number(v)}
  function setErr(id,m){var box=$('#'+id).closest('.f');box.querySelector('.err').textContent=m;box.classList.toggle('bad',!!m)}
  var last=null, lines=[];
  function calc(){
    var out=$('#co-total'),ul=$('#co-lines'),ok=true,total=0,delay='';lines=[];
    if(ctype==='colis'){
      var qty=num('c-qty'),val=num('c-val'),mode=$('#c-mode').value,maxQ=measure==='kg'?5000:60;
      var mq=isNaN(qty)||qty<=0?(measure==='kg'?'Indiquez un poids.':'Indiquez un volume.'):(qty>maxQ?(measure==='kg'?'Au-delà de 5 000 kg, demandez un devis.':'Au-delà de 60 m³, demandez un devis.'):'');
      var mv=isNaN(val)||val<0?'Indiquez la valeur (0 si vous ne savez pas).':(val>1e6?'Valeur trop élevée pour une estimation.':'');
      setErr('c-qty',mq);setErr('c-val',mv);ok=!mq&&!mv;
      if(ok){var t=measure==='kg'?Math.max(25,qty*KG[dep.value][mode][0]):Math.max(60,qty*M3[dep.value]);
        var dd=val*.12, fee=15;total=t+dd+fee;delay=(measure==='kg'?KG[dep.value][mode][1]:KG[dep.value].bateau[1]);
        lines=[['Transport jusqu\'à Lubumbashi',t],['Dédouanement et taxes (estimation)',dd],['Frais Boolba',fee]];}
    } else {
      var pr=num('c-vprix'),vt=$('#c-vtype').value;
      var mp=isNaN(pr)||pr<500?'Indiquez le prix d\'achat (500 $ minimum).':(pr>300000?'Pour plus de 300 000 $, demandez un devis.':'');
      setErr('c-vprix',mp);ok=!mp;
      if(ok){var sea=VSEA[dep.value][vt], road=1250, duty=(pr+sea)*.3, fee2=350;total=pr+sea+road+duty+fee2;delay=VSEA[dep.value].d;
        lines=[['Prix d\'achat',pr],['Bateau jusqu\'à Dar es Salaam',sea],['Camion Dar es Salaam → Lubumbashi',road],['Droits et taxes (estimation)',duty],['Frais Boolba',fee2]];}
    }
    while(ul.firstChild)ul.removeChild(ul.firstChild);
    if(!ok){out.textContent='—';$('#co-delay').textContent='Corrigez le champ en rouge.';last=null;return}
    lines.forEach(function(l){var li=el('li');li.appendChild(el('span',null,l[0]));li.appendChild(el('b',null,money(l[1])));ul.appendChild(li)});
    var txt='≈ '+money(total);if(out.textContent!==txt){out.textContent=txt;out.classList.remove('bump');void out.offsetWidth;out.classList.add('bump');setTimeout(function(){out.classList.remove('bump')},200)}
    $('#co-delay').textContent='Délai : '+delay;last={total:total,delay:delay};
    $('#calc-go').textContent=ctype==='colis'?'Réserver l\'envoi · '+money(total):'Recevoir le devis · '+money(total);
  }
  ['c-qty','c-val','c-vprix'].forEach(function(id){$('#'+id).addEventListener('input',calc)});
  ['c-dep','c-mode','c-vtype'].forEach(function(id){$('#'+id).addEventListener('change',calc)});
  $('#calc-go').addEventListener('click',function(){if(!last){shake($('.calc'));return}
    var depName=dep.options[dep.selectedIndex].textContent;
    var m=ctype==='colis'?('Envoi de colis depuis '+depName+', '+$('#c-qty').value+(measure==='kg'?' kg':' m³')+', estimation '+money(last.total)):('Véhicule ('+$('#c-vtype').options[$('#c-vtype').selectedIndex].textContent+') depuis '+depName+', estimation '+money(last.total));
    wa('Bonjour Boolba, je veux réserver : '+m+'.');});
  fillDep();calc();

  // ===================== STORE =====================
  $$('[data-reserve]').forEach(function(b){b.addEventListener('click',function(){wa('Bonjour Boolba, je souhaite réserver : '+b.dataset.reserve+'.')})});
})();
