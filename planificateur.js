/**
 * Rythme — Architecture de la Semaine & Planificateur Minimaliste
 * Par Benjamin Minko
 * Moteur interactif : gestion temporelle, modèles de semaine et exports PDF, iCal et image
 */

'use strict';

// ==========================================================================
// Constantes & Configurations
// ==========================================================================
const STORAGE_KEY = 'bm_rythme_planificateur';
const WEEKS_STORAGE_KEY = STORAGE_KEY + '_weeks_v2';
let plannerWeeks = {};
let storageWritable = true;

function emptyWeek() { return { intentions: ['', '', ''], slots: [] }; }

function validateWeek(value) {
  if (!value || !Array.isArray(value.slots) || !Array.isArray(value.intentions)) throw new Error('Format de semaine invalide');
  const ids = new Set();
  for (const s of value.slots) {
    if (!s || typeof s.id !== 'string' || ids.has(s.id) || !Number.isInteger(s.day) || s.day < 0 || s.day > 6 ||
      typeof s.title !== 'string' || !s.title.trim() || !Object.hasOwn(ENERGIES, s.energy) ||
      !/^([01]\d|2[0-3]):[0-5]\d$/.test(s.start) || !/^([01]\d|2[0-3]):[0-5]\d$/.test(s.end) || s.end <= s.start ||
      (s.notes !== undefined && typeof s.notes !== 'string')) throw new Error('Créneau invalide');
    ids.add(s.id);
  }
  if (value.intentions.some(x => typeof x !== 'string')) throw new Error('Intentions invalides');
  return { intentions: [0, 1, 2].map(i => value.intentions[i] || ''), slots: value.slots.map(s => ({...s})) };
}

function changeWeek(offset) {
  currentWeekOffset = offset;
  plannerState = validateWeek(plannerWeeks[getWeekKey(offset)] || emptyWeek());
  renderAll();
}

const ENERGIES = {
  deepwork: { label: 'Concentration & création', color: '#0f766e', darkColor: '#2dd4bf', weight: 'Création' },
  data:     { label: 'Analyse & organisation', color: '#0284c7', darkColor: '#38bdf8', weight: 'Rigueur' },
  reading:  { label: 'Apprentissage', color: '#047857', darkColor: '#34d399', weight: 'Apprentissage' },
  faith:    { label: 'Temps personnel', color: '#1d4ed8', darkColor: '#60a5fa', weight: 'Équilibre' },
  vitality: { label: 'Santé & mouvement', color: '#0e7490', darkColor: '#22d3ee', weight: 'Énergie' },
  social:   { label: 'Relations & vie sociale', color: '#475569', darkColor: '#94a3b8', weight: 'Relations' }
};

const DAY_NAMES = [
  'Dimanche', 'Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi'
];

const PRESET_LABELS = {
  etudes: 'Études & apprentissage',
  projet: 'Projet & création',
  equilibre: 'Travail & équilibre personnel',
  essentiel: 'Semaine allégée'
};

