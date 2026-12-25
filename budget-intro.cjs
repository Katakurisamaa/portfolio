// Régénération des images du court métrage (FR, EN, NL), avec conservation de la voix FR intégrée.
// Usage : node budget-intro.cjs [fr|en|nl|all] [--audio-en=path] [--audio-nl=path]
const fs = require('node:fs')
const path = require('node:path')
const {pathToFileURL} = require('node:url')
const {execFileSync} = require('node:child_process')
const fps = 24

const COPY = {
  fr: {
    out: 'assets/video/intro-etudiant.mp4',
    role: 'Nathan  /  Étudiant',
    s1Title: 'Nathan reçoit sa bourse.',
    s1Question: 'Combien pourra-t-il dépenser ?',
    s2Title: 'Il répartit ses 700 €.',
    groups: ['Épargne', 'Dettes et crédits', 'Imprévus', 'Dépenses courantes'],
    s3Title: 'Il paie sa chambre.',
    s3In: 'Bourse reçue',
    s3Rent: 'Loyer payé',
    s3Bal: 'Solde du compte',
    s3Question: 'Peut-il tout dépenser ?',
    s4Title: 'Sur les 380 € du compte…',
    s4Bus: 'Bus à payer',
    s4Save: 'Épargne prévue',
    s4Prov: 'Pour les imprévus',
    s4Left: 'Reste pour le quotidien',
    s5Title: 'Ce midi, un repas à 8 €.',
    s5Rest: 'pour le reste du mois',
    s5Cta: 'À vous d’essayer avec Nathan.'
  },
  en: {
    out: 'assets/video/intro-etudiant-en.mp4',
    role: 'Nathan  /  Student',
    s1Title: 'Nathan gets his grant.',
    s1Question: 'How much can he spend?',
    s2Title: 'He splits his 700 €.',
    groups: ['Savings', 'Debts & loans', 'Emergencies', 'Daily spending'],
    s3Title: 'He pays his room rent.',
    s3In: 'Grant received',
    s3Rent: 'Rent paid',
    s3Bal: 'Account balance',
    s3Question: 'Can he spend it all?',
    s4Title: 'Out of 380 € in his account…',
    s4Bus: 'Bus pass due',
    s4Save: 'Planned savings',
    s4Prov: 'For emergencies',
    s4Left: 'Left for daily life',
    s5Title: 'Today, an 8 € meal.',
    s5Rest: 'for the rest of the month',
    s5Cta: 'Now try it with Nathan.'
  },
  nl: {
    out: 'assets/video/intro-etudiant-nl.mp4',
    role: 'Nathan  /  Student',
    s1Title: 'Nathan krijgt zijn beurs.',
    s1Question: 'Hoeveel kan hij uitgeven?',
    s2Title: 'Hij verdeelt zijn 700 €.',
    groups: ['Sparen', 'Schulden & leningen', 'Onvoorzien', 'Dagelijkse uitgaven'],
    s3Title: 'Hij betaalt zijn kamer.',
    s3In: 'Beurs ontvangen',
    s3Rent: 'Huur betaald',
    s3Bal: 'Rekeningsaldo',
    s3Question: 'Mag hij alles uitgeven?',
    s4Title: 'Van de 380 € op zijn rekening…',
    s4Bus: 'Bus nog te betalen',
    s4Save: 'Gepland sparen',
    s4Prov: 'Voor onvoorzien',
    s4Left: 'Over voor elke dag',
    s5Title: 'Vandaag, een maaltijd van 8 €.',
    s5Rest: 'voor de rest van de maand',
    s5Cta: 'Probeer het nu met Nathan.'
  }
}

