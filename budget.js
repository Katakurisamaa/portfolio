'use strict';
const {types,accountTypes,groups,check,id,month,shift,end,sum,cents,empty,demo,flow,reserve,index,report,validate,simulate}=Gold
const $=s=>document.querySelector(s)
const modal=$('#modal'),guide=$('#guide'),confirmDialog=$('#confirm-dialog'),mobileMenu=$('#mobile-menu'),videoDialog=$('#video-dialog'),main=$('#main-content')
const esc=v=>String(v??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const norm=s=>String(s??'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'')
const labels={
  accueil:'Accueil',
  budget:'Budget',
  operations:'Opérations',
  projets:'Projets',
  aide:'Aide',
  comptes:'Comptes',
  reglages:'Réglages',
  simulateur:'Simulateur',
  methode:'Voir la méthode',
  annee:'Synthèse annuelle',
  decouvrir:'Exemples guidés'
}
const ICONS={
  accueil:'<path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5.5v-6.5h-5V21H4a1 1 0 0 1-1-1z"/>',
  budget:'<path d="M12 3a9 9 0 1 0 9 9h-9z"/><path d="M15.5 3.5A8.5 8.5 0 0 1 20.5 8.5H15.5z"/>',
  operations:'<path d="M4 8h15m0 0-4-4m4 4-4 4"/><path d="M20 16H5m0 0 4-4m-4 4 4 4"/>',
  projets:'<path d="M5 21V4"/><path d="M5 4.5c3-1.4 6 1.4 9 0s5 0 5 0v9s-2 1.4-5 0-6-1.4-9 0"/>',
  aide:'<circle cx="12" cy="12" r="9"/><path d="M9.5 9.2a2.6 2.6 0 0 1 5 .9c0 1.7-2.5 2.1-2.5 3.6"/><circle cx="12" cy="17" r=".7" fill="currentColor" stroke="none"/>',
  prev:'<path d="m15 6-6 6 6 6"/>',
  next:'<path d="m9 6 6 6-6 6"/>',
  plus:'<path d="M12 5v14M5 12h14"/>',
  back:'<path d="M19 12H5m0 0 6-6m-6 6 6 6"/>',
  arrow:'<path d="M5 12h14m0 0-5-5m5 5-5 5"/>',
  alert:'<path d="M12 4 3 19h18z"/><path d="M12 10v4"/><circle cx="12" cy="16.8" r=".65" fill="currentColor" stroke="none"/>',
  check:'<path d="m5 12.5 4.5 4.5L19 7.5"/>',
  eye:'<path d="M2.5 12S6 6.5 12 6.5 21.5 12 21.5 12 18 17.5 12 17.5 2.5 12 2.5 12Z"/><circle cx="12" cy="12" r="2.6"/>',
  eyeOff:'<path d="M3 3l18 18"/><path d="M10.6 6.7A9.7 9.7 0 0 1 12 6.5C18 6.5 21.5 12 21.5 12a16 16 0 0 1-3.3 3.7M6.3 7.8A16.5 16.5 0 0 0 2.5 12s3.5 5.5 9.5 5.5c1.5 0 2.8-.3 4-.8"/>',
  sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2.5 12h2M19.5 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  moon:'<path d="M20 14.5A8 8 0 0 1 9.5 4a8.2 8.2 0 1 0 10.5 10.5Z"/>',
  menu:'<path d="M4 7h16M4 12h16M4 17h16"/>',
  close:'<path d="M6 6l12 12M18 6 6 18"/>',
  question:'<path d="M9.5 9.2a2.6 2.6 0 0 1 5 .9c0 1.7-2.5 2.1-2.5 3.6"/><circle cx="12" cy="17.2" r=".75" fill="currentColor" stroke="none"/>',
  reset:'<path d="M4 12a8 8 0 1 0 2.3-5.6L4 8.5"/><path d="M4 4v4.5h4.5"/>',
  calendar:'<rect x="3.5" y="5" width="17" height="15.5" rx="2.5"/><path d="M8 3v4M16 3v4M3.5 10h17"/>',
  play:'<path d="M8 5.5 19 12 8 18.5z"/>',
  learn:'<path d="m2 9 10-5 10 5-10 5zM6 11v5q6 5 12 0v-5M22 9v7"/>',
  chevron:'<path d="m6 9 6 6 6-6"/>',
  upload:'<path d="M12 16V4m0 0-4 4m4-4 4 4M4 17v2a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-2"/>'
}
const ico=(k,cls='')=>`<svg class="ico ${cls}" viewBox="0 0 24 24" aria-hidden="true">${ICONS[k]||''}</svg>`

let ledger,b=demo(),m=b.start,personal=false,masked=false,last='',r,page,draft,busy=false,limit=60,showArchivedProjects=false
let simPreset={c:0,v:100,rate:4,n:120,when:'end',label:''}
let inlineVideo=null,dialogVideo=null
function closeVideoDialog(){
  if(dialogVideo){dialogVideo.destroy();dialogVideo=null}
  if(videoDialog){if(videoDialog.open)videoDialog.close();videoDialog.innerHTML=''}
}
function openVideoDialog(chapterId=''){
  if(!window.BudgetVideo||!videoDialog)return
  if(mobileMenu.open)mobileMenu.close()
  if(guide.open)guide.close()
  BudgetVideo.stopAll()
  if(dialogVideo){dialogVideo.destroy();dialogVideo=null}
  dialogVideo=BudgetVideo.mount(videoDialog,{inDialog:true,startChapter:chapterId,autoplay:true,onClose:closeVideoDialog})
  if(!videoDialog.open)videoDialog.showModal()
}

const realDate=()=>new Date(Date.now()-new Date().getTimezoneOffset()*60000).toISOString().slice(0,10)
const now=()=>personal?realDate():'2027-03-15'
const date=()=>month(now())===m?now():''
const money=v=>masked?'••••':new Intl.NumberFormat(b.locale,{style:'currency',currency:'EUR'}).format(v/100)
const title=k=>new Date(k+'-01T12:00').toLocaleString('fr',{month:'long',year:'numeric'})
const fmtDate=d=>Gold.valid(d)?new Date(d+'T12:00').toLocaleDateString('fr-FR',{day:'numeric',month:'long',year:'numeric'}):''
const MONTHS_SHORT=['Janv.','Févr.','Mars','Avr.','Mai','Juin','Juil.','Août','Sept.','Oct.','Nov.','Déc.']
const DAYS_SHORT=['Lu','Ma','Me','Je','Ve','Sa','Di']
const btn=(a,t,c='',extra='')=>`<button type="button" class="${c}" data-action="${esc(a)}" ${extra}>${t}</button>`
const link=(k,t=labels[k],c='')=>`<a class="${c}" href="#${k}">${t}</a>`
function field(n,l,v='',type='text',extra='required'){
  if(type==='date'){
    const isReq=/\brequired\b/.test(extra)
    const maxMatch=extra.match(/max="([^"]+)"/)
    const maxVal=maxMatch?maxMatch[1]:''
    return `<div class="date-field" data-date-field="${esc(n)}" data-req="${isReq?1:0}" data-max="${esc(maxVal)}">
      <span class="field-label">${l}</span>
      <input type="hidden" name="${esc(n)}" value="${esc(v)}">
      <button type="button" class="date-trigger${v?'':' is-empty'}" aria-expanded="false">
        <span class="date-text">${v?esc(fmtDate(v)):'Choisir une date'}</span>
        ${ico('calendar','ico-sm')}
      </button>
      <div class="cal-panel" hidden></div>
    </div>`
  }
  if(type==='file'){
    const isReq=/\brequired\b/.test(extra)
    const acceptMatch=extra.match(/accept="([^"]+)"/)
    const acceptAttr=acceptMatch?`accept="${esc(acceptMatch[1])}"`:''
    return `<div class="file-field" data-req="${isReq?1:0}">
      <span class="field-label">${l}</span>
      <input name="${esc(n)}" type="file" class="sr-file" ${acceptAttr}>
      <button type="button" class="file-trigger">
        ${ico('upload','ico-sm')}
        <span class="file-text">Choisir un fichier…</span>
      </button>
    </div>`
  }
  return `<label>${l}<input name="${n}" type="${type}" value="${esc(v)}" ${extra}></label>`
}
const amt=(n,l,v='')=>field(n,l,v,'text','required inputmode="decimal" autocomplete="off"')
const pick=(n,l,opts,v)=>`<div class="select-field" data-select-name="${esc(n)}"><span class="field-label">${l}</span><select name="${esc(n)}" class="sr-select" tabindex="-1" aria-hidden="true">${Object.entries(opts).map(([k,t])=>`<option value="${esc(k)}" ${k==v?'selected':''}>${esc(t)}</option>`).join('')}</select><button type="button" class="select-trigger" role="combobox" aria-haspopup="listbox" aria-expanded="false"><span class="select-text"></span>${ico('chevron','ico-sm select-chev')}</button><div class="select-panel" role="listbox" hidden></div></div>`
const opts=a=>Object.fromEntries(a.map(x=>[x.id,x.name]))
const allAccountsMap=()=>opts(b.accounts)
const accounts=()=>opts(b.accounts.filter(a=>!a.archived))
const activeProjects=()=>b.projects.filter(p=>!p.archived)
const cats=()=>Object.fromEntries(b.categories.map(c=>[c,c]))
const optional=(o,s='Tous')=>({'':s,...o})
const checkBox=(n,l,v=false)=>`<label class="tick"><input type="checkbox" name="${n}" ${v?'checked':''}><span>${l}</span></label>`
const row=(l,v,cls='')=>`<div class="row ${cls}"><div>${l}</div><div>${v}</div></div>`
const panel=(t,body,headExtra='')=>`<section class="panel"><div class="panel-head"><h2>${t}</h2>${headExtra}</div>${body}</section>`
const none='<p class="empty-msg">Aucune ligne pour cette période.</p>'

