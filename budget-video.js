'use strict';
(function(){
  const DATA = {"duration":217.97,"chapters":[{"id":"discover","title":{"fr":"Comment essayer sans créer de compte ?","en":"How can I try a sample budget?","nl":"Hoe probeer ik een voorbeeldbudget?"},"start":2.6,"end":31.53,"duration":28.93},{"id":"overview","title":{"fr":"Combien me reste-t-il ce mois-ci ?","en":"How much is left this month?","nl":"Hoeveel heb ik deze maand nog over?"},"start":31.53,"end":55.93,"duration":24.4},{"id":"envelopes","title":{"fr":"Comment répartir mes revenus ?","en":"How do I split my income?","nl":"Hoe verdeel ik mijn inkomsten?"},"start":55.93,"end":80.93,"duration":25},{"id":"purchase","title":{"fr":"Comment enregistrer un achat ?","en":"How do I log a purchase?","nl":"Hoe registreer ik een aankoop?"},"start":80.93,"end":101.3,"duration":20.37},{"id":"budget","title":{"fr":"Comment prévoir et payer une facture ?","en":"How do I plan and pay a bill?","nl":"Hoe plan en betaal ik een factuur?"},"start":101.3,"end":126.77,"duration":25.47},{"id":"operations","title":{"fr":"Comment corriger une opération ?","en":"How do I correct a transaction?","nl":"Hoe verbeter ik een verrichting?"},"start":126.77,"end":148.19,"duration":21.42},{"id":"projects","title":{"fr":"Comment épargner pour un projet ?","en":"How do I save for a goal?","nl":"Hoe spaar ik voor een doel?"},"start":148.19,"end":172.81,"duration":24.62},{"id":"accounts_settings","title":{"fr":"Comment sauvegarder mon budget ?","en":"How do I back up my budget?","nl":"Hoe maak ik een back-up?"},"start":172.81,"end":197.55,"duration":24.74},{"id":"start","title":{"fr":"Comment créer mon premier budget ?","en":"How do I start my own budget?","nl":"Hoe maak ik mijn eerste budget?"},"start":197.55,"end":214.97,"duration":17.42}],"subs":{"fr":[[3.15,10.04,"Bienvenue dans Mon budget : un outil gratuit et 100 % privé pour décider où va chaque euro avant de le dépenser."],[10.32,17.76,"Sur l’écran de découverte, testez un profil fictif — Étudiant, Solo ou Famille — sans inscription et sans rien casser."],[18.04,25.43,"Les boutons plus et moins déplacent dix euros entre l’épargne et le quotidien, et le bouton d’essai montre tout de suite l’impact d’un achat."],[25.71,30.32,"Cliquez ensuite sur Explorer ce budget pour ouvrir le tableau de bord complet."],[32.08,42.04,"En haut, la barre d’outils rassemble vos raccourcis : Recommencer la démo, Créer votre budget, Comptes, Réglages, Masquer les montants en public et changer de thème."],[42.32,47.14,"Cliquez sur le mois actif pour naviguer dans l’année grâce au sélecteur de mois intégré."],[47.42,55.08,"L’accueil sépare clairement ce que vous avez sur vos comptes, ce qui est libre hors réserves, et votre fin de mois estimée après les factures à venir."],[56.48,65.24,"Le cœur de la méthode consiste à répartir vos revenus en quatre postes : Épargne, Dettes et crédits, Réserves et provisions, et Dépenses courantes."],[65.52,71.42,"Dépliez n’importe quelle enveloppe pour vérifier en un coup d’œil ce qui est prévu, réalisé et engagé."],[71.7,79.12,"Le bouton Répartir mes revenus permet de combiner euros et pourcentages, d’affecter un reliquat ou d’activer l’option Dons et dîme."],[81.48,85.94,"Pour enregistrer une dépense du quotidien, cliquez sur Noter un achat."],[86.22,92.03,"Saisissez le montant : l’application calcule immédiatement votre nouveau solde avant même de valider."],[92.31,100.45,"Choisissez la date dans le calendrier intégré, puis cliquez sur Enregistrer : votre trésorerie et votre enveloppe se mettent à jour instantanément."],[101.85,109.19,"Dans l’onglet Budget, vous préparez vos échéances avec Nouvelle prévision, consultez la Synthèse annuelle ou copiez le mois précédent."],[109.47,117.89,"Quand une facture est réglée, cliquez sur Marquer comme payé : vous pouvez même enregistrer un paiement partiel, ici cent vingt euros sur trois cents."],[118.17,125.92,"Le solde baisse de cent vingt euros, les cent quatre-vingts euros restants demeurent prévus, et votre fin de mois reste exacte sans double comptage."],[127.32,131.54,"L’onglet Opérations réunit tout votre historique dans un seul journal."],[131.82,139,"Dépliez Rechercher et filtrer pour retrouver une ligne par mot-clé, compte, type, état, catégorie ou projet."],[139.28,147.2,"Cliquez sur n’importe quelle ligne pour la modifier, la dupliquer, lui associer un remboursement reçu ou la supprimer en toute sécurité."],[148.74,153.78,"Dans Projets, créez un objectif d’épargne ou une provision pour facture annuelle."],[154.06,161.72,"Chaque carte propose quatre actions claires : Réserver sur ce compte, Virer et réserver, Libérer, ou Payer avec la réserve."],[162,170.28,"Le bouton Simuler ouvre le simulateur d’épargne : sa double courbe compare le capital acquis au total versé en capitalisation mensuelle exacte."],[173.36,181.23,"L’écran Comptes distingue comptes courants, espèces et livrets d’épargne, avec les entrées, les sorties et le disponible libre de chacun."],[181.51,190.56,"Dans Réglages, sauvegardez votre budget complet en JSON pour changer d’appareil, exportez vos opérations en CSV pour Excel, ou personnalisez vos catégories."],[190.84,196.62,"Aucune donnée financière ne quitte votre appareil : tout reste stocké localement dans votre navigateur."],[198.1,205.85,"En cas de doute, l’onglet Aide offre un sommaire, un lexique et une recherche sans accents, accessible même au milieu d’un formulaire."],[206.13,214.12,"Prêt à commencer ? Cliquez sur Créer mon budget, indiquez votre solde actuel et prenez le contrôle de vos finances dès aujourd’hui."]],"en":[[3.15,9.85,"Welcome to Mon budget: a free, 100% private tool to decide where every euro goes before you spend it."],[10.13,17.76,"On the welcome screen, try a sample profile — Student, Solo, or Family — with no sign-up and zero risk."],[18.04,26.15,"The plus and minus buttons shift ten euros between savings and daily spending, and the try button instantly shows the impact of a purchase."],[26.43,29.69,"Then click Explore this budget to open the full dashboard."],[32.08,40.98,"At the top, the toolbar gathers your shortcuts: Reset demo, Create your budget, Accounts, Settings, Hide amounts in public, and switch theme."],[41.26,45.36,"Click the active month to jump anywhere in the year using the built-in month picker."],[45.64,53.82,"The home view clearly separates what sits in your accounts, what is free outside reserves, and your estimated month-end balance after upcoming bills."],[56.48,64.45,"The core method splits your income into four envelopes: Savings, Debts and loans, Reserves and provisions, and Everyday expenses."],[64.73,69.94,"Expand any envelope to see at a glance what is planned, spent, and still committed."],[70.22,77.61,"The Split my income button lets you mix euros and percentages, assign any remainder, or enable the optional Giving and tithe helper."],[81.48,84.84,"To record an everyday expense, click Log a purchase."],[85.12,90.16,"Enter the amount: the app immediately previews your new balance before you even save."],[90.44,96.39,"Pick the date in the built-in calendar and click Save: both your cash balance and your envelope update right away."],[101.85,108.31,"In the Budget tab, schedule bills with New forecast, check the Annual summary, or copy the previous month."],[108.59,115.93,"When a bill is paid, click Mark as paid: you can even record a partial payment, like one hundred and twenty euros out of three hundred."],[116.21,124.78,"Your balance drops by one hundred and twenty euros, the remaining one hundred and eighty stay scheduled, and your month-end forecast stays accurate with no double counting."],[127.32,131.83,"The Transactions tab gathers your entire history into one unified ledger."],[132.11,139.93,"Expand Search and filter to find any entry by keyword, account, type, status, category, or project."],[140.21,145.59,"Click any row to edit it, duplicate it, link a received refund, or safely delete it."],[148.74,153.76,"In Projects, create a savings goal or a sinking fund for an annual bill."],[154.04,161.65,"Each card offers four clear actions: Reserve on this account, Transfer and reserve, Release, or Pay from reserve."],[161.93,170.31,"The Simulate button opens the savings simulator: its dual curve compares total value against contributions using exact monthly compounding."],[173.36,181.69,"The Accounts screen separates checking accounts, cash, and savings, showing monthly inflows, outflows, and free balance for each."],[181.97,190.87,"In Settings, back up your full budget as JSON to switch devices, export transactions to CSV for spreadsheets, or customize your categories."],[191.15,196.24,"No financial data ever leaves your device: everything stays stored locally in your browser."],[198.1,205.78,"Whenever you need guidance, the Help tab offers a table of contents, glossary, and accent-free search — even while filling out a form."],[206.06,212.18,"Ready to start? Click Create my budget, enter your current balance, and take charge of your finances today."]],"nl":[[3.15,10.45,"Welkom bij Mon budget: een gratis en volledig privé hulpmiddel om vooraf te bepalen waar elke euro naartoe gaat."],[10.73,17.76,"Op het startscherm test je een voorbeeldprofiel — Student, Solo of Gezin — zonder account en zonder risico."],[18.04,25.89,"Met plus en min verplaats je tien euro tussen sparen en dagelijkse uitgaven, en de testknop toont meteen het effect van een aankoop."],[26.17,30.68,"Klik daarna op Verken dit budget om het volledige overzicht te openen."],[32.08,41.42,"Bovenaan bundelt de werkbalk je snelkoppelingen: Demo herstarten, Je budget maken, Rekeningen, Instellingen, Bedragen verbergen en het thema wisselen."],[41.7,46.67,"Klik op de actieve maand om met de ingebouwde maandkiezer door het jaar te bladeren."],[46.95,54.82,"Het overzicht scheidt helder wat op je rekeningen staat, wat vrij is buiten reserves, en je verwachte eindsaldo na komende facturen."],[56.48,65.41,"De kern van de methode verdeelt je inkomsten over vier posten: Sparen, Schulden en leningen, Reserves en voorzieningen, en Dagelijkse uitgaven."],[65.69,71.71,"Klap een envelop open om in één oogopslag te zien wat gepland, uitgegeven en vastgelegd is."],[71.99,80.08,"Met Inkomsten verdelen combineer je euro’s en percentages, wijs je het restbedrag toe of schakel je optioneel Giften en tienden in."],[81.48,86.04,"Om een dagelijkse uitgave te noteren, klik je op Een aankoop noteren."],[86.32,91.29,"Vul het bedrag in: de app toont meteen je nieuwe saldo nog vóór je opslaat."],[91.57,98.39,"Kies de datum in de ingebouwde kalender en klik op Opslaan: je saldo en envelop worden direct bijgewerkt."],[101.85,108.62,"In het tabblad Budget plan je rekeningen met Nieuwe planning, bekijk je het Jaaroverzicht of kopieer je de vorige maand."],[108.9,116.94,"Zodra een factuur betaald is, klik je op Markeren als betaald: ook een deelbetaling kan, zoals honderdtwintig euro op driehonderd."],[117.22,125.16,"Je saldo daalt met honderdtwintig euro, de resterende honderdtachtig blijft gepland, en je eindsaldo blijft kloppen zonder dubbeltelling."],[127.32,132.48,"Het tabblad Verrichtingen bundelt je volledige historiek in één overzichtelijk logboek."],[132.76,140.68,"Klap Zoeken en filteren open om elke regel te vinden op trefwoord, rekening, type, status, categorie of project."],[140.96,147.34,"Klik op een regel om die te wijzigen, te dupliceren, een terugbetaling te koppelen of veilig te verwijderen."],[148.74,153.78,"In Projecten maak je een spaardoel of een voorziening voor een jaarlijkse factuur aan."],[154.06,162.99,"Elke kaart biedt vier duidelijke acties: Reserveren op deze rekening, Overschrijven en reserveren, Vrijgeven, of Betalen uit reserve."],[163.27,171.96,"De knop Simuleren opent de spaarsimulator: de dubbele grafiek vergelijkt het eindkapitaal met je stortingen bij exacte maandelijkse kapitalisatie."],[173.36,181.47,"Het scherm Rekeningen onderscheidt zichtrekeningen, contant geld en spaarrekeningen, met maandelijkse inkomsten, uitgaven en vrij saldo."],[181.75,190.44,"In Instellingen maak je een volledige JSON-back-up voor een ander toestel, exporteer je verrichtingen naar CSV voor Excel of pas je categorieën aan."],[190.72,196.7,"Geen enkel financieel gegeven verlaat je toestel: alles blijft lokaal opgeslagen in je browser."],[198.1,204.94,"Bij twijfel biedt het tabblad Hulp een inhoudsopgave, woordenlijst en zoekfunctie — zelfs midden in een formulier."],[205.22,213.5,"Klaar om te beginnen? Klik op Mijn budget maken, vul je huidige saldo in en neem vandaag nog de regie over je financiën."]]}};

  const UI = {
    fr: {
      title: 'Guide vidéo complet',
      lead: 'Choisissez une question ou regardez le guide complet.',
      settings: 'Voix, sous-titres, format et vitesse',
      start: 'Voir comment créer mon budget',
      playLabel: 'Lancer la démonstration vidéo',
      playHint: 'Voix off et sous-titres synchronisés · FR · EN · NL',
      voice: 'Voix off',
      subs: 'Sous-titres',
      format: 'Format',
      speed: 'Vitesse',
      mute: 'Muet',
      off: 'Sans',
      desktop: '16:9 Bureau',
      mobile: '9:16 Mobile',
      chapters: 'Chapitres de la démonstration',
      downloads: 'Télécharger dans tous les formats (MP4 · WebM · MP3 · VTT)',
      dlVideo: 'Vidéo',
      dlAudio: 'Voix off (MP3)',
      dlSubs: 'Sous-titres (WebVTT)',
      captionReady: 'Cliquez sur lecture ou sur un chapitre pour démarrer la visite guidée.',
      close: 'Fermer'
    },
    en: {
      title: 'Complete video walkthrough',
      lead: 'Choose a question or watch the full guide.',
      settings: 'Voice, subtitles, format and speed',
      start: 'See how to start my first budget',
      playLabel: 'Play guided demo video',
      playHint: 'Synced voiceover & subtitles · FR · EN · NL',
      voice: 'Voiceover',
      subs: 'Subtitles',
      format: 'Aspect',
      speed: 'Speed',
      mute: 'Mute',
      off: 'Off',
      desktop: '16:9 Desktop',
      mobile: '9:16 Mobile',
      chapters: 'Walkthrough chapters',
      downloads: 'Download in all formats (MP4 · WebM · MP3 · VTT)',
      dlVideo: 'Video',
      dlAudio: 'Voiceover (MP3)',
      dlSubs: 'Subtitles (WebVTT)',
      captionReady: 'Press play or pick any chapter below to start the guided tour.',
      close: 'Close'
    },
    nl: {
      title: 'Volledige videorondleiding',
      lead: 'Kies een vraag of bekijk de volledige gids.',
      settings: 'Stem, ondertitels, formaat en snelheid',
      start: 'Bekijk hoe ik mijn budget maak',
      playLabel: 'Start de videodemonstratie',
      playHint: 'Gesynchroniseerde stem & ondertitels · FR · EN · NL',
      voice: 'Stem',
      subs: 'Ondertitels',
      format: 'Formaat',
      speed: 'Snelheid',
      mute: 'Stil',
      off: 'Uit',
      desktop: '16:9 Bureau',
      mobile: '9:16 Mobiel',
      chapters: 'Hoofdstukken van de demo',
      downloads: 'Downloaden in alle formaten (MP4 · WebM · MP3 · VTT)',
      dlVideo: 'Video',
      dlAudio: 'Stem (MP3)',
      dlSubs: 'Ondertitels (WebVTT)',
      captionReady: 'Druk op afspelen of kies een hoofdstuk hieronder om te starten.',
      close: 'Sluiten'
    }
  };

  const state = {
    audioLang: 'fr',
    subLang: 'fr',
    format: typeof window !== 'undefined' && window.innerWidth <= 640 ? '9x16' : '16x9',
    rate: 1
  };
  try {
    const saved = JSON.parse(sessionStorage.getItem('bm_video_prefs') || 'null');
    if (saved) {
      if (['fr', 'en', 'nl', 'mute'].includes(saved.audioLang)) state.audioLang = saved.audioLang;
      if (['fr', 'en', 'nl', 'off'].includes(saved.subLang)) state.subLang = saved.subLang;
      if (['16x9', '9x16'].includes(saved.format)) state.format = saved.format;
      if ([0.75, 1, 1.25, 1.5].includes(saved.rate)) state.rate = saved.rate;
    }
  } catch {}

  function savePrefs() {
    try { sessionStorage.setItem('bm_video_prefs', JSON.stringify(state)); } catch {}
  }

  function esc(s) {
    return String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }

  function fmtTime(sec) {
    const s = Math.max(0, sec === DATA.duration ? Math.round(sec) : Math.floor(sec));
    const m = Math.floor(s / 60);
    const r = s % 60;
    return m + ':' + String(r).padStart(2, '0');
  }

  function uiLang() {
    if (state.audioLang !== 'mute') return state.audioLang;
    if (state.subLang !== 'off') return state.subLang;
    return 'fr';
  }

  const activeInstances = new Set();

  function stopAll(except) {
    for (const inst of activeInstances) {
      if (inst !== except) inst.pause();
    }
  }

  function mount(container, opts) {
    opts = opts || {};
    let loaded = false;
    let loadedFormat = '';
    let loadedAudio = '';
    let isSeekingSwitch = false;
    let videoEl = null;
    let audioEl = null;

    const api = {
      pause() {
        if (videoEl && !videoEl.paused) videoEl.pause();
        if (audioEl && !audioEl.paused) audioEl.pause();
      },
      destroy() {
        this.pause();
        document.removeEventListener('fullscreenchange', syncNativeTracks);
        container.onclick = null;
        if (videoEl) {
          videoEl.onloadedmetadata = null;
          videoEl.removeAttribute('src');
          videoEl.innerHTML = '';
          videoEl.load();
        }
        if (audioEl) {
          audioEl.onloadedmetadata = null;
          audioEl.removeAttribute('src');
          audioEl.load();
        }
        activeInstances.delete(api);
      }
    };
    activeInstances.add(api);

    function currentChapter(t) {
      for (let i = DATA.chapters.length - 1; i >= 0; i--) {
        if (t >= DATA.chapters[i].start - 0.1) return DATA.chapters[i];
      }
      return DATA.chapters[0];
    }

    function currentCue(t, lang) {
      const list = DATA.subs[lang];
      if (!list) return '';
      for (let i = 0; i < list.length; i++) {
        const c = list[i];
        if (t >= c[0] && t <= c[1]) return c[2];
      }
      return '';
    }

    function renderShell() {
      const lang = uiLang();
      const t = UI[lang] || UI.fr;
      const isVert = state.format === '9x16';
      const poster = 'assets/video/poster-' + state.format + '.jpg';

      container.innerHTML = `
        <div class="bv-root${opts.inDialog ? ' is-dialog' : ''}">
          ${opts.inDialog ? `
            <div class="dialog-head bv-dialog-head">
              <div>
                <h2 id="video-dialog-title">${esc(t.title)}</h2>
                <p class="bv-subtitle">3 min 38 · FR · EN · NL</p>
              </div>
              <button type="button" class="icon-btn" data-bv-close aria-label="${esc(t.close)}">
                <svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg>
              </button>
            </div>
          ` : `
            <div class="bv-inline-head">
              <div>
                <h2>${esc(t.title)}</h2>
                <p class="bv-subtitle">${esc(t.lead)}</p>
              </div>
              <span class="bv-duration-pill num">3:38 · FR · EN · NL</span>
            </div>
          `}
          <div class="bv-body">
            <button type="button" class="bv-jump chip-btn" data-bv-first></button>
            <div class="bv-stage${isVert ? ' is-vertical' : ''}">
              <div class="bv-frame">
                <video class="bv-video" playsinline preload="none" poster="${poster}" controls controlslist="nodownload"></video>
                <audio class="bv-audio" preload="none"></audio>
                <button type="button" class="bv-play-cover" data-bv-start aria-label="${esc(t.playLabel)}">
                  <span class="bv-play-circle" aria-hidden="true">
                    <svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5.5v13l11-6.5z"/></svg>
                  </span>
                  <span class="bv-play-title">${esc(t.playLabel)}</span>
                  <span class="bv-play-meta">${esc(t.playHint)}</span>
                </button>
              </div>
            </div>

            <div class="bv-caption${state.subLang === 'off' ? ' is-hidden' : ''}" role="region" aria-label="${esc(t.subs)}">
              <span class="bv-caption-ch"></span>
              <p class="bv-caption-text">${esc(t.captionReady)}</p>
            </div>

            <details class="bv-settings">
              <summary></summary>
            <div class="bv-toolbar" role="region" aria-label="${esc(t.title)}">
              <div class="bv-control-group" role="group" aria-label="${esc(t.voice)}">
                <span class="bv-group-label">${esc(t.voice)}</span>
                <div class="bv-seg">
                  ${['fr', 'en', 'nl', 'mute'].map(k => `
                    <button type="button" class="bv-seg-btn" data-bv-audio="${k}" aria-pressed="${state.audioLang === k}">${k === 'mute' ? esc(t.mute) : k.toUpperCase()}</button>
                  `).join('')}
                </div>
              </div>
              <div class="bv-control-group" role="group" aria-label="${esc(t.subs)}">
                <span class="bv-group-label">${esc(t.subs)}</span>
                <div class="bv-seg">
                  ${['fr', 'en', 'nl', 'off'].map(k => `
                    <button type="button" class="bv-seg-btn" data-bv-sub="${k}" aria-pressed="${state.subLang === k}">${k === 'off' ? esc(t.off) : k.toUpperCase()}</button>
                  `).join('')}
                </div>
              </div>
              <div class="bv-control-group" role="group" aria-label="${esc(t.format)}">
                <span class="bv-group-label">${esc(t.format)}</span>
                <div class="bv-seg">
                  <button type="button" class="bv-seg-btn" data-bv-format="16x9" aria-pressed="${!isVert}">${esc(t.desktop)}</button>
                  <button type="button" class="bv-seg-btn" data-bv-format="9x16" aria-pressed="${isVert}">${esc(t.mobile)}</button>
                </div>
              </div>
              <div class="bv-control-group" role="group" aria-label="${esc(t.speed)}">
                <span class="bv-group-label">${esc(t.speed)}</span>
                <div class="bv-seg">
                  ${[0.75, 1, 1.25, 1.5].map(r => `
                    <button type="button" class="bv-seg-btn num" data-bv-rate="${r}" aria-pressed="${state.rate === r}">${r}×</button>
                  `).join('')}
                </div>
              </div>
            </div>
            </details>

            <div class="bv-chapters-wrap">
              <div class="bv-chapters-head">
                <h3>${esc(t.chapters)}</h3>
                <span class="bv-time-readout num">0:00 / ${fmtTime(DATA.duration)}</span>
              </div>
              <div class="bv-chapters">
                ${DATA.chapters.map((ch, idx) => `
                  <button type="button" class="bv-ch-btn" data-bv-chapter="${ch.id}" data-bv-start-sec="${ch.start}" ${idx === 0 ? 'aria-current="true"' : ''}>
                    <span class="bv-ch-time num">${fmtTime(ch.start)}</span>
                    <span class="bv-ch-title">${esc(ch.title[lang] || ch.title.fr)}</span>
                  </button>
                `).join('')}
              </div>
            </div>

            <details class="bv-downloads">
              <summary>${esc(t.downloads)}</summary>
              <div class="bv-dl-groups">
                <div class="bv-dl-row">
                  <span class="bv-dl-label">${esc(t.dlVideo)}</span>
                  <div class="bv-dl-chips">
                    <a class="chip-btn" href="assets/video/demo-16x9.mp4" download="mon-budget-demo-16x9.mp4">MP4 · 16:9</a>
                    <a class="chip-btn" href="assets/video/demo-16x9.webm" download="mon-budget-demo-16x9.webm">WebM · 16:9</a>
                    <a class="chip-btn" href="assets/video/demo-9x16.mp4" download="mon-budget-demo-9x16.mp4">MP4 · 9:16</a>
                    <a class="chip-btn" href="assets/video/demo-9x16.webm" download="mon-budget-demo-9x16.webm">WebM · 9:16</a>
                  </div>
                </div>
                <div class="bv-dl-row">
                  <span class="bv-dl-label">${esc(t.dlAudio)}</span>
                  <div class="bv-dl-chips">
                    <a class="chip-btn" href="assets/video/voice-fr.mp3" download="mon-budget-voix-fr.mp3">MP3 · FR</a>
                    <a class="chip-btn" href="assets/video/voice-en.mp3" download="mon-budget-voice-en.mp3">MP3 · EN</a>
                    <a class="chip-btn" href="assets/video/voice-nl.mp3" download="mon-budget-stem-nl.mp3">MP3 · NL</a>
                  </div>
                </div>
                <div class="bv-dl-row">
                  <span class="bv-dl-label">${esc(t.dlSubs)}</span>
                  <div class="bv-dl-chips">
                    <a class="chip-btn" href="assets/video/subtitles-fr.vtt" download="mon-budget-subtitles-fr.vtt">VTT · FR</a>
                    <a class="chip-btn" href="assets/video/subtitles-en.vtt" download="mon-budget-subtitles-en.vtt">VTT · EN</a>
                    <a class="chip-btn" href="assets/video/subtitles-nl.vtt" download="mon-budget-subtitles-nl.vtt">VTT · NL</a>
                  </div>
                </div>
              </div>
            </details>
          </div>
        </div>`;

      videoEl = container.querySelector('.bv-video');
      audioEl = container.querySelector('.bv-audio');
      bindEvents();
      syncTexts();
    }

    function ensureVideoSources(seekTime, shouldPlay) {
      if (!videoEl) return;
      const fmt = state.format;
      const needReload = !loaded || loadedFormat !== fmt;
      const cover = container.querySelector('.bv-play-cover');
      if (cover) cover.hidden = true;

      if (needReload) {
        isSeekingSwitch = true;
        loaded = true;
        loadedFormat = fmt;
        videoEl.poster = 'assets/video/poster-' + fmt + '.jpg';
        videoEl.innerHTML = `
          <source src="assets/video/demo-${fmt}.mp4" type="video/mp4">
          <source src="assets/video/demo-${fmt}.webm" type="video/webm">
          <track kind="subtitles" srclang="fr" label="Français" src="assets/video/subtitles-fr.vtt">
          <track kind="subtitles" srclang="en" label="English" src="assets/video/subtitles-en.vtt">
          <track kind="subtitles" srclang="nl" label="Nederlands" src="assets/video/subtitles-nl.vtt">
        `;
        videoEl.preload = 'metadata';
        videoEl.load();
        if (typeof seekTime === 'number') updatePlaybackUI(seekTime);
        videoEl.onloadedmetadata = () => {
          videoEl.onloadedmetadata = null;
          videoEl.playbackRate = state.rate;
          if (typeof seekTime === 'number' && seekTime > 0 && seekTime < videoEl.duration) {
            videoEl.currentTime = seekTime;
          }
          updatePlaybackUI(videoEl.currentTime);
          syncNativeTracks();
          applyAudioTrack(shouldPlay);
          isSeekingSwitch = false;
          if (shouldPlay) {
            stopAll(api);
            videoEl.play().catch(() => {});
          }
        };
      } else {
        if (typeof seekTime === 'number') {
          videoEl.currentTime = Math.max(0, Math.min(DATA.duration - 0.1, seekTime));
          if (audioEl && loadedAudio) audioEl.currentTime = videoEl.currentTime;
          updatePlaybackUI(videoEl.currentTime);
        }
        applyAudioTrack(shouldPlay);
        if (shouldPlay) {
          stopAll(api);
          videoEl.play().catch(() => {});
        }
      }
    }

    function applyAudioTrack(shouldPlay) {
      if (!videoEl || !audioEl) return;
      audioEl.onloadedmetadata = null;
      if (state.audioLang === 'mute') {
        videoEl.muted = true;
        audioEl.pause();
        return;
      }
      if (state.audioLang === 'fr') {
        audioEl.pause();
        videoEl.muted = false;
        return;
      }
      // EN or NL companion voiceover track
      videoEl.muted = true;
      const targetSrc = 'assets/video/voice-' + state.audioLang + '.mp3';
      if (loadedAudio !== targetSrc) {
        loadedAudio = targetSrc;
        audioEl.src = targetSrc;
        audioEl.preload = 'metadata';
        audioEl.load();
      }
      audioEl.playbackRate = videoEl.playbackRate || state.rate;
      audioEl.volume = videoEl.volume;
      const syncPlay = () => {
        try { audioEl.currentTime = videoEl.currentTime; } catch {}
        if (shouldPlay || !videoEl.paused) {
          audioEl.play().catch(() => {});
        }
      };
      if (audioEl.readyState >= 1) syncPlay();
      else audioEl.onloadedmetadata = syncPlay;
    }

    function syncNativeTracks() {
      if (!videoEl || !videoEl.textTracks) return;
      const inFs = document.fullscreenElement === videoEl;
      for (const tr of videoEl.textTracks) {
        tr.mode = inFs && state.subLang !== 'off' && tr.language === state.subLang ? 'showing' : 'disabled';
      }
    }

    function syncTexts() {
      const lang = uiLang();
      const t = UI[lang] || UI.fr;
      const curTime = videoEl ? videoEl.currentTime : 0;

      // Update active pressed states
      container.querySelectorAll('[data-bv-audio]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.bvAudio === state.audioLang)));
      container.querySelectorAll('[data-bv-sub]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.bvSub === state.subLang)));
      container.querySelectorAll('[data-bv-format]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.bvFormat === state.format)));
      container.querySelectorAll('[data-bv-rate]').forEach(b => b.setAttribute('aria-pressed', String(Number(b.dataset.bvRate) === state.rate)));

      // Update stage aspect class
      const stage = container.querySelector('.bv-stage');
      if (stage) stage.classList.toggle('is-vertical', state.format === '9x16');

      // Update translated headings & labels without destroying video playback!
      const h2 = container.querySelector(opts.inDialog ? '#video-dialog-title' : '.bv-inline-head h2');
      if (h2) h2.textContent = t.title;
      const sub = container.querySelector('.bv-subtitle');
      if (sub && !opts.inDialog) sub.textContent = t.lead;
      const settings = container.querySelector('.bv-settings summary');
      settings.textContent = t.settings + ' · ' + (state.audioLang === 'mute' ? t.mute : state.audioLang.toUpperCase());
      container.querySelector('[data-bv-first]').textContent = t.start + ' · ' + fmtTime(DATA.chapters.find(ch => ch.id === 'start').start);
      container.querySelector('[data-bv-close]')?.setAttribute('aria-label', t.close);
      const chTitle = container.querySelector('.bv-chapters-head h3');
      if (chTitle) chTitle.textContent = t.chapters;
      const dlSum = container.querySelector('.bv-downloads summary');
      if (dlSum) dlSum.textContent = t.downloads;
      const grpLabels = container.querySelectorAll('.bv-group-label');
      if (grpLabels.length >= 4) {
        grpLabels[0].textContent = t.voice;
        grpLabels[1].textContent = t.subs;
        grpLabels[2].textContent = t.format;
        grpLabels[3].textContent = t.speed;
      }
      const muteBtn = container.querySelector('[data-bv-audio="mute"]');
      if (muteBtn) muteBtn.textContent = t.mute;
      const offBtn = container.querySelector('[data-bv-sub="off"]');
      if (offBtn) offBtn.textContent = t.off;
      const deskBtn = container.querySelector('[data-bv-format="16x9"]');
      if (deskBtn) deskBtn.textContent = t.desktop;
      const mobBtn = container.querySelector('[data-bv-format="9x16"]');
      if (mobBtn) mobBtn.textContent = t.mobile;

      const coverTitle = container.querySelector('.bv-play-title');
      if (coverTitle) coverTitle.textContent = t.playLabel;
      const coverMeta = container.querySelector('.bv-play-meta');
      if (coverMeta) coverMeta.textContent = t.playHint;

      container.querySelectorAll('.bv-ch-btn').forEach((btn, i) => {
        const ch = DATA.chapters[i];
        const span = btn.querySelector('.bv-ch-title');
        if (span && ch) span.textContent = ch.title[lang] || ch.title.fr;
      });

      const capWrap = container.querySelector('.bv-caption');
      if (capWrap) capWrap.classList.toggle('is-hidden', state.subLang === 'off');

      updatePlaybackUI(curTime);
    }

    function updatePlaybackUI(curTime) {
      const lang = uiLang();
      const ch = currentChapter(curTime);
      const readout = container.querySelector('.bv-time-readout');
      if (readout) readout.textContent = fmtTime(curTime) + ' / ' + fmtTime(DATA.duration);

      container.querySelectorAll('.bv-ch-btn').forEach(b => {
        const active = b.dataset.bvChapter === ch.id;
        if (active) b.setAttribute('aria-current', 'true');
        else b.removeAttribute('aria-current');
      });

      const capCh = container.querySelector('.bv-caption-ch');
      const capTxt = container.querySelector('.bv-caption-text');
      if (capCh && ch) capCh.textContent = ch.title[state.subLang !== 'off' ? state.subLang : lang] || ch.title.fr;
      if (capTxt) {
        if (state.subLang === 'off') {
          capTxt.textContent = '';
        } else if (!loaded && curTime === 0) {
          capTxt.textContent = (UI[state.subLang] || UI.fr).captionReady;
        } else {
          const cue = currentCue(curTime, state.subLang);
          capTxt.textContent = cue || '…';
        }
      }
    }

    function bindEvents() {
      videoEl.addEventListener('play', () => {
        stopAll(api);
        const cover = container.querySelector('.bv-play-cover');
        if (cover) cover.hidden = true;
        if (!loaded) {
          ensureVideoSources(0, true);
          return;
        }
        if (state.audioLang === 'en' || state.audioLang === 'nl') {
          applyAudioTrack(true);
        }
      });

      videoEl.addEventListener('playing', () => {
        if (state.audioLang === 'en' || state.audioLang === 'nl') {
          if (Math.abs(audioEl.currentTime - videoEl.currentTime) > 0.18) {
            try { audioEl.currentTime = videoEl.currentTime; } catch {}
          }
          audioEl.playbackRate = videoEl.playbackRate;
          audioEl.play().catch(() => {});
        }
      });

      videoEl.addEventListener('pause', () => {
        if (!isSeekingSwitch && audioEl) audioEl.pause();
      });

      videoEl.addEventListener('waiting', () => {
        if (audioEl) audioEl.pause();
      });

      videoEl.addEventListener('ended', () => {
        if (audioEl) audioEl.pause();
      });

      videoEl.addEventListener('seeked', () => {
        if (audioEl && loadedAudio && (state.audioLang === 'en' || state.audioLang === 'nl')) {
          try { audioEl.currentTime = videoEl.currentTime; } catch {}
          if (!videoEl.paused) audioEl.play().catch(() => {});
        }
        updatePlaybackUI(videoEl.currentTime);
      });

      videoEl.addEventListener('ratechange', () => {
        if (audioEl) audioEl.playbackRate = videoEl.playbackRate;
      });

      videoEl.addEventListener('volumechange', () => {
        if (state.audioLang === 'en' || state.audioLang === 'nl') {
          if (audioEl) audioEl.volume = videoEl.volume;
          if (!videoEl.muted) videoEl.muted = true;
        }
      });

      videoEl.addEventListener('timeupdate', () => {
        const cur = videoEl.currentTime;
        if ((state.audioLang === 'en' || state.audioLang === 'nl') && audioEl && !videoEl.paused && audioEl.readyState >= 2) {
          if (Math.abs(audioEl.currentTime - cur) > 0.24) {
            try { audioEl.currentTime = cur; } catch {}
          }
        }
        updatePlaybackUI(cur);
      });

      document.addEventListener('fullscreenchange', syncNativeTracks);

      container.onclick = e => {
        if (e.target.closest('[data-bv-close]')) {
          api.pause();
          if (opts.onClose) opts.onClose();
          return;
        }
        if (e.target.closest('[data-bv-start]')) {
          ensureVideoSources(0, true);
          return;
        }
        const audioBtn = e.target.closest('[data-bv-audio]');
        if (audioBtn) {
          const next = audioBtn.dataset.bvAudio;
          state.audioLang = next;
          if (next !== 'mute' && state.subLang !== 'off') {
            state.subLang = next;
          }
          savePrefs();
          if (loaded) applyAudioTrack(!videoEl.paused);
          syncNativeTracks();
          syncTexts();
          return;
        }
        const subBtn = e.target.closest('[data-bv-sub]');
        if (subBtn) {
          state.subLang = subBtn.dataset.bvSub;
          savePrefs();
          syncNativeTracks();
          syncTexts();
          return;
        }
        const fmtBtn = e.target.closest('[data-bv-format]');
        if (fmtBtn) {
          const nextFmt = fmtBtn.dataset.bvFormat;
          if (nextFmt !== state.format) {
            const wasPlaying = loaded && videoEl && !videoEl.paused;
            const prevTime = loaded && videoEl ? videoEl.currentTime : 0;
            state.format = nextFmt;
            savePrefs();
            if (loaded) {
              ensureVideoSources(prevTime, wasPlaying);
            } else if (videoEl) {
              videoEl.poster = 'assets/video/poster-' + nextFmt + '.jpg';
            }
            syncTexts();
          }
          return;
        }
        const rateBtn = e.target.closest('[data-bv-rate]');
        if (rateBtn) {
          state.rate = Number(rateBtn.dataset.bvRate);
          savePrefs();
          if (videoEl) videoEl.playbackRate = state.rate;
          if (audioEl) audioEl.playbackRate = state.rate;
          syncTexts();
          return;
        }
        const chBtn = e.target.closest('[data-bv-first]') ?
          container.querySelector('[data-bv-chapter="start"]') : e.target.closest('[data-bv-chapter]');
        if (chBtn) {
          const sec = Number(chBtn.dataset.bvStartSec) + 0.05;
          ensureVideoSources(sec, true);
          container.querySelector('.bv-stage').scrollIntoView({block:'nearest'});
          return;
        }
      };
    }

    renderShell();

    if (opts.startChapter) {
      const ch = DATA.chapters.find(c => c.id === opts.startChapter);
      if (ch) ensureVideoSources(ch.start + 0.05, !!opts.autoplay);
    } else if (opts.autoplay) {
      ensureVideoSources(0, true);
    }

    return api;
  }

  function getLang() {
    return uiLang();
  }

  function setLang(lang) {
    if (!['fr', 'en', 'nl'].includes(lang)) return;
    if (state.audioLang !== 'mute') state.audioLang = lang;
    if (state.subLang !== 'off') state.subLang = lang;
    savePrefs();
  }

  window.BudgetVideo = { DATA, UI, mount, stopAll, getLang, setLang };
})();
