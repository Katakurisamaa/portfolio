const fs=require('node:fs'),path=require('node:path')
const html=fs.readFileSync('budget.html','utf8')
const source=html.replaceAll('&','&amp;').replaceAll('"','&quot;')
// Un serveur Python déjà lancé peut encore utiliser son ancienne liste de
// fichiers autorisés. Le test d'interface sur disque ne détecte pas ses 404.
async function checkServer(port){
  if(!/^\d+$/.test(port)||+port<1||+port>65535)throw Error('Port local invalide')
  const base='http://127.0.0.1:'+port+'/'
  const files=['budget.html',...Array.from(html.matchAll(/(?:src|href)="([\w./-]+\.(?:js|css))"/g),m=>m[1])]
  for(const name of fs.readdirSync('assets/video')){
    if(/\.(mp4|webm|mp3|jpg|vtt|json)$/.test(name))files.push('assets/video/'+name)
  }
  for(const file of files){
    const media=/\.(mp4|webm|mp3)$/.test(file)
    const res=await fetch(base+file,{redirect:'error',headers:media?{Range:'bytes=0-63'}:{},signal:AbortSignal.timeout(8000)})
    if(res.status!==(media?206:200))throw Error(file+' · HTTP '+res.status+' sur '+base)
    const bytes=Buffer.from(await res.arrayBuffer())
    const expected=fs.readFileSync(file)
    if(!bytes.equals(media?expected.subarray(0,64):expected))throw Error('Version différente sur le serveur · '+file)
  }
  console.log('Serveur local OK · '+files.length+' ressources · '+base)
}
const test=async()=>{
  const frame=document.querySelector('iframe'),w=frame.contentWindow,d=frame.contentDocument
  const find=s=>d.querySelector(s)
  function check(ok,msg){if(!ok)throw Error(msg)}
  const click=k=>{const el=find('[data-action="'+k+'"]');check(el,k);el.click()}
  const set=(n,v)=>{const a=find('dialog[open] [name='+n+']');check(a,'field '+n);a.value=v;a.dispatchEvent(new Event('input',{bubbles:true}))}
  const waitFor=async fn=>{for(let i=0;i<2000&&!fn();i++)await new Promise(r=>{const ch=new MessageChannel();ch.port1.onmessage=()=>{ch.port1.close();ch.port2.close();setTimeout(r,10)};ch.port2.postMessage(0)})}
  const submit=async()=>{
    await waitFor(()=>find('dialog[open] form'))
    check(find('dialog[open] form'),'modal '+find('#status').textContent+' '+find('main').innerText.slice(0,100))
    find('dialog[open] form').requestSubmit()
    await waitFor(()=>!find('dialog[open]'))
    check(!find('dialog[open]'),'form '+find('dialog').innerText)
  }
  try{
    check(find('h1').textContent.includes('Où va votre argent'),'question de départ')
    check(!find('video')&&!w.performance.getEntriesByType('resource').some(e=>e.name.includes('/assets/video/')),'vidéos à la demande')
    const tour=k=>{const el=find('#discovery [data-tour="'+k+'"]:not(:disabled)');check(el,'étape '+k);el.click()}
    const nextTour=()=>{const el=find('#discovery [type="submit"]');check(el&&!el.disabled,'avance du parcours');el.click()}
    const tourResult=()=>find('#discovery .tour-focus strong').textContent.replace(/\D/g,'')
    check(find('.video-choices [data-action="video"]').textContent.includes('3 min 38'),'guide complet visible dans l’accueil')
    click('intro');tour('full')
    check(!find('#discovery[open]')&&find('#video-dialog[open] video'),'accès au guide depuis le film')
    find('[data-bv-close]').click()
    click('intro')
    check(find('#discovery[open] video').src.endsWith('intro-etudiant.mp4'),'film de Nathan')
    check(!find('#discovery video').muted&&find('#discovery track[srclang="fr"]'),'lecture avec son et sous-titres disponibles')
    tour('lang:en')
    check(find('#discovery[open] video').src.endsWith('intro-etudiant-en.mp4')&&find('#discovery #discovery-title').textContent.includes('Nathan'),'film Nathan EN')
    tour('lang:nl')
    check(find('#discovery[open] video').src.endsWith('intro-etudiant-nl.mp4')&&find('#discovery #discovery-title').textContent.includes('Nathans'),'film Nathan NL')
    tour('subs')
    check(find('#discovery .intro-caption').classList.contains('is-hidden'),'masquer sous-titres Nathan')
    tour('subs')
    tour('lang:fr')
    tour('practice')
    check(!find('video')&&tourResult()==='700','introduction vers exemple')
    nextTour();tour('more')
    check(find('.tour-dialog .rebalance b').textContent.includes('80'),'épargne de Nathan')
    tour('less');nextTour()
    check(find('#discovery [type="submit"]').disabled,'factures à confirmer')
    tour('bill');tour('bill')
    check(find('#discovery .tour-total').textContent.includes('210'),'reste après le bus')
    nextTour();set('purchase','0')
    check(find('#discovery [type="submit"]').disabled,'achat nul refusé')
    set('purchase','8,50');nextTour()
    check(tourResult()==='20150','achat personnalisé')
    tour('back');set('purchase','8');nextTour()
    check(tourResult()==='202'&&find('#discovery').innerText.includes('372')&&find('#discovery').innerText.includes('342'),'budget et trésorerie')
    tour('restart');tour('close')
    for(const [profile,value] of [['solo','440'],['family','55750'],['student','202']]){
      click('scenario:'+profile);click('tour')
      check(find('[data-tour="'+profile+'"]').getAttribute('aria-pressed')==='true','profil actif')
      nextTour();nextTour();tour('bill');tour('bill');nextTour();nextTour()
      check(tourResult()===value,'bilan '+profile)
      if(profile==='student'){
        tour('explore');await waitFor(()=>find('.daily-room'))
        check(find('.daily-room').textContent.includes('202,00'),'continuer dans le budget guidé')
        w.location.hash='decouvrir';await waitFor(()=>find('.trial-total'))
        click('trial')
      }else tour('close')
    }
    for(const width of [320,390,768,1440]){
      frame.width=width
      click('tour')
      const noOverflow=()=>{
        for(const el of d.querySelectorAll('#discovery, #discovery .dialog-body, .bv-body'))
          check(el.scrollWidth<=el.clientWidth+1,'débordement du guide '+width+' '+el.className)
      }
      noOverflow();nextTour();noOverflow();nextTour();noOverflow();tour('bill');tour('bill');nextTour();noOverflow();nextTour();noOverflow()
      tour('close')
      click('video')
      check(find('#video-dialog[open] .bv-settings:not([open])')&&d.querySelectorAll('.bv-ch-btn').length===9,'lecteur compact')
      noOverflow()
      find('.bv-settings summary').click()
      find('[data-bv-audio="nl"]').click()
      check(find('.bv-ch-title').textContent.includes('Hoe'),'chapitres traduits')
      find('[data-bv-audio="fr"]').click()
      noOverflow()
      find('[data-bv-close]').click()
    }
    frame.width=390
    click('help:0');check(find('#guide[open] details[open]'),'aide dès la première visite');click('close')
    click('theme');check(d.documentElement.dataset.theme==='light','découverte claire')
    click('theme')
    const previewTotal=()=>find('.trial-total strong').textContent.replace(/\D/g,'')
    check(previewTotal()==='210','écran initial étudiant')
    click('trial');check(previewTotal()==='202','repas étudiant')
    click('trial');check(previewTotal()==='210','annuler le repas')
    click('adjust:more');check(previewTotal()==='200','réaffectation à l’épargne')
    click('adjust:less');check(previewTotal()==='210','retour à la répartition initiale')
    click('scenario:solo');check(previewTotal()==='485','exemple solo')
    click('scenario:family');check(previewTotal()==='600','exemple famille')
    click('scenario:student');click('trial');click('explore')
    await waitFor(()=>find('.metrics'))
    check(find('main').innerText.includes('342,00')&&find('main').innerText.includes('Repas'),'budget étudiant après essai')
    check(find('.plan-board').innerText.includes('202,00')&&find('.plan-board').innerText.includes('560,00'),'contrôle du quotidien')
    check(d.querySelectorAll('.envelope').length===4,'quatre postes')
    check(find('.plan-board').getBoundingClientRect().top<find('.metrics').getBoundingClientRect().top,'plan avant trésorerie')
    find('.envelope:last-of-type summary').click()
    check(find('.envelope[open]').innerText.includes('320,00'),'détail de la chambre')
    find('.envelope[open] summary').click()
    click('split');set('v0','20');set('v3','70')
    check(find('[data-share="0"]').textContent.includes('140,00'),'valeur du pourcentage en euros')
    await submit()
    check(find('.daily-room').innerText.includes('132,00'),'reste après changement de répartition')
    check(find('.metric-hero strong').innerText.includes('372,00'),'soldes inchangés par la répartition')
    click('expense');set('amount','5,50')
    check(find('.effect').innerText.includes('366,50'),'solde après achat')
    check(!find('#modal .extra-fields').open,'options repliées')
    await submit()
    check(find('main').innerText.includes('336,50'),'achat étudiant enregistré')
    w.location.hash='decouvrir';await waitFor(()=>find('.trial-total'))
    click('scenario:family');click('explore');await waitFor(()=>find('.metrics'))
    for(const width of [320,390,768,1440]){
      frame.width=width
      for(const route of ['decouvrir','accueil','budget','operations','projets','aide','simulateur','comptes','reglages','annee','methode']){
        w.location.hash=route;await new Promise(r=>setTimeout(r,18))
        check(d.documentElement.scrollWidth<=width,'overflow '+width+' '+route+' ('+d.documentElement.scrollWidth+')')
        check(find('main h1'),route)
      }
    }
    // Vérifier absence de faux dépassement sur la démo à l'accueil
    w.location.hash='accueil';await new Promise(r=>setTimeout(r,20))
    check(!find('main').innerText.includes('Dépassement'),'faux depassement demo')

    // Vérifier absence de coupure de mots dans la topbar aux largeurs desktop intermédiaires
    w.location.hash='methode';await new Promise(r=>setTimeout(r,20))
    for(const dw of [1024,1150,1280,1440]){
      frame.width=dw;await new Promise(r=>setTimeout(r,15))
      check(d.documentElement.scrollWidth<=dw,'desktop overflow '+dw)
      const items=[...d.querySelectorAll('header.topbar a, header.topbar button')].filter(el=>el.offsetParent!==null)
      for(const el of items){
        const rect=el.getBoundingClientRect()
        check(rect.height<=48,'topbar wrap at '+dw+' on '+el.innerText.trim()+' ('+rect.height+')')
      }
    }

    // Vérifier le sélecteur de mois personnalisé et le calendrier personnalisé
    frame.width=1440;w.location.hash='accueil';await new Promise(r=>setTimeout(r,20))
    click('month');await waitFor(()=>find('.mp-grid'))
    const aprBtn=find('[data-mp-pick="2027-04"]');check(aprBtn,'month picker cell');aprBtn.click()
    await waitFor(()=>!find('dialog[open]'))
    check(find('.month-btn').innerText.toLowerCase().includes('avril'),'month changed to avril')
    click('prev');await new Promise(r=>setTimeout(r,15))
    click('expense');await waitFor(()=>find('.date-trigger'))
    find('.date-trigger').click();await waitFor(()=>find('.cal-panel:not([hidden]) .cal-day'))
    find('[data-pick-date="2027-03-10"]').click()
    check(find('dialog[open] [name="date"]').value==='2027-03-10','custom date picker selected')
    click('cancel');await waitFor(()=>!find('dialog[open]'))

    // Vérifier bascule thème sombre <-> clair
    frame.width=1440;await new Promise(r=>setTimeout(r,15))
    const initialTheme=d.documentElement.getAttribute('data-theme')
    click('theme');await new Promise(r=>setTimeout(r,15))
    check(d.documentElement.getAttribute('data-theme')!==initialTheme,'theme toggle')
    click('theme');await new Promise(r=>setTimeout(r,15))

    // Vérifier menu mobile à 390px (inclut Comprendre en 30 s et Exemple guidé)
    frame.width=390;await new Promise(r=>setTimeout(r,15))
    click('open-menu');await waitFor(()=>find('#mobile-menu[open]'))
    check(find('#mobile-menu [data-action="intro"]')&&find('#mobile-menu [data-action="tour"]'),'raccourcis decouverte mobile')
    click('close-menu');await waitFor(()=>!find('#mobile-menu[open]'))

    // Répartition + saut vidéo contextuel depuis l'aide du formulaire
    w.location.hash='budget';await new Promise(r=>setTimeout(r,25))
    click('split');set('v1','350');check(find('output').innerText.includes('50'),'répartition')
    find('#modal [data-action="help"]').click()
    check(find('#guide [data-action="video:envelopes"]'),'aide video contextuelle repartition')
    click('close');click('cancel')

    // Achat + recherche d'aide sans accents + synonyme "transfert"
    w.location.hash='accueil';await new Promise(r=>setTimeout(r,25))
    click('op');set('amount','42,50');click('help')
    const search=find('#guide input')
    search.value='epargne';search.dispatchEvent(new Event('input',{bubbles:true}))
    check(find('#guide details:not([hidden])'),'aide epargne')
    search.value='transfert';search.dispatchEvent(new Event('input',{bubbles:true}))
    check(find('#guide details:not([hidden])'),'aide synonyme transfert')
    click('close');await submit()
    const total=()=>find('.metric-hero strong').innerText.replace(/\D/g,'')
    check(total()==='255750','achat '+total())

    // Paiement partiel
    find('main .cols [data-action^="paid:"]').click();set('amount','120');await submit()
    check(total()==='243750','paiement '+total())

    // Création, édition et simulation de projet
    w.location.hash='projets';await new Promise(r=>setTimeout(r,25))
    click('project');set('name','Vacances');set('goal','500');await submit()
    check(find('main').innerText.includes('Vacances'),'projet cree')
    const editBtns=[...d.querySelectorAll('[data-action^="edit-project:"]')]
    editBtns.at(-1).click();set('goal','650');await submit()
    check(find('main').innerText.includes('650'),'projet modifie')
    const simBtns=[...d.querySelectorAll('[data-action^="sim-project:"]')]
    simBtns.at(-1).click();await new Promise(r=>setTimeout(r,25))
    check(w.location.hash==='#simulateur'&&find('.sim-svg'),'sim-project')

    // Passage en budget personnel, checklist démarrage, profils de catégories, IndexedDB, retour démo et reprise
    click('switch');await waitFor(()=>find('dialog[open] [name=initial]'))
    check(find('dialog[open] [name=preset]'),'profil de categories creation')
    set('initial','88');await submit()
    await waitFor(()=>find('.metrics'));await new Promise(r=>setTimeout(r,60))
    await waitFor(()=>total()==='8800');check(total()==='8800','compte '+find('main').innerText.slice(0,200))
    check(find('.starter-checklist'),'checklist premieres minutes affichee')
    click('bill');set('amount','20');await submit()
    check(total()==='8800'&&find('main').innerText.includes('68,00'),'facture sans double comptage')
    click('expense');set('amount','8');await submit()
    check(total()==='8000'&&find('main').innerText.includes('60,00'),'achat sans revenu')
    click('received');set('amount','50');set('cat','Bourse');await submit()
    check(total()==='13000'&&find('main').innerText.includes('110,00'),'bourse après le démarrage')
    check(find('.base-amount').innerText.includes('50,00'),'bourse reçue directement disponible')
    click('opening');set('amount','20');set('cat','Aide familiale');await submit()
    check(total()==='13000'&&find('.base-amount').innerText.includes('70,00'),'solde et ressources distincts')
    click('split');set('v0','10');set('u0','%');set('v2','7');set('v3','56')
    check(find('#modal output').innerText.includes('0,00'),'affectation complète')
    await submit()
    check(!find('.starter-checklist'),'checklist disparait une fois completee')
    check(find('.plan-board').innerText.includes('28,00'),'enveloppe courante après engagements')
    click('income');set('amount','30');set('cat','Job étudiant');await submit()
    check(total()==='13000'&&find('.base-amount').innerText.includes('100,00'),'revenu futur sans encaissement')
    click('received');set('amount','30');set('cat','Job étudiant')
    const opt=[...find('#modal [name=link]').options].find(o=>o.innerText.includes('Job étudiant'))
    check(opt,'rattacher un revenu au plan')
    set('link',opt.value);await submit()
    check(total()==='16000'&&find('.base-amount').innerText.includes('100,00'),'encaisser sans double compte')
    w.location.hash='aide';await waitFor(()=>find('#aide-video-mount'))
    click('tour');nextTour();nextTour();tour('bill');tour('bill');nextTour();nextTour();nextTour()
    await waitFor(()=>find('.metric-hero strong'))
    check(total()==='16000','retour au budget personnel intact')
    click('switch');check(total()==='260000','démo')
    click('switch');await new Promise(r=>setTimeout(r,100));await submit()
    check(total()==='16000','reprise')

    // Retour portfolio + ressources strictement locales
    check(find('footer a[href="./index.html#projets"]'),'retour')
    const localResources=w.performance.getEntriesByType('resource').map(e=>e.name)
    check(localResources.every(u=>u.startsWith('file:')&&!u.includes('?')),'ressource distante: '+localResources.join(', '))
    document.body.innerHTML='TEST OK'
  }catch(e){document.body.innerText='FAIL '+e.message+' '+e.stack}
}
const file='budget-check-'+Date.now()+'.tmp.html'
try{
  const captureList=process.argv.includes('--captures')?[0,1440,390,320,768]:[0]
  for(const width of captureList){
    const dir=fs.mkdtempSync(path.join(process.env.LOCALAPPDATA,'Temp','bm-shot-'))
    fs.writeFileSync(file,'<!doctype html><style>*{margin:0;border:0}iframe{display:block}</style><iframe width="'+(width||390)+'" height="900" srcdoc="'+source+'"></iframe>'+(width?'':'<script>window.onload='+test.toString()+'</script>'))
    const args=width?['--screenshot='+path.resolve('budget-'+width+'.png')]:['--dump-dom','--virtual-time-budget=90000']
    const r=require('child_process').spawnSync('C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',['--headless','--disable-crashpad-for-testing','--disable-gpu','--no-default-browser-check','--disable-extensions','--no-first-run','--disable-background-networking','--user-data-dir='+dir,'--window-size='+(width||900)+',900',...args,require('node:url').pathToFileURL(path.resolve(file)).href],{windowsHide:true,timeout:25000})
    if(r.status!==null&&path.dirname(path.resolve(dir))===path.resolve(process.env.LOCALAPPDATA,'Temp')&&/^bm-shot-[a-zA-Z0-9]{6}$/.test(path.basename(dir))){
      try{fs.rmSync(dir,{recursive:true,maxRetries:3})}catch{console.warn('Profil de test encore utilisé',dir)}
    }
    if(r.status!==0)process.exitCode=1
    console.log(width,r.status,r.stdout?.toString().slice(-850))
    if(!width&&!r.stdout?.toString().includes('<body>TEST OK'))process.exitCode=1
  }
}finally{try{fs.unlinkSync(file)}catch{}}
const portArg=process.argv.find(arg=>arg.startsWith('--server='))
if(portArg)checkServer(portArg.slice(9)).catch(err=>{console.error(err.message);process.exitCode=1})