let toastTimer
function notify(t){
  const el=$('#status')
  el.textContent=t
  clearTimeout(toastTimer)
  toastTimer=setTimeout(()=>{if(el.textContent===t)el.textContent=''},4500)
}
function fail(e){
  const el=$('#modal [role=alert]')
  if(modal.open&&el){el.textContent=e.message;el.scrollIntoView({block:'nearest'})}
  else notify(e.message)
}
function askConfirm(heading,message,confirmLabel='Confirmer',danger=false){
  return new Promise(resolve=>{
    let settled=false
    const done=val=>{
      if(settled)return
      settled=true
      if(confirmDialog.open)confirmDialog.close()
      resolve(val)
    }
    confirmDialog.innerHTML=`<div class="dialog-head"><h2>${esc(heading)}</h2><button type="button" class="icon-btn" data-confirm="no" aria-label="Fermer">${ico('close')}</button></div><p class="confirm-copy">${esc(message)}</p><div class="actions dialog-actions"><button type="button" class="${danger?'alert-btn':'primary'}" data-confirm="yes">${esc(confirmLabel)}</button><button type="button" data-confirm="no">Annuler</button></div>`
    confirmDialog.onclick=e=>{
      const c=e.target.closest('[data-confirm]')
      if(c)done(c.dataset.confirm==='yes')
      else if(e.target===confirmDialog)done(false)
    }
    confirmDialog.oncancel=e=>{e.preventDefault();done(false)}
    confirmDialog.showModal()
    confirmDialog.querySelector('[data-confirm="yes"]')?.focus()
  })
}
function bindDatePickers(root){
  root.querySelectorAll('.date-field').forEach(wrap=>{
    const input=wrap.querySelector('input[type="hidden"]')
    const trigger=wrap.querySelector('.date-trigger')
    const panelEl=wrap.querySelector('.cal-panel')
    const isReq=wrap.dataset.req==='1'
    const maxDate=wrap.dataset.max||''
    let viewMonth=Gold.valid(input.value)?month(input.value):m

    function setVal(iso){
      input.value=iso
      const txt=trigger.querySelector('.date-text')
      txt.textContent=iso?fmtDate(iso):'Choisir une date'
      trigger.classList.toggle('is-empty',!iso)
      input.dispatchEvent(new Event('input',{bubbles:true}))
      input.dispatchEvent(new Event('change',{bubbles:true}))
    }
    function renderCal(){
      const yr=+viewMonth.slice(0,4),mo=+viewMonth.slice(5,7)-1
      const first=new Date(Date.UTC(yr,mo,1))
      const offset=(first.getUTCDay()+6)%7
      const daysInMonth=+end(viewMonth).slice(-2)
      const todayIso=now()
      let cells=''
      for(let i=0;i<offset;i++)cells+='<span class="cal-pad" aria-hidden="true"></span>'
      for(let day=1;day<=daysInMonth;day++){
        const iso=viewMonth+'-'+String(day).padStart(2,'0')
        const disabled=!!(maxDate&&iso>maxDate)
        const selected=iso===input.value
        const isToday=iso===todayIso
        cells+=`<button type="button" class="cal-day${selected?' is-selected':''}${isToday?' is-today':''}" data-pick-date="${iso}" ${disabled?'disabled':''} aria-pressed="${selected}">${day}</button>`
      }
      const todayAllowed=!maxDate||todayIso<=maxDate
      const endOfView=end(viewMonth)
      const endAllowed=!maxDate||endOfView<=maxDate
      panelEl.innerHTML=`
        <div class="cal-head">
          <button type="button" class="cal-nav" data-cal-shift="-1" aria-label="Mois précédent">${ico('prev','ico-sm')}</button>
          <span class="cal-title cap">${title(viewMonth)}</span>
          <button type="button" class="cal-nav" data-cal-shift="1" aria-label="Mois suivant">${ico('next','ico-sm')}</button>
        </div>
        <div class="cal-weekdays" aria-hidden="true">${DAYS_SHORT.map(d=>`<span>${d}</span>`).join('')}</div>
        <div class="cal-grid">${cells}</div>
        <div class="cal-foot">
          ${todayAllowed?`<button type="button" class="cal-quick" data-pick-date="${todayIso}">Aujourd’hui</button>`:''}
          ${endAllowed?`<button type="button" class="cal-quick" data-pick-date="${endOfView}">Fin du mois</button>`:''}
          ${!isReq&&input.value?'<button type="button" class="cal-quick" data-pick-date="">Effacer</button>':''}
        </div>`
    }
    trigger.onclick=()=>{
      const opening=panelEl.hidden
      root.querySelectorAll('.cal-panel').forEach(p=>{
        p.hidden=true
        p.previousElementSibling?.setAttribute('aria-expanded','false')
      })
      if(opening){
        viewMonth=Gold.valid(input.value)?month(input.value):m
        renderCal()
        panelEl.hidden=false
        trigger.setAttribute('aria-expanded','true')
        panelEl.scrollIntoView({block:'nearest'})
      }
    }
    panelEl.onclick=e=>{
      const nav=e.target.closest('[data-cal-shift]')
      if(nav){
        viewMonth=shift(viewMonth,+nav.dataset.calShift)
        renderCal()
        return
      }
      const dayBtn=e.target.closest('[data-pick-date]')
      if(dayBtn&&!dayBtn.disabled){
        setVal(dayBtn.dataset.pickDate)
        panelEl.hidden=true
        trigger.setAttribute('aria-expanded','false')
        trigger.focus()
      }
    }
  })
}
function openMonthPicker(){
  let yr=+m.slice(0,4)
  const renderMonths=()=>{
    const cur=month(now())
    modal.innerHTML=`<div class="month-picker-dialog">
      <div class="dialog-head">
        <h2 id="form-title">Choisir un mois</h2>
        <button type="button" class="icon-btn" data-action="cancel" aria-label="Fermer">${ico('close')}</button>
      </div>
      <div class="dialog-body">
        <div class="cal-head mp-head">
          <button type="button" class="cal-nav" data-mp-year="-1" aria-label="Année précédente">${ico('prev','ico-sm')}</button>
          <span class="cal-title num">${yr}</span>
          <button type="button" class="cal-nav" data-mp-year="1" aria-label="Année suivante">${ico('next','ico-sm')}</button>
        </div>
        <div class="mp-grid">
          ${MONTHS_SHORT.map((lbl,i)=>{
            const ym=`${yr}-${String(i+1).padStart(2,'0')}`
            const sel=ym===m,isNow=ym===cur
            return `<button type="button" class="mp-cell${sel?' is-selected':''}${isNow?' is-today':''}" data-mp-pick="${ym}" aria-pressed="${sel}">${lbl}</button>`
          }).join('')}
        </div>
      </div>
      <div class="actions dialog-actions">
        <button type="button" class="chip-btn" data-mp-pick="${cur}">Revenir à ${title(cur)}</button>
        ${btn('cancel','Fermer')}
      </div>
    </div>`
  }
  modal.setAttribute('aria-labelledby','form-title')
  renderMonths()
  modal.onclick=e=>{
    if(e.target===modal){modal.close();return}
    const yBtn=e.target.closest('[data-mp-year]')
    if(yBtn){yr+=+yBtn.dataset.mpYear;renderMonths();return}
    const pickBtn=e.target.closest('[data-mp-pick]')
    if(pickBtn){
      m=pickBtn.dataset.mpPick
      modal.onclick=null
      modal.close()
      render()
    }
  }
  if(!modal.open)modal.showModal()
}
function syncSelect(wrap){
  const sel=wrap?.querySelector('select')
  const trigger=wrap?.querySelector('.select-trigger')
  const txt=wrap?.querySelector('.select-text')
  const panelEl=wrap?.querySelector('.select-panel')
  if(!sel||!trigger||!txt||!panelEl)return
  const visible=[...sel.options].filter(o=>!o.hidden)
  const active=visible.find(o=>o.value===sel.value)||visible[0]
  txt.textContent=active?active.textContent:''
  const locked=visible.length<=1
  trigger.classList.toggle('is-locked',locked)
  panelEl.innerHTML=visible.map(o=>{
    const on=o.value===sel.value
    return `<button type="button" class="select-opt${on?' is-selected':''}" role="option" aria-selected="${on}" data-opt-val="${esc(o.value)}"><span>${esc(o.textContent)}</span>${on?ico('check','ico-xs select-check'):''}</button>`
  }).join('')
}
function syncSelects(root){
  root?.querySelectorAll('.select-field').forEach(syncSelect)
}
function closeOpenPopovers(except){
  document.querySelectorAll('.select-panel:not([hidden]), .cal-panel:not([hidden])').forEach(p=>{
    if(p===except)return
    p.hidden=true
    p.previousElementSibling?.setAttribute('aria-expanded','false')
  })
}
function bindCustomSelects(root){
  root?.querySelectorAll('.select-field').forEach(wrap=>{
    const sel=wrap.querySelector('select')
    const trigger=wrap.querySelector('.select-trigger')
    const panelEl=wrap.querySelector('.select-panel')
    if(!sel||!trigger||!panelEl)return
    syncSelect(wrap)
    sel.addEventListener('input',()=>syncSelect(wrap))
    sel.addEventListener('change',()=>syncSelect(wrap))
    const openPanel=()=>{
      syncSelect(wrap)
      if(trigger.classList.contains('is-locked'))return
      const opening=panelEl.hidden
      closeOpenPopovers(opening?panelEl:null)
      if(opening){
        panelEl.hidden=false
        trigger.setAttribute('aria-expanded','true')
        const cur=panelEl.querySelector('.select-opt.is-selected')||panelEl.querySelector('.select-opt')
        panelEl.scrollIntoView({block:'nearest'})
        cur?.scrollIntoView({block:'nearest'})
      }else{
        panelEl.hidden=true
        trigger.setAttribute('aria-expanded','false')
      }
    }
    const pickValue=val=>{
      const changed=sel.value!==val
      sel.value=val
      panelEl.hidden=true
      trigger.setAttribute('aria-expanded','false')
      syncSelect(wrap)
      if(changed){
        sel.dispatchEvent(new Event('input',{bubbles:true}))
        sel.dispatchEvent(new Event('change',{bubbles:true}))
      }
      syncSelects(root)
      trigger.focus()
    }
    trigger.onclick=openPanel
    trigger.onkeydown=e=>{
      if(['ArrowDown','ArrowUp','Enter',' '].includes(e.key)){
        e.preventDefault()
        if(panelEl.hidden)openPanel()
        const cur=panelEl.querySelector('.select-opt.is-selected')||panelEl.querySelector('.select-opt')
        cur?.focus()
      }else if(e.key==='Escape'&&!panelEl.hidden){
        e.preventDefault();panelEl.hidden=true;trigger.setAttribute('aria-expanded','false')
      }
    }
    panelEl.onclick=e=>{
      const opt=e.target.closest('.select-opt')
      if(opt)pickValue(opt.dataset.optVal)
    }
    panelEl.onkeydown=e=>{
      const opts=[...panelEl.querySelectorAll('.select-opt')]
      const idx=opts.indexOf(document.activeElement)
      if(e.key==='ArrowDown'){e.preventDefault();opts[Math.min(opts.length-1,idx+1)]?.focus()}
      else if(e.key==='ArrowUp'){e.preventDefault();opts[Math.max(0,idx-1)]?.focus()}
      else if(e.key==='Home'){e.preventDefault();opts[0]?.focus()}
      else if(e.key==='End'){e.preventDefault();opts.at(-1)?.focus()}
      else if(e.key==='Escape'||e.key==='Tab'){
        if(e.key==='Escape')e.preventDefault()
        panelEl.hidden=true;trigger.setAttribute('aria-expanded','false');trigger.focus()
      }
    }
  })
}
function bindFilePickers(root){
  root?.querySelectorAll('.file-field').forEach(wrap=>{
    const inp=wrap.querySelector('input[type="file"]')
    const trigger=wrap.querySelector('.file-trigger')
    const txt=wrap.querySelector('.file-text')
    if(!inp||!trigger||!txt)return
    trigger.onclick=()=>inp.click()
    inp.onchange=()=>{
      const f=inp.files?.[0]
      txt.textContent=f?`${f.name} (${Math.max(1,Math.round(f.size/1024))} Ko)`:'Choisir un fichier…'
      trigger.classList.toggle('has-file',!!f)
    }
  })
}
function form(t,html,save,label='Enregistrer'){
  modal.onclick=null
  modal.innerHTML=`<form><div class="dialog-head"><h2>${t}</h2><div class="dialog-tools">${btn('help','Aide','ghost-btn')}<button type="button" class="icon-btn" data-action="cancel" aria-label="Fermer">${ico('close')}</button></div></div><div class="dialog-body">${html}</div><p class="form-alert" role="alert"></p><div class="actions dialog-actions"><button class="primary" type="submit">${label}</button>${btn('cancel','Annuler')}</div></form>`
  $('#modal h2').id='form-title'
  modal.setAttribute('aria-labelledby','form-title')
  bindDatePickers(modal)
  bindCustomSelects(modal)
  bindFilePickers(modal)
  if(!modal.open)modal.showModal()
  modal.scrollTop=0
  $('#modal form').onsubmit=async e=>{
    e.preventDefault();if(busy)return
    for(const df of modal.querySelectorAll('.date-field[data-req="1"]')){
      const inp=df.querySelector('input[type="hidden"]')
      if(!Gold.valid(inp.value)){
        fail(Error('Choisissez une date valide.'))
        df.querySelector('.date-trigger')?.click()
        return
      }
    }
    for(const ff of modal.querySelectorAll('.file-field[data-req="1"]')){
      const inp=ff.querySelector('input[type="file"]')
      if(!inp.files?.length){
        fail(Error('Choisissez un fichier JSON à restaurer.'))
        ff.querySelector('.file-trigger')?.focus()
        return
      }
    }
    busy=true
    try{await save(Object.fromEntries(new FormData(e.target)),e.target)}catch(err){fail(err)}finally{busy=false}
  }
}
async function commit(d){
  validate(d)
  if(personal)try{await Vault.access(d);markSaved(true)}catch(e){
    draft=d
    if(!$('#modal [data-action="draft"]'))$('#modal .dialog-actions')?.insertAdjacentHTML('beforeend',btn('draft','Exporter le brouillon'))
    throw e
  }
  b=d;if(modal.open)modal.close();render();notify(personal?'Enregistré sur cet appareil':'Démo mise à jour')
}
const edit=fn=>{const d=structuredClone(b);fn(d);return commit(d)}
const free=(a,s=r)=>s.balances[a]-sum(b.projects.filter(p=>p.account===a),p=>s.saved[p.id])
const name=x=>esc(x.label||x.cat||types[x.type])
const meta=x=>esc(allAccountsMap()[x.account]||'')+(x.dest?' → '+esc(allAccountsMap()[x.dest]||''):'')
const net=x=>x.type==='refund'?-x.amount:x.amount

Vault.onExternalChange(info=>{
  if(!personal)return
  const banner=$('#sync-banner')
  banner.hidden=false
  banner.innerHTML=`<span class="banner-text">${ico('alert')} ${info.erased?'Votre budget local a été effacé dans un autre onglet.':'Votre budget a été modifié dans un autre onglet.'}</span>${btn('reload-local','Recharger','primary')}`
})