async function animate(fps, second, T) {
  const c = document.createElement('canvas')
  c.width = 1080
  c.height = 900
  const ctx = c.getContext('2d')
  const mint = '#47e1c9', white = '#f4f8ff', soft = '#bbcede', blue = '#72d2ff'
  await Promise.all(['800 62px Manrope','700 48px Manrope','600 42px "Public Sans"'].map(f=>document.fonts.load(f,'À Nathan €')))
  function box(x,y,w,h,r,color) {
    ctx.beginPath()
    ctx.roundRect(x,y,w,h,r)
    ctx.fillStyle = color
    ctx.fill()
  }
  function line(points,color,width=8) {
    ctx.beginPath()
    for (const [x,y] of points) ctx.lineTo(x,y)
    ctx.lineJoin = ctx.lineCap = 'round'
    ctx.strokeStyle = color
    ctx.lineWidth = width
    ctx.stroke()
  }
  function text(str,x,y,size,color=white,align='center',max=964) {
    ctx.fillStyle = color
    ctx.textAlign = align
    ctx.textBaseline = 'middle'
    ctx.font = size>=48 ? '800 '+size+'px Manrope' : '600 '+size+'px "Public Sans"'
    ctx.fillText(str,x,y,max)
  }
  const ease = v=>1-(1-Math.max(0,Math.min(1,v)))**3
  const bg = ctx.createRadialGradient(510,170,0,510,170,830)
  bg.addColorStop(0,'#123239')
  bg.addColorStop(1,'#080e19')
  const frames = []
  for(let f=second*fps;f<(second+5)*fps;f++){
    const time=f/fps
    const start=[0,5,11,16,23].filter(t=>t<=time).at(-1)
    const t=time-start
    ctx.fillStyle=bg
    ctx.fillRect(0,0,c.width,c.height)
    line([[61,76],[61,40],[91,69],[121,40],[121,76]],mint,8)
    text('Mon budget',147,60,37,white,'left')
    text(T.role,1018,60,35,soft,'right')
    box(60,118,960,7,4,'#304655')
    box(60,118,Math.max(7,time*32),7,4,mint)
    function appear(delay,paint) {
      ctx.save()
      const progress=ease((t-delay)/.55)
      ctx.globalAlpha*=progress
      ctx.translate(0,24*(1-progress))
      paint()
      ctx.restore()
    }
    function amount(from,to,delay,y=434,size=145) {
      const n = Math.round(from+(to-from)*ease((t-delay)/.85))
      text(n+' €',540,y,size,mint)
    }
    function item(label,value,y,delay,color=white) {
      appear(delay,()=>{
        box(86,y-39,908,78,20,'#162939')
        text(label,120,y,42,soft,'left',635)
        text(value,960,y,48,color,'right')
      })
    }
    ctx.save()
    ctx.globalAlpha=start===0 ? 1 : .15+.85*ease(t/.45)
    if(start===0){
      text(T.s1Title,540,218,65)
      appear(.12,()=>{
        line([[406,361],[540,297],[674,361],[540,417],[406,361]],mint,12)
        line([[456,386],[456,438],[540,470],[624,438],[624,386]],blue,11)
        line([[674,363],[674,428]],mint,9)
        box(664,423,20,23,10,mint)
      })
      amount(0,700,.27,580)
      appear(.9,()=>text(T.s1Question,540,732,53))
    }else if(start===5){
      text(T.s2Title,540,210,63)
      const colors=[mint,blue,'#a4b7ce',white]
      let x=86
      ;[70,0,70,560].forEach((value,i)=>{
        const w=value/700*908
        if(w) box(x,286,w*ease(t/.8),23,6,colors[i])
        x+=w
        item(T.groups[i],value+' €',390+i*94,i*.44,colors[i])
      })
    }else if(start===11){
      text(T.s3Title,540,205,64)
      item(T.s3In,'700 €',328,.1)
      item(T.s3Rent,'− 320 €',425,.6,blue)
      appear(1,()=>{text(T.s3Bal,540,530,43,soft);amount(700,380,1,627,119)})
      appear(2,()=>text(T.s3Question,540,755,54))
    }else if(start===16){
      text(T.s4Title,540,200,62)
      item(T.s4Bus,'− 30 €',309,.1,blue)
      item(T.s4Save,'− 70 €',401,.7)
      item(T.s4Prov,'− 70 €',493,1.2)
      appear(1.55,()=>{text(T.s4Left,540,606,46);amount(380,210,1.55,708,130)})
    }else{
      text(T.s5Title,540,205,63)
      appear(.08,()=>{
        line([[438,338],[642,338],[607,402],[473,402],[438,338]],blue,12)
        line([[510,307],[503,285],[513,262]],mint,8)
        line([[562,307],[555,285],[565,262]],mint,8)
      })
      text('210 €  −  8 €',540,483,55,soft)
      amount(210,202,.65,605,132)
      text(T.s5Rest,540,710,48)
      appear(2.25,()=>text(T.s5Cta,540,782,39,mint))
    }
    ctx.restore()
    frames.push(c.toDataURL('image/jpeg',.965).split(',')[1])
  }
  document.body.textContent=frames.join('\n')
}