// Presets d'inspiration
const PRESETS = {
  etudes: {
    intentions: [
      'Avancer sur les cours et les travaux à rendre',
      'Réserver du temps pour réviser et comprendre les notions difficiles',
      'Garder des moments pour bouger, voir ses proches et se reposer'
    ],
    slots: [
      { id: 'c1', day: 1, start: '07:30', end: '08:30', energy: 'faith', title: 'Préparer la journée', notes: 'Prendre un moment calme avant de commencer' },
      { id: 'c2', day: 1, start: '09:00', end: '12:30', energy: 'deepwork', title: 'Cours ou travail prioritaire', notes: 'Avancer sur la tâche qui demande le plus de concentration' },
      { id: 'c3', day: 1, start: '14:00', end: '16:30', energy: 'data', title: 'Exercices et révisions', notes: 'Revoir les notions et vérifier sa compréhension' },
      { id: 'c4', day: 1, start: '17:30', end: '18:30', energy: 'vitality', title: 'Marche et pause active', notes: 'Prendre l’air et s’éloigner des écrans' },
      { id: 'c5', day: 1, start: '20:30', end: '21:30', energy: 'reading', title: 'Lecture ou apprentissage libre', notes: 'Noter les idées à retenir' },

      { id: 'c6', day: 2, start: '09:00', end: '12:30', energy: 'deepwork', title: 'Étude d’un sujet important', notes: 'Travailler par étapes, sans interruptions' },
      { id: 'c7', day: 2, start: '14:00', end: '17:00', energy: 'data', title: 'Devoirs et exercices pratiques', notes: 'Appliquer les notions étudiées' },
      { id: 'c8', day: 2, start: '18:00', end: '19:00', energy: 'vitality', title: 'Activité physique', notes: 'Sport, marche ou étirements' },

      { id: 'c9', day: 3, start: '09:00', end: '12:30', energy: 'deepwork', title: 'Rédiger un travail ou un dossier', notes: 'Structurer les idées et avancer une partie' },
      { id: 'c10', day: 3, start: '14:00', end: '16:30', energy: 'data', title: 'Organiser les notes de cours', notes: 'Classer les informations et repérer les questions' },
      { id: 'c11', day: 3, start: '19:30', end: '21:30', energy: 'social', title: 'Étudier ou échanger en groupe', notes: 'Partager les questions et s’entraider' },

      { id: 'c12', day: 4, start: '09:00', end: '12:30', energy: 'deepwork', title: 'Projet d’étude — avancer une étape', notes: 'Se concentrer sur un objectif précis' },
      { id: 'c13', day: 4, start: '14:00', end: '17:00', energy: 'data', title: 'Révision et préparation', notes: 'S’exercer et préparer les prochaines échéances' },
      { id: 'c14', day: 4, start: '18:00', end: '19:00', energy: 'vitality', title: 'Sport ou activité en plein air', notes: 'Bouger et faire une pause' },

      { id: 'c15', day: 5, start: '09:00', end: '12:00', energy: 'deepwork', title: 'Terminer un travail prioritaire', notes: 'Relire, compléter et préparer la remise' },
      { id: 'c16', day: 5, start: '14:00', end: '16:00', energy: 'reading', title: 'Lecture et curiosité', notes: 'Choisir un sujet à découvrir' },
      { id: 'c17', day: 5, start: '19:30', end: '22:00', energy: 'social', title: 'Soirée libre avec ses proches', notes: 'Prendre du temps hors des études' },

      { id: 'c18', day: 6, start: '08:30', end: '10:00', energy: 'reading', title: 'Lecture personnelle', notes: 'Lire à son rythme et se détendre' },
      { id: 'c19', day: 6, start: '10:30', end: '12:30', energy: 'deepwork', title: 'Projet personnel ou activité créative', notes: 'Faire quelque chose qui donne envie' },
      { id: 'c20', day: 6, start: '15:00', end: '18:30', energy: 'social', title: 'Sortie ou moment avec des proches', notes: 'Choisir une activité qui fait du bien' },

      { id: 'c21', day: 0, start: '09:30', end: '12:00', energy: 'social', title: 'Activité personnelle ou sortie', notes: 'Garder du temps pour ce qui compte pour soi' },
      { id: 'c22', day: 0, start: '15:00', end: '17:00', energy: 'reading', title: 'Lecture et repos', notes: 'Ralentir avant le début de la semaine' },
      { id: 'c23', day: 0, start: '18:00', end: '19:00', energy: 'faith', title: 'Préparer la semaine à venir', notes: 'Choisir les priorités et prévoir des pauses' }
    ]
  },

  projet: {
    intentions: [
      'Définir une étape importante pour un projet',
      'Réserver du temps pour créer, vérifier et améliorer',
      'Préserver des pauses et des activités hors travail'
    ],
    slots: [
      { id: 'd1', day: 1, start: '09:00', end: '12:30', energy: 'deepwork', title: 'Planifier le projet et ses étapes', notes: 'Définir un objectif réaliste pour la semaine' },
      { id: 'd2', day: 1, start: '14:00', end: '17:00', energy: 'data', title: 'Faire avancer une tâche importante', notes: 'Se concentrer sur un résultat concret' },
      { id: 'd3', day: 1, start: '18:00', end: '19:00', energy: 'vitality', title: 'Sport ou activité physique', notes: 'Choisir une activité adaptée à son énergie' },

      { id: 'd4', day: 2, start: '09:00', end: '12:30', energy: 'deepwork', title: 'Créer ou produire une première version', notes: 'Avancer sans chercher à tout finaliser' },
      { id: 'd5', day: 2, start: '14:00', end: '16:30', energy: 'deepwork', title: 'Vérifier et améliorer le résultat', notes: 'Relire, tester ou corriger ce qui doit l’être' },
      { id: 'd6', day: 2, start: '20:30', end: '21:30', energy: 'reading', title: 'Lecture ou apprentissage libre', notes: 'Découvrir un sujet lié au projet ou autre' },

      { id: 'd7', day: 3, start: '09:00', end: '12:30', energy: 'deepwork', title: 'Poursuivre la réalisation du projet', notes: 'Protéger une plage de concentration' },
      { id: 'd8', day: 3, start: '15:00', end: '17:00', energy: 'social', title: 'Partager son travail et demander un avis', notes: 'Recueillir des retours utiles' },

      { id: 'd9', day: 4, start: '09:00', end: '12:30', energy: 'deepwork', title: 'Améliorer les points à revoir', notes: 'Choisir les améliorations les plus utiles' },
      { id: 'd10', day: 4, start: '14:00', end: '16:30', energy: 'data', title: 'Faire le point sur l’avancement', notes: 'Comparer le résultat à l’objectif prévu' },
      { id: 'd11', day: 4, start: '18:00', end: '19:00', energy: 'vitality', title: 'Marche, natation ou footing', notes: 'Faire une vraie coupure' },

      { id: 'd12', day: 5, start: '09:00', end: '12:00', energy: 'deepwork', title: 'Terminer une étape et préparer la suite', notes: 'Noter clairement ce qui reste à faire' },
      { id: 'd13', day: 5, start: '19:00', end: '22:00', energy: 'social', title: 'Soirée libre et conviviale', notes: 'Loisir, sortie ou moment avec des proches' },

      { id: 'd14', day: 6, start: '09:00', end: '11:00', energy: 'vitality', title: 'Sortie ou activité en plein air', notes: 'Profiter d’un moment sans écran' },
      { id: 'd15', day: 6, start: '14:00', end: '16:30', energy: 'reading', title: 'Loisir créatif ou lecture', notes: 'Faire quelque chose pour soi' },

      { id: 'd16', day: 0, start: '09:30', end: '12:00', energy: 'social', title: 'Temps personnel ou activité collective', notes: 'Garder de la place pour ses envies' },
      { id: 'd17', day: 0, start: '17:00', end: '18:30', energy: 'data', title: 'Bilan et préparation de la semaine', notes: 'Choisir la prochaine étape sans trop charger lundi' }
    ]
  },

  equilibre: {
    intentions: [
      'Commencer les journées par un moment pour soi',
      'Avancer sur ses priorités sans remplir chaque journée',
      'Prévoir du temps pour les proches, les activités et le repos'
    ],
    slots: [
      { id: 'e1', day: 1, start: '07:00', end: '08:00', energy: 'faith', title: 'Routine du matin et temps calme', notes: 'Lecture, réflexion ou petit-déjeuner tranquille' },
      { id: 'e2', day: 1, start: '09:00', end: '12:00', energy: 'deepwork', title: 'Priorité principale du jour', notes: 'Avancer sur la tâche la plus importante' },
      { id: 'e3', day: 1, start: '14:00', end: '17:00', energy: 'data', title: 'Travail, étude ou tâches pratiques', notes: 'Traiter les sujets prévus sans se presser' },
      { id: 'e4', day: 1, start: '18:30', end: '20:00', energy: 'social', title: 'Repas ou moment partagé', notes: 'Prendre le temps d’échanger avec ses proches' },

      { id: 'e5', day: 2, start: '07:00', end: '08:00', energy: 'faith', title: 'Préparer la journée à son rythme', notes: 'Noter les priorités et prendre un temps pour soi' },
      { id: 'e6', day: 2, start: '09:00', end: '12:00', energy: 'deepwork', title: 'Travail concentré sur un projet', notes: 'Mettre les notifications en pause' },
      { id: 'e7', day: 2, start: '14:00', end: '17:00', energy: 'reading', title: 'Lecture ou apprentissage', notes: 'Avancer à son rythme et noter les idées utiles' },
      { id: 'e8', day: 2, start: '17:30', end: '18:30', energy: 'vitality', title: 'Marche et respiration', notes: 'Faire une coupure en fin de journée' },

      { id: 'e9', day: 3, start: '07:00', end: '08:00', energy: 'faith', title: 'Temps calme et journal personnel', notes: 'Faire le point sur ses envies et ses priorités' },
      { id: 'e10', day: 3, start: '09:00', end: '12:30', energy: 'deepwork', title: 'Création ou avancée sur un projet', notes: 'Construire quelque chose d’utile ou terminer une étape' },
      { id: 'e11', day: 3, start: '19:30', end: '21:30', energy: 'social', title: 'Activité de groupe ou moment partagé', notes: 'Rencontre, loisir ou engagement associatif' },

      { id: 'e12', day: 4, start: '07:00', end: '08:00', energy: 'faith', title: 'Lecture ou activité personnelle', notes: 'Commencer sans consulter tout de suite les écrans' },
      { id: 'e13', day: 4, start: '09:00', end: '12:00', energy: 'data', title: 'Étude, organisation ou démarches', notes: 'Garder un rythme régulier' },
      { id: 'e14', day: 4, start: '17:30', end: '18:30', energy: 'vitality', title: 'Sport et étirements', notes: 'Choisir un effort adapté à son énergie' },

      { id: 'e15', day: 5, start: '07:00', end: '08:00', energy: 'faith', title: 'Choisir ses priorités du jour', notes: 'Prendre quelques minutes pour s’organiser' },
      { id: 'e16', day: 5, start: '09:00', end: '12:00', energy: 'deepwork', title: 'Bilan et clôture des tâches', notes: 'Terminer ce qui est important avant le week-end' },
      { id: 'e17', day: 5, start: '19:00', end: '22:00', energy: 'social', title: 'Repas ou sortie avec des proches', notes: 'Profiter d’un moment convivial' },

      { id: 'e18', day: 6, start: '09:00', end: '12:00', energy: 'vitality', title: 'Activité en plein air', notes: 'Vélo, promenade ou randonnée' },
      { id: 'e19', day: 6, start: '14:30', end: '17:00', energy: 'reading', title: 'Lecture ou loisir créatif', notes: 'Prendre du temps pour une activité qui fait plaisir' },

      { id: 'e20', day: 0, start: '09:30', end: '12:30', energy: 'faith', title: 'Temps personnel et repos', notes: 'Choisir ce qui permet de bien récupérer' },
      { id: 'e21', day: 0, start: '15:00', end: '18:00', energy: 'social', title: 'Activité libre avec ses proches', notes: 'Garder du temps pour les relations et les loisirs' }
    ]
  },

  essentiel: {
    intentions: [
      "Une seule tâche majeure par demi-journée",
      "Éliminer tout superflu et distractions numériques",
      "Respirer, lire et vivre le moment présent"
    ],
    slots: [
      { id: 'm1', day: 1, start: '09:30', end: '12:00', energy: 'deepwork', title: 'Priorité principale du matin', notes: 'Commencer par ce qui compte le plus' },
      { id: 'm2', day: 1, start: '14:30', end: '17:00', energy: 'data', title: 'Tâche essentielle de l’après-midi', notes: 'Avancer régulièrement, sans se presser' },
      { id: 'm3', day: 2, start: '09:30', end: '12:00', energy: 'deepwork', title: 'Créer ou écrire au calme', notes: 'Mettre les notifications en pause' },
      { id: 'm4', day: 2, start: '15:00', end: '17:00', energy: 'reading', title: 'Lecture ou apprentissage', notes: 'Un sujet à la fois' },
      { id: 'm5', day: 3, start: '09:30', end: '12:00', energy: 'deepwork', title: 'Réfléchir et avancer sur un sujet', notes: 'Prendre le temps d’aller au fond d’une idée' },
      { id: 'm6', day: 3, start: '15:00', end: '16:30', energy: 'vitality', title: 'Marche ou pause active', notes: 'Prendre l’air et changer de rythme' },
      { id: 'm7', day: 4, start: '09:30', end: '12:00', energy: 'data', title: 'Tâches pratiques et organisation', notes: 'Traiter un sujet concret à la fois' },
      { id: 'm8', day: 4, start: '15:00', end: '17:00', energy: 'social', title: 'Échange avec un proche', notes: 'Prendre un vrai temps de conversation' },
      { id: 'm9', day: 5, start: '09:30', end: '12:00', energy: 'deepwork', title: 'Terminer une tâche et ranger', notes: 'Laisser de l’espace avant le week-end' },
      { id: 'm10', day: 6, start: '10:00', end: '12:00', energy: 'reading', title: 'Lecture ou activité personnelle', notes: 'Garder le temps libre' },
      { id: 'm11', day: 0, start: '09:30', end: '12:00', energy: 'faith', title: 'Repos et moment pour soi', notes: 'Temps libre, réflexion ou loisir' }
    ]
  }
};

