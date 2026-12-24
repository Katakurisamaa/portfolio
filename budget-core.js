'use strict';
const Gold=(()=>{
const types={in:'Revenu',out:'Dépense',move:'Virement',refund:'Remboursement reçu',hold:'Réservation',release:'Libération',pay:'Paiement sur réserve'}
const accountTypes={checking:'Compte courant',cash:'Espèces',savings:'Épargne'}
const groups=['Épargne et placements','Dettes et crédits','Réserves et provisions','Dépenses courantes']
const check=(ok,msg='Données invalides ou incomplètes.')=>{if(!ok)throw Error(msg)}
const id=()=>crypto.randomUUID()
const month=d=>d.slice(0,7)
const shift=(m,k)=>new Date(Date.UTC(+m.slice(0,4),+m.slice(5)-1+k,1)).toISOString().slice(0,7)
const end=m=>new Date(Date.parse(shift(m,1)+'-01')-86400000).toISOString().slice(0,10)
const at=(m,d)=>m+'-'+[end(m).slice(-2),d.slice(-2)].sort()[0]
const valid=d=>typeof d==='string'&&/^[1-8]\d{3}-\d\d-\d\d$/.test(d)&&Number.isFinite(Date.parse(d))&&new Date(d).toISOString().startsWith(d)
const sum=(a,f)=>a.reduce((s,x)=>s+f(x),0)
function cents(v){
  const s=String(v).trim().replace(/[\s\u00a0\u202f]+/g,'').replace(',','.')
  check(/^-?\d{1,12}(\.\d{1,2})?$/.test(s),'Indiquez un montant avec deux décimales au maximum.')
  return Math.round(Number(s)*100)
}
function empty(m){
  return {version:1,id:id(),currency:'EUR',locale:'fr-BE',start:m,accounts:[],projects:[],ops:[],plans:{},categories:['Salaire','Logement','Courses','Transport','Crédit','Loisirs','Santé','Don','Autre']}
}
// Deux exemples simples, sans crédit ni épargne obligatoire.
// Les paiements utilisent les mêmes liens prévision / réalisation que la démo familiale.
function example(profile){
  if(profile==='family')return demo()
  const student=profile==='student'
  const b=empty('2027-03')
  b.accounts=[{id:'a',name:student?'Compte étudiant':'Compte courant',kind:'checking',initial:0,date:'2027-03-01'}]
  b.plans[b.start]={values:student
    ?[[1000,'%'],[0,'€'],[1000,'%'],[8000,'%']]
    :[[1500,'%'],[0,'€'],[500,'%'],[8000,'%']],note:''}
  b.categories.push('Bourse','Aide familiale','Job étudiant','Études','Repas')
  function item(day,type,amount,cat,label,paid){
    const x={date:'2027-03-'+day,type,amount,cat,label,g:3,account:'a'}
    const plan={...x,id:id(),plan:true,fixed:true}
    b.ops.push(plan)
    if(paid)b.ops.push({...x,id:id(),link:plan.id})
  }
  item('02','in',student?70000:165000,student?'Bourse':'Salaire',student?'Bourse reçue':'Salaire reçu',true)
  item('05','out',student?32000:75000,'Logement',student?'Chambre étudiante':'Loyer',true)
  item('20','out',student?3000:8500,student?'Transport':'Logement',student?'Abonnement de bus':'Électricité',false)
  return b
}
function demo(){
  const b=empty('2027-03')
  b.accounts=[
    {id:'a',name:'Compte courant',kind:'checking',initial:40000,date:'2027-03-01'},
    {id:'b',name:'Livret',kind:'savings',initial:60000,date:'2027-03-01'}
  ]
  b.projects=[{id:'p',name:'Imprévus',target:120000,date:'2027-08-31',account:'b'}]
  b.plans[b.start]={values:[[2000,'%'],[30000,'€'],[800,'%'],[6000,'%']],note:''}
  function add(day,type,amount,cat,g,extra={}){
    const x={id:id(),date:'2027-03-'+day,type,amount,cat,g,account:'a',...extra}
    b.ops.push(x);return x
  }
  add('01','hold',60000,'Autre',2,{account:'b',project:'p',seed:true,label:'Réserve initiale · Imprévus'})
  for(const [d,t,v,c,g] of [['02','in',250000,'Salaire',3],['05','out',90000,'Logement',3],['20','out',30000,'Crédit',1]]){
    const p=add(d,t,v,c,g,{plan:true,fixed:true})
    if(d!=='20')add(d,t,v,c,g,{link:p.id})
  }
  add('08','move',10000,'Autre',2,{dest:'b',project:'p',label:'Virement · Imprévus'})
  return b
}
const flow=x=>x.included||['hold','release'].includes(x.type)?0:['in','refund'].includes(x.type)?x.amount:-x.amount
const reserve=x=>!x.project?0:['move','hold'].includes(x.type)?x.amount:['pay','release'].includes(x.type)?-x.amount:0
const envelopeAmount=x=>x.type==='refund'?-x.amount:x.amount
const countsInGroup=(x,g)=>{
  if(x.g!==g||x.seed||['in','release'].includes(x.type))return false
  // L'argent affecté à un projet est déjà compté lors de la réservation.
  if(x.type==='pay')return false
  return true
}
function occurrences(b,m){
  const rows=[]
  for(const x of b.ops){
    if(!x.plan||month(x.date)>m)continue
    if(!x.repeat){rows.push(x);continue}
    for(let k=month(x.date);k<=m;k=shift(k,x.repeat==='year'?12:1)){
      const date=at(k,x.date)
      if(x.until&&date>x.until)break
      if(!x.skip?.includes(k))rows.push({...x,id:x.id+'_'+k,source:x.id,date})
    }
  }
  return rows
}
function index(b){
  const months=new Map(),accounts=new Map()
  for(const x of b.ops){
    for(const [map,key] of [[months,month(x.date)],[accounts,x.account],[accounts,x.dest]]){
      if(!key)continue
      if(!map.has(key))map.set(key,[])
      map.get(key).push(x)
    }
  }
  return {months,accounts}
}
function report(b,m,today){
  const cut=today<end(m)?today:end(m),balances={},saved={},paid={},closed=new Set()
  for(const a of b.accounts)balances[a.id]=a.date<=cut?a.initial:0
  for(const p of b.projects)saved[p.id]=0
  const actual=b.ops.filter(x=>!x.plan&&x.date<=cut)
  for(const x of actual){
    balances[x.account]+=flow(x)
    if(x.dest)balances[x.dest]+=x.amount
    if(x.project)saved[x.project]+=reserve(x)
    if(x.link){paid[x.link]=(paid[x.link]||0)+x.amount;if(x.close)closed.add(x.link)}
  }
  const plans=occurrences(b,m).map(x=>({...x,originalDate:x.date,date:b.reports?.[x.id]||x.date,left:closed.has(x.id)?0:x.amount-(paid[x.id]||0)}))
  const due=plans.filter(x=>x.left>0&&month(x.date)<=m).sort((a,b)=>a.date.localeCompare(b.date))
  const current=plans.filter(x=>month(x.date)===m)
  const monthActual=actual.filter(x=>month(x.date)===m)
  // Les encaissements sans prévision constituent leur propre ligne budgétaire.
  // Une prévision encaissée est comptée une seule fois, même en plusieurs fois.
  const incomes=current.filter(x=>x.type==='in').map(x=>({...x,amount:(paid[x.id]||0)+x.left}))
    .concat(monthActual.filter(x=>x.type==='in'&&!x.link))
  const base=sum(incomes,x=>x.amount)
  const received=sum(monthActual,x=>x.type==='in'?x.amount:0)
  const released=sum(monthActual,x=>x.type==='release'?x.amount:0)
  const resources=base+released
  const values=b.plans[m]?.values||groups.map(()=>[0,'€'])
  const shares=values.map(([v,u])=>u==='€'?v:Number((BigInt(base)*BigInt(v)+5000n)/10000n))
  const total=sum(Object.values(balances),v=>v)
  const forecast=total+(m<month(today)?0:sum(due,x=>x.type==='move'?0:flow({...x,amount:x.left}))+sum(b.accounts,a=>a.date>cut&&a.date<=end(m)?a.initial:0))
  // Un paiement lié remplace la part correspondante de la prévision.
  // Une opération distincte s'ajoute au reliquat, même dans la même catégorie.
  const breakdown=groups.map((label,i)=>{
    const entries=current.filter(x=>countsInGroup(x,i))
    const movements=monthActual.filter(x=>countsInGroup(x,i))
    const pending=due.filter(x=>countsInGroup(x,i)&&x.type!=='refund')
    const planned=sum(entries,envelopeAmount)
    const realized=sum(movements,envelopeAmount)
    const outstanding=sum(pending,x=>x.left)
    const committed=realized+outstanding
    const share=shares[i]
    return {group:i,label,share,planned,realized,outstanding,committed,
      remaining:share-committed,planDelta:planned-realized,shareDelta:share-realized,
      entries,movements,pending}
  })
  const allocated=sum(shares,v=>v)
  const rest=base-allocated
  const hasPlan=values.some(([v])=>v>0)
  const committed=sum(breakdown,g=>g.committed)
  const balance=resources-(hasPlan?allocated:committed)
  const over=hasPlan?breakdown.filter(g=>g.remaining<0):[]
  const fixedIds=new Set(plans.filter(o=>o.fixed).map(o=>o.id))
  const fixed=sum(breakdown[3].movements,o=>o.fixed||fixedIds.has(o.link)?envelopeAmount(o):0)
    +sum(breakdown[3].pending,o=>o.fixed?o.left:0)
  return {total,balances,saved,free:total-sum(Object.values(saved),v=>v),forecast,base,values,shares,rest,due,current,
    actual:monthActual,breakdown,incomes,received,released,resources,committed,allocated,balance,hasPlan,over,
    fixed,variable:breakdown[3].committed-fixed}
}
function validate(b){
  const str=v=>typeof v==='string'&&v.trim()&&v.length<=500
  const key=v=>str(v)&&/^[a-zA-Z0-9][a-zA-Z0-9_-]*$/.test(v)&&!(v in Object.prototype)
  const money=v=>Number.isSafeInteger(v)&&Math.abs(v)<1e14
  check(b&&typeof b==='object'&&b.version===1&&key(b.id)&&b.currency==='EUR'&&['fr-BE','fr-FR','fr-CH'].includes(b.locale)&&valid(b.start+'-01'))
  check(Array.isArray(b.categories)&&b.categories.length&&b.categories.every(str)&&new Set(b.categories).size===b.categories.length)
  const ids=new Map()
  for(const list of [b.accounts,b.projects,b.ops]){
    check(Array.isArray(list))
    for(const x of list){check(key(x.id)&&!ids.has(x.id)&&valid(x.date),'Date ou identifiant invalide.');ids.set(x.id,x)}
  }
  const acc=k=>b.accounts.find(a=>a.id===k),proj=k=>b.projects.find(a=>a.id===k)
  for(const a of b.accounts){
    check(str(a.name)&&money(a.initial)&&[undefined,true,false].includes(a.archived)&&[undefined,'checking','cash','savings'].includes(a.kind),'Compte invalide.')
  }
  for(const p of b.projects){
    check(str(p.name)&&money(p.target)&&p.target>0&&acc(p.account)&&[undefined,true,false].includes(p.provision)&&[undefined,true,false].includes(p.archived),'Projet invalide.')
  }
  check(b.plans&&Object.getPrototypeOf(b.plans)===Object.prototype)
  for(const [m,p] of Object.entries(b.plans))check(valid(m+'-01')&&typeof p.note==='string'&&Array.isArray(p.values)&&p.values.length===4&&p.values.every(([v,u])=>money(v)&&v>=0&&['€','%'].includes(u)))
  const used={},held={},refunds={},included={},closed=new Set()
  for(const x of [...b.ops].sort((a,b)=>a.date.localeCompare(b.date))){
    check(typeof x.type==='string'&&Object.hasOwn(types,x.type)&&money(x.amount)&&x.amount>0&&b.categories.includes(x.cat)&&[0,1,2,3].includes(x.g),'Vérifiez type, catégorie et montant positif.')
    check([x.plan,x.close,x.fixed,x.seed].every(v=>v===undefined||typeof v==='boolean')&&[x.label,x.note].every(v=>v===undefined||typeof v==='string'))
    check(acc(x.account)?.date<=x.date,'Opération antérieure à l’ouverture du compte.')
    if(x.included!==undefined){
      const a=acc(x.account)
      check(x.included===true&&x.type==='in'&&!x.plan&&!x.link&&!x.project&&x.date===a.date,'Seul un revenu du solde de départ peut être identifié ici.')
      included[a.id]=(included[a.id]||0)+x.amount
      check(included[a.id]<=a.initial,'La somme déjà comprise dans le solde de départ dépasse ce solde.')
    }
    check(x.type==='move'?x.dest!==x.account&&acc(x.dest)?.date<=x.date:!x.dest,'Choisissez deux comptes distincts déjà ouverts.')
    check(!x.source&&(!x.project||key(x.project))&&(!x.origin||key(x.origin))&&(!x.dest||key(x.dest)))
    if(x.repeat)check(x.plan&&['month','year'].includes(x.repeat)&&(!x.until||valid(x.until)&&x.until>=x.date)&&(!x.skip||Array.isArray(x.skip)&&x.skip.every(m=>valid(m+'-01'))))
    if(x.project||['hold','release','pay'].includes(x.type)){
      check(proj(x.project)?.account===(x.dest||x.account),'Vérifiez le compte du projet.')
      if(!x.plan){held[x.project]=(held[x.project]||0)+reserve(x);check(held[x.project]>=0,'Réserve insuffisante.')}
    }
    if(x.type==='refund'){
      const orig=b.ops.find(o=>o.id===x.origin)
      check(orig&&!orig.plan&&['out','pay'].includes(orig.type)&&orig.date<=x.date&&orig.cat===x.cat&&orig.g===x.g,'Sélectionnez la dépense d’origine.')
      refunds[x.origin]=(refunds[x.origin]||0)+x.amount
      check(refunds[x.origin]<=orig.amount,'Le remboursement dépasse la dépense.')
    }
    if(x.link){
      check(key(x.link)&&!x.plan)
      const suffix=x.link.slice(-7)
      const p=ids.get(x.link)||(valid(suffix+'-01')&&occurrences(b,suffix).find(o=>o.id===x.link))
      check(p?.plan&&(!p.repeat||p.source),'Prévision introuvable.')
      check(p.account===x.account&&p.type===x.type&&p.dest===x.dest&&p.project===x.project&&!closed.has(x.link),'Paiement incompatible ou déjà soldé.')
      used[x.link]=(used[x.link]||0)+x.amount
      check(used[x.link]<=p.amount,'Montant supérieur au reliquat.')
      if(x.close)closed.add(x.link)
    }
  }
  if(b.reports){
    check(Object.getPrototypeOf(b.reports)===Object.prototype)
    for(const [k,v] of Object.entries(b.reports))check(key(k)&&valid(v)&&occurrences(b,month(v)).some(x=>x.id===k&&x.date<=v))
  }
  return b
}
function simulate(c,v,r,n,first){
  check(c>=0&&v>=0&&r>-1&&Number.isInteger(n)&&n>=0&&n<=1200,'Vérifiez les paramètres.')
  let value=c,rows=[[0,c,c]],factor=(1+r)**(1/12)
  for(let i=1;i<=n;i++){
    value=first?(value+v)*factor:value*factor+v
    if(i%12===0||i===n)rows.push([i,c+i*v,value])
  }
  check(Number.isFinite(value),'Résultat hors limites.')
  return rows
}
return {types,accountTypes,groups,check,id,month,shift,end,valid,sum,cents,empty,demo,example,flow,reserve,index,report,validate,simulate}
})()
if(typeof module!=='undefined')module.exports=Gold
