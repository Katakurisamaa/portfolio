const assert=require('node:assert/strict')
const Gold=require('./budget-core')
global.Gold=Gold
const Vault=require('./budget-store')
const {demo,validate,report,simulate,end,shift,index,cents}=Gold
const t='2027-03-15',m=t.slice(0,7)
const view=b=>report(validate(b),m,t)
const b=demo()
const add=fields=>b.ops.push({id:'test',date:t,type:'out',amount:4250,g:3,account:'a',cat:'Courses',...fields})

// Les exemples guidés utilisent exactement le même moteur que le suivi personnel.
for(const [profile,balance,estimated] of [['student',38000,35000],['solo',90000,81500],['family',260000,230000]]){
  const scenario=Gold.example(profile)
  const {total,forecast}=view(scenario)
  assert.equal(total,balance)
  assert.equal(forecast,estimated)
}
const student=Gold.example('student')
student.ops.push({id:'meal',account:'a',type:'out',amount:800,cat:'Repas',date:t,g:3})
assert.equal(view(student).forecast,34200)
assert.equal(view(student).total,37200)

// T01 — Répartition
assert.deepEqual(view(b).shares,[50000,30000,20000,150000])
b.plans[m].values[1][0]+=5000
assert.equal(view(b).rest,-5000)
b.plans[m].values[1][0]-=5000

// T02 — Soldes & breakdown (la réserve initiale seed ne gonfle pas le réalisé mensuel)
const s=view(b)
assert.deepEqual([s.balances.a,s.balances.b,s.total,s.free,s.forecast],[190000,70000,260000,190000,230000])
assert.equal(s.breakdown[2].realized,10000)
assert.equal(s.breakdown[3].realized,90000)

// T03 — Achat, annulation et anti-doublon
add({});assert.equal(view(b).total,255750);b.ops.pop()
assert.equal(view(b).total,260000)
add({link:b.ops[3].id});assert.throws(()=>validate(b));b.ops.pop()

// T04 — Dates, limites et séparateurs de milliers
assert.equal(end('2028-02'),'2028-02-29');assert.equal(shift('2027-12',1),'2028-01')
const dates=demo()
dates.ops=[{...dates.ops[3],date:'2028-01-31',repeat:'month'}]
assert.deepEqual(report(dates,'2028-03',t).due.map(x=>x.date),['2028-01-31','2028-02-29','2028-03-31'])
assert.equal(report(dates,m,t).base,0)
dates.accounts[0].initial=-100;assert.equal(view(dates).balances.a,-100)
for(const fields of [{type:'move',dest:'a'},{type:'release',project:'p',account:'b',amount:80000},{amount:-50},{date:'2027-02-01'}]){
  add(fields);assert.throws(()=>view(b));b.ops.pop()
}
assert.equal(cents('12,50'),1250)
assert.equal(cents('2 500,50'),250050)
assert.equal(cents('1\u202f200.00'),120000)
assert.throws(()=>cents('1.001'))

// Types de comptes & archivage projet
const kinds=demo()
kinds.accounts[0].kind='cash'
assert.ok(validate(kinds))
kinds.accounts[0].kind='invalid'
assert.throws(()=>validate(kinds))

// T05 — Épargne & capitalisation mensuelle
for(const [n,r,v] of [[12,.04,122184],[120,.04,1466959],[120,0,1200000]]){
  assert.equal(Math.round(simulate(0,10000,r,n,false).at(-1)[2]),v)
}
assert.equal(simulate(100,50,0,0,false).at(-1)[2],100)
assert.throws(()=>simulate(0,100,-1,50,false))
assert.ok(simulate(0,100,.04,12,true).at(-1)[2]>simulate(0,100,.04,12,false).at(-1)[2])

// T06 — Restauration en mémoire & sécurité CSV
const clone=validate(JSON.parse(JSON.stringify(b)))
assert.deepEqual(clone,b);clone.ops.push(clone.ops[0]);assert.throws(()=>validate(clone));assert.deepEqual(view(b),s)
const csvDemo=Vault.csvText(b)
assert.ok(csvDemo.includes('"-900,00"')&&csvDemo.includes('"2500,00"')&&csvDemo.includes('"Imprévus"'))
const hostile=demo()
hostile.ops.push({id:'csv1',date:t,type:'out',amount:100,g:3,account:'a',cat:'Courses',label:'=SUM(A1)',note:'@cmd'})
const csvHostile=Vault.csvText(validate(hostile))
assert.ok(csvHostile.includes('"\'=SUM(A1)"')&&csvHostile.includes('"\'@cmd"'))

// T07 — Réserves (payer 80 € sur la réserve ne gonfle pas l’effort Réserves)
add({type:'pay',project:'p',account:'b',amount:8000,g:2})
const p=view(b)
assert.deepEqual([p.balances.b,p.saved.p,p.total,p.free],[62000,62000,252000,190000])
assert.equal(p.breakdown[2].realized,10000)
b.ops.pop()