function plans(rows){
  return rows.map(x=>row(
    `<div class="row-title-line">${btn('plan:'+x.id,name(x),'link-btn')}${x.left&&month(x.date)<m?btn('report:'+x.id,'Reporter','chip-btn'):''}</div><small>${x.date} · ${meta(x)}${x.fixed?' · Fixe':' · Variable'}</small>`,
    `<b class="num">${money(x.amount)}</b><small>${x.left?(x.left!==x.amount?'Reste '+money(x.left):'Prévu'):'Soldé'}</small>${x.left?btn('paid:'+x.id,x.type==='in'?'Encaisser':x.type==='hold'?'Réserver maintenant':'Marquer comme payé','chip-btn'):''}`
  )).join('')||none
}
function chart(){
  const colors=['var(--chart-1)','var(--chart-2)','var(--chart-3)','var(--chart-4)']
  let offset=0
  const totalShares=Math.max(1,sum(r.shares,x=>x))
  const arcs=r.shares.map((v,i)=>{
    const start=offset;offset+=v/totalShares*100
    return colors[i]+' '+start+'% '+offset+'%'
  })
  const legend=groups.map((g,i)=>{
    const pct=r.base>0?Math.round(r.shares[i]/r.base*100):0
    return row(`<span class="legend-item"><i style="background:${colors[i]}"></i>${g}</span>`,`<span class="num">${money(r.shares[i])}</span><small>${r.base>0?pct+' %':'—'}</small>`)
  }).join('')
  return `<div class="chart"><div class="ring" style="background:conic-gradient(${offset?arcs.join(','):'var(--line) 100%'})"><div class="ring-hole"><span class="ring-label">Revenus</span><b class="num">${money(r.base)}</b></div></div><div class="chart-legend">${legend}</div></div>`
}
// Lignes 28–47 et 240–242 du classeur. La trésorerie est présentée séparément.
function resourcesPanel(){
  const personalSource=b.accounts.some(a=>!a.archived&&month(a.date)===m&&a.initial>0)
  const rows=r.incomes.map(x=>row(
    btn((x.plan?'plan:':'op:')+x.id,name(x),'link-btn')+
    '<small>'+meta(x)+(x.included?' · Inclus dans le solde de départ':'')+'</small>',
    money(x.amount)+'<small>'+(x.left?money(x.left)+' à recevoir':'Reçu')+'</small>'
  )).join('')
  const releases=r.actual.filter(o=>o.type==='release')
  return `<div class="resource-actions">
    ${btn('received','Revenu reçu',r.base?'':'primary')}
    ${btn('income','Revenu attendu')}
    ${personalSource?btn('opening','Déjà dans mon solde'):''}
  </div>
  <details class="funds-detail">
    <summary>Ressources du mois · ${money(r.resources)}</summary>
    ${rows||'<p class="helper-copy">Indiquez un revenu pour le répartir. Vous pouvez aussi suivre vos dépenses à partir du solde seul.</p>'}
    ${row('Base de répartition',money(r.base))}
    ${row('Revenus reçus ce mois-ci',money(r.received))}
    ${row('Réserves libérées',money(r.released))}
    ${releases.map(x=>row(btn('op:'+x.id,name(x),'link-btn'),money(x.amount))).join('')}
    <small>Les réserves libérées complètent les ressources. Seuls les revenus servent au calcul des pourcentages.</small>
    ${link('projets','Gérer mes réserves '+ico('arrow','ico-xs'),'inline-link')}
  </details>`
}
function comparison(){
  const actions=[
    ['project','Créer un objectif'],['credit','Prévoir une mensualité'],
    ['provision','Créer une provision'],['bill','Prévoir une dépense']
  ]
  return r.breakdown.map((item,i)=>{
    const {share,remaining,committed,realized,planned,outstanding}=item
    const ratio=share>0?Math.max(0,Math.min(100,Math.round(committed/share*100))):0
    const status=remaining<0?'Dépassement de '+money(-remaining)
      :share===0?'Aucun montant attribué'
      :remaining===0?'Enveloppe utilisée'
      :i===0?money(remaining)+' à épargner':i===2?money(remaining)+' à réserver':money(remaining)+' restants'
    return `<details class="envelope ${remaining<0?'over-limit':''}">
      <summary>
        <span class="env-name"><i class="plan-dot dot-${i}"></i>${esc(item.label)}</span>
        <span class="env-amount num">${money(share)}</span>
        <span class="env-status">${status}</span>
        <span class="meter" aria-hidden="true"><span style="width:${ratio}%"></span></span>
      </summary>
      <div class="env-detail">
        ${row('Prévu ce mois-ci',money(planned))}
        ${row('Réalisé',money(realized))}
        ${row('Encore prévu, impayés compris',money(outstanding))}
        ${row('Total engagé',money(committed))}
        ${i===3?row('Charges fixes',money(r.fixed))+row('Charges variables',money(r.variable)):''}
        ${item.pending.length?'<h3>À venir</h3>'+plans(item.pending):''}
        ${item.movements.length?'<h3>Réalisé</h3>'+transactions(item.movements):''}
        <div class="actions">${btn(...actions[i])}${i===0||i===2?link('projets','Mettre de côté','btn-link'):''}</div>
      </div>
    </details>`
  }).join('')
}
function planBoard(){
  const assigned=r.hasPlan
  const difference=r.rest<0?'Réparti en trop':'Reste à répartir'
  const warning=r.over.map(g=>esc(g.label)+' · '+money(-g.remaining)+' en trop')
  if(r.rest<0)warning.unshift('Vous avez attribué '+money(-r.rest)+' de plus que vos revenus.')
  const prompt=!r.base&&!assigned?'Commencez par un revenu reçu ou attendu. Si cet argent est déjà dans votre solde de départ, identifiez-le sans l’ajouter deux fois.'
    :!assigned?'Choisissez un montant ou un pourcentage pour chacun des quatre postes. Vous pouvez laisser un poste à zéro.'
    :r.rest>0?'Il reste une partie de vos revenus à attribuer.':warning.length?'Ajustez les montants ou les dépenses prévues.':'Ouvrez un poste pour vérifier ses prévisions et ses paiements.'
  return `<section class="panel plan-board" aria-label="Plan du mois">
    <div class="plan-main">
      <div class="plan-income">
        <h2>Mes revenus</h2>
        <div class="base-amount num">${money(r.base)}</div>
        ${resourcesPanel()}
        ${assigned?`<div class="daily-room">
          <span>${r.breakdown[3].remaining<0?'Dépenses courantes en trop':'Reste pour le quotidien'}</span>
          <b class="num">${money(Math.abs(r.breakdown[3].remaining))}</b>
          <small>${money(r.shares[3])} attribués − ${money(r.breakdown[3].committed)} engagés</small>
        </div>`:''}
      </div>
      <div class="plan-dispatch">
        <div class="dispatch-head">
          <h2>Ma répartition</h2>
          <span class="num">${difference} · ${money(Math.abs(r.rest))}</span>
        </div>
        <p class="helper-copy">${prompt}</p>
        ${warning.length?`<div class="budget-warning" role="status">${warning.map(w=>'<div>'+w+'</div>').join('')}</div>`:''}
        ${assigned?comparison():`<div class="empty-plan">${groups.map((g,i)=>`<span><i class="plan-dot dot-${i}"></i>${g}</span>`).join('')}</div>`}
        ${btn('split',assigned?'Modifier la répartition':'Répartir mes revenus',r.base||assigned?'primary':'')}
      </div>
    </div>
    <div class="plan-balance">
      <div><b>Balance du budget</b><small>Ressources ${money(r.resources)} − ${assigned?'enveloppes':'engagements'} ${money(assigned?r.allocated:r.committed)}</small></div>
      <b class="num">${money(r.balance)}</b>
    </div>
  </section>`
}
// Le premier essai reste en mémoire. Aucun accès au budget personnel depuis la démo.
const scenarios={
  student:{name:'Étudiant',purchase:'Repas',amount:800,cat:'Repas',description:'Vous avez payé 320 € pour la chambre. Il reste 30 € à payer pour le bus.'},
  solo:{name:'Solo',purchase:'Courses',amount:4500,cat:'Courses',description:'Loyer payé · 750 €. Électricité à venir · 85 €.'},
  family:{name:'Famille',purchase:'Courses',amount:4250,cat:'Courses',description:'Le loyer de 900 € est payé. Le crédit de 300 € a sa propre enveloppe.'}
}
let previewProfile='student',demoProfile='family',trial=Gold.example('student')
const trialMoney=v=>new Intl.NumberFormat('fr-FR',{style:'currency',currency:'EUR',minimumFractionDigits:v%100?2:0}).format(v/100)
const trialReport=d=>report(d,d.start,'2027-03-15')
function adjustSavings(d,diff){
  const {shares}=trialReport(d)
  if(shares[0]+diff<0||shares[3]-diff<0)return
  const values=d.plans[d.start].values
  values[0]=[shares[0]+diff,'€']
  values[3]=[shares[3]-diff,'€']
}
function samplePurchase(profile,amount){
  const item=scenarios[profile]
  return {id:'sample',date:'2027-03-15',account:'a',type:'out',amount,cat:item.cat,g:3,label:item.purchase}
}
function trialAllocation(s){
  return `<div class="alloc-strip" aria-hidden="true">${s.shares.map((v,i)=>`<i class="dot-${i}" style="width:${100*v/s.base}%"></i>`).join('')}</div>
    <div class="trial-lines">${groups.map((g,i)=>`<div><span><i class="plan-dot dot-${i}"></i>${g}</span><b>${trialMoney(s.shares[i])}</b></div>`).join('')}</div>`
}
function personalButtonLabel(){
  return personal?'Revenir à mon budget':hasSavedBudget()?'Reprendre mon budget':'Créer mon budget'
}
// Le parcours ne possède que sa copie fictive. L'application la récupère uniquement
// si la personne décide de poursuivre en mode démo.
const BudgetTour=(()=>{
  const dialog=document.querySelector('#discovery')
  const find=s=>dialog.querySelector(s)
  const fmt=v=>trialMoney(v)
  const control=(key,label,cls='',attrs='')=>
    `<button type="button" class="${cls}" data-tour="${key}" ${attrs}>${label}</button>`
  const closeButton=()=>control('close',ico('close'),'icon-btn','aria-label="Fermer"')
  const summary=(label,v)=>`<div class="tour-total"><span>${label}</span><strong class="num">${fmt(v)}</strong></div>`

  function stopIntro(){
    const video=find('video')
    if(video){
      video.onerror=null
      video.pause()
      video.removeAttribute('src')
      video.load()
    }
  }
  function close(){
    stopIntro()
    dialog.onclick=dialog.oninput=dialog.onsubmit=null
    dialog.close()
    dialog.replaceChildren()
  }
  dialog.oncancel=e=>{e.preventDefault();close()}

  const INTRO_STORY={
    fr:{
      title:'Le mois de Nathan',
      src:'assets/video/intro-etudiant.mp4',
      poster:'assets/video/intro-etudiant.jpg',
      vtt:'assets/video/intro-etudiant-fr.vtt',
      vttLabel:'Français',
      aria:'Le budget étudiant de Nathan en 30 secondes, narration en français',
      langLabel:'Langue de la vidéo',
      subToggle:'Sous-titres',
      readLabel:'Lire l’exemple en texte',
      practice:'Essayer avec Nathan ',
      full:'Guide complet · 3 min 38',
      cues:[
        [0.15,4.85,'Nathan est étudiant. Ce mois-ci, il reçoit une bourse de 700 €.'],
        [5.30,9.79,'Il garde 70 € pour son épargne, et autant pour les imprévus.'],
        [11.15,15.67,'Une fois son loyer payé, il voit 380 € sur son compte.'],
        [16.10,22.67,'Mais il faut encore payer le bus. Avec ce qu’il a mis de côté, il reste 210 € pour le quotidien.'],
        [23.15,28.93,'Après un repas à 8 €, il lui reste 202 €. À vous de jouer !']
      ],
      transcript:[
        'Nathan reçoit une bourse de 700 €. Il prévoit 70 € d’épargne, 0 € pour les dettes et 70 € pour les imprévus. Il destine les 560 € restants aux dépenses courantes.',
        'Après le loyer de 320 €, il voit 380 € sur son compte. En tenant compte du bus à payer (30 €), de son épargne et des imprévus, il peut encore dépenser 210 €. Un repas de 8 € ramène ce montant à 202 €.'
      ]
    },
    en:{
      title:'Nathan’s month',
      src:'assets/video/intro-etudiant-en.mp4',
      poster:'assets/video/intro-etudiant-en.jpg',
      vtt:'assets/video/intro-etudiant-en.vtt',
      vttLabel:'English',
      aria:'Nathan’s student budget in 30 seconds, narrated in English',
      langLabel:'Video language',
      subToggle:'Subtitles',
      readLabel:'Read the example as text',
      practice:'Try with Nathan ',
      full:'Full guide · 3m 38s',
      cues:[
        [0.15,4.90,'Nathan is a student. This month, he gets a 700 € grant.'],
        [5.30,10.75,'He sets aside 70 € for savings, and another 70 € for emergencies.'],
        [11.15,15.75,'Once his rent is paid, he sees 380 € in his account.'],
        [16.10,22.75,'But the bus pass is still due. With what he set aside, 210 € remain for daily life.'],
        [23.15,29.80,'After an 8 € meal, 202 € are left. Your turn to try!']
      ],
      transcript:[
        'Nathan receives a 700 € grant. He allocates 70 € to savings, 0 € to debts, and 70 € for emergencies, leaving 560 € for daily expenses.',
        'After paying 320 € in rent, he sees 380 € in his account. Counting the 30 € bus pass still due, plus his savings and emergency envelopes, 210 € remain for daily life. An 8 € meal brings it to 202 €.'
      ]
    },
    nl:{
      title:'Nathans maand',
      src:'assets/video/intro-etudiant-nl.mp4',
      poster:'assets/video/intro-etudiant-nl.jpg',
      vtt:'assets/video/intro-etudiant-nl.vtt',
      vttLabel:'Nederlands',
      aria:'Het studentenbudget van Nathan in 30 seconden, ingesproken in het Nederlands',
      langLabel:'Videotaal',
      subToggle:'Ondertitels',
      readLabel:'Lees het voorbeeld als tekst',
      practice:'Probeer met Nathan ',
      full:'Volledige gids · 3m 38s',
      cues:[
        [0.15,4.90,'Nathan is student. Deze maand krijgt hij een beurs van 700 €.'],
        [5.30,10.75,'Hij zet 70 € opzij om te sparen, en evenveel voor onvoorziene kosten.'],
        [11.15,15.75,'Zodra zijn huur betaald is, ziet hij 380 € op zijn rekening.'],
        [16.10,22.75,'Maar de bus moet nog betaald worden. Na wat hij opzijzette, blijft er 210 € over voor elke dag.'],
        [23.15,29.80,'Na een maaltijd van 8 € blijft er 202 € over. Nu is het aan jou!']
      ],
      transcript:[
        'Nathan ontvangt een studiebeurs van 700 €. Hij voorziet 70 € om te sparen, 0 € voor schulden en 70 € voor onvoorzien. De overige 560 € gaan naar dagelijkse uitgaven.',
        'Na de huur van 320 € ziet hij 380 € op zijn rekening. Rekening houdend met de bus (30 €), zijn spaardoel en onvoorzien blijft er 210 € over voor elke dag. Na een maaltijd van 8 € blijft er 202 € over.'
      ]
    }
  }

  function intro(initialLang){
    let lang=(initialLang&&Object.hasOwn(INTRO_STORY,initialLang))?initialLang:(window.BudgetVideo?.getLang?.()||'fr')
    if(!Object.hasOwn(INTRO_STORY,lang))lang='fr'
    let showSubs=true
    const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches

    function renderIntro(seekSec=0,autoPlay=!reduced){
      const S=INTRO_STORY[lang]
      dialog.className='short-story'
      dialog.innerHTML=`
        <div class="dialog-head"><h2 id="discovery-title">${esc(S.title)}</h2>${closeButton()}</div>
        <div class="dialog-body">
          <div class="intro-lang-bar">
            <div class="bv-seg" role="group" aria-label="${esc(S.langLabel)}">
              ${['fr','en','nl'].map(k=>control('lang:'+k,k.toUpperCase(),'bv-seg-btn','aria-pressed="'+(k===lang)+'"')).join('')}
            </div>
            ${control('subs',S.subToggle+' · '+(showSubs?'ON':'OFF'),'chip-btn','aria-pressed="'+showSubs+'"')}
          </div>
          <video playsinline controls aria-label="${esc(S.aria)}"
            src="${S.src}" poster="${S.poster}">
            <track kind="captions" srclang="${lang}" label="${esc(S.vttLabel)}" src="${S.vtt}">
          </video>
          <div class="intro-caption${showSubs?'':' is-hidden'}" role="region" aria-label="${esc(S.subToggle)}">
            <p class="intro-caption-text">${esc(S.cues[0][2])}</p>
          </div>
          <details class="tour-text"><summary>${esc(S.readLabel)}</summary>
            ${S.transcript.map(p=>`<p>${esc(p)}</p>`).join('')}
          </details>
        </div>
        <div class="dialog-actions">
          ${control('practice',esc(S.practice)+ico('arrow','ico-sm'),'primary')}
          ${control('full',ico('play','ico-sm')+esc(S.full),'btn-video')}
        </div>`
      if(!dialog.open)dialog.showModal()
      const video=find('video')
      const capEl=find('.intro-caption-text')
      const syncCue=()=>{
        if(!capEl)return
        const t=video.currentTime
        const hit=S.cues.find(c=>t>=c[0]&&t<=c[1])
        capEl.textContent=hit?hit[2]:(t<0.15?S.cues[0][2]:'…')
      }
      video.addEventListener('timeupdate',syncCue)
      video.addEventListener('seeked',syncCue)
      video.onerror=()=>{find('details').open=true;video.hidden=true;const cap=find('.intro-caption');if(cap)cap.hidden=true}
      const startPlayback=()=>{
        if(seekSec>0&&seekSec<(video.duration||29.5))try{video.currentTime=seekSec}catch{}
        syncCue()
        if(autoPlay)video.play().catch(()=>{})
      }
      if(seekSec>0)video.addEventListener('loadedmetadata',startPlayback,{once:true})
      else startPlayback()
    }
    renderIntro(0,!reduced)
    return {
      switchLang(next){
        if(!Object.hasOwn(INTRO_STORY,next)||next===lang)return
        const v=find('video')
        const pos=v?v.currentTime:0
        const wasPlaying=v?!v.paused:!reduced
        stopIntro()
        lang=next
        window.BudgetVideo?.setLang?.(next)
        renderIntro(pos,wasPlaying)
      },
      toggleSubs(){
        showSubs=!showSubs
        const cap=find('.intro-caption')
        const btnEl=find('[data-tour="subs"]')
        if(cap)cap.classList.toggle('is-hidden',!showSubs)
        if(btnEl){
          btnEl.setAttribute('aria-pressed',String(showSubs))
          btnEl.textContent=INTRO_STORY[lang].subToggle+' · '+(showSubs?'ON':'OFF')
        }
      }
    }
  }

  function open(mode,initial,callbacks){
    let profile,model,step,confirmed,amount,introCtrl=null
    function start(key){
      profile=key
      model=Gold.example(key)
      amount=scenarios[key].amount
      step=1
      confirmed=0
      draw()
    }

    // Dans chaque exemple, le logement est payé et la seconde échéance reste prévue.
    // Filtrer ensemble la prévision et son règlement évite tout double comptage.
    function charges(){
      return model.ops.filter(o=>o.plan&&o.type==='out')
    }
    function withPurchase(v){
      return {...model,ops:[...model.ops,samplePurchase(profile,v)]}
    }
    function purchaseEffect(v){
      const after=trialReport(withPurchase(v)).breakdown[3].remaining
      return summary(after<0?'Dépassement après l’achat':'Après l’achat',Math.abs(after))
    }
    function draw(focusKey){
      const scenario=scenarios[profile]
      const s=trialReport(model)
      const everyday=s.breakdown[3]
      const student=profile==='student'
      const income=student?'Bourse':'Salaire'
      let title,body,next,tip=''
      if(step===1){
        title='Enregistrez un revenu'
        body=`<div class="scenarios" role="group" aria-label="Choisir un profil fictif">
          ${Object.entries(scenarios).map(([k,item])=>control(k,item.name,'','aria-pressed="'+(k===profile)+'"')).join('')}
        </div>
        <p>${student?'La bourse de Nathan vient d’arriver sur son compte étudiant.':'Le salaire vient d’arriver sur le compte courant.'} C’est le revenu à répartir ce mois-ci.</p>
          <div class="tour-focus">${summary(income+' reçu'+(student?'e':''),s.received)}</div>`
        tip='Exemple fictif. Vous pouvez quitter cet essai à tout moment. Votre budget personnel reste intact.'
        next='Enregistrer les '+fmt(s.received)
      }else if(step===2){
        title='Répartissez les '+fmt(s.base)
        body=`<p>Essayez les boutons − et +. Chaque tranche de 10 € ajoutée à l’épargne réduit d’autant le budget du quotidien.</p>
          <div class="rebalance tour-focus"><span>Épargne</span>
            ${control('less','−','icon-btn','aria-label="Réduire l’épargne de 10 €"'+(s.shares[0]<1000?' disabled':''))}
            <b class="num">${fmt(s.shares[0])}</b>
            ${control('more','+','icon-btn','aria-label="Augmenter l’épargne de 10 €"'+(s.shares[3]<1000?' disabled':''))}
          </div>${trialAllocation(s)}`
        tip='Dans « Mon mois », le bouton « Modifier la répartition » permet aussi de choisir des pourcentages. Répartir vos revenus ne déplace pas l’argent de vos comptes.'
        next='Valider la répartition'
      }else if(step===3){
        title='Prévoyez les dépenses'
        const bills=charges()
        const pending=bills.slice(confirmed).map(o=>o.id)
        const snapshot=trialReport({...model,ops:model.ops.filter(o=>!pending.includes(o.link||o.id))})
        const remaining=snapshot.breakdown[3].remaining
        body=`<p>Le loyer est déjà payé. La prochaine facture reste à régler. Ajoutez les deux au budget.</p>
          <div class="tour-bills">${bills.map((o,i)=>{
            const label=o.label||o.cat
            const state=i<confirmed?(i===0?'Payé':'Prévu'):(i===0?'Noter le paiement':'Prévoir')
            return control('bill',`<span>${label}<small>${state}</small></span><b>${fmt(o.amount)}</b>${ico(i<confirmed?'check':'plus','ico-sm')}`,
              i===confirmed?'tour-focus':i<confirmed?'is-done':'',i!==confirmed?'disabled':'')
          }).join('')}</div>
          ${row('Sur les comptes',fmt(snapshot.total))}
          ${summary(remaining<0?'Dépassement':'Reste pour le quotidien',Math.abs(remaining))}`
        tip=profile==='family'?'Le crédit a sa propre enveloppe. Il ne réduit pas une deuxième fois le budget du quotidien.':
          'Regardez les deux montants. Prévoir une facture réduit le budget du quotidien. Le solde du compte change au paiement.'
        next='Passer à l’achat'
      }else if(step===4){
        title='Notez un achat'
        body=`<p>${student?'Nathan paie son repas de midi.':'Vous venez de faire les courses.'} Essayez un autre montant pour voir son effet avant de valider.</p>
          ${summary(everyday.remaining<0?'Dépassement avant l’achat':'Avant l’achat',Math.abs(everyday.remaining))}
          <div class="tour-purchase">${amt('purchase',scenario.purchase+' (€)',String(amount/100).replace('.',','))}</div>
          <div id="tour-effect" aria-live="polite">${purchaseEffect(amount)}</div>`
        next='Enregistrer cet achat'
      }else{
        const after=trialReport(withPurchase(amount))
        const day=after.breakdown[3]
        title=day.remaining<0?'Le budget est dépassé':'Votre mois en un coup d’œil'
        body=`<div class="tour-focus">${summary(day.remaining<0?'Dépassement du quotidien':'Reste pour le quotidien',Math.abs(day.remaining))}</div>
          <div class="tour-calc">
            ${row('Dépenses courantes prévues',fmt(day.share))}
            ${row('Déjà payé, achat inclus','− '+fmt(day.realized))}
            ${day.outstanding?row('Encore à payer','− '+fmt(day.outstanding)):''}
          </div>
          <p>Les comptes affichent <strong>${fmt(after.total)}</strong>. Après les échéances prévues, le solde estimé sera de <strong>${fmt(after.forecast)}</strong>.</p>
          <p>${day.remaining<0?'Revenez en arrière pour ajuster l’achat ou la répartition.':'Votre budget du quotidien tient aussi compte de la part prévue pour l’épargne et les imprévus.'}</p>
          <div class="tour-options">${control('explore','Explorer ce budget '+ico('arrow','ico-sm'),'btn-video')}${control('restart',ico('reset','ico-sm')+'Recommencer','ghost-btn')}</div>`
        next=personalButtonLabel()
      }
      const blocked=step===3&&confirmed<charges().length
      dialog.className='tour-dialog'
      dialog.innerHTML=`<div class="dialog-head">
          <div><small>Exemple ${scenario.name.toLowerCase()} · Étape ${step} sur 5</small>
          <h2 tabindex="-1" id="discovery-title">${title}</h2></div>${closeButton()}
        </div>
        <div class="tour-track" aria-hidden="true">${[1,2,3,4,5].map(i=>'<i class="'+(i<=step?'filled':'')+'"></i>').join('')}</div>
        <form><div class="dialog-body">${body}${tip?'<p class="tour-tip">'+tip+'</p>':''}</div>
          <div class="dialog-actions">
            ${step>1?control('back',ico('back','ico-sm'),'icon-btn','aria-label="Étape précédente"'):''}
            <button type="submit" class="primary" ${blocked?'disabled':''}>${next}</button>
          </div>
        </form>`
      if(!dialog.open)dialog.showModal()
      const target=focusKey&&find('[data-tour="'+focusKey+'"]:not(:disabled)')
      ;(target||find('#discovery-title')).focus({preventScroll:true})
      if(focusKey)target?.scrollIntoView({block:'nearest'})
    }
    dialog.onclick=e=>{
      const key=e.target.closest('[data-tour]')?.dataset.tour
      if(e.target===dialog||key==='close')return close()
      if(!key)return
      if(key==='practice'){stopIntro();start('student')}
      else if(key==='full'){close();openVideoDialog()}
      else if(key==='subs'){introCtrl?.toggleSubs()}
      else if(key.startsWith('lang:')){introCtrl?.switchLang(key.slice(5))}
      else if(key==='restart')start(profile)
      else if(Object.hasOwn(scenarios,key)){start(key);find('[data-tour="'+key+'"]').focus()}
      else if(key==='back'){step--;draw()}
      else if(key==='less'||key==='more'){
        adjustSavings(model,key==='more'?1000:-1000)
        draw(key)
      }else if(key==='bill'&&confirmed<charges().length){
        confirmed++
        draw('bill')
        if(confirmed===charges().length)find('[type="submit"]').focus()
      }else if(key==='explore'){
        const result=Gold.validate(withPurchase(amount))
        close()
        callbacks.explore(profile,result)
      }
    }
    function readPurchase(){
      const v=cents(find('input').value)
      check(v>0,'Entrez un montant supérieur à zéro.')
      return v
    }
    dialog.oninput=()=>{
      if(step!==4)return
      try{
        find('#tour-effect').innerHTML=purchaseEffect(readPurchase())
        find('[type="submit"]').disabled=false
      }catch(err){
        find('#tour-effect').textContent=err.message
        find('[type="submit"]').disabled=true
      }
    }
    dialog.onsubmit=e=>{
      e.preventDefault()
      if(step===3&&confirmed<charges().length)return
      if(step===4)amount=readPurchase()
      if(step===5){close();callbacks.personal();return}
      step++
      draw()
    }
    if(mode==='intro')introCtrl=intro()
    else start(initial)
  }
  return {open,close}
})()