// ==========================================================================
// État Global de l'Application
// ==========================================================================
let currentWeekOffset = 0; // 0 = cette semaine, 1 = semaine suivante, etc.
let plannerState = {
  intentions: ['', '', ''],
  slots: []
};
let editingSlotId = null;
let lastDeletedSlot = null;

// ==========================================================================
// Système de Toast Notifications
// ==========================================================================
function showToast(message, type = 'success', duration = 3000) {
  const container = document.getElementById('toast-container');
  if (!container) return;
  const toast = document.createElement('div');
  toast.className = `toast-item toast-${type}`;
  const iconMap = { success: '✓', warning: '!', info: 'i', error: '×' };
  toast.innerHTML = `<span class="toast-icon">${iconMap[type] || 'i'}</span><span>${message}</span>`;
  container.appendChild(toast);

  setTimeout(() => {
    toast.classList.add('toast-leave');
    setTimeout(() => toast.remove(), 250);
  }, duration);
}

// ==========================================================================
// Utilitaires de Dates & Conflits
// ==========================================================================
function getMonday(d) {
  const date = new Date(d);
  const day = date.getDay();
  const diff = date.getDate() - day + (day === 0 ? -6 : 1);
  date.setDate(diff);
  date.setHours(0, 0, 0, 0);
  return date;
}

function getWeekDates(offset = 0) {
  const today = new Date();
  const monday = getMonday(today);
  monday.setDate(monday.getDate() + (offset * 7));

  const days = [];
  for (let i = 0; i < 7; i++) {
    const d = new Date(monday);
    d.setDate(monday.getDate() + i);
    days.push(d);
  }
  return days;
}

function getWeekKey(offset = 0) {
  const monday = getWeekDates(offset)[0];
  const y = monday.getFullYear();
  const m = String(monday.getMonth() + 1).padStart(2, '0');
  const d = String(monday.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function formatDateShort(date) {
  return new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'short' }).format(date);
}

function formatWeekRange(days) {
  const start = days[0];
  const end = days[6];
  const startStr = start.getDate();
  const endStr = new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' }).format(end);
  return `${startStr} — ${endStr}`;
}

function parseTimeToMinutes(timeStr) {
  if (!timeStr) return 0;
  const [h, m] = timeStr.split(':').map(Number);
  return (h * 60) + (m || 0);
}

function minutesToHoursStr(min) {
  const hours = Math.floor(min / 60);
  const minutes = min % 60;
  if (minutes === 0) return `${hours}h`;
  return `${hours}h ${String(minutes).padStart(2, '0')}`;
}

function detectConflicts(daySlots) {
  const conflictSet = new Set();
  for (let i = 0; i < daySlots.length; i++) {
    const startA = parseTimeToMinutes(daySlots[i].start);
    const endA = parseTimeToMinutes(daySlots[i].end);
    for (let j = i + 1; j < daySlots.length; j++) {
      const startB = parseTimeToMinutes(daySlots[j].start);
      const endB = parseTimeToMinutes(daySlots[j].end);
      if (startA < endB && endA > startB) {
        conflictSet.add(daySlots[i].id);
        conflictSet.add(daySlots[j].id);
      }
    }
  }
  return conflictSet;
}

function moveSlotToDay(slotId, targetDay) {
  const slot = plannerState.slots.find(s => s.id === slotId);
  if (!slot) return;
  if (slot.day === targetDay) return;
  slot.day = targetDay;
  saveState();
  renderAll();
  showToast(`Créneau déplacé au ${DAY_NAMES[targetDay]}`, 'success');
}

// ==========================================================================
// Gestion du Stockage Local (localStorage)
// ==========================================================================
function loadState() {
  try {
    const saved = localStorage.getItem(WEEKS_STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (!parsed || parsed.version !== 2 || !parsed.weeks || typeof parsed.weeks !== 'object') throw new Error('Archive invalide');
      for (const [key, week] of Object.entries(parsed.weeks)) {
        if (!/^\d{4}-\d{2}-\d{2}$/.test(key)) throw new Error('Date invalide');
        plannerWeeks[key] = validateWeek(week);
      }
    } else {
      const legacy = localStorage.getItem(STORAGE_KEY);
      if (legacy) plannerWeeks[getWeekKey(0)] = validateWeek(JSON.parse(legacy));
    }
    plannerState = validateWeek(plannerWeeks[getWeekKey(0)] || emptyWeek());
  } catch (e) {
    storageWritable = false;
    showToast('Sauvegarde inaccessible. Exporte tes changements avant de fermer cette page.', 'error', 8000);
  }
}

function saveState() {
  plannerWeeks[getWeekKey(currentWeekOffset)] = validateWeek(plannerState);
  const status = document.getElementById('storage-status');
  try {
    if (!storageWritable) throw new Error('Stockage protégé');
    localStorage.setItem(WEEKS_STORAGE_KEY, JSON.stringify({ version: 2, weeks: plannerWeeks }));
    if (status) status.textContent = 'Enregistré dans ce navigateur · exporte une copie pour la conserver ailleurs.';
  } catch (e) {
    if (status) status.textContent = 'Non sauvegardé : exporte cette semaine avant de quitter.';
    showToast('Sauvegarde impossible. Utilise Télécharger pour conserver cette semaine.', 'error');
  }
}

function confirmAction({ title = 'Confirmation', question, sub = '', confirmText = 'Confirmer', icon = 'i', isDanger = false }) {
  return new Promise((resolve) => {
    const d = document.getElementById('generic-confirm-dialog');
    if (!d || typeof d.showModal !== 'function') {
      resolve(true);
      return;
    }
    const titleEl = document.getElementById('generic-confirm-title');
    const questEl = document.getElementById('generic-confirm-question');
    const subEl = document.getElementById('generic-confirm-sub');
    const iconEl = document.getElementById('generic-confirm-icon');
    const confirmBtn = document.getElementById('confirm-generic-confirm-btn');
    const btnText = document.getElementById('generic-confirm-btn-text');

    if (titleEl) titleEl.textContent = title;
    if (questEl) questEl.textContent = question;
    if (subEl) subEl.textContent = sub;
    if (iconEl) iconEl.textContent = icon;
    if (confirmBtn) confirmBtn.className = isDanger ? 'button danger-cta' : 'button primary-cta';
    if (btnText) btnText.textContent = confirmText;

    const cleanup = () => {
      confirmBtn?.removeEventListener('click', handleConfirm);
      document.getElementById('cancel-generic-confirm-btn')?.removeEventListener('click', handleCancel);
      document.getElementById('close-generic-confirm-dialog')?.removeEventListener('click', handleCancel);
      d.removeEventListener('cancel', handleCancel);
    };

    const handleConfirm = () => {
      cleanup();
      d.close();
      resolve(true);
    };

    const handleCancel = () => {
      cleanup();
      d.close();
      resolve(false);
    };

    confirmBtn?.addEventListener('click', handleConfirm);
    document.getElementById('cancel-generic-confirm-btn')?.addEventListener('click', handleCancel);
    document.getElementById('close-generic-confirm-dialog')?.addEventListener('click', handleCancel);
    d.addEventListener('cancel', handleCancel);

    d.showModal();
  });
}

async function loadPreset(name, shouldConfirm = true) {
  const preset = PRESETS[name];
  if (!preset) return;

  if (shouldConfirm && plannerState.slots.length > 0) {
    const currentCount = plannerState.slots.length;
    const nextCount = preset.slots.length;
    const ok = await confirmAction({
      title: 'Remplacer le planning ?',
      question: `Veux-tu appliquer « ${PRESET_LABELS[name]} » ?`,
      sub: `Cette semaine contient ${currentCount} créneau${currentCount > 1 ? 'x' : ''}. Le modèle la remplacera par ${nextCount} créneaux. Tu pourras ensuite modifier le planning.`,
      confirmText: 'Remplacer cette semaine',
      icon: 'i',
      isDanger: false
    });
    if (!ok) return;
  }

  plannerState = {
    intentions: [...preset.intentions],
    slots: JSON.parse(JSON.stringify(preset.slots))
  };

  saveState();
  renderAll();
  showToast('Modèle appliqué à cette semaine.', 'success');
}

