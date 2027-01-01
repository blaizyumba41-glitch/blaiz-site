/* Images absentes : on retire l'emplacement (remplace les onerror en ligne, bloqués par la sécurité du site). */
document.querySelectorAll("img").forEach(i => {
  if (i.complete && !i.naturalWidth) i.remove();
  else i.addEventListener("error", () => i.remove());
});
(function(){
  document.documentElement.classList.add('js');
  var toast=document.getElementById('toast'), tt;
  function say(msg){toast.textContent=msg;toast.classList.add('show');clearTimeout(tt);tt=setTimeout(function(){toast.classList.remove('show')},3200)}

  // Ouvert / fermé selon l'heure de Lubumbashi (UTC+2)
  var now=new Date(), h=(now.getUTCHours()+2)%24+now.getUTCMinutes()/60, day=new Date(now.getTime()+2*3600e3).getUTCDay();
  var open=day>=1&&day<=5&&h>=7.5&&h<16.5;
  if(!open){document.getElementById('open-state').textContent='Fermé · ouvre à 7 h 30';document.querySelector('.dot').classList.add('closed')}

  // Menu mobile
  var burger=document.querySelector('.burger'), mm=document.querySelector('.mobile-menu');
  burger.addEventListener('click',function(){var o=mm.classList.toggle('open');burger.setAttribute('aria-expanded',o)});
  mm.querySelectorAll('a').forEach(function(a){a.addEventListener('click',function(){mm.classList.remove('open');burger.setAttribute('aria-expanded',false)})});

  // Apparition au défilement
  var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{threshold:.12});
  document.querySelectorAll('.reveal').forEach(function(el){io.observe(el)});

  // Lien actif dans le menu
  var links=document.querySelectorAll('.links a');
  var so=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){links.forEach(function(l){l.classList.toggle('on',l.getAttribute('href')==='#'+e.target.id)})}})},{rootMargin:'-45% 0px -50% 0px'});
  document.querySelectorAll('main section[id]').forEach(function(s){so.observe(s)});

  // Filtre véhicules
  document.querySelectorAll('.chip').forEach(function(c){c.addEventListener('click',function(){
    document.querySelectorAll('.chip').forEach(function(x){x.classList.remove('on')});c.classList.add('on');
    var f=c.dataset.f;document.querySelectorAll('.car').forEach(function(card){card.classList.toggle('hide',f!=='tous'&&card.dataset.cat!==f)});
  })});

  // Boutons WhatsApp (démo)
  document.querySelectorAll('[data-wa]').forEach(function(a){a.addEventListener('click',function(e){e.preventDefault();say('Démo : ce bouton ouvrira le WhatsApp de la concession.')})});

  // « Demander une offre » : préremplit le rendez-vous
  document.querySelectorAll('[data-model]').forEach(function(b){b.addEventListener('click',function(){
    var v=document.getElementById('vehicule');v.value=b.dataset.model;
    say('Offre '+b.dataset.model+' : la demande partira sur WhatsApp dans la version finale.');
  })});


  // ===== Type de rendez-vous =====
  var helps={atelier:'Entretien ou réparation de votre véhicule.',video:'Un conseiller vous montre le véhicule en direct sur WhatsApp.',essai:'Essai routier au départ de la concession.'};
  var segBtns=document.querySelectorAll('#rdv-form .seg button'), rdvType='atelier';
  function setType(t){rdvType=t;segBtns.forEach(function(b){var on=b.dataset.type===t;b.classList.toggle('on',on);b.setAttribute('aria-checked',on)});
    document.getElementById('seg-help').textContent=helps[t];
    document.getElementById('f-service').classList.toggle('off',t!=='atelier');
    document.getElementById('lab-vehicule').textContent=t==='atelier'?'Votre véhicule':'Modèle à découvrir';
    document.getElementById('rdv-submit').textContent=t==='atelier'?'Réserver le créneau':(t==='video'?'Réserver la visite vidéo':"Réserver l'essai");}
  segBtns.forEach(function(b){b.addEventListener('click',function(){setType(b.dataset.type)})});
  document.querySelectorAll('[data-pick]').forEach(function(a){a.addEventListener('click',function(){setType(a.dataset.pick);closeTour()})});
  window.__rdvType=function(){return rdvType};

  // ===== Visite 360° =====
  var tour=document.getElementById('tour'), title=document.getElementById('tour-title'), img=document.getElementById('spin-img'), ph=document.getElementById('spin-ph');
  var range=document.getElementById('spin-range'), topcar=document.getElementById('topcar'), lab=document.getElementById('spin-label');
  var slugs={'Nouveau Hilux':'nouveau-hilux','Hilux GR Sport':'hilux-gr-sport','Hilux':'hilux','Land Cruiser 70':'land-cruiser-70','Land Cruiser Prado':'prado','Land Cruiser FJ':'land-cruiser-fj'};
  var names=['Vue de face','3/4 avant gauche','Côté gauche','3/4 arrière gauche','Vue arrière','3/4 arrière droit','Côté droit','3/4 avant droit'];
  var slug='hilux', frame=0, hasFrames=false, lastModel='Hilux';
  function pad(n){return (n+1<10?'0':'')+(n+1)}
  function show(n){frame=(n%24+24)%24;range.value=frame;
    if(hasFrames){img.src='photos/360/'+slug+'/'+pad(frame)+'.jpg'}
    else{topcar.style.transform='rotate('+(frame*15)+'deg)';lab.textContent=names[Math.round(frame/3)%8]}}
  function openTour(model){lastModel=model;slug=slugs[model]||'hilux';title.textContent=model.indexOf('Toyota')===0?model:'Toyota '+model;
    var probe=new Image();probe.onload=function(){hasFrames=true;img.hidden=false;ph.hidden=true;show(0)};probe.onerror=function(){hasFrames=false;img.hidden=true;ph.hidden=false;var c=new Image();c.onload=function(){ph.style.backgroundImage='linear-gradient(rgba(243,244,246,.55),rgba(243,244,246,.55)),url('+c.src+')';ph.classList.add('has-cover')};c.onerror=function(){ph.style.backgroundImage='';ph.classList.remove('has-cover')};c.src='photos/'+slug+'.jpg';show(0)};probe.src='photos/360/'+slug+'/01.jpg';
    var pin=document.getElementById('pano-in'), pimg=new Image();pimg.onload=function(){pin.style.backgroundImage='url('+pimg.src+')';pin.querySelector('.pano-ph').hidden=true};pimg.onerror=function(){pin.style.backgroundImage='';pin.querySelector('.pano-ph').hidden=false};pimg.src='photos/interieur/'+slug+'.jpg';
    setView('ext');tour.hidden=false;document.body.classList.add('lock');document.getElementById('vehicule').value=model;}
  function closeTour(){tour.hidden=true;document.body.classList.remove('lock')}
  document.querySelectorAll('[data-tour]').forEach(function(b){b.addEventListener('click',function(){openTour(b.dataset.tour)})});
  document.getElementById('tour-close').addEventListener('click',closeTour);
  tour.addEventListener('click',function(e){if(e.target===tour)closeTour()});
  document.addEventListener('keydown',function(e){if(e.key==='Escape'&&!tour.hidden)closeTour()});
  range.addEventListener('input',function(){show(+range.value)});
  var ve=document.getElementById('viewer-ext'), sx=null, sf=0;
  ve.addEventListener('pointerdown',function(e){if(e.target===range)return;sx=e.clientX;sf=frame;ve.setPointerCapture(e.pointerId)});
  ve.addEventListener('pointermove',function(e){if(sx===null)return;show(sf+Math.round((sx-e.clientX)/14))});
  ve.addEventListener('pointerup',function(){sx=null});ve.addEventListener('pointercancel',function(){sx=null});
  function setView(v){document.querySelectorAll('[data-view]').forEach(function(b){b.classList.toggle('on',b.dataset.view===v)});
    document.getElementById('viewer-ext').hidden=v!=='ext';document.getElementById('viewer-int').hidden=v!=='int'}
  document.querySelectorAll('[data-view]').forEach(function(b){b.addEventListener('click',function(){setView(b.dataset.view)})});
  document.querySelectorAll('.hs').forEach(function(h){h.addEventListener('click',function(){document.querySelectorAll('.hs').forEach(function(x){x.classList.remove('on')});h.classList.add('on');document.getElementById('tip').textContent=h.dataset.tip})});

  // Bouton Itinéraire : mettre le lien Google Maps dans data-maps de #itineraire
  var iti=document.getElementById('itineraire');
  if(iti){var url=iti.getAttribute('data-maps');
    if(url&&/^https:\/\//.test(url)){iti.href=url;iti.target='_blank';iti.rel='noopener'}
    else{iti.addEventListener('click',function(e){e.preventDefault();say('Démo : le bouton ouvrira Google Maps vers la concession.')})}}

  // Formulaire de rendez-vous
  var form=document.getElementById('rdv-form'), done=document.getElementById('rdv-done');
  var dateIn=document.getElementById('date');
  function nextWorkday(){var d=new Date(now.getTime()+2*3600e3);do{d.setUTCDate(d.getUTCDate()+1)}while(d.getUTCDay()===0||d.getUTCDay()===6);return d.toISOString().slice(0,10)}
  dateIn.value=nextWorkday();dateIn.min=new Date(now.getTime()+2*3600e3).toISOString().slice(0,10);
  var rules={
    nom:function(v){return v.trim().length<3?'Indiquez votre nom complet.':''},
    tel:function(v){var d=v.replace(/\D/g,'');return d.length<12?'Numéro incomplet, exemple : +243 97 000 0000.':''},
    date:function(v){if(!v)return 'Choisissez une date.';var wd=new Date(v+'T12:00:00Z').getUTCDay();return (wd===0||wd===6)?"L'atelier est fermé le week-end.":(v<dateIn.min?'Choisissez une date à venir.':'')}
  };
  function check(id){var el=document.getElementById(id),box=el.closest('.f'),msg=rules[id](el.value);box.querySelector('.err').textContent=msg;box.classList.toggle('bad',!!msg);box.classList.toggle('ok',!msg);return !msg}
  Object.keys(rules).forEach(function(id){var el=document.getElementById(id);el.addEventListener('blur',function(){check(id)});el.addEventListener('input',function(){if(el.closest('.f').classList.contains('bad'))check(id)})});
  form.addEventListener('submit',function(e){
    e.preventDefault();
    var ok=Object.keys(rules).map(check).every(Boolean);
    if(!ok){form.classList.remove('shake');void form.offsetWidth;form.classList.add('shake');return}
    var d=new Date(dateIn.value+'T12:00:00Z').toLocaleDateString('fr-FR',{weekday:'long',day:'numeric',month:'long',timeZone:'UTC'});
    var t=window.__rdvType();document.getElementById('rdv-summary').textContent=(t==='atelier'?document.getElementById('service').value:(t==='video'?'Visite vidéo en direct':'Essai routier'))+' · '+document.getElementById('vehicule').value+' · '+d+' à '+document.getElementById('creneau').value;
    form.hidden=true;done.hidden=false;done.scrollIntoView({behavior:'smooth',block:'center'});
  });
  document.getElementById('rdv-again').addEventListener('click',function(){done.hidden=true;form.hidden=false;form.reset();dateIn.value=nextWorkday();document.getElementById('tel').value='+243 ';setType('atelier');form.querySelectorAll('.f').forEach(function(f){f.classList.remove('ok','bad')})});
})();
