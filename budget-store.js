'use strict';
const Vault=(()=>{
let db,rev=0
const tabId=typeof crypto!=='undefined'&&crypto.randomUUID?crypto.randomUUID():String(Math.random())
const channel=typeof window!=='undefined'&&typeof BroadcastChannel!=='undefined'?new BroadcastChannel('bm-budget-sync'):null
const listeners=new Set()
if(channel){
  channel.onmessage=e=>{
    if(e.data?.tabId&&e.data.tabId!==tabId){
      listeners.forEach(fn=>{try{fn(e.data)}catch{}})
    }
  }
}
function onExternalChange(fn){
  listeners.add(fn)
  return ()=>listeners.delete(fn)
}
async function access(value){
  if(!db)db=await new Promise((ok,no)=>{
    const req=indexedDB.open('bm-budget',1)
    req.onupgradeneeded=()=>req.result.createObjectStore('budget')
    req.onsuccess=()=>ok(req.result)
    req.onerror=()=>no(req.error)
  })
  return new Promise((ok,no)=>{
    const t=db.transaction('budget',value===undefined?'readonly':'readwrite'),s=t.objectStore('budget'),req=s.get('local')
    let row,conflict=false
    req.onsuccess=()=>{
      row=req.result||{rev:0}
      if(value===undefined)return
      if(row.rev!==rev){conflict=true;t.abort();return}
      row={rev:rev+1,value};s.put(row,'local')
    }
    t.oncomplete=()=>{
      rev=row.rev
      if(value!==undefined&&channel){
        try{channel.postMessage({tabId,rev,erased:value===null})}catch{}
      }
      ok(row.value)
    }
    t.onabort=()=>no(Error(conflict?'Budget modifié dans un autre onglet. Exportez votre brouillon puis rechargez.':'Échec du stockage local. Exportez votre brouillon.'))
  })
}
function csvText(b){
  const quote=s=>'"'+String(s??'').replace(/^([\s\t\r]*[=+@-])/,"'$1").replaceAll('"','""')+'"'
  const numCell=v=>'"'+(v/100).toFixed(2).replace('.',',')+'"'
  const accMap=new Map(b.accounts.map(a=>[a.id,a.name]))
  const projMap=new Map(b.projects.map(p=>[p.id,p.name]))
  const header=['Date','Type','Compte','Destination','Montant EUR','Flux signé EUR','Catégorie','Enveloppe','Projet','Libellé','Note'].map(quote).join(';')
  const lines=b.ops.filter(x=>!x.plan).sort((a,c)=>a.date.localeCompare(c.date)).map(x=>[
    quote(x.date),
    quote(x.included?'Revenu déjà compris dans le solde initial':Gold.types[x.type]),
    quote(accMap.get(x.account)||''),
    quote(accMap.get(x.dest)||''),
    numCell(x.amount),
    numCell(x.type==='move'?0:Gold.flow(x)),
    quote(x.cat),
    quote(Gold.groups[x.g]||''),
    quote(projMap.get(x.project)||''),
    quote(x.label||''),
    quote(x.note||'')
  ].join(';'))
  return '\ufeff'+[header,...lines].join('\r\n')
}
function download(b,csv=false){
  const raw=csv?csvText(b):JSON.stringify(b,null,2)
  const a=document.createElement('a')
  a.href=URL.createObjectURL(new Blob([raw],{type:csv?'text/csv;charset=utf-8':'application/json;charset=utf-8'}))
  a.download='mon-budget.'+(csv?'csv':'json')
  a.click()
  setTimeout(()=>URL.revokeObjectURL(a.href),3000)
}
return {access,download,csvText,onExternalChange}
})()
if(typeof module!=='undefined')module.exports=Vault