// ==========================================================================
// Rendu de l'Interface
// ==========================================================================
function renderAll() {
  renderWeekHeader();
  renderIntentions();
  renderGrid();
  renderAnalytics();
  renderDayNavigation();
}

function renderWeekHeader() {
  const days = getWeekDates(currentWeekOffset);
  const datesDisplay = document.getElementById('week-dates-display');
  const sublabel = document.getElementById('week-sublabel');
  const totalHoursBadge = document.getElementById('week-total-hours');

  if (datesDisplay) datesDisplay.textContent = formatWeekRange(days);
  if (sublabel) {
    if (currentWeekOffset === 0) sublabel.textContent = 'Semaine actuelle';
    else if (currentWeekOffset === 1) sublabel.textContent = 'Semaine prochaine (+1)';
    else if (currentWeekOffset === -1) sublabel.textContent = 'Semaine passée (-1)';
    else sublabel.textContent = currentWeekOffset > 0 ? `Dans +${currentWeekOffset} semaines` : `Il y a ${Math.abs(currentWeekOffset)} semaines`;
  }

  // Calcul du total des heures de la semaine
  const totalMins = plannerState.slots.reduce((acc, s) => {
    return acc + Math.max(0, parseTimeToMinutes(s.end) - parseTimeToMinutes(s.start));
  }, 0);
  const totalHours = (totalMins / 60).toFixed(1);

  if (totalHoursBadge) {
    totalHoursBadge.textContent = `${minutesToHoursStr(totalMins)} planifiées`;
    totalHoursBadge.hidden = false;
  }
}

function renderIntentions() {
  for (let i = 1; i <= 3; i++) {
    const el = document.getElementById(`intention-${i}`);
    if (el) {
      el.value = plannerState.intentions[i - 1] || '';
      el.setAttribute('aria-label', `Priorité ${i} de la semaine`);
      el.maxLength = 240;
    }
  }
}

function renderGrid() {
  const container = document.getElementById('planner-grid');
  if (!container) return;

  container.replaceChildren();
  const weekDays = getWeekDates(currentWeekOffset);
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  // Ordre : Lundi (1), Mardi (2), Mercredi (3), Jeudi (4), Vendredi (5), Samedi (6), Dimanche (0)
  const orderedDays = [1, 2, 3, 4, 5, 6, 0];

  orderedDays.forEach((dayIndex, colIdx) => {
    const dayDate = weekDays[colIdx];
    const isToday = dayDate.getTime() === today.getTime();

    // Récupérer les créneaux du jour et les trier par heure de début
    const daySlots = plannerState.slots
      .filter(s => s.day === dayIndex)
      .sort((a, b) => parseTimeToMinutes(a.start) - parseTimeToMinutes(b.start));

    // Détection des chevauchements horaires du jour
    const conflictSet = detectConflicts(daySlots);

    // Calculer la durée totale du jour
    const totalMinutes = daySlots.reduce((acc, s) => {
      const duration = Math.max(0, parseTimeToMinutes(s.end) - parseTimeToMinutes(s.start));
      return acc + duration;
    }, 0);
    const dayHours = totalMinutes / 60;

    // Colonne de jour avec support du Drag & Drop
    const col = document.createElement('div');
    col.className = 'day-column' + (isToday ? ' is-today' : '');
    col.dataset.day = String(dayIndex);

    col.addEventListener('dragover', (e) => {
      e.preventDefault();
      col.classList.add('drag-over');
    });

    col.addEventListener('dragleave', (e) => {
      if (!col.contains(e.relatedTarget)) {
        col.classList.remove('drag-over');
      }
    });

    col.addEventListener('drop', (e) => {
      e.preventDefault();
      col.classList.remove('drag-over');
      const slotId = e.dataTransfer.getData('text/plain');
      if (slotId) moveSlotToDay(slotId, dayIndex);
    });

    // Header du jour
    const header = document.createElement('div');
    header.className = 'day-header';

    const headerTop = document.createElement('div');
    headerTop.className = 'day-header-top';

    const titleWrap = document.createElement('div');
    titleWrap.className = 'day-title-wrap';

    const nameEl = document.createElement('span');
    nameEl.className = 'day-name';
    nameEl.textContent = DAY_NAMES[dayIndex];

    const dateStrEl = document.createElement('span');
    dateStrEl.className = 'day-date-str';
    dateStrEl.textContent = formatDateShort(dayDate);

    titleWrap.append(nameEl, dateStrEl);

    // Pastille de charge quotidienne dynamique
    const loadBadge = document.createElement('span');
    loadBadge.className = 'day-load-badge';
    if (dayHours === 0) {
      loadBadge.textContent = '0h';
    } else if (dayHours < 4) {
      loadBadge.className += ' load-light';
      loadBadge.textContent = minutesToHoursStr(totalMinutes);
    } else if (dayHours <= 7.5) {
      loadBadge.className += ' load-optimal';
      loadBadge.textContent = minutesToHoursStr(totalMinutes);
    } else {
      loadBadge.className += ' load-heavy';
      loadBadge.textContent = minutesToHoursStr(totalMinutes);
    }

    headerTop.append(titleWrap, loadBadge);
    header.append(headerTop);

    // Ligne "En direct / Maintenant" pour aujourd'hui
    if (isToday && currentWeekOffset === 0) {
      const now = new Date();
      const nowH = String(now.getHours()).padStart(2, '0');
      const nowM = String(now.getMinutes()).padStart(2, '0');
      const nowBadge = document.createElement('div');
      nowBadge.className = 'day-now-badge';
      nowBadge.innerHTML = `<span class="pulse-dot"></span> <span>Aujourd'hui · ${nowH}:${nowM}</span>`;
      header.append(nowBadge);
    }

    // Mini jauge de charge visuelle (barre de progression sur 8h de référence)
    const loadMeter = document.createElement('div');
    loadMeter.className = 'day-load-meter';
    const loadFill = document.createElement('div');
    loadFill.className = 'day-load-fill';
    const loadPct = Math.min(100, Math.round((dayHours / 8) * 100));
    loadFill.style.width = `${loadPct}%`;
    if (dayHours > 7.5) loadFill.style.backgroundColor = 'var(--energy-deepwork)';
    else if (dayHours >= 4) loadFill.style.backgroundColor = 'var(--energy-data)';
    else if (dayHours > 0) loadFill.style.backgroundColor = 'var(--energy-faith)';
    loadMeter.append(loadFill);
    header.append(loadMeter);

    col.append(header);

    // Liste des créneaux
    const slotsList = document.createElement('div');
    slotsList.className = 'day-slots-list';

    if (daySlots.length === 0) {
      const emptyBox = document.createElement('div');
      emptyBox.className = 'day-empty-box';

      const icon = document.createElement('span');
      icon.className = 'day-empty-icon';
      icon.setAttribute('aria-hidden', 'true');

      const text = document.createElement('p');
      text.className = 'day-empty-text';
      text.textContent = 'Temps libre, activité personnelle ou repos';

      const addBtnEmpty = document.createElement('button');
      addBtnEmpty.type = 'button';
      addBtnEmpty.className = 'day-empty-add-btn';
      addBtnEmpty.innerHTML = '<span>＋</span> Planifier';
      addBtnEmpty.addEventListener('click', () => openSlotModal(null, dayIndex));

      emptyBox.append(icon, text, addBtnEmpty);
      slotsList.append(emptyBox);
    } else {
      daySlots.forEach((slot, sIdx) => {
        const energyConfig = ENERGIES[slot.energy] || ENERGIES.deepwork;
        const durMins = Math.max(0, parseTimeToMinutes(slot.end) - parseTimeToMinutes(slot.start));
        const isConflict = conflictSet.has(slot.id);

        const card = document.createElement('article');
        card.className = `slot-card tone-${slot.energy}` + (isConflict ? ' has-conflict' : '');
        card.setAttribute('role', 'button');
        card.setAttribute('tabindex', '0');
        card.draggable = true;
        card.style.setProperty('--delay', `${sIdx * 0.04}s`);

        // Gestion du Drag & Drop sur la carte
        card.addEventListener('dragstart', (e) => {
          e.dataTransfer.setData('text/plain', slot.id);
          card.classList.add('is-dragging');
        });

        card.addEventListener('dragend', () => {
          card.classList.remove('is-dragging');
        });

        // Haut de carte
        const slotTop = document.createElement('div');
        slotTop.className = 'slot-top';

        const badge = document.createElement('span');
        badge.className = 'slot-energy-badge';
        badge.innerHTML = `<span class="energy-mark" aria-hidden="true"></span> ${energyConfig.label}`;

        const timeWrap = document.createElement('div');
        timeWrap.className = 'slot-time-wrap';

        const timeSpan = document.createElement('span');
        timeSpan.className = 'slot-time';
        timeSpan.textContent = `${slot.start} — ${slot.end}`;

        const durBadge = document.createElement('span');
        durBadge.className = 'slot-duration';
        durBadge.textContent = minutesToHoursStr(durMins);

        timeWrap.append(timeSpan, durBadge);
        slotTop.append(badge, timeWrap);

        // Titre
        const titleEl = document.createElement('h3');
        titleEl.className = 'slot-title';
        titleEl.textContent = slot.title;

        card.append(slotTop, titleEl);

        // Avertissement visuel de conflit horaire
        if (isConflict) {
          const conflictBadge = document.createElement('span');
          conflictBadge.className = 'slot-conflict-badge';
          conflictBadge.textContent = 'Chevauchement';
          card.append(conflictBadge);
        }

        // Notes si présentes
        if (slot.notes) {
          const notesEl = document.createElement('p');
          notesEl.className = 'slot-notes';
          notesEl.textContent = slot.notes;
          card.append(notesEl);
        }

        // Actions rapides (Modifier, Supprimer)
        const actions = document.createElement('div');
        actions.className = 'slot-actions';

        const editBtn = document.createElement('button');
        editBtn.type = 'button';
        editBtn.className = 'slot-action-btn';
        editBtn.title = 'Modifier ce créneau';
        editBtn.setAttribute('aria-label', 'Modifier ce créneau');
        editBtn.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m15 5 4 4M4 20l4.5-1 10.8-10.8a2.1 2.1 0 0 0-3-3L5.5 16 4 20Z"></path></svg>';
        editBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          openSlotModal(slot);
        });

        const delBtn = document.createElement('button');
        delBtn.type = 'button';
        delBtn.className = 'slot-action-btn';
        delBtn.title = 'Supprimer ce créneau';
        delBtn.setAttribute('aria-label', 'Supprimer ce créneau');
        delBtn.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M9 7V4h6v3m3 0-1 13H7L6 7m3 3v7m6-7v7"></path></svg>';
        delBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          deleteSlot(slot.id);
        });

        actions.append(editBtn, delBtn);
        card.append(actions);

        // Clic ou clavier pour modifier
        card.addEventListener('click', () => openSlotModal(slot));
        card.addEventListener('keydown', (e) => {
          if (e.target !== card) return;
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            openSlotModal(slot);
          }
        });

        slotsList.append(card);
      });
    }

    col.append(slotsList);

    // Bouton ajouter un créneau pour ce jour
    const addBtn = document.createElement('button');
    addBtn.type = 'button';
    addBtn.className = 'add-slot-day-btn';
    addBtn.innerHTML = '<span>＋</span> Ajouter créneau';
    addBtn.addEventListener('click', () => openSlotModal(null, dayIndex));

    col.append(addBtn);
    container.append(col);
  });
}