// T08 — Paiements partiels, clôture et report unique
add({link:b.ops[5].id,amount:12000,g:1,cat:'Crédit'})
assert.deepEqual([view(b).total,view(b).forecast,view(b).due[0].left],[248000,230000,18000])
assert.equal(report(b,'2027-04',t).due.length,1)
b.reports={[b.ops[5].id]:'2027-04-04'}
assert.equal(view(b).due.length,0)
assert.equal(report(b,'2027-04',t).due[0].left,18000)
assert.equal(report(b,'2027-04',t).due.length,1)
delete b.reports
b.ops.at(-1).close=true;assert.equal(view(b).forecast,248000)

// Remboursements
const refund=demo()
refund.ops.push({id:'refund',origin:refund.ops[4].id,type:'refund',cat:'Logement',date:t,g:3,account:'a',amount:12000})
assert.equal(view(refund).total,272000)
refund.ops.at(-1).amount=90001
assert.throws(()=>view(refund))

// Performance sur 10 000 opérations
const data=demo();data.ops=Array.from({length:10000},(_,i)=>({...b.ops[2],id:'op'+i,link:undefined}))
const start=performance.now()
const rows=index(data).accounts.get('a').filter(x=>x.date.startsWith(m)&&x.cat==='Salaire')
assert.equal(rows.length,10000)
console.log('Calculs T01–T08, CSV sécurisé, breakdown et restauration en mémoire OK. Indexation + filtre 10 000 lignes', (performance.now()-start).toFixed(2), 'ms')

// Répartition, trésorerie et balance du classeur
assert.equal(view(student).breakdown[3].remaining,20200)
assert.equal(view(student).fixed,35000)
assert.equal(view(student).variable,800)
assert.equal(view(student).base,70000)
assert.equal(view(student).balance,0)
const direct=Gold.example('student')
direct.ops=direct.ops.filter(o=>!o.plan||o.type!=='in')
const grant=direct.ops.find(o=>o.type==='in')
delete grant.link
assert.equal(view(direct).base,70000)
assert.equal(view(direct).forecast,35000)
grant.included=true
grant.date='2027-03-01'
direct.accounts[0].initial=70000
assert.equal(view(direct).base,70000)
assert.equal(view(direct).total,38000)
assert.equal(view(direct).forecast,35000)
assert.equal(Gold.flow(grant),0)
grant.amount++
assert.throws(()=>view(direct))
grant.amount--
direct.ops.push({id:'extra',account:'a',type:'out',amount:21001,cat:'Repas',date:t,g:3})
assert.equal(view(direct).over[0].remaining,-1)
assert.equal(view(direct).rest,0)
const release=demo()
release.ops.push({id:'release',type:'release',g:2,date:t,account:'b',amount:5000,cat:'Autre',project:'p'})
const rr=view(release)
assert.deepEqual([rr.released,rr.base,rr.resources,rr.balance,rr.total,rr.free],[5000,250000,255000,5000,260000,195000])
const part=demo()
part.ops.push({id:'part',account:'a',type:'out',cat:'Crédit',amount:12000,g:1,date:t,link:part.ops[5].id})
assert.equal(view(part).breakdown[1].committed,30000)
assert.equal(view(part).breakdown[1].remaining,0)
part.ops.at(-1).close=true
assert.equal(view(part).breakdown[1].remaining,18000)
const noPlan=demo()
noPlan.plans={}
assert.equal(view(noPlan).balance,120000)
assert.deepEqual(view(noPlan).over,[])
console.log('Quatre postes, engagements, contrôles et revenus sans doublon OK')

// Une bourse prévue et deux versements rapprochés gardent la même base.
const staged=Gold.example('student')
const paidGrant=staged.ops.find(x=>x.type==='in'&&!x.plan)
paidGrant.amount=25000
assert.deepEqual([view(staged).base,view(staged).received,view(staged).forecast],[70000,25000,35000])
staged.ops.push({...paidGrant,id:'second',amount:45000})
assert.deepEqual([view(staged).base,view(staged).received,view(staged).forecast],[70000,70000,35000])
staged.ops.push({...paidGrant,id:'job',amount:4000,link:undefined,cat:'Job étudiant'})
assert.equal(view(staged).base,74000)
assert.equal(view(staged).shares[0],7400)
assert.equal(view(staged).rest,0)
// Le projet d’épargne utilise S1. La prévision ne débite pas le compte.
const goal=Gold.example('student')
goal.projects.push({id:'goal',name:'Ordinateur',account:'a',target:50000,date:'2027-10-01'})
goal.ops.push({id:'holdPlan',plan:true,account:'a',type:'hold',g:0,cat:'Autre',date:t,project:'goal',amount:7000})
assert.deepEqual([view(goal).free,view(goal).breakdown[0].remaining],[38000,0])
goal.ops.push({...goal.ops.at(-1),id:'actualHold',plan:false,link:'holdPlan',amount:2000})
assert.deepEqual([view(goal).free,view(goal).total,view(goal).breakdown[0].remaining],[36000,38000,0])
goal.ops.push({...goal.ops.at(-1),id:'actualHold2',amount:5000})
assert.deepEqual([view(goal).free,view(goal).breakdown[0].committed],[31000,7000])
console.log('Encaissement et mise en réserve en plusieurs fois OK')