function exampleCard(){
  const profile=scenarios[previewProfile]
  const seen=trial.ops.find(o=>o.id==='sample')
  const s=trialReport(trial)
  const fmt=trialMoney
  const cost=fmt(seen?.amount??profile.amount)
  const everyday=s.breakdown[3]
  return `<div class="try-head">
      <h2>Un mois, quatre postes</h2>
      <span class="try-badge">Exemple fictif</span>
    </div>
    <div class="scenarios" role="group" aria-label="Choisir un exemple de budget">
      ${Object.entries(scenarios).map(([k,v])=>btn('scenario:'+k,v.name,'','aria-pressed="'+(k===previewProfile)+'"')).join('')}
    </div>
    <div class="example-revenue">Revenus du mois <b class="num">${fmt(s.base)}</b></div>
    ${trialAllocation(s)}
    <div class="rebalance">
      <span>Objectif d’épargne</span>
      ${btn('adjust:less','−','icon-btn','aria-label="Transférer 10 € de l’épargne aux dépenses courantes"'+(s.shares[0]<1000?' disabled':''))}
      <b class="num">${fmt(s.shares[0])}</b>
      ${btn('adjust:more','+','icon-btn','aria-label="Transférer 10 € des dépenses courantes à l’épargne"'+(s.shares[3]<1000?' disabled':''))}
    </div>
    <p class="story">${profile.description}${seen?' '+profile.purchase+' · '+cost+'.':''}</p>
    <div class="trial-total">
      <span>${everyday.remaining<0?'Dépenses en trop':'Reste pour le quotidien'}</span>
      <strong class="num">${fmt(Math.abs(everyday.remaining))}</strong>
    </div>
    ${btn('trial',seen?ico('reset','ico-sm')+'Annuler cet achat':ico('plus','ico-sm')+(profile.purchase==='Repas'?'Ajouter le repas':'Ajouter les courses')+' · '+cost,seen?'trial-undo':'trial-cta')}
    ${btn('explore','Explorer ce budget '+ico('arrow','ico-sm'),'trial-more')}`
}
function welcome(){
  const dark=BudgetTheme.get()==='dark'
  const brand=$('.sidebar .brand').innerHTML
  $('header.topbar').innerHTML=`<div class="brand">${brand}</div><div class="top-right">
    <a class="return-home" href="./index.html#projets" aria-label="Retour au portfolio">${ico('back','ico-sm')}<span>Portfolio</span></a>
    ${btn('help:0','Aide','ghost-btn')}
    ${btn('theme',ico(dark?'sun':'moon'),'icon-btn','aria-label="Passer au thème '+(dark?'clair':'sombre')+'"')}</div>`
  main.innerHTML=`<div class="first-look">
    <div class="intro">
      <h1>Où va votre argent <em>chaque mois ?</em></h1>
      <p>Répartissez vos revenus entre quatre postes. Une fois vos factures et vos projets pris en compte, voyez combien vous pouvez dépenser au quotidien.</p>
      <div class="intro-cta">
        <div class="intro-cta-row">
          ${btn('switch',personalButtonLabel(),'primary')}
          ${btn('tour',ico('learn')+'Essayer avec un exemple guidé','tour-link')}
        </div>
        <div class="video-choices" role="group" aria-label="Vidéos">
          ${btn('intro',ico('play')+'<span>Comprendre en 30 s<small>Le mois de Nathan · FR, EN, NL</small></span>','btn-video')}
          ${btn('video',ico('play')+'<span>Guide complet<small>3 min 38 · FR, EN, NL</small></span>','btn-video')}
        </div>
        <small>Gratuit, sans inscription. Vos données restent dans ce navigateur.</small>
      </div>
      <div class="budget-dedication">
        <strong>Au Pasteur Christian Saboukoulou</strong>
        <p>Merci pour votre classeur Excel <cite>Budget Gold</cite>, qui m’a donné l’idée de cette application.</p>
      </div>
    </div>
    <section class="try-card" aria-label="Exemple interactif">${exampleCard()}</section>
    <div class="sr-budget" id="trial-feedback" role="status"></div>
  </div>
  <footer class="app-footer">${btn('video','Guide complet · 3 min 38 · FR, EN, NL','footer-btn')}<span aria-hidden="true">·</span>${link('methode','Comprendre les calculs')}<span aria-hidden="true">·</span><a href="./index.html#projets">Retour au portfolio</a></footer>`
}
// Cet indicateur de navigation ne contient ni montant ni identifiant de compte.
function hasSavedBudget(){
  try{return localStorage.getItem('bm_budget_exists')==='yes'}catch{return false}
}
function markSaved(available){
  try{
    if(available)localStorage.setItem('bm_budget_exists','yes')
    else localStorage.removeItem('bm_budget_exists')
  }catch{}
}
function personalHome(d,firstMonth=false){
  b=d;personal=true;last='';masked=false
  $('#sync-banner').hidden=true
  m=!firstMonth&&b.start<month(realDate())?month(realDate()):b.start
  modal.close();location.hash='accueil';render()
}
// Le solde initial est une photographie, pas un revenu. Seule la part désignée
// par l'utilisateur entre dans le budget, sans nouveau mouvement bancaire.
function includedIncome(d,account,amount,cat){
  check(amount>0&&amount<=account.initial,'Indiquez une part positive du solde de départ.')
  d.ops.push({id:id(),date:account.date,account:account.id,type:'in',amount,cat,
    label:cat==='Autre'?'Revenu du mois':cat,g:3,included:true})
}
function openingForm(x){
  const list=b.accounts.filter(a=>month(a.date)===m&&a.initial>0&&(!a.archived||a.id===x?.account))
  check(list.length,'Choisissez le mois d’ouverture du compte.')
  form('Revenu déjà reçu',
    '<p class="prose">Quelle part du solde de départ correspond à un revenu de ce mois ? Cette somme entre dans la répartition sans augmenter le solde.</p>'+
    pick('account','Compte',Object.fromEntries(list.map(a=>[a.id,a.name+' · '+money(a.initial)])),x?.account)+
    amt('amount','Montant déjà inclus (€)',x?x.amount/100:'')+
    pick('cat','Catégorie',cats(),x?.cat||'Salaire')+
    (x?btn('delete:'+x.id,'Retirer du budget','alert-btn'):''),
    f=>edit(d=>{
      if(x)remove(d,x)
      includedIncome(d,list.find(a=>a.id===f.account),cents(f.amount),f.cat)
    }))
}

const CATEGORY_PRESETS={
  general:{
    label:'Polyvalent · toutes les situations',
    cats:['Salaire','Bourse','Aide familiale','Job étudiant','Logement','Courses','Transport','Études','Repas','Crédit','Loisirs','Santé','Don','Autre']
  },
  student:{
    label:'Étudiant · bourse, études, repas',
    cats:['Bourse','Aide familiale','Job étudiant','Logement','Études','Repas','Courses','Transport','Loisirs','Santé','Autre']
  },
  solo:{
    label:'Solo · salarié ou indépendant',
    cats:['Salaire','Revenus annexes','Logement','Énergie & Internet','Courses','Transport','Crédit','Loisirs','Santé','Don','Autre']
  },
  family:{
    label:'Famille · foyer, enfants, factures',
    cats:['Salaire','Allocations familiales','Logement','Factures & Énergie','Courses','Enfants & École','Transport','Crédit','Santé','Loisirs','Don','Autre']
  }
}
function checklistDismissed(){
  try{return localStorage.getItem('bm_checklist_done')==='yes'}catch{return false}
}
function setChecklistDismissed(done){
  try{
    if(done)localStorage.setItem('bm_checklist_done','yes')
    else localStorage.removeItem('bm_checklist_done')
  }catch{}
}
function helpVideoChapter(){
  if(modal.open){
    const heading=norm($('#modal #form-title')?.textContent||'')
    if(/repartir|dons/.test(heading))return 'envelopes'
    if(/achat|depense/.test(heading))return 'purchase'
    if(/paiement|prevision|facture|mensualite|reliquat|copier/.test(heading))return 'budget'
    if(/modifier/.test(heading))return 'operations'
    if(/projet|provision/.test(heading))return 'projects'
    if(/compte|categories|sauvegarde|remplacer/.test(heading))return 'accounts_settings'
    if(/premier budget|reprendre/.test(heading))return 'start'
  }
  const map={
    decouvrir:'discover',
    accueil:'overview',
    budget:'budget',
    annee:'budget',
    operations:'operations',
    projets:'projects',
    simulateur:'projects',
    comptes:'accounts_settings',
    reglages:'accounts_settings'
  }
  return map[page]||''
}
function starterChecklist(){
  if(!personal||m<month(now())||checklistDismissed())return ''
  const hasIncome=r.base>0
  const hasSplit=r.hasPlan
  const hasOut=b.ops.some(o=>['out','pay'].includes(o.type))
  if(hasIncome&&hasSplit&&hasOut)return ''
  const doneCount=[hasIncome,hasSplit,hasOut].filter(Boolean).length
  const stepRow=(done,titleTxt,hintTxt,act,actLabel)=>`<li class="starter-item${done?' is-done':''}">
    <span class="starter-mark" aria-hidden="true">${done?ico('check','ico-xs'):''}</span>
    <div class="starter-text">
      <strong>${titleTxt}</strong>
      <small>${hintTxt}</small>
    </div>
    ${done?'<span class="starter-badge">Fait</span>':btn(act,actLabel,'chip-btn')}
  </li>`
  return `<section class="panel starter-checklist" aria-label="Démarrage rapide">
    <div class="panel-head">
      <div>
        <h2>Vos 3 premières minutes</h2>
        <p class="starter-sub">${doneCount} étape${doneCount>1?'s':''} sur 3 complétée${doneCount>1?'s':''} · cette aide disparaît automatiquement ensuite.</p>
      </div>
      ${btn('dismiss-checklist','Masquer','ghost-btn')}
    </div>
    <ol class="starter-list">
      ${stepRow(hasIncome,'Indiquer un revenu du mois','Salaire, bourse ou part déjà sur votre compte.','received','Ajouter un revenu')}
      ${stepRow(hasSplit,'Répartir en 4 enveloppes','Attribuez un rôle à chaque euro avant de dépenser.','split','Répartir')}
      ${stepRow(hasOut,'Noter un achat ou prévoir une facture','Suivez aussitôt ce qu’il reste pour le quotidien.','expense','Noter un achat')}
    </ol>
  </section>`
}

async function startPersonal(){
  let data
  try{data=await Vault.access()}catch{
    throw Error('Stockage local indisponible. Autorisez les données du site dans votre navigateur ou essayez la démo.')
  }
  markSaved(!!data)
  if(data){
    form('Reprendre mon budget',
      '<p class="prose">Un budget est enregistré dans ce navigateur. Ouvrez-le pour retrouver vos comptes et vos dépenses.</p>',
      ()=>personalHome(validate(data)),'Reprendre mon budget')
    return
  }
  form('Mon premier budget',
    `<p class="prose">Vos données restent dans ce navigateur. Sur un appareil partagé, privilégiez la démo.</p>
     ${amt('initial','Combien avez-vous sur votre compte aujourd’hui (€) ?')}
     <p class="starter-tip">Vous pouvez commencer à zéro. Si vous avez déjà reçu votre salaire ou votre bourse, indiquez ci-dessous la part du solde à répartir.</p>
     ${field('included','Revenu de ce mois déjà compris dans le solde (€)','','text','inputmode="decimal" placeholder="Facultatif · ex. 700"')}
     <small>Exemple avec une bourse de 700 € tout juste reçue sur un compte vide. Indiquez 700 € dans les deux champs. Le solde restera de 700 €.</small>
     ${pick('preset','Profil de catégories (aucun montant fictif)',Object.fromEntries(Object.entries(CATEGORY_PRESETS).map(([k,v])=>[k,v.label])),'general')}
     <details class="extra-fields"><summary>Nom du compte et date de départ</summary>
       ${field('name','Nom du compte','Compte courant')}
       ${pick('kind','Type de compte',accountTypes,'checking')}
       ${field('date','Date de départ',realDate(),'date','required max="'+realDate()+'"')}
       <small>Pour saisir des achats plus anciens, indiquez le solde avant le premier achat à cette date.</small>
     </details>`,
    async f=>{
      const d=empty(month(f.date))
      const preset=CATEGORY_PRESETS[f.preset]||CATEGORY_PRESETS.general
      d.categories=[...preset.cats]
      d.accounts.push({id:id(),name:f.name.trim(),kind:f.kind,date:f.date,initial:cents(f.initial)})
      if(f.included?.trim()&&cents(f.included)!==0)includedIncome(d,d.accounts[0],cents(f.included),d.categories.includes('Autre')?'Autre':d.categories[0])
      validate(d)
      try{await Vault.access(d)}catch(e){
        draft=d
        if(!$('#modal [data-action="draft"]'))$('#modal .dialog-actions').insertAdjacentHTML('beforeend',btn('draft','Exporter le brouillon'))
        throw e
      }
      markSaved(true)
      setChecklistDismissed(false)
      personalHome(d,true)
    },'Créer mon budget')
  $('#modal [name=initial]').placeholder='Ex. 250,00'
  $('#modal [name=initial]').focus()
}