// ==========================================================================
// Répartition du temps et repères de la semaine
// ==========================================================================
function renderAnalytics() {
  const container = document.getElementById('analytics-bars');
  if (!container) return;
  container.replaceChildren();

  // Calcul du temps par énergie en minutes
  const energyMinutes = {
    deepwork: 0,
    data: 0,
    reading: 0,
    faith: 0,
    vitality: 0,
    social: 0
  };

  let totalMinutes = 0;

  plannerState.slots.forEach(s => {
    const dur = Math.max(0, parseTimeToMinutes(s.end) - parseTimeToMinutes(s.start));
    if (energyMinutes[s.energy] !== undefined) {
      energyMinutes[s.energy] += dur;
    }
    totalMinutes += dur;
  });

  const totalHours = totalMinutes / 60;

  // Création des barres métriques
  Object.keys(ENERGIES).forEach(key => {
    const energy = ENERGIES[key];
    const mins = energyMinutes[key] || 0;
    const hours = (mins / 60).toFixed(1);
    const pct = totalMinutes > 0 ? Math.round((mins / totalMinutes) * 100) : 0;

    const card = document.createElement('div');
    card.className = 'energy-metric-card';

    const top = document.createElement('div');
    top.className = 'metric-top';

    const label = document.createElement('span');
    label.innerHTML = `<span class="energy-mark" aria-hidden="true"></span> ${energy.label}`;
    label.style.color = `var(--energy-${key})`;

    const val = document.createElement('span');
    val.innerHTML = `<strong>${hours}h</strong> <small>(${pct}%)</small>`;

    top.append(label, val);

    const track = document.createElement('div');
    track.className = 'metric-bar-track';

    const fill = document.createElement('div');
    fill.className = 'metric-bar-fill';
    fill.style.width = `${pct}%`;
    fill.style.backgroundColor = `var(--energy-${key})`;

    track.append(fill);
    card.append(top, track);
    container.append(card);
  });

  const occupiedDays = new Set(plannerState.slots.map(s => s.day)).size;
  let conflicts = 0;
  let busiest = 0;
  for (let day = 0; day < 7; day++) {
    const slots = plannerState.slots.filter(s => s.day === day);
    conflicts += detectConflicts(slots).size;
    busiest = Math.max(busiest, slots.reduce((n, s) => n + parseTimeToMinutes(s.end) - parseTimeToMinutes(s.start), 0));
  }
  document.getElementById('harmony-score').textContent = String(plannerState.slots.length);
  document.getElementById('harmony-status').textContent = 'créneaux planifiés';
  const insight = document.getElementById('analytics-insight');
  insight.textContent = totalMinutes === 0
    ? 'Ta semaine est libre. Commence par une priorité et un premier créneau, ou choisis un modèle.'
    : `${minutesToHoursStr(totalMinutes)} réparties sur ${occupiedDays} jours. Journée la plus remplie : ${minutesToHoursStr(busiest)}. ` +
      (conflicts ? `${conflicts} créneaux se chevauchent : vérifie les cartes signalées. Les durées ci-dessus comptent chaque créneau séparément.` : 'Aucun chevauchement horaire. Les plages non planifiées restent disponibles.') +
      ' Ces repères décrivent ton agenda, pas ton niveau de fatigue ni ton équilibre personnel.';

}

// ==========================================================================
// Modale de Créneau (Ajout & Édition)
// ==========================================================================
const dialog = document.getElementById('slot-dialog');
const slotForm = document.getElementById('slot-form');

// Gestion du sélecteur de jour sur-mesure (Custom Day Select)
function setCustomDaySelect(dayValue) {
  const select = document.getElementById('slot-day');
  const triggerVal = document.getElementById('day-select-value');
  const options = document.querySelectorAll('#day-select-dropdown .custom-select-option');
  const numVal = parseInt(dayValue, 10);

  if (select) select.value = String(numVal);

  options.forEach(opt => {
    const isTarget = parseInt(opt.dataset.value, 10) === numVal;
    opt.classList.toggle('is-selected', isTarget);
    opt.setAttribute('aria-selected', isTarget ? 'true' : 'false');
    if (isTarget && triggerVal) {
      triggerVal.textContent = opt.querySelector('.day-opt-name')?.textContent || 'Lundi';
    }
  });
}

function initCustomDaySelect() {
  const wrapper = document.getElementById('custom-day-select');
  const trigger = document.getElementById('day-select-trigger');
  const dropdown = document.getElementById('day-select-dropdown');
  const options = dropdown?.querySelectorAll('.custom-select-option');

  if (!wrapper || !trigger || !dropdown) return;

  function toggleDropdown(open) {
    const shouldOpen = typeof open === 'boolean' ? open : dropdown.hidden;
    dropdown.hidden = !shouldOpen;
    wrapper.classList.toggle('is-open', shouldOpen);
    trigger.setAttribute('aria-expanded', shouldOpen ? 'true' : 'false');
  }

  trigger.addEventListener('click', (e) => {
    e.stopPropagation();
    toggleDropdown();
  });

  options?.forEach(opt => {
    opt.addEventListener('click', (e) => {
      e.stopPropagation();
      const val = opt.dataset.value;
      setCustomDaySelect(val);
      toggleDropdown(false);
      trigger.focus();
    });

    opt.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        opt.click();
      }
    });
  });

  // Clavier sur le trigger
  trigger.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown' || e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      toggleDropdown(true);
      const selected = dropdown.querySelector('.custom-select-option.is-selected') || options?.[0];
      selected?.focus();
    } else if (e.key === 'Escape') {
      toggleDropdown(false);
    }
  });

  // Fermer au clic extérieur
  document.addEventListener('click', (e) => {
    if (!wrapper.contains(e.target)) {
      toggleDropdown(false);
    }
  });
}