const edge=process.env.EDGE_PATH||'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'
const ffmpeg=process.env.FFMPEG_PATH||execFileSync('python',['-c','import imageio_ffmpeg as f; print(f.get_ffmpeg_exe())'],{encoding:'utf8'}).trim()

const args=process.argv.slice(2)
const mode=args.find(a=>!a.startsWith('--'))||'fr'
const audioFlag=lang=>{
  const f=args.find(a=>a.startsWith('--audio-'+lang+'='))
  return f?path.resolve(f.slice(('--audio-'+lang+'=').length)):null
}
const langs=mode==='all'?['fr','en','nl']:[mode]

function renderLang(lang){
  const T=COPY[lang]
  if(!T)throw Error('Langue inconnue : '+lang)
  const output=path.resolve(T.out)
  const audioIn=audioFlag(lang)||output
  if(!fs.existsSync(audioIn))throw Error('Piste audio introuvable : '+audioIn)
  const tmp=fs.mkdtempSync(path.resolve('budget-check-intro-'))
  const html=path.join(tmp,'frames.html')
  try{
    const mjpeg=path.join(tmp,'frames.mjpg')
    for(let second=0;second<30;second+=5){
      fs.writeFileSync(html,'<!doctype html><meta charset="utf-8"><style>body{display:none}</style><link rel="stylesheet" href="../assets/fonts.css"><body><script>('+animate.toString()+')('+fps+','+second+','+JSON.stringify(T)+')</script>')
      const result=execFileSync(edge,['--headless','--disable-gpu','--disable-extensions','--no-first-run','--disable-background-networking','--disable-crashpad-for-testing','--user-data-dir='+path.join(tmp,'profile'),'--dump-dom','--virtual-time-budget=5000',pathToFileURL(html).href],{maxBuffer:50*1024*1024,timeout:45000,windowsHide:true,stdio:['ignore','pipe','ignore']})
      const frames=result.toString().split('<body>')[1].split('</body>')[0].trim().split(/\r?\n/)
      if(frames.length!==5*fps)throw Error('Rendu incomplet · '+frames.length)
      fs.appendFileSync(mjpeg,Buffer.concat(frames.map(s=>Buffer.from(s,'base64'))))
      console.log(lang,second+5,'s')
    }
    const film=path.join(tmp,'intro.mp4')
    const audioArgs=audioIn===output?['-map','1:a:0','-c:a','copy']:['-map','1:a:0','-c:a','aac','-b:a','96k']
    execFileSync(ffmpeg,['-hide_banner','-loglevel','error','-y','-f','mjpeg','-framerate',String(fps),'-i',mjpeg,
      '-i',audioIn,'-map','0:v:0',...audioArgs,'-vcodec','libx264','-threads','4','-pix_fmt','yuv420p','-crf','17','-movflags','+faststart','-shortest',film],{windowsHide:true})
    fs.copyFileSync(film,output)
    execFileSync(ffmpeg,['-hide_banner','-loglevel','error','-y','-ss','2','-i',output,'-frames:v','1','-q:v','2',output.replace('.mp4','.jpg')],{windowsHide:true})
    console.log('OK:',output)
  } finally {
    if(path.dirname(tmp)===process.cwd()&&/^budget-check-intro-[a-zA-Z0-9]{6}$/.test(path.basename(tmp)))
      fs.rmSync(tmp,{recursive:true,maxRetries:4})
  }
}

for(const lang of langs)renderLang(lang)