function nextActions(){
  return `<div class="daily-start">
    <div><h2>Suivre mon budget</h2>
      <p>Une facture prévue engage une partie de votre enveloppe. Choisissez « Marquer comme payé » quand elle est réglée.</p>
    </div>
    <div class="daily-actions">
      ${btn('expense',ico('plus','ico-sm')+'Noter un achat','primary')}
      ${btn('bill','Prévoir une facture')}
      ${btn('credit','Prévoir un crédit')}
    </div>
  </div>`
}
function monthSummary(){
  const totalIn=sum(r.actual,x=>x.type==='in'?x.amount:0)
  const totalOut=sum(r.actual,x=>['out','pay','refund'].includes(x.type)?net(x):0)
  const expected=sum(r.due,x=>x.type==='in'||x.type==='refund'?x.left:0)
  const bills=sum(r.due,x=>x.type==='out'||x.type==='pay'?x.left:0)
  const past=m<month(now())
  return panel('Mon mois en chiffres',
    row('Argent reçu',money(totalIn))+row('Dépenses après remboursements',money(totalOut))+
    (past?'':row('Encore à recevoir',money(expected))+row('Encore à payer',money(bills)))+
    '<p class="helper-copy">Le solde de départ et les virements entre vos comptes ne sont pas des revenus.</p>'+
    link('operations','Voir le détail '+ico('arrow','ico-xs'),'inline-link'))
}
function home(){
  const card=(l,v,k,t,helpIdx,extraCls='')=>`<section class="metric ${extraCls}">${btn('help:'+helpIdx,ico('question','ico-sm'),'hint','aria-label="Aide sur '+esc(l)+'" title="Comprendre cet indicateur"')}<a href="#${k}"><span class="metric-label">${l}</span><strong class="num">${money(v)}</strong><small>${t} ${ico('arrow','ico-xs')}</small></a></section>`
  const hasPlan=r.hasPlan
  const past=m<month(now())
  const recent=r.actual.slice().reverse().sort((a,c)=>c.date.localeCompare(a.date)).slice(0,5)
  const reservedTotal=r.total-r.free
  const balanceSub=reservedTotal>0?`${money(r.free)} hors réserves, avant factures`:'Voir mes comptes'
  const forecastDelta=r.forecast-r.total
  const forecastSub=past
    ?'Voir mes opérations'
    :!r.due.length
      ?'Rien de prévu pour le moment'
      :forecastDelta<0
        ?`Après −${money(-forecastDelta)} encore à payer`
        :forecastDelta>0
          ?`Après +${money(forecastDelta)} nets attendus`
          :'Avec les opérations prévues'
  const quick=(!personal&&m===b.start)?`<div class="sample-note">${ico('aide','ico-sm')}<span>Exemple ${scenarios[demoProfile].name} du 15 mars 2027. ${link('decouvrir','Changer d’exemple','inline-link')} · ${btn('tour','Exemple guidé','inline-link')}</span></div>`:''
  return `${quick}
  ${starterChecklist()}
  ${planBoard()}
  <div class="metrics two-totals">
    ${card(past?'Solde en fin de mois':'Sur mes comptes',r.total,'comptes',balanceSub,9,'metric-hero')}
    ${card(past?'Dépenses du mois':'Fin de mois estimée',past?sum(r.actual,x=>['out','pay','refund'].includes(x.type)?net(x):0):r.forecast,past?'operations':'budget',forecastSub,13)}
  </div>
  ${!past?nextActions():''}
  <div class="cols">
    ${panel('À venir',r.due.length?plans(r.due.slice(0,4))+`<div class="panel-foot">${link('budget','Voir toutes les prévisions '+ico('arrow','ico-xs'),'inline-link')}</div>`:'<p class="empty-msg">Aucun paiement ni revenu en attente. Pensez au loyer, aux transports ou à votre prochaine rentrée d’argent.</p>'+btn('income','Prévoir un revenu','link-btn'))}
    ${panel('Dernières opérations',recent.length?transactions(recent)+`<div class="panel-foot">${link('operations','Tout afficher '+ico('arrow','ico-xs'),'inline-link')}</div>`:'<p class="empty-msg">Vos achats et vos rentrées d’argent apparaîtront ici.</p>',btn('op',ico('plus','ico-sm')+'Ajouter','chip-btn','aria-label="Ajouter une opération"'))}
  </div>
  ${hasPlan?`<div class="cols">
    ${panel('Répartition des revenus',chart()+`<div class="panel-foot">${btn('split','Modifier la répartition '+ico('arrow','ico-xs'),'link-btn')}</div>`,btn('help:1',ico('question','ico-sm'),'icon-btn','aria-label="Aide sur la répartition"'))}
    ${monthSummary()}
  </div>`:monthSummary()}`
}
function budget(){
  const moves=Object.create(null)
  const categories=b.categories.map(cat=>{
    const spending=list=>sum(list.filter(x=>x.cat===cat&&['out','pay','refund'].includes(x.type)),net)
    const plan=spending(r.current),actual=spending(r.actual)
    if(!plan&&!actual)return ''
    const over=plan>0&&actual>plan
    if(!plan)return row(esc(cat),money(actual)+'<small>Sans prévision</small>')
    return row(
      esc(cat)+'<small>Prévu '+money(plan)+'</small>',
      `<span class="num">${money(actual)}</span><small class="${over?'alert-inline':''}">${over?ico('alert','ico-xs')+' Dépassement +'+money(actual-plan):'Écart '+money(plan-actual)}</small>`
    )
  }).join('')
  for(const x of r.due.filter(x=>x.dest))(moves[meta(x)]??=[]).push(x)
  return `${planBoard()}
  <p class="page-hint">Prévoyez vos engagements, puis confirmez chaque paiement ou encaissement une seule fois.</p>
  <div class="actions">${btn('plan',ico('plus','ico-sm')+' Nouvelle prévision','primary')}${link('annee','Synthèse annuelle','btn-link')}${btn('copy','Copier le mois précédent')}</div>
  ${panel('Échéances du mois',plans(r.current))}
  ${r.due.some(x=>month(x.date)<m)?panel('Reste à payer ou à recevoir des mois précédents',plans(r.due.filter(x=>month(x.date)<m))):''}
  ${Object.keys(moves).length?panel('Virements à effectuer','<p class="helper-copy">Vous devez effectuer ces virements auprès de votre banque.</p>'+Object.entries(moves).map(([k,a])=>row(k,a.map(x=>x.date+' · '+esc(opts(b.projects)[x.project]||'Virement')+' <b class="num">'+money(x.left)+'</b>').join('<br>'))).join('')):''}
  ${categories?panel('Dépenses par catégorie',categories):''}
  ${panel('Note du mois',(b.plans[m]?.note?`<p class="note-body">${esc(b.plans[m].note)}</p>`:'<p class="empty-msg">Aucune note enregistrée pour ce mois.</p>')+btn('split','Modifier la note'))}`
}
function annual(){
  let income=0,out=0,count=0,html=''
  for(let i=0;i<12;i++){
    const k=shift(m,i),s=report(b,k,now()),a=sum(s.actual,x=>x.type==='in'?x.amount:0),z=sum(s.actual,x=>['out','pay','refund'].includes(x.type)?net(x):0)
    if(k<month(now())){income+=a;out+=z;count++}
    const status=!s.actual.length?'Sans saisie':k>=month(now())?'Incomplet':'Clôturé'
    html+=row(`<span class="cap">${title(k)}</span><small>${status}</small>`,btn('jump:'+k,`<span class="num">${money(a)}</span> / <span class="num">${money(z)}</span>`,'link-btn'))
  }
  return panel('Entrées / dépenses nettes sur 12 mois',html+row('Cumul des mois écoulés',`<span class="num">${money(income)} / ${money(out)}</span>`)+row('Moyenne mensuelle',count?`<span class="num">${money(Math.round(income/count))} / ${money(Math.round(out/count))}</span>`:'Non calculable · aucun mois écoulé'))
}
function transactions(xs){
  return xs.map(x=>row(
    btn((x.plan?'plan:':'op:')+x.id,name(x),'link-btn')+'<small>'+x.date+' · '+meta(x)+(x.seed?' · Solde initial':x.included?' · Déjà dans le solde de départ':'')+'</small>',
    `<span class="num">${money(x.amount)}</span><small>${types[x.type]} · ${x.plan?'Prévu':'Réalisé'}</small>`
  )).join('')||none
}
function operations(){
  return panel('Historique',`<p class="page-hint">Sélectionnez une ligne pour la modifier ou la supprimer. Seules les opérations réalisées changent votre solde.</p><details class="extra-fields"><summary>Rechercher et filtrer</summary><form id="filters" class="grid">${field('q','Recherche','','search','placeholder="Libellé, note, catégorie…" enterkeyhint="search"')}${pick('a','Compte',optional(allAccountsMap()))}${pick('t','Type',optional(types))}${pick('s','État',{'':'Tous',p:'Prévu',a:'Réalisé'})}${pick('c','Catégorie',optional(cats()))}${pick('p','Projet',optional(opts(b.projects)))}</form></details><div id="rows"></div>`)
}
function filter(){
  const f=Object.fromEntries(new FormData($('#filters')))
  const actual=(f.a?ledger.accounts.get(f.a):ledger.months.get(m))||[]
  const xs=[...actual.filter(x=>month(x.date)===m&&!x.plan&&x.date<=now()),...r.current]
    .filter(x=>(!f.a||[x.account,x.dest].includes(f.a))&&(!f.t||x.type===f.t)&&(!f.s||(x.plan?'p':'a')===f.s)&&(!f.c||x.cat===f.c)&&(!f.p||x.project===f.p)&&norm([x.label,x.note,x.cat].join(' ')).includes(norm(f.q)))
    .sort((a,c)=>c.date.localeCompare(a.date))
  $('#rows').innerHTML=`<p class="filter-count">${xs.length} ligne${xs.length>1?'s':''} pour ${title(m)}</p>`+transactions(xs.slice(0,limit))+(xs.length>limit?btn('more','Afficher la suite'):'')
}
function projects(){
  const archivedCount=b.projects.filter(p=>p.archived).length
  const visible=showArchivedProjects?b.projects:activeProjects()
  const cards=visible.map(p=>{
    const v=r.saved[p.id],gap=Math.max(0,p.target-v)
    const n=1+(+p.date.slice(0,4)- +m.slice(0,4))*12+ +p.date.slice(5,7)- +m.slice(5)
    const monthly=n>0&&p.date>=now()?Math.ceil(gap/n):0
    const pct=Math.min(100,Math.round(v/p.target*100))
    const statusLine=gap===0
      ?`<span class="status-ok">${ico('check','ico-xs')} Objectif atteint</span>`
      :n>0&&p.date>=now()
        ?`Manque <b class="num">${money(gap)}</b> · effort estimé <b class="num">${money(monthly)}</b> / mois (${n} mois)`
        :`Manque <b class="num">${money(gap)}</b> · échéance passée`
    const badges=`${p.provision?'<span class="tag">Provision</span>':''}${p.archived?'<span class="tag">Archivé</span>':''}`
    const accName=allAccountsMap()[p.account]||'Compte inconnu'
    return panel(
      `${esc(p.name)} ${badges}`,
      row(`${esc(accName)} · échéance ${p.date}`,`<span class="num">${money(v)} / ${money(p.target)}</span><small>${pct} %</small>`)+
      `<div class="meter meter-lg" role="progressbar" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100" aria-label="Avancement ${esc(p.name)}"><span style="width:${pct}%"></span></div>`+
      `<p class="project-status">${statusLine}</p>`+
      (p.archived
        ?`<div class="actions">${btn('unarchive-project:'+p.id,'Réactiver')}${btn('edit-project:'+p.id,'Modifier')}</div>`
        :`<div class="actions">${btn('deposit-plan:'+p.id,'Prévoir un versement')}${btn('hold:'+p.id,'Réserver sur ce compte')}${btn('move:'+p.id,'Virer et réserver')}${btn('release:'+p.id,'Libérer')}${btn('pay:'+p.id,'Payer avec la réserve')}${btn('sim-project:'+p.id,'Simuler')}</div>`),
      btn('edit-project:'+p.id,'Modifier','ghost-btn')
    )
  }).join('')
  return `<p class="page-hint">Mettez de l’argent de côté pour un achat ou une facture. Par exemple, pour un ordinateur à 600 €, prévoyez 50 € par mois pendant un an.</p><div class="actions">${btn('project',ico('plus','ico-sm')+' Nouveau projet','primary')}${btn('provision','Nouvelle provision')}${link('simulateur','Simulateur d’épargne','btn-link')}${archivedCount?btn('toggle-archived-projects',showArchivedProjects?'Masquer les archivés':`Voir les archivés (${archivedCount})`):''}</div>${cards||panel('Projets et provisions','<p class="empty-msg">Aucun projet actif. Créez un objectif d’épargne ou une provision pour facture annuelle.</p>')}`
}
function help(q=''){
  const sections=[...new Set(HELP_ARTICLES.map(a=>a.section))]
  const toc=`<nav class="help-toc" aria-label="Sommaire de l’aide">${sections.map(sec=>`<div class="toc-group"><strong>${esc(sec)}</strong><ul>${HELP_ARTICLES.map((a,i)=>a.section===sec?`<li><button type="button" class="toc-link" data-open-help="${i}">${esc(a.title)}</button></li>`:'').join('')}</ul></div>`).join('')}</nav>`
  const list=HELP_ARTICLES.map((a,i)=>`<details class="help-item" data-index="${i}" data-keywords="${esc(a.keywords)}"><summary>${esc(a.title)}</summary><p>${esc(a.body)}</p><div class="help-foot">${link(a.target,'Ouvrir · '+labels[a.target],'inline-link')}</div></details>`).join('')
  return `<div class="help-wrap">${field('search','Rechercher dans l’aide (ex. salaire, facture, transfert, sauvegarde…)',q,'search','placeholder="Tapez un mot-clé sans accent requis…" enterkeyhint="search"')}<p class="filter-count" id="help-count"></p>${toc}<div class="help-list">${list}</div></div>`
}
function search(el){
  const q=norm(el.value).trim()
  const root=el.closest('.help-wrap')
  if(!root)return
  const items=[...root.querySelectorAll('details.help-item')]
  let shown=0
  items.forEach(d=>{
    const hay=norm(d.textContent+' '+(d.dataset.keywords||''))
    const match=!q||q.split(/\s+/).every(tok=>hay.includes(tok))
    d.hidden=!match
    if(match)shown++
  })
  const toc=root.querySelector('.help-toc')
  if(toc)toc.hidden=!!q
  const count=root.querySelector('#help-count')
  if(count)count.textContent=q?`${shown} article${shown>1?'s':''} trouvé${shown>1?'s':''}`:''
}
function method(){
  return panel('Du classeur au budget du quotidien',`
    <p class="prose">Je dédie cette application au Pasteur Christian Saboukoulou. Son classeur Excel <cite>Budget Gold</cite> m’a inspiré cette façon de préparer le mois en donnant un rôle à chaque euro avant de le dépenser.</p>
    <p class="prose">Le classeur Budget Gold VMAX4 structure le suivi d’un foyer sur 23 feuilles. Cette application autonome réunit les douze journaux de virements en un historique unique filtrable et sépare strictement trois notions : les <strong>intentions</strong> (prévisions et enveloppes), les <strong>mouvements réels</strong> (trésorerie) et les <strong>réserves</strong> (sommes fléchées vers un projet).</p>
    <h3>Le « Grand Dispatching » de Budget Gold</h3>
    <p class="prose">Le plan répartit les revenus du mois entre quatre postes. Les revenus reçus sans prévision entrent directement au plan. Une rentrée liée à une prévision ne la double pas. Une somme déjà comprise dans le solde de départ n’augmente pas la trésorerie.</p>
    <p class="prose">La balance du budget est égale aux revenus et aux réserves libérées, moins les enveloppes attribuées. Sans répartition, les engagements remplacent les enveloppes. Pour chaque poste, le contrôle déduit de l’enveloppe les montants réalisés et les sommes encore dues. Un dépassement reste visible même si le reste à répartir vaut zéro.</p>
    <h3>Exemple étudiant · 15 mars 2027</h3>
    <p class="prose">Sur une bourse de 700 €, l’exemple attribue 70 € à l’épargne, 0 € aux crédits, 70 € aux provisions et 560 € aux dépenses courantes. Une fois la chambre et le bus pris en compte, le budget courant laisse 210 €, puis 202 € après un repas de 8 €. Attribuer une somme à l’épargne ne déclenche aucun virement.</p>
    <p class="prose">Une bourse de 700 € et une chambre déjà payée de 320 € donnent un solde de 380 €. L’abonnement de bus de 30 € est encore à payer. La prévision passe de 350 € à 342 € si vous ajoutez un repas de 8 €.</p>
    <h3>Exemple famille · 15 mars 2027</h3>
    <p class="prose">Au 1er mars, le foyer dispose de 400 € sur le compte courant et 600 € sur le livret (déjà réservés pour les imprévus). Après le salaire de 2 500 € le 2 et le loyer de 900 € le 5, le solde global atteint <strong>2 600,00 €</strong>. Le virement de 100 € vers le livret le 8 déplace la trésorerie sans appauvrir le foyer et porte la réserve à 700,00 € : le <strong>montant libre</strong> vaut donc <strong>1 900,00 €</strong>. Avec un crédit de 300 € prévu le 20, le <strong>solde prévisionnel de fin de mois</strong> ressort à <strong>2 300,00 €</strong>.</p>
    <h3>Rigueur actuarielle &amp; choix de calcul</h3>
    <ul class="prose-list">
      <li><strong>Centimes entiers</strong> : tous les flux sont stockés en entiers signés pour éliminer les erreurs binaires en virgule flottante.</li>
      <li><strong>Calendrier civil</strong> : les récurrences incrémentent les mois civils (<code>AAAA-MM</code>) au lieu d’ajouter 32 jours ; une échéance au 31 tombe le 28/29 février puis retrouve le 31 mars.</li>
      <li><strong>Arrondi des enveloppes</strong> : chaque part en pourcentage est calculée en arithmétique exacte (<code>BigInt</code>) et arrondie au centime, demi vers le haut, sans jamais corriger silencieusement un écart.</li>
      <li><strong>Capitalisation mensuelle exacte</strong> : pour un taux annuel effectif <em>r</em>, le taux mensuel équivalent vaut <code>(1 + r)^(1/12) − 1</code>. À 4 %, douze versements de 100 € en fin de mois donnent <strong>1 221,84 €</strong> (et <strong>14 669,59 €</strong> sur 10 ans), corrigeant la surestimation du tableur initial (1 248 € / 14 984 €) qui capitalisait l’année entière dès le premier jour.</li>
      <li><strong>Confidentialité stricte</strong> : politique CSP <code>connect-src 'none'</code>, stockage local IndexedDB, démo isolée en mémoire et export CSV protégé contre l’injection de formules.</li>
    </ul>
    <div class="actions">${link('accueil','Ouvrir le tableau de bord '+ico('arrow','ico-xs'),'btn-link primary-link')}${btn('video',ico('play','ico-sm')+'Voir le guide vidéo','btn-link')}${link('simulateur','Vérifier le simulateur','btn-link')}</div>
  `)
}
function accountSummary(a){
  const xs=ledger.accounts.get(a.id)||[]
  const rows=xs.filter(x=>!x.plan&&month(x.date)===m&&x.date<=now())
  const amount=x=>x.dest===a.id?x.amount:flow(x)
  const incoming=sum(rows,x=>Math.max(0,amount(x)))
  const outgoing=sum(rows,x=>Math.max(0,-amount(x)))
  const kindLabel=accountTypes[a.kind||'checking']||'Compte'
  return row(
    `<div class="row-title-line"><span>${esc(a.name)}</span><span class="tag">${esc(kindLabel)}</span>${a.archived?'<span class="tag">Archivé</span>':''}</div><small>Ouvert le ${a.date} · solde initial ${money(a.initial)}</small><small>Mois en cours · entrées ${money(incoming)} · sorties ${money(outgoing)}</small>`,
    `<span class="num">${money(r.balances[a.id])}</span><small>Libre ${money(free(a.id))}</small>${btn('account:'+a.id,'Modifier','chip-btn')}`
  )
}
function renderSimChart(rows,nTotal){
  const W=640,H=230,padL=76,padR=20,padT=18,padB=34
  const plotW=W-padL-padR,plotH=H-padT-padB
  const maxVal=Math.max(100,...rows.map(x=>Math.max(x[1],x[2])))
  const niceStep=v=>{
    const pow=10**Math.floor(Math.log10(v))
    const d=v/pow
    return (d<=1?1:d<=2?2:d<=5?5:10)*pow
  }
  const yStep=niceStep(maxVal/4)
  const yMax=Math.ceil(maxVal/yStep)*yStep
  const xOf=n=>padL+(nTotal>0?n/nTotal*plotW:plotW/2)
  const yOf=v=>padT+plotH-(v/yMax*plotH)
  const capPts=rows.map(([n,,v])=>`${xOf(n).toFixed(1)},${yOf(v).toFixed(1)}`)
  const paidPts=rows.map(([n,p])=>`${xOf(n).toFixed(1)},${yOf(p).toFixed(1)}`)
  const areaPts=[...capPts,...paidPts.slice().reverse()].join(' ')
  let yTicks=''
  for(let y=0;y<=yMax+1;y+=yStep){
    const py=yOf(y).toFixed(1)
    yTicks+=`<line x1="${padL}" y1="${py}" x2="${W-padR}" y2="${py}" class="sim-grid"/><text x="${padL-10}" y="${(+py+4).toFixed(1)}" text-anchor="end" class="sim-axis">${esc(masked?'•••':new Intl.NumberFormat(b.locale,{maximumFractionDigits:0}).format(Math.round(y/100))+' €')}</text>`
  }
  const xSteps=nTotal===0?[0]:[0,Math.round(nTotal/4),Math.round(nTotal/2),Math.round(nTotal*3/4),nTotal]
  const uniqueX=[...new Set(xSteps)]
  const xTicks=uniqueX.map(n=>{
    const px=xOf(n).toFixed(1)
    const lbl=n===0?'0':n%12===0?(n/12)+' an'+(n>12?'s':''):n+' m'
    return `<text x="${px}" y="${H-10}" text-anchor="middle" class="sim-axis">${lbl}</text>`
  }).join('')
  const lastRow=rows.at(-1)
  return `<div class="sim-chart-wrap">
    <div class="sim-legend">
      <span><i class="swatch-cap"></i>Capital acquis</span>
      <span><i class="swatch-paid"></i>Total versé</span>
      <span><i class="swatch-gain"></i>Gain brut composé</span>
    </div>
    <svg class="sim-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="Évolution du capital acquis comparé au total versé sur ${nTotal} mois">
      <title>Simulation d’épargne sur ${nTotal} mois</title>
      ${yTicks}
      ${xTicks}
      ${rows.length>1?`<polygon points="${areaPts}" class="sim-area"/>`:''}
      ${rows.length>1?`<polyline points="${paidPts.join(' ')}" class="sim-line-paid"/>`:''}
      ${rows.length>1?`<polyline points="${capPts.join(' ')}" class="sim-line-cap"/>`:''}
      <circle cx="${xOf(lastRow[0]).toFixed(1)}" cy="${yOf(lastRow[2]).toFixed(1)}" r="4.5" class="sim-dot"/>
    </svg>
  </div>`
}
function render(){
  if(inlineVideo){inlineVideo.destroy();inlineVideo=null}
  page=location.hash.slice(1)||'decouvrir'
  document.body.classList.toggle('discover',page==='decouvrir')
  if(page==='decouvrir'){welcome();return}
  if(!Object.hasOwn(labels,page))page='accueil'
  ledger=index(b);r=report(b,m,now())
  const currentTheme=window.BudgetTheme?BudgetTheme.get():'dark'
  $('#app-nav').innerHTML=Object.keys(labels).slice(0,5).map(k=>`<a href="#${k}" ${page===k?'aria-current="page"':''}>${ico(k)}<span>${labels[k]}</span></a>`).join('')
  const modeHtml=personal
    ?'Personnel<span class="pill-detail"> · local</span>'
    :`<span class="pill-short">Démo</span><span class="pill-mid">Démo · ${scenarios[demoProfile].name}</span><span class="pill-full">Démo · ${scenarios[demoProfile].name} · données fictives</span>`
  const switchFull=personal?'Voir la démo':hasSavedBudget()?'Reprendre mon budget':'Créer mon budget'
  const switchMid=personal?'Démo':hasSavedBudget()?'Reprendre':'Mon budget'
  const switchShort=personal?'Démo':hasSavedBudget()?'Reprendre':'Créer'
  $('header.topbar').innerHTML=`
    <div class="top-left">
      <a class="mobile-back" href="./index.html#projets">${ico('back','ico-sm')}<span>Portfolio</span></a>
      <span class="mode-pill${personal?' is-personal':''}">${modeHtml}</span>
    </div>
    <div class="top-right">
      ${personal?'':btn('reset',ico('reset','ico-sm')+'<span class="desk-label">Recommencer</span>','desk-only','title="Recommencer la démo" aria-label="Recommencer la démo"')}
      ${btn('switch',`<span class="pill-full">${switchFull}</span><span class="pill-mid">${switchMid}</span><span class="pill-short">${switchShort}</span>`,'primary switch-btn')}
      ${link('comptes','Comptes','desk-only top-link')}
      ${link('reglages','Réglages','desk-only top-link')}
      ${btn('mask',ico(masked?'eye':'eyeOff','ico-sm')+'<span class="desk-label">'+(masked?'Afficher':'Masquer')+'</span>','desk-only','title="'+(masked?'Afficher les montants':'Masquer les montants')+'" aria-label="'+(masked?'Afficher les montants':'Masquer les montants')+'"')}
      ${btn('theme',ico(currentTheme==='dark'?'sun':'moon','ico-sm'),'icon-btn desk-only','aria-label="'+(currentTheme==='dark'?'Passer en mode clair':'Passer en mode sombre')+'" title="'+(currentTheme==='dark'?'Mode clair':'Mode sombre')+'"')}
      ${btn('open-menu',ico('menu','ico-sm'),'icon-btn mobile-only','aria-label="Plus d’options" aria-haspopup="dialog"')}
    </div>`
  const views={
    accueil:home,
    budget,
    operations,
    projets:projects,
    aide:()=>`<div class="learn-actions">${btn('intro',ico('play','ico-sm')+'Comprendre en 30 s','btn-video')}${btn('tour',ico('learn')+'Essayer avec un exemple guidé','tour-link')}</div>
      <section class="panel bv-panel" id="aide-video-mount" aria-label="Guide vidéo interactif"></section>`+help(),
    methode:method,
    annee:()=>`<p class="page-hint">Comparez vos entrées et vos dépenses nettes réalisées mois par mois sur douze mois glissants.</p>`+annual(),
    comptes:()=>`<p class="page-hint">Gérez vos comptes courants, espèces et livrets d’épargne, et vérifiez la part réellement libre de chacun.</p>`+panel('Mes comptes',
      (b.accounts.map(accountSummary).join('')||'<p class="empty-msg">Aucun compte configuré.</p>')+
      `<div class="actions top-gap">${btn('account',ico('plus','ico-sm')+' Ajouter un compte','primary')}</div>`+
      '<p class="helper-copy">Le montant libre exclut les réserves actives. Les futures factures prévues ne sont pas encore déduites.</p>'
    ),
    reglages:()=>`<p class="page-hint">Sauvegardez votre budget en JSON ou CSV, restaurez une archive ou personnalisez vos catégories.</p>`+panel('Données locales et préférences',`
      <p class="prose">Votre budget est enregistré localement dans ce navigateur (IndexedDB). Un effacement des données ou la navigation privée peuvent le rendre inaccessible. Sur un appareil partagé, privilégiez la démo. Le masquage visuel sert uniquement pour une présentation en public.</p>
      <div class="actions">${btn('json','Sauvegarder en JSON','primary')}${btn('csv','Exporter en CSV')}${btn('restore','Restaurer un JSON')}${btn('settings','Format et catégories')}${personal?btn('erase','Effacer mon budget','alert-btn'):''}</div>
    `),
    simulateur:()=>`<p class="page-hint">Mesurez l’effet des intérêts composés en capitalisation mensuelle exacte, avant frais et impôts.</p>`+panel('Valeur acquise'+(simPreset.label?' · '+esc(simPreset.label):''),`
      <div class="actions sim-presets">${btn('preset:demo','100 € · 10 ans · 4 %','chip-btn')}${btn('preset:long','250 € · 20 ans · 5 %','chip-btn')}${btn('preset:zero','100 € · 10 ans · 0 %','chip-btn')}</div>
      <form id="sim" class="grid">${amt('c','Capital initial (€)',simPreset.c)}${amt('v','Versement mensuel (€)',simPreset.v)}${field('rate','Taux annuel effectif (%)',simPreset.rate,'text','required inputmode="decimal"')}${field('n','Durée en mois',simPreset.n,'number','required min="0" max="1200"')}${pick('when','Versement',{end:'Fin de mois',start:'Début de mois'},simPreset.when)}<div class="sim-submit"><button class="primary" type="submit">Calculer</button></div></form>
      <div id="result" aria-live="polite"></div>
    `)
  }
  const simple=['aide','methode','reglages','simulateur'].includes(page)
  const alerts=simple?'':b.accounts.filter(a=>free(a.id)<0).map(a=>`<div class="alert-banner" role="alert">${ico('alert')} <span><strong>${esc(a.name)}</strong> · déficit de fonds libres de ${money(-free(a.id))}</span> ${link('projets','Réaffecter','inline-link')}</div>`).join('')
  const onboarding=!simple&&!Object.keys(accounts()).length
    ?panel('Pour commencer','<p class="prose">Choisissez le mois actif, puis créez votre premier compte en indiquant son solde juste avant la première opération que vous allez enregistrer.</p>'+btn('account',ico('plus','ico-sm')+' Ajouter un compte','primary'))
    :''
  main.innerHTML=`
    <div class="heading">
      <h1>${page==='accueil'?'Mon mois':labels[page]}</h1>
      ${simple?'':`<div class="actions month-bar">${btn('prev',ico('prev','ico-sm'),'icon-btn','aria-label="Mois précédent"')}${btn('month',`<span class="cap">${title(m)}</span>`,'month-btn')}${btn('next',ico('next','ico-sm'),'icon-btn','aria-label="Mois suivant"')}${page==='accueil'&&m>=month(now())?btn('expense',ico('plus','ico-sm')+' Achat','chip-btn'):btn('op',ico('plus','ico-sm')+' Ajouter','primary')}</div>`}
    </div>
    ${onboarding}${alerts}${onboarding&&page==='accueil'?'':views[page]()}
    <footer class="app-footer">${link('decouvrir','Exemples guidés')} <span aria-hidden="true">·</span> ${btn('video','Démo vidéo (FR · EN · NL)','footer-btn')} <span aria-hidden="true">·</span> ${link('methode','Voir la méthode')} <span aria-hidden="true">·</span> <a href="./index.html#projets">Retour au portfolio</a></footer>`
  if(page==='aide'&&window.BudgetVideo&&$('#aide-video-mount')){inlineVideo=BudgetVideo.mount($('#aide-video-mount'),{inDialog:false,autoplay:false})}
  if(page==='operations'){limit=60;bindCustomSelects($('#filters'));$('#filters').oninput=filter;$('#filters').onsubmit=e=>e.preventDefault();filter()}
  if(page==='simulateur'){bindCustomSelects($('#sim'));$('#sim').onsubmit=e=>{e.preventDefault();calc()};calc()}
}
function calc(){
  try{
    const f=Object.fromEntries(new FormData($('#sim')))
    const rateNum=Number(String(f.rate).trim().replace(',','.'))
    check(Number.isFinite(rateNum),'Indiquez un taux annuel valide.')
    const nVal=Number(f.n)
    const rows=simulate(cents(f.c),cents(f.v),rateNum/100,nVal,f.when==='start')
    const [,paid,v]=rows.at(-1)
    $('#result').innerHTML=`
      <div class="sim-kpis">
        <div class="sim-kpi"><span>Total versé</span><strong class="num">${money(paid)}</strong></div>
        <div class="sim-kpi"><span>Gain brut estimé</span><strong class="num">${money(v-paid)}</strong></div>
        <div class="sim-kpi is-accent"><span>Capital final</span><strong class="num">${money(v)}</strong></div>
      </div>
      ${renderSimChart(rows,nVal)}
      <p class="helper-copy">Taux constant, hors frais, impôts et inflation. Résultat indicatif.</p>
      <div class="sim-table">${row('Horizon','Total versé / Capital acquis','row-head')+rows.map(([n,p,val])=>row(n===0?'Départ':n%12===0?`${n/12} an${n>12?'s':''} (${n} m)`:`${n} mois`,`<span class="num">${money(p)}</span> / <b class="num">${money(val)}</b>`)).join('')}</div>`
  }catch(e){$('#result').innerHTML=`<p class="form-alert" role="alert">${esc(e.message)}</p>`}
}
function account(x){
  form(x?'Modifier le compte':'Ajouter un compte',
    field('name','Nom',x?.name)+
    pick('kind','Type de compte',accountTypes,x?.kind||'checking')+
    field('date','Date du solde initial',x?.date||m+'-01','date')+
    amt('initial','Solde initial (€)',x?x.initial/100:0)+
    (x?checkBox('archived','Archiver ce compte (historique conservé)',x.archived):''),
    f=>edit(d=>{
      const a={id:x?.id||id(),name:f.name.trim(),kind:f.kind,date:f.date,initial:cents(f.initial),archived:!!f.archived}
      if(a.archived){
        const hasActiveProject=b.projects.some(p=>p.account===a.id&&(!p.archived||report(b,month(now()),now()).saved[p.id]>0))
        const hasFutureOp=b.ops.some(o=>(o.account===a.id||o.dest===a.id)&&(o.repeat||o.date>now()||r.due.some(q=>q.id===o.id)))
        check(a.initial===x.initial&&a.date===x.date&&!report(b,month(now()),now()).balances[a.id]&&!hasActiveProject&&!hasFutureOp,'Soldez le compte, archivez ses projets soldés et traitez ses échéances futures avant archivage.')
      }
      if(x)Object.assign(d.accounts.find(i=>i.id===x.id),a);else d.accounts.push(a)
      last=a.id
    })
  )
}
function split(){
  const update=()=>{
    const el=$('#modal output')
    try{
      const f=Object.fromEntries(new FormData($('#modal form')))
      const values=groups.map((_,i)=>[cents(f['v'+i]),f['u'+i]])
      const plan={...b,plans:{...b.plans,[m]:{values,note:f.note||''}}}
      const {rest,shares}=report(plan,m,now())
      shares.forEach((v,i)=>$('#modal [data-share="'+i+'"]').textContent=money(v))
      el.className='split-output'+(rest<0?' is-alert':'')
      el.textContent=(rest<0?'Alerte · en trop : ':'Reste à répartir : ')+money(Math.abs(rest))
      const target=$('#modal [name=target]')
      target.parentElement.hidden=rest<=0
      $('#modal [data-action=assign]').hidden=rest<=0
      $('#modal [data-action=assign]').onclick=()=>{
        const i=+target.value
        $('#modal [name=u'+i+']').value='€'
        $('#modal [name=v'+i+']').value=((shares[i]+rest)/100).toFixed(2)
        update()
      }
    }catch(e){el.className='split-output is-alert';el.textContent=e.message}
  }
  form('Répartir mes revenus',
    `<p class="helper-copy">Revenus à répartir · <b class="num">${money(r.base)}</b></p>`+
    groups.map((g,i)=>`<div class="pair">${amt('v'+i,g,r.values[i][0]/100)}${pick('u'+i,'Unité',{'€':'€','%':'%'},r.values[i][1])}</div><div class="split-value" data-share="${i}"></div>`).join('')+
    field('note','Note du mois',b.plans[m]?.note,'text','')+
    '<output class="split-output" aria-live="polite"></output>'+
    pick('target','Affecter le reste à',groups)+
    `<div class="actions">${btn('assign','Attribuer le reste à ce poste')}${btn('don','Dons et dîme')}</div>`,
    f=>edit(d=>{
      d.plans[m]={note:f.note||'',values:groups.map((_,i)=>[cents(f['v'+i]),f['u'+i]])}
    })
  )
  $('#modal form').oninput=update
  update()
}
function project(provision,existing=null){
  const hasOps=existing&&b.ops.some(o=>o.project===existing.id)
  const savedAmt=existing?(r.saved[existing.id]||0):0
  const footerBtns=existing
    ?`<div class="actions top-gap">${!hasOps&&savedAmt===0?btn('delete-project:'+existing.id,'Supprimer le projet','alert-btn'):savedAmt===0?btn('archive-project:'+existing.id,existing.archived?'Réactiver le projet':'Archiver le projet'):''}</div>`
    :''
  form(existing?'Modifier le projet':provision?'Nouvelle provision':'Nouveau projet',
    field('name','Nom',existing?.name)+
    (hasOps?`<p class="helper-copy">Compte rattaché : <strong>${esc(allAccountsMap()[existing.account]||'')}</strong> (verrouillé car des mouvements existent)</p><input type="hidden" name="account" value="${esc(existing.account)}">`:pick('account','Compte',accounts(),existing?.account))+
    amt('goal','Cible (€)',existing?existing.target/100:'')+
    field('date','Échéance',existing?.date||end(m),'date')+
    (existing?checkBox('provision','Provision pour facture future',!!existing.provision):amt('seed','Déjà réservé sur ce compte (€)',0))+
    footerBtns,
    f=>edit(d=>{
      const target=cents(f.goal)
      check(target>0,'Indiquez une cible positive.')
      if(existing){
        const p=d.projects.find(i=>i.id===existing.id)
        Object.assign(p,{name:f.name.trim(),target,date:f.date,provision:!!f.provision,account:hasOps?existing.account:f.account})
      }else{
        const p={name:f.name.trim(),account:f.account,date:f.date,id:id(),target,provision}
        d.projects.push(p)
        const amount=cents(f.seed)
        check(amount>=0&&amount<=Math.max(0,free(f.account)),'Fonds libres insuffisants sur ce compte.')
        if(amount)d.ops.push({id:id(),date:date()||end(m),account:p.account,type:'hold',project:p.id,amount,cat:b.categories.at(-1),g:2,seed:true,label:'Réserve initiale · '+p.name,plan:m>month(now())})
      }
    })
  )
}
const allPlans=()=>[...r.current,...r.due.filter(x=>month(x.date)<m)]
function remove(d,x,scope){
  if(d.reports)delete d.reports[x.id]
  if(x.source){
    if(x.originalDate)x={...x,date:x.originalDate}
    const src=d.ops.find(o=>o.id===x.source)
    if(scope==='following'){
      if(month(src.date)===month(x.date))d.ops.splice(d.ops.indexOf(src),1)
      else src.until=end(shift(month(x.date),-1))
    }else(src.skip??=[]).push(month(x.date))
  }else d.ops=d.ops.filter(o=>o.id!==x.id)
}
function operation(x={},planning=false,existing=false,paying=false,quick=false){
  if(!Object.keys(accounts()).length)return account()
  if(x.type==='move'&&Object.keys(accounts()).length<2){
    notify('Ajoutez un deuxième compte actif pour effectuer un virement.')
    return
  }
  const locked=paying||x.link||['hold','release','pay'].includes(x.type)
  const basic={out:'Dépense',in:'Revenu',move:'Virement',refund:types.refund}
  const acc=x.account||last||Object.keys(accounts())[0]
  const expenses=b.ops.filter(o=>!o.plan&&['out','pay'].includes(o.type))
  const expenseOpts=Object.fromEntries(expenses.map(o=>[o.id,o.date+' · '+(o.label||o.cat)+' · '+money(o.amount)]))
  const projOpts=optional(opts(existing?b.projects:activeProjects()),'Aucun')
  form(existing?'Modifier':planning?'Nouvelle prévision':paying?'Confirmer le paiement':'Ajouter',
    pick('type','Type',locked?{[x.type]:types[x.type]}:basic,x.type)+
    amt('amount','Montant (€)',x.amount?x.amount/100:'')+
    field('date','Date',x.date??date(),'date')+
    pick('account','Compte',accounts(),acc)+
    pick('dest','Compte de destination',accounts(),x.dest)+
    (expenses.length?pick('origin','Dépense d’origine',expenseOpts,x.origin):'<p class="helper-copy origin-empty" hidden>Aucune dépense réalisée à rembourser pour l’instant.</p>')+
    pick('cat','Catégorie',cats(),x.cat||'Courses')+
    pick('g','Enveloppe',groups,x.g??3)+
    pick('project','Projet',projOpts,x.project)+
    field('label','Nom de l’opération',x.label,'text','')+
    field('note','Note',x.note,'text','')+
    (planning
      ?pick('fixed','Nature',{yes:'Fixe',no:'Variable'},x.fixed?'yes':'no')+
       (x.source?pick('scope','Modifier',{once:'Cette échéance',following:'Celle-ci et les suivantes'}):'')+
       pick('repeat','Répétition',{'':'Une fois',month:'Tous les mois',year:'Tous les ans'},x.repeat)+
       field('until','Fin facultative',x.until,'date','')
      :(!x.link?pick('link','Paiement déjà prévu ?',optional(Object.fromEntries(r.due.map(q=>[q.id,(q.label||q.cat)+' · '+q.date+' · '+money(q.left)])),'Aucune prévision')):'')+
       checkBox('close','Ne plus prévoir le montant restant',x.close))+
    (existing?`<div class="actions top-gap">${btn('duplicate:'+x.id,'Dupliquer')}${x.type==='out'&&!planning?btn('refund:'+x.id,'Ajouter un remboursement'):''}${btn('delete:'+x.id,'Supprimer','alert-btn')}</div>`:''),
    f=>edit(d=>{
      const o={id:existing?x.id:id(),type:f.type,date:f.date,account:f.account,amount:cents(f.amount),cat:f.cat,g:+f.g,label:f.label||'',note:f.note||'',plan:planning||f.date>now()}
      if(x.seed)o.seed=true
      if(!planning&&o.type==='in'&&!paying&&!existing&&!f.link&&!o.plan){
        const matching=r.due.some(q=>q.type==='in'&&q.account===o.account&&q.left===o.amount)
        if(matching&&f.link!=='separate')throw Error('Un revenu du même montant est déjà prévu. Reliez-le à sa prévision ou choisissez « Autre revenu » pour les distinguer.')
      }
      if(f.project)o.project=f.project
      if(f.type==='move')o.dest=f.dest
      if(f.type==='refund'){
        const orig=b.ops.find(a=>a.id===f.origin);check(orig,'Choisissez une dépense réalisée d’origine.')
        Object.assign(o,{origin:f.origin,cat:orig.cat,g:orig.g})
      }
      if(planning){
        o.fixed=f.fixed==='yes'
        if(f.repeat&&f.scope!=='once'){o.repeat=f.repeat;o.until=f.until;if(x.source)o.id=id()}
      }else if(x.link||(f.link&&f.link!=='separate')){
        check(!o.plan,'Choisissez une date de paiement passée ou présente.')
        o.link=x.link||f.link;o.close=!!f.close
      }
      if(existing)remove(d,x,f.scope)
      if(existing&&x.link&&o.plan)throw Error('Un paiement lié doit être réalisé.')
      if(o.link){
        const ref=allPlans().find(a=>a.id===o.link)
        if(ref){o.cat=ref.cat;o.g=ref.g}
      }
      d.ops.push(o)
      if(reserve(o)>0&&!o.plan&&(!existing||x.amount<o.amount||x.date!==o.date||x.project!==o.project)){
        const s=report(d,month(o.date),o.date)
        check(free(o.dest||o.account,s)>=0,'Fonds libres insuffisants sur le compte cible.')
      }
      last=o.account
    })
  )
  const t=$('#modal [name=type]')
  if(quick)t.parentElement.hidden=true
  const timing=document.createElement('p')
  timing.className='timing-hint'
  t.parentElement.after(timing)
  const dt=$('#modal [name=date]')
  const projSel=$('#modal [name=project]')
  const accSel=$('#modal [name=account]')
  const destSel=$('#modal [name=dest]')
  const catSel=$('#modal [name=cat]')
  const groupSel=$('#modal [name=g]')
  const linkSel=$('#modal [name=link]')
  const closeEl=$('#modal [name=close]')
  if(linkSel&&r.due.some(o=>o.type==='in'))linkSel.add(new Option('Autre revenu · distinct des prévisions','separate'))
  const simple=!existing&&!locked
  const heading=$('#modal h2')
  const amount=$('#modal [name=amount]')
  const submitBtn=$('#modal [type=submit]')
  const details=document.createElement('details')
  details.className='extra-fields'
  if(simple||paying){
    details.innerHTML='<summary>Plus de détails</summary>'
    $('#modal .dialog-body').append(details)
    // Les valeurs par défaut restent modifiables sans compliquer une saisie courante.
    if(Object.keys(accounts()).length===1)details.append(accSel.parentElement)
    for(const n of ['g','project','label','note','fixed','until']){
      const el=$('#modal [name='+n+']')
      if(el)details.append(el.parentElement)
    }
    if(!b.projects.length)projSel.parentElement.hidden=true
    if(!planning&&linkSel&&!r.due.length)linkSel.parentElement.hidden=true
    if(paying){
      t.parentElement.hidden=true
      catSel.parentElement.hidden=true
      timing.textContent=(x.label||x.cat)+' · '+money(x.amount)+' en attente'
    }
    if(linkSel&&quick&&!r.due.some(o=>o.type===t.value))linkSel.parentElement.hidden=true
    if(linkSel&&r.due.length&&!linkSel.parentElement.hidden){
      if(quick){
        for(const opt of Array.from(linkSel.options)){
          if(opt.value&&!(opt.value==='separate'&&t.value==='in')&&!r.due.some(o=>o.id===opt.value&&o.type===t.value))opt.remove()
        }
      }else{
        details.append(linkSel.parentElement)
        if(closeEl)details.append(closeEl.parentElement)
      }
    }
    amount.placeholder='Ex. 8,50'
    amount.focus()
  }
  const impact=document.createElement('output')
  impact.className='effect'
  if(simple||paying)amount.parentElement.after(impact)
  function showImpact(){
    impact.textContent=''
    if(!amount.value||!dt.value||month(dt.value)!==m||!['in','out','pay'].includes(t.value))return
    try{
      const value=cents(amount.value)
      if(value<=0)return
      const signed=t.value==='in'?value:-value
      if(planning||dt.value>now()){
        if(m>=month(now()))impact.textContent='Fin de mois estimée après ajout · '+money(r.forecast+signed)
      }else impact.textContent='Solde total après cette opération · '+money(r.total+signed)
    }catch{}
  }
  function updateTiming(){
    const future=dt.value>now()
    const planned=planning||future
    if(simple){
      const noun={out:'une dépense',in:'un revenu',move:'un virement',refund:'un remboursement'}[t.value]
      heading.textContent=x.g===1&&quick?'Prévoir une mensualité':quick&&t.value==='out'?(planned?'Prévoir une facture':'Noter un achat'):(planned?'Prévoir ':'Ajouter ')+noun
      timing.textContent=planned?'À confirmer le jour du paiement. Le solde actuel ne change pas.':t.value==='in'?'Ce revenu entre dans votre répartition. S’il était attendu, choisissez la prévision correspondante.':'Cette opération modifie votre solde dès maintenant.'
      submitBtn.textContent=planned?'Enregistrer la prévision':'Enregistrer'
    }else if(!paying)timing.textContent=planned?'Prévu · à confirmer au paiement':'Réalisé · modifie le solde'
    if(closeEl)closeEl.parentElement.hidden=!paying&&!x.link&&(!linkSel?.value||linkSel.value==='separate')
    showImpact()
  }
  function syncVisibility(){
    const v=t.value
    destSel.parentElement.hidden=v!=='move'
    if(linkSel){
      linkSel.parentElement.firstChild.textContent=v==='in'?'Revenu déjà prévu ?':'Paiement déjà prévu ?'
      for(const option of linkSel.options){
        if(!option.value)continue
        option.hidden=option.value==='separate'?v!=='in':!r.due.some(o=>o.type===v&&o.id===option.value)
      }
    }
    const origEl=$('#modal [name=origin]')
    if(origEl)origEl.parentElement.hidden=v!=='refund'
    const origEmpty=$('#modal .origin-empty')
    if(origEmpty)origEmpty.hidden=v!=='refund'
    catSel.parentElement.hidden=v==='refund'||paying
    groupSel.parentElement.hidden=['refund','in','release','pay'].includes(v)
    updateTiming()
    syncSelects(modal)
  }
  catSel.onchange=()=>{
    if(t.value==='out'&&!x.link&&!linkSel?.value){
      if(catSel.value==='Crédit')groupSel.value='1'
      else if(groupSel.value==='1'&&!existing&&x.g!==1)groupSel.value='3'
      syncSelects(modal)
    }
  }
  t.onchange=()=>{
    if(!existing&&!paying){
      if(linkSel)linkSel.value=''
      const preferred=v=>b.categories.includes(v)?v:b.categories[0]
      catSel.value=preferred(t.value==='in'?'Salaire':t.value==='out'?'Courses':'Autre')
      if(!x.project)groupSel.value=t.value==='move'?0:3
    }
    syncVisibility()
  }
  if(simple&&t.value==='in'&&!x.cat&&b.categories.includes('Salaire'))catSel.value='Salaire'
  dt.oninput=updateTiming
  amount.oninput=showImpact
  if(linkSel)linkSel.onchange=()=>{
    const match=r.due.find(o=>o.id===linkSel.value)
    if(match){
      accSel.value=match.account;catSel.value=match.cat;groupSel.value=match.g
      projSel.value=match.project||''
      if(match.dest)destSel.value=match.dest
    }
    updateTiming()
    syncSelects(modal)
  }
  projSel.onchange=()=>{
    const p=b.projects.find(i=>i.id===projSel.value)
    if(!p)return
    if(['move','hold'].includes(t.value))groupSel.value=p.provision?2:0
    if(t.value==='move')destSel.value=p.account
    else accSel.value=p.account
    syncSelects(modal)
  }
  syncVisibility()
}
function openMobileMenu(){
  const currentTheme=window.BudgetTheme?BudgetTheme.get():'dark'
  mobileMenu.innerHTML=`
    <div class="dialog-head">
      <h2>Options</h2>
      <button type="button" class="icon-btn" data-action="close-menu" aria-label="Fermer">${ico('close')}</button>
    </div>
    <div class="sheet-list">
      <a href="#comptes" class="sheet-item"><span>Comptes</span>${ico('arrow','ico-sm')}</a>
      <a href="#reglages" class="sheet-item"><span>Réglages &amp; sauvegardes</span>${ico('arrow','ico-sm')}</a>
      <a href="#simulateur" class="sheet-item"><span>Simulateur d’épargne</span>${ico('arrow','ico-sm')}</a>
      <a href="#methode" class="sheet-item"><span>Voir la méthode</span>${ico('arrow','ico-sm')}</a>
      ${btn('intro',`<span>Comprendre en 30 s</span>${ico('play','ico-sm')}`,'sheet-item')}
      ${btn('tour',`<span>Exemple guidé (5 étapes)</span>${ico('learn','ico-sm')}`,'sheet-item')}
      ${btn('video',`<span>Guide vidéo (FR · EN · NL)</span>${ico('play','ico-sm')}`,'sheet-item')}
      ${btn('mask',`<span>${masked?'Afficher les montants':'Masquer les montants'}</span>${ico(masked?'eye':'eyeOff','ico-sm')}`,'sheet-item')}
      ${btn('theme',`<span>${currentTheme==='dark'?'Passer en mode clair':'Passer en mode sombre'}</span>${ico(currentTheme==='dark'?'sun':'moon','ico-sm')}`,'sheet-item')}
      ${personal?'':btn('reset',`<span>Recommencer la démo</span>${ico('reset','ico-sm')}`,'sheet-item')}
    </div>`
  mobileMenu.showModal()
}
async function action(key){
  const [a,k]=key.split(':')
  const x=k&&page!=='decouvrir'?(allPlans().find(o=>o.id===k)||b.ops.find(o=>o.id===k)):undefined
  const p=b.projects.find(pr=>pr.id===k)
  switch(a){
    case 'help':{
      const ctxCh=helpVideoChapter()
      guide.innerHTML=`<div class="dialog-head"><h2>Aide</h2><div class="dialog-tools">${btn('video'+(ctxCh?':'+ctxCh:''),ico('play','ico-sm')+(ctxCh?'Extrait vidéo':'Vidéo'),'chip-btn')}${btn('close',modal.open?'Retour à la saisie':'Fermer','primary')}</div></div>${help()}`
      guide.showModal()
      if(k){
        const d=guide.querySelector('[data-index="'+k+'"]')
        if(d){d.open=true;d.scrollIntoView({block:'nearest'})}
      }
      break
    }
    case 'dismiss-checklist':
      setChecklistDismissed(true);render();break
    case 'intro':case 'tour':
      if(mobileMenu.open)mobileMenu.close()
      window.BudgetVideo?.stopAll()
      BudgetTour.open(a,previewProfile,{
        explore(profile,model){
          previewProfile=profile
          trial=model
          action('explore').catch(fail)
        },
        personal(){
          if(personal)location.hash='accueil'
          else action('switch').catch(fail)
        }
      })
      break
    case 'video':openVideoDialog(k||'');break
    case 'close':guide.close();break
    case 'cancel':modal.close();break
    case 'open-menu':openMobileMenu();break
    case 'close-menu':mobileMenu.close();break
    case 'theme':
      if(mobileMenu.open)mobileMenu.close()
      if(window.BudgetTheme)BudgetTheme.toggle()
      render()
      break
    case 'mask':
      if(mobileMenu.open)mobileMenu.close()
      masked=!masked;render();break
    case 'prev':case 'next':m=shift(m,a==='next'?1:-1);render();break
    case 'jump':m=k;location.hash='operations';break
    case 'month':openMonthPicker();break
    case 'reload-local':{
      const fresh=await Vault.access()
      $('#sync-banner').hidden=true
      if(fresh){b=validate(fresh);render();notify('Budget rechargé depuis le stockage local.')}
      else{markSaved(false);b=Gold.example(demoProfile);personal=false;m=b.start;location.hash='accueil';render();notify('Budget local effacé · retour en démo.')}
      break
    }
    case 'scenario':
      if(!Object.hasOwn(scenarios,k)||k===previewProfile)break
      previewProfile=k
      trial=Gold.example(k)
      $('.try-card').innerHTML=exampleCard()
      $('[data-action="scenario:'+k+'"]').focus({preventScroll:true})
      $('#trial-feedback').textContent=scenarios[k].description+' '+$('.trial-total').textContent
      break
    case 'adjust':{
      adjustSavings(trial,k==='more'?1000:-1000)
      $('.try-card').innerHTML=exampleCard()
      const trigger=$('[data-action="adjust:'+k+'"]')
      const focus=trigger.disabled?$('.rebalance button:not(:disabled)'):trigger
      focus.focus({preventScroll:true})
      $('#trial-feedback').textContent='Épargne '+$('.rebalance b').textContent+' · '+$('.trial-total').textContent
      break
    }
    case 'trial':{
      const item=scenarios[previewProfile]
      if(trial.ops.some(o=>o.id==='sample'))trial.ops=trial.ops.filter(o=>o.id!=='sample')
      else trial.ops.push(samplePurchase(previewProfile,item.amount))
      $('.try-card').innerHTML=exampleCard()
      $('[data-action="trial"]').focus({preventScroll:true})
      $('#trial-feedback').textContent=$('.trial-total').textContent
      break
    }
    case 'explore':
      b=validate(structuredClone(trial));demoProfile=previewProfile
      personal=false;last='';masked=false;m=b.start;draft=null
      $('#sync-banner').hidden=true
      location.hash='accueil'
      break
    case 'reset':case 'switch':
      if(a==='switch'&&personal&&page==='decouvrir'){location.hash='accueil';break}
      if(mobileMenu.open)mobileMenu.close()
      if(a==='reset'||personal){
        draft=null
        if(a==='reset'){
          const ok=await askConfirm('Réinitialiser la démo ?','Toutes les modifications effectuées dans la démonstration seront remplacées par le scénario initial de mars 2027.','Recommencer')
          if(!ok)return
        }
        $('#sync-banner').hidden=true
        b=Gold.example(demoProfile);personal=false;m=b.start;last='';masked=false
        if(a==='reset')trial=Gold.example(previewProfile)
        location.hash='accueil';render();break
      }
      await startPersonal()
      break
    case 'erase':{
      const ok=await askConfirm('Effacer mon budget local ?','Cette action supprime définitivement votre budget de ce navigateur. Exportez une sauvegarde JSON avant de continuer si vous souhaitez le conserver.','Effacer définitivement',true)
      if(ok){await Vault.access(null);markSaved(false);setChecklistDismissed(false);await action('switch');notify('Budget local effacé.')}
      break
    }
    case 'json':case 'csv':Vault.download(b,a==='csv');break
    case 'draft':Vault.download(draft);break
    case 'restore':
      form('Restaurer une sauvegarde',field('file','Fichier JSON','','file','required accept=".json"'),async(_,el)=>{
        const d=validate(JSON.parse(await el.file.files[0].text()))
        form('Remplacer le budget actuel ?',
          `<p class="prose">Aperçu du fichier validé : <strong>${d.accounts.length}</strong> compte${d.accounts.length>1?'s':''}, <strong>${d.projects.length}</strong> projet${d.projects.length>1?'s':''}, <strong>${d.ops.length}</strong> ligne${d.ops.length>1?'s':''} (début ${d.start}).</p><p class="helper-copy">Sauvegardez d’abord votre budget actuel si nécessaire.</p>${btn('json','Sauvegarder en JSON avant remplacement')}`,
          async()=>{await commit(d);m=d.start;render()},
          'Confirmer le remplacement'
        )
      },'Vérifier le fichier');break
    case 'settings':{
      const usedCats=new Set(b.ops.map(o=>o.cat))
      form('Format et catégories',
        pick('locale','Format régional',{'fr-BE':'Belgique (fr-BE)','fr-FR':'France (fr-FR)','fr-CH':'Suisse (fr-CH)'},b.locale)+
        '<div class="cat-list">'+b.categories.map((c,i)=>`<div class="cat-row">${field('c'+i,'Catégorie '+(i+1),c)}${!usedCats.has(c)&&b.categories.length>1?checkBox('del'+i,'Supprimer'):''}</div>`).join('')+'</div>'+
        field('new','Ajouter une catégorie','','text','placeholder="Ex. Voyages, Assurance…"'),
        f=>edit(d=>{
          d.locale=f.locale
          const renamed=b.categories.map((c,i)=>({old:c,next:(f['c'+i]||'').trim(),del:!usedCats.has(c)&&!!f['del'+i]}))
          const kept=renamed.filter(r=>!r.del)
          check(kept.length>0,'Conservez au moins une catégorie.')
          d.categories=kept.map(r=>r.next)
          const map=new Map(kept.map(r=>[r.old,r.next]))
          for(const o of d.ops)o.cat=map.get(o.cat)||o.cat
          if(f.new&&f.new.trim())d.categories.push(f.new.trim())
        })
      );break
    }
    case 'account':account(b.accounts.find(i=>i.id===k));break
    case 'project':case 'provision':if(!Object.keys(accounts()).length)return account();project(a==='provision');break
    case 'edit-project':if(p)project(!!p.provision,p);break
    case 'archive-project':
      if(p){
        const hasPending=r.due.some(o=>o.project===p.id)||b.ops.some(o=>o.project===p.id&&o.plan&&(o.repeat||o.date>now()))
        check(!r.saved[p.id]&&!hasPending,'Libérez la réserve et clôturez les échéances futures avant d’archiver ce projet.')
        await edit(d=>{d.projects.find(i=>i.id===p.id).archived=!p.archived})
      }
      break
    case 'unarchive-project':
      if(p)await edit(d=>{d.projects.find(i=>i.id===p.id).archived=false})
      break
    case 'delete-project':
      if(p){
        const ok=await askConfirm('Supprimer le projet ?','Supprimer « '+p.name+' » définitivement ?','Supprimer',true)
        if(ok)await edit(d=>{
          check(!d.ops.some(o=>o.project===p.id),'Ce projet possède un historique : archivez-le plutôt que de le supprimer.')
          d.projects=d.projects.filter(i=>i.id!==p.id)
        })
      }
      break
    case 'toggle-archived-projects':showArchivedProjects=!showArchivedProjects;render();break
    case 'sim-project':
      if(p){
        const v=r.saved[p.id]||0,gap=Math.max(0,p.target-v)
        const n=Math.max(1,1+(+p.date.slice(0,4)- +m.slice(0,4))*12+ +p.date.slice(5,7)- +m.slice(5))
        simPreset={c:(v/100).toFixed(2),v:(Math.ceil(gap/n)/100).toFixed(2),rate:2.5,n:Math.min(1200,n),when:'end',label:p.name}
        location.hash='simulateur'
      }
      break
    case 'preset':
      if(k==='demo')simPreset={c:0,v:100,rate:4,n:120,when:'end',label:''}
      if(k==='long')simPreset={c:1000,v:250,rate:5,n:240,when:'end',label:''}
      if(k==='zero')simPreset={c:0,v:100,rate:0,n:120,when:'end',label:''}
      render();break
    case 'deposit-plan':{
      const i=p.provision?2:0
      operation({type:'hold',project:p.id,account:p.account,g:i,label:p.name,cat:b.categories.at(-1),amount:Math.max(0,r.breakdown[i].remaining)},true)
      break
    }
    case 'hold':case 'release':case 'move':case 'pay':
      operation({type:a,project:k,account:a==='move'?Object.keys(accounts()).find(i=>i!==p.account):p.account,dest:p.account,g:p.provision?2:0,label:p.name,cat:b.categories.at(-1)})
      break
    case 'opening':openingForm();break
    case 'credit':operation({type:'out',g:1,cat:b.categories.includes('Crédit')?'Crédit':b.categories.at(-1),label:'Mensualité de crédit'},true,false,false,true);break
    case 'expense':operation({type:'out'},false,false,false,true);break
    case 'bill':operation({type:'out',cat:b.categories.includes('Logement')?'Logement':b.categories[0]},true,false,false,true);break
    case 'received':operation({type:'in'},false,false,false,true);break
    case 'income':operation({type:'in'},true,false,false,true);break
    case 'plan':case 'op':if(x?.included)openingForm(x);else operation(x,a==='plan',!!x);break
    case 'paid':
      if(x)operation({...x,date:x.date<=now()?x.date:now(),amount:x.left,link:k},false,false,true)
      break
    case 'duplicate':if(x)operation({...x,link:null,source:null,seed:undefined},x.plan);break
    case 'refund':if(x)operation({type:'refund',origin:k,account:x.account});break
    case 'delete':
      if(x){
        const scope=$('[name=scope]')?.value
        const ok=await askConfirm('Supprimer cette ligne ?',(x.label||x.cat)+' · '+money(x.amount)+' du '+x.date,'Supprimer',true)
        if(ok)await edit(d=>remove(d,x,scope))
      }
      break
    case 'split':split();break
    case 'don':{
      if(!r.incomes.length)throw Error('Ajoutez un revenu reçu ou attendu pour ce mois.')
      const ok=await askConfirm('Ouvrir Dons et dîme ?','Si vous venez de modifier les enveloppes, enregistrez-les d’abord pour ne pas perdre vos changements.','Continuer')
      if(!ok)return
      const incomes=r.incomes
      const donCat=b.categories.includes('Don')?'Don':b.categories.at(-1)
      form('Dons et dîme',incomes.map((o,i)=>checkBox('i'+i,name(o)+' · '+money(o.amount),true)).join('')+amt('rate','Pourcentage (%)',10),f=>{
        const amount=Math.round(sum(incomes,(x,i)=>f['i'+i]?x.amount:0)*cents(f.rate)/10000)
        check(amount>0,'Choisissez au moins un revenu et un pourcentage positif.')
        operation({amount,type:'out',cat:donCat,g:3,label:'Don'},true)
      },'Préparer la ligne');break
    }
    case 'report':
      if(x)form('Reporter le reliquat de '+money(x.left),field('when','Nouvelle échéance',m+'-01','date'),f=>edit(d=>{
        check(f.when>x.date,'Choisissez une date ultérieure.')
        ;(d.reports??={})[k]=f.when
      }))
      break
    case 'copy':{
      const old=report(b,shift(m,-1),now()).current.filter(o=>!o.repeat)
      form('Copier les prévisions du mois précédent',old.map((x,i)=>checkBox('o'+i,name(x)+' · '+money(x.amount),true)).join('')||none,f=>edit(d=>{
        old.forEach((x,i)=>{if(f['o'+i]){const {left,...o}=x;d.ops.push({...o,id:id(),date:m+'-'+[end(m).slice(-2),x.date.slice(-2)].sort()[0]})}})
      }))
      break
    }
    case 'more':limit+=60;filter();break
  }
}
document.addEventListener('click',e=>{
  if(!e.target.closest('.select-field')&&!e.target.closest('.date-field'))closeOpenPopovers()
  const tocBtn=e.target.closest('[data-open-help]')
  if(tocBtn){
    const root=tocBtn.closest('.help-wrap')
    const d=root?.querySelector(`[data-index="${tocBtn.dataset.openHelp}"]`)
    if(d){d.hidden=false;d.open=true;d.scrollIntoView({behavior:'smooth',block:'nearest'});d.querySelector('summary')?.focus()}
    return
  }
  const button=e.target.closest('[data-action]')
  if(button&&!busy)action(button.dataset.action).catch(fail)
  if(e.target.closest('#guide a')&&modal.open){e.preventDefault();guide.close();notify('Terminez la saisie avant de changer de page.')}
  else if(e.target.closest('dialog a')){guide.close();modal.close();mobileMenu.close()}
  else if(e.target===modal)modal.close()
  else if(e.target===guide)guide.close()
  else if(e.target===mobileMenu)mobileMenu.close()
  else if(e.target===videoDialog)closeVideoDialog()
})
if(videoDialog)videoDialog.addEventListener('close',()=>{if(dialogVideo){dialogVideo.destroy();dialogVideo=null}})
document.addEventListener('input',e=>{if(e.target.name==='search')search(e.target)})
window.onhashchange=()=>{modal.close();guide.close();confirmDialog.close();mobileMenu.close();closeVideoDialog();BudgetTour.close();render();main.focus();scrollTo(0,0)}
render()