// ============================================================================
// Custom Time Pickers Nocturne Glacial (sans popup OS natif)
// ============================================================================
function setCustomTime(inputId, val) {
  const safe = /^\d{2}:\d{2}$/.test(val || '') ? val : '09:00';
  const hidden = document.getElementById(inputId);
  const wrap = document.querySelector(`.time-field[data-time-field="${inputId}"]`);
  if (hidden) hidden.value = safe;
  const display = wrap?.querySelector('.time-val');
  if (display) display.textContent = safe;
}

function initCustomTimePickers() {
  const fields = [...document.querySelectorAll('.time-field')];
  if (!fields.length) return;
  const closeAll = (except) => {
    fields.forEach(w => {
      const p = w.querySelector('.time-panel');
      const t = w.querySelector('.time-trigger');
      if (p && p !== except) {
        p.hidden = true;
        t?.setAttribute('aria-expanded', 'false');
      }
    });
  };
  fields.forEach(wrap => {
    const id = wrap.dataset.timeField;
    const hidden = document.getElementById(id);
    const trigger = wrap.querySelector('.time-trigger');
    const panel = wrap.querySelector('.time-panel');
    if (!hidden || !trigger || !panel) return;

    const renderPanel = () => {
      const [curH, curM] = (hidden.value || '09:00').split(':');
      const hours = Array.from({ length: 19 }, (_, i) => String(i + 5).padStart(2, '0'));
      const mins = ['00', '15', '30', '45'];
      panel.innerHTML = `
        <div class="time-section">
          <span class="time-sub">Heure</span>
          <div class="time-hours">${hours.map(h => `<button type="button" class="time-chip${h === curH ? ' is-selected' : ''}" data-th="${h}">${h}h</button>`).join('')}</div>
        </div>
        <div class="time-section">
          <span class="time-sub">Minutes</span>
          <div class="time-mins">${mins.map(m => `<button type="button" class="time-chip${m === curM ? ' is-selected' : ''}" data-tm="${m}">:${m}</button>`).join('')}</div>
        </div>`;
    };

    trigger.addEventListener('click', (e) => {
      e.stopPropagation();
      const opening = panel.hidden;
      closeAll(opening ? panel : null);
      if (opening) {
        renderPanel();
        panel.hidden = false;
        trigger.setAttribute('aria-expanded', 'true');
        panel.scrollIntoView({ block: 'nearest' });
      } else {
        panel.hidden = true;
        trigger.setAttribute('aria-expanded', 'false');
      }
    });

    panel.addEventListener('click', (e) => {
      e.stopPropagation();
      const hBtn = e.target.closest('[data-th]');
      const mBtn = e.target.closest('[data-tm]');
      const [curH, curM] = (hidden.value || '09:00').split(':');
      if (hBtn) {
        setCustomTime(id, `${hBtn.dataset.th}:${curM || '00'}`);
        renderPanel();
      } else if (mBtn) {
        setCustomTime(id, `${curH || '09'}:${mBtn.dataset.tm}`);
        panel.hidden = true;
        trigger.setAttribute('aria-expanded', 'false');
        trigger.focus();
      }
    });
  });

  document.addEventListener('click', (e) => {
    if (!e.target.closest('.time-field')) closeAll();
  });
}

function openSlotModal(slot = null, defaultDay = 1) {
  if (!dialog || !slotForm) return;

  editingSlotId = slot ? slot.id : null;
  document.getElementById('slot-dialog-title').textContent = slot ? 'Modifier le créneau' : 'Nouveau bloc de temps';
  document.getElementById('slot-id').value = slot ? slot.id : '';
  
  const targetDay = slot ? slot.day : defaultDay;
  setCustomDaySelect(targetDay);

  document.getElementById('slot-title').value = slot ? slot.title : '';
  setCustomTime('slot-start', slot ? slot.start : '09:00');
  setCustomTime('slot-end', slot ? slot.end : '12:00');
  document.getElementById('slot-notes').value = slot ? (slot.notes || '') : '';

  // Sélection du type d'énergie
  const targetEnergy = slot ? slot.energy : 'deepwork';
  const radio = slotForm.querySelector(`input[name="energy-type"][value="${targetEnergy}"]`);
  if (radio) radio.checked = true;

  // Bouton supprimer visible seulement en modification
  const delBtn = document.getElementById('delete-slot-btn');
  if (delBtn) delBtn.hidden = !slot;

  dialog.showModal();
}

function closeSlotModal() {
  if (dialog) dialog.close();
  editingSlotId = null;
}

function deleteSlot(id) {
  const removed = plannerState.slots.find(s => s.id === id);
  if (!removed) return;
  lastDeletedSlot = { week: getWeekKey(currentWeekOffset), slot: {...removed} };
  document.getElementById('undo-delete').hidden = false;
  plannerState.slots = plannerState.slots.filter(s => s.id !== id);
  saveState();
  renderAll();
  closeSlotModal();
  showToast('Créneau supprimé', 'info');
}

if (slotForm) {
  slotForm.addEventListener('submit', (e) => {
    e.preventDefault();

    const id = document.getElementById('slot-id').value || `slot-${Date.now()}`;
    const day = parseInt(document.getElementById('slot-day').value, 10);
    const title = document.getElementById('slot-title').value.trim();
    const start = document.getElementById('slot-start').value;
    const end = document.getElementById('slot-end').value;
    const notes = document.getElementById('slot-notes').value.trim();
    const energy = slotForm.querySelector('input[name="energy-type"]:checked')?.value || 'deepwork';

    if (!title) { showToast('Donne un titre à ce créneau.', 'warning'); return; }

    if (parseTimeToMinutes(end) <= parseTimeToMinutes(start)) {
      showToast('L’heure de fin doit être postérieure à l’heure de début.', 'warning');
      return;
    }

    const wasEditing = Boolean(editingSlotId);
    const newSlot = { id, day, title, start, end, energy, notes };

    // Vérifier les chevauchements horaires
    const overlaps = plannerState.slots.filter(s => s.id !== id && s.day === day && parseTimeToMinutes(s.start) < parseTimeToMinutes(end) && parseTimeToMinutes(s.end) > parseTimeToMinutes(start));

    if (editingSlotId) {
      plannerState.slots = plannerState.slots.map(s => s.id === editingSlotId ? newSlot : s);
    } else {
      plannerState.slots.push(newSlot);
    }

    saveState();
    renderAll();
    closeSlotModal();

    if (overlaps.length > 0) {
      showToast('Créneau enregistré (attention au chevauchement d\'horaires).', 'warning');
    } else {
      showToast(wasEditing ? 'Créneau modifié avec succès !' : 'Nouveau créneau ajouté !', 'success');
    }
  });
}

document.getElementById('close-slot-dialog')?.addEventListener('click', closeSlotModal);
document.getElementById('undo-delete')?.addEventListener('click', () => {
  if (!lastDeletedSlot) return;
  const {week, slot} = lastDeletedSlot;
  const target = week === getWeekKey(currentWeekOffset) ? plannerState : plannerWeeks[week];
  if (target && !target.slots.some(s => s.id === slot.id)) target.slots.push(slot);
  saveState();
  lastDeletedSlot = null;
  document.getElementById('undo-delete').hidden = true;
  renderAll();
  showToast('Créneau restauré dans sa semaine d’origine.', 'success');
});
document.getElementById('cancel-slot-dialog')?.addEventListener('click', closeSlotModal);

// Modale personnalisée de confirmation pour la suppression d'un créneau
const deleteSlotConfirmDialog = document.getElementById('delete-slot-confirm-dialog');
document.getElementById('delete-slot-btn')?.addEventListener('click', () => {
  if (editingSlotId) {
    deleteSlotConfirmDialog?.showModal();
  }
});
document.getElementById('close-delete-slot-dialog')?.addEventListener('click', () => {
  deleteSlotConfirmDialog?.close();
});
document.getElementById('cancel-delete-slot-dialog')?.addEventListener('click', () => {
  deleteSlotConfirmDialog?.close();
});
document.getElementById('confirm-delete-slot-btn')?.addEventListener('click', () => {
  if (editingSlotId) {
    const id = editingSlotId;
    deleteSlotConfirmDialog?.close();
    deleteSlot(id);
  }
});

// ==========================================================================
// Moteur d'Exportation & Téléchargement
// ==========================================================================

// 1. Export PDF via Impression A4 ultra soignée
function exportPDF() {
  window.print();
}

// 2. Export Calendrier Universel (.ics iCalendar RFC 5545)
function exportICS() {
  const weekDays = getWeekDates(currentWeekOffset);
  let ics = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Rythme//Planificateur Hebdomadaire//FR',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'X-WR-CALNAME:Rythme - Planning hebdomadaire',
    'X-WR-TIMEZONE:Europe/Paris'
  ];

  plannerState.slots.forEach(slot => {
    // Calculer la date exacte du créneau
    // slot.day : 0=Dimanche, 1=Lundi, ..., 6=Samedi
    // weekDays : [0]=Lundi, [1]=Mardi, ..., [6]=Dimanche
    let dayDate;
    if (slot.day === 0) dayDate = weekDays[6]; // Dimanche
    else dayDate = weekDays[slot.day - 1]; // Lundi = weekDays[0]

    if (!dayDate) return;

    const y = dayDate.getFullYear();
    const m = String(dayDate.getMonth() + 1).padStart(2, '0');
    const d = String(dayDate.getDate()).padStart(2, '0');

    const [sh, sm] = slot.start.split(':');
    const [eh, em] = slot.end.split(':');

    const dtStart = `${y}${m}${d}T${sh}${sm}00`;
    const dtEnd = `${y}${m}${d}T${eh}${em}00`;
    const uid = `${slot.id}-${dtStart}@benjamin-minko.portfolio`;
    const energyLabel = ENERGIES[slot.energy]?.label || 'Activité';

    ics.push(
      'BEGIN:VEVENT',
      `UID:${uid}`,
      `DTSTAMP:${new Date().toISOString().replace(/[-:]/g, '').split('.')[0]}Z`,
      `DTSTART:${dtStart}`,
      `DTEND:${dtEnd}`,
      `SUMMARY:[${energyLabel}] ${slot.title.replace(/[,;]/g, ' ')}`,
      `DESCRIPTION:${(slot.notes || '').replace(/[,;]/g, ' ')}`,
      `CATEGORIES:${energyLabel}`,
      'STATUS:CONFIRMED',
      'END:VEVENT'
    );
  });

  ics.push('END:VCALENDAR');

  const blob = new Blob([ics.join('\r\n')], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `Rythme_Semaine_${formatDateShort(weekDays[0])}.ics`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

// 3. Export Image PNG Haute Résolution (Canvas 2x Retina)
function exportPNG() {
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  const isDark = document.documentElement.getAttribute('data-theme') === 'dark';

  const width = 2400;
  const height = 1500;
  canvas.width = width;
  canvas.height = height;

  // Couleurs de fond et de lignes
  const bgColor = isDark ? '#080c12' : '#f8f9fb';
  const cardColor = isDark ? '#1f241c' : '#ffffff';
  const inkColor = isDark ? '#f7f4ec' : '#1e221b';
  const mutedColor = isDark ? '#a8ad9d' : '#6e7365';
  const lineColor = isDark ? '#3d4637' : '#ded9cb';

  // Fond général
  ctx.fillStyle = bgColor;
  ctx.fillRect(0, 0, width, height);

  // En-tête éditorial
  ctx.fillStyle = isDark ? '#2dd4bf' : '#0f766e';
  ctx.font = 'bold 22px Segoe UI, sans-serif';
  ctx.fillText('RYTHME · PLANIFICATEUR HEBDOMADAIRE', 80, 75);

  ctx.fillStyle = inkColor;
  ctx.font = 'bold 44px Georgia, serif';
  const weekDays = getWeekDates(currentWeekOffset);
  ctx.fillText(`Planning Hebdomadaire : ${formatWeekRange(weekDays)}`, 80, 130);

  // Intentions en sous-titre
  ctx.font = 'italic 20px Georgia, serif';
  ctx.fillStyle = mutedColor;
  const intText = plannerState.intentions.filter(Boolean).join('  ·  ') || 'Semaine d’équilibre et de concentration.';
  ctx.fillText(`Intentions : ${intText}`, 80, 170);

  // Ligne de séparation
  ctx.strokeStyle = lineColor;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(80, 200);
  ctx.lineTo(width - 80, 200);
  ctx.stroke();

  // Grille 7 colonnes
  const colWidth = (width - 160 - (6 * 18)) / 7;
  const startY = 230;
  const orderedDays = [1, 2, 3, 4, 5, 6, 0];

  orderedDays.forEach((dayIndex, colIdx) => {
    const colX = 80 + (colIdx * (colWidth + 18));
    const dayDate = weekDays[colIdx];

    // Carte de colonne
    ctx.fillStyle = cardColor;
    ctx.strokeStyle = lineColor;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(colX, startY, colWidth, height - startY - 80, 12);
    ctx.fill();
    ctx.stroke();

    // En-tête de colonne
    ctx.fillStyle = inkColor;
    ctx.font = 'bold 24px Georgia, serif';
    ctx.fillText(DAY_NAMES[dayIndex], colX + 16, startY + 40);

    ctx.font = '16px Segoe UI, sans-serif';
    ctx.fillStyle = mutedColor;
    ctx.fillText(formatDateShort(dayDate), colX + 16, startY + 65);

    // Ligne sous le header
    ctx.strokeStyle = lineColor;
    ctx.beginPath();
    ctx.moveTo(colX + 16, startY + 80);
    ctx.lineTo(colX + colWidth - 16, startY + 80);
    ctx.stroke();

    // Créneaux
    const daySlots = plannerState.slots
      .filter(s => s.day === dayIndex)
      .sort((a, b) => parseTimeToMinutes(a.start) - parseTimeToMinutes(b.start));

    let slotY = startY + 95;
    daySlots.forEach(slot => {
      const energy = ENERGIES[slot.energy] || ENERGIES.deepwork;
      const slotHeight = 90;

      // Fond de créneau
      ctx.fillStyle = isDark ? '#262d22' : '#fdfaf5';
      ctx.strokeStyle = isDark ? energy.darkColor : energy.color;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(colX + 12, slotY, colWidth - 24, slotHeight, 8);
      ctx.fill();
      ctx.stroke();

      // Badge énergie & Heure
      ctx.fillStyle = isDark ? energy.darkColor : energy.color;
      ctx.font = 'bold 13px Segoe UI, sans-serif';
      ctx.fillText(`${energy.label} · ${slot.start} - ${slot.end}`, colX + 22, slotY + 24);

      // Titre
      ctx.fillStyle = inkColor;
      ctx.font = 'bold 15px Segoe UI, sans-serif';
      const truncatedTitle = slot.title.length > 25 ? slot.title.slice(0, 23) + '...' : slot.title;
      ctx.fillText(truncatedTitle, colX + 22, slotY + 50);

      // Notes
      if (slot.notes) {
        ctx.fillStyle = mutedColor;
        ctx.font = 'italic 12px Segoe UI, sans-serif';
        const truncatedNotes = slot.notes.length > 28 ? slot.notes.slice(0, 26) + '...' : slot.notes;
        ctx.fillText(truncatedNotes, colX + 22, slotY + 72);
      }

      slotY += slotHeight + 10;
    });
  });

  // Téléchargement immédiat
  canvas.toBlob((blob) => {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Rythme_Semaine_${formatDateShort(weekDays[0])}.png`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }, 'image/png');
}

// ==========================================================================
// Gestion du Thème (Dark / Light)
// ==========================================================================
function applyTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
  try { localStorage.setItem('bm_theme', theme); } catch {}

  const themeIcon = document.getElementById('theme-icon');
  const themeText = document.getElementById('theme-text');
  if (themeIcon) {
    themeIcon.innerHTML = theme === 'dark'
      ? '<svg viewBox="0 0 24 24" focusable="false"><circle cx="12" cy="12" r="4"></circle><path d="M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42"></path></svg>'
      : '<svg viewBox="0 0 24 24" focusable="false"><path d="M20.5 15.4A8.5 8.5 0 0 1 8.6 3.5 8.7 8.7 0 1 0 20.5 15.4Z"></path></svg>';
  }
  if (themeText) themeText.textContent = theme === 'dark' ? 'Clair' : 'Sombre';

  const metaTheme = document.querySelector('meta[name="theme-color"]');
  if (metaTheme) metaTheme.setAttribute('content', theme === 'dark' ? '#080c12' : '#f8f9fb');
}

function initTheme() {
  let theme = 'dark';
  try {
    theme = localStorage.getItem('bm_theme') || 'dark';
  } catch {}
  applyTheme(theme);

  const toggleBtn = document.getElementById('theme-toggle');
  if (toggleBtn) {
    toggleBtn.addEventListener('click', () => {
      const cur = document.documentElement.getAttribute('data-theme') || 'dark';
      applyTheme(cur === 'dark' ? 'light' : 'dark');
      renderAnalytics(); // Réactualiser les contrastes de dashboard
    });
  }

  // Écouter le storage si modifié depuis le portfolio
  window.addEventListener('storage', (e) => {
    if (e.key === 'bm_theme' && e.newValue) applyTheme(e.newValue);
  });
}

// ==========================================================================
// Événements & Initialisation Générale
// ==========================================================================
function initEvents() {
  // Navigation semaine
  document.getElementById('prev-week')?.addEventListener('click', () => {
    changeWeek(currentWeekOffset - 1);
  });

  document.getElementById('next-week')?.addEventListener('click', () => {
    changeWeek(currentWeekOffset + 1);
  });

  document.getElementById('today-btn')?.addEventListener('click', () => {
    changeWeek(0);
    showToast('Semaine en cours affichée', 'info');
  });

  // Nouveau créneau général
  document.getElementById('add-slot-btn')?.addEventListener('click', () => {
    openSlotModal();
  });

  // Modale personnalisée de Réinitialisation de la semaine
  const resetConfirmDialog = document.getElementById('reset-confirm-dialog');
  document.getElementById('reset-week-btn')?.addEventListener('click', () => {
    resetConfirmDialog?.showModal();
  });
  document.getElementById('close-reset-dialog')?.addEventListener('click', () => {
    resetConfirmDialog?.close();
  });
  document.getElementById('cancel-reset-dialog')?.addEventListener('click', () => {
    resetConfirmDialog?.close();
  });
  document.getElementById('confirm-reset-btn')?.addEventListener('click', () => {
    plannerState.slots = [];
    plannerState.intentions = ['', '', ''];
    saveState();
    renderAll();
    resetConfirmDialog?.close();
    showToast('Semaine réinitialisée.', 'info');
  });

  // Écoute des 3 intentions
  for (let i = 1; i <= 3; i++) {
    const el = document.getElementById(`intention-${i}`);
    if (el) {
      el.addEventListener('input', (e) => {
        plannerState.intentions[i - 1] = e.target.value.trim();
        saveState();
      });
    }
  }

  // Dropdown Presets
  const presetBtn = document.getElementById('preset-btn');
  const presetMenu = document.getElementById('preset-menu');
  if (presetBtn && presetMenu) {
    presetBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      presetMenu.hidden = !presetMenu.hidden;
      document.getElementById('export-menu').hidden = true;
    });

    document.querySelectorAll('.preset-option').forEach(btn => {
      btn.addEventListener('click', () => {
        const p = btn.dataset.preset;
        loadPreset(p);
        presetMenu.hidden = true;
        
      });
    });
  }

  // Dropdown Export
  const exportBtn = document.getElementById('export-dropdown-btn');
  const exportMenu = document.getElementById('export-menu');

  if (exportBtn && exportMenu) {
    exportBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      exportMenu.hidden = !exportMenu.hidden;
      document.getElementById('preset-menu').hidden = true;
    });

    document.getElementById('export-pdf')?.addEventListener('click', () => { exportMenu.hidden = true; exportPDF(); });
    document.getElementById('export-png')?.addEventListener('click', () => { exportMenu.hidden = true; exportPNG(); });
    document.getElementById('export-ics')?.addEventListener('click', () => { exportMenu.hidden = true; exportICS(); });
  }

  // Modale Raccourcis Clavier
  const shortcutsDialog = document.getElementById('shortcuts-dialog');
  document.getElementById('shortcuts-btn')?.addEventListener('click', () => {
    shortcutsDialog?.showModal();
  });
  document.getElementById('close-shortcuts-dialog')?.addEventListener('click', () => {
    shortcutsDialog?.close();
  });
  document.getElementById('ok-shortcuts-dialog')?.addEventListener('click', () => {
    shortcutsDialog?.close();
  });

  // Fermer les modales au clic sur le backdrop (sans interférer avec les clics clavier/internes)
  [dialog, shortcutsDialog, resetConfirmDialog, deleteSlotConfirmDialog].forEach(d => {
    if (!d) return;
    d.addEventListener('click', (e) => {
      if (e.target !== d) return;
      if (e.clientX === 0 && e.clientY === 0) return;
      const rect = d.getBoundingClientRect();
      const inDialog = (
        rect.top <= e.clientY && e.clientY <= rect.top + rect.height &&
        rect.left <= e.clientX && e.clientX <= rect.left + rect.width
      );
      if (!inDialog) d.close();
    });
  });

  // Raccourcis Clavier Globaux Pro (N, P, T, Flèches, ?)
  window.addEventListener('keydown', (e) => {
    const activeTag = document.activeElement?.tagName?.toLowerCase();
    if (document.querySelector('dialog[open]') || e.ctrlKey || e.metaKey || e.altKey || activeTag === 'button' || activeTag === 'a' || activeTag === 'input' || activeTag === 'textarea' || activeTag === 'select') {
      return; // Ne pas intercepter la saisie de texte
    }

    if (e.key === 'n' || e.key === 'N') {
      e.preventDefault();
      openSlotModal();
    } else if (e.key === 'p' || e.key === 'P') {
      e.preventDefault();
      if (presetMenu) presetMenu.hidden = !presetMenu.hidden;
    } else if (e.key === 't' || e.key === 'T') {
      e.preventDefault();
      changeWeek(0);
      showToast('Aujourd\'hui', 'info');
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      changeWeek(currentWeekOffset - 1);
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      changeWeek(currentWeekOffset + 1);
    } else if (e.key === '?' || (e.shiftKey && e.key === '/')) {
      e.preventDefault();
      if (shortcutsDialog?.open) shortcutsDialog.close();
      else shortcutsDialog?.showModal();
    }
  });

  // Fermer les dropdowns en cliquant en dehors
  document.addEventListener('click', (e) => {
    if (presetMenu && !presetMenu.hidden && !presetMenu.contains(e.target)) presetMenu.hidden = true;
    if (exportMenu && !exportMenu.hidden && !exportMenu.contains(e.target)) exportMenu.hidden = true;
  });
}


function renderDayNavigation() {
  const nav = document.getElementById('day-navigation');
  if (!nav) return;
  nav.replaceChildren();
  getWeekDates(currentWeekOffset).forEach(date => {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = date.toLocaleDateString('fr-FR', { weekday: 'short', day: 'numeric' });
    button.addEventListener('click', () => {
      const column = document.querySelector(`.day-column[data-day="${date.getDay()}"]`);
      column?.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth', block: 'nearest', inline: 'start' });
    });
    nav.append(button);
  });
}

document.getElementById('copy-previous-week')?.addEventListener('click', async () => {
  const previous = plannerWeeks[getWeekKey(currentWeekOffset - 1)];
  if (!previous || !previous.slots.length) { showToast('La semaine précédente ne contient aucun créneau.', 'info'); return; }
  if (plannerState.slots.length || plannerState.intentions.some(Boolean)) {
    const ok = await confirmAction({
      title: 'Dupliquer la semaine',
      question: 'Remplacer cette semaine par une copie de la précédente ?',
      sub: 'Les créneaux actuels seront remplacés par une copie de la semaine précédente.',
      confirmText: 'Copier la semaine',
      icon: 'i',
      isDanger: false
    });
    if (!ok) return;
  }
  plannerState = validateWeek(previous);
  saveState();
  renderAll();
  showToast('Semaine précédente copiée. Tu peux adapter ses créneaux.', 'success');
});

// Démarrage
document.addEventListener('DOMContentLoaded', () => {
  initTheme();
  loadState();
  initCustomDaySelect();
  initCustomTimePickers();
  initEvents();
  renderAll();
});
