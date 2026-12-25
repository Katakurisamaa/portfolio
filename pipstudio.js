/**
 * PipStudio — Guide Interactif du Trading Forex
 * Synthèse interactive, ludique et quantitative (Indicateurs, Figures Chartistes,
 * Plans de Trading, Money Management & Salle de Marché)
 * Développé par Benjamin Minko — Vanilla JavaScript ES6+ & HTML5 Canvas
 */

const pipStudioMath = (function () {
  'use strict';

  // ==========================================================================
  // 1. État Global, Persistance XP & Thème
  // ==========================================================================
  const STORAGE_KEY = 'pipstudio_progress_v1';

  function loadProgress() {
    try {
      const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
      return {
        xp: Number(raw.xp) || 0,
        visitedTabs: Array.isArray(raw.visitedTabs) ? raw.visitedTabs : ['indicators'],
        bestCapital: Number(raw.bestCapital) || 10000
      };
    } catch (e) {
      return { xp: 0, visitedTabs: ['indicators'], bestCapital: 10000 };
    }
  }

  function saveProgress(p) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(p));
    } catch (e) { /* ignore */ }
  }

  const state = {
    theme: readTheme(),
    progress: loadProgress(),
    activeTab: 'indicators',

    // Module 1 : Indicators Lab
    indScene: 'uptrend',
    showMA: true,
    maPeriod: 100,
    showBB: true,
    oscType: 'macd',
    indCandles: [],
    indHoverIdx: -1,

    // Module 1B : Divergences
    activeDiv: 'bull-std',
    divAnimProgress: 1,
    divAnimRaf: null,

    // Module 2 : Chartist Patterns
    patFilter: 'all',
    patIndex: 0,
    patAnimProgress: 1,
    patAnimRaf: null,
    patQuizMode: false,
    patQuizScore: 0,
    patQuizTotal: 0,
    patQuizCurrent: null,
    patQuizAnswered: false,

    // Module 3 : Plans
    planA: { trend: null, signal: null, sr: false, sltp: false, sl: 40, tp: 90, risk: 2, eco: false },
    treeNodeId: 'root',
    treeTrail: [],

    // Module 5 : Arena
    arenaIdx: 0,
    arenaCapital: 10000,
    arenaCorrect: 0,
    arenaAnswered: 0,
    arenaStreak: 0,
    arenaLocked: false,
    arenaRevealed: false,
    arenaRevealCount: 0,
    arenaAnimRaf: null
  };

  function readTheme() {
    try {
      return localStorage.getItem('bm_theme') || localStorage.getItem('ps_theme') || 'dark';
    } catch {
      return 'dark';
    }
  }

  function addXP(amount, reason) {
    if (!amount) return;
    state.progress.xp += amount;
    saveProgress(state.progress);
    if (reason) showToast(`+${amount} XP · ${reason}`, 'success');
  }

  function getThemeColors() {
    const style = getComputedStyle(document.body);
    const themeColor = (key) => style.getPropertyValue('--ps-' + key).trim();
    return {
      bg: themeColor('paper'),
      cardBg: themeColor('card-bg'),
      grid: themeColor('line') + '99',
      axis: themeColor('muted'),
      ink: themeColor('ink'),
      bull: themeColor('bull'),
      bear: themeColor('bear'),
      ma: themeColor('ma'),
      bb: themeColor('bb'),
      bbFill: themeColor('bb') + '18',
      rsi: themeColor('rsi'),
      macdLine: themeColor('bb'),
      macdSig: themeColor('macd'),
      histPos: themeColor('bull') + '73',
      histNeg: themeColor('bear') + '73',
      gold: themeColor('gold'),
      accent: themeColor('accent'),
      srZone: themeColor('ma') + '29'
    };
  }

  function setupCanvas(canvas, minWidth = 280) {
    if (!canvas) return null;
    const rect = canvas.getBoundingClientRect();
    const w = Math.max(minWidth, Math.floor(rect.width));
    const h = Math.max(180, Math.floor(rect.height));
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    if (canvas.width !== w * dpr || canvas.height !== h * dpr) {
      canvas.width = w * dpr;
      canvas.height = h * dpr;
    }
    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { ctx, w, h };
  }

  function playChime(isSuccess) {
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      const ctx = new AC();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      if (isSuccess) {
        osc.frequency.setValueAtTime(523.25, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(783.99, ctx.currentTime + 0.14);
        gain.gain.setValueAtTime(0.09, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.3);
        osc.start();
        osc.stop(ctx.currentTime + 0.3);
      } else {
        osc.frequency.setValueAtTime(240, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(170, ctx.currentTime + 0.18);
        gain.gain.setValueAtTime(0.09, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.28);
        osc.start();
        osc.stop(ctx.currentTime + 0.28);
      }
    } catch (e) { /* silent */ }
  }

  function showToast(msg, type = 'info') {
    const box = document.getElementById('ps-toast-container');
    if (!box) return;
    const el = document.createElement('div');
    el.className = `ps-toast ${type}`;
    el.textContent = msg;
    box.appendChild(el);
    setTimeout(() => {
      el.style.opacity = '0';
      el.style.transition = 'opacity 0.25s ease';
      setTimeout(() => el.remove(), 260);
    }, 3000);
  }

  // ==========================================================================
  // 2. Calculs Mathématiques des Indicateurs (SMA, Bollinger, RSI, MACD)
  // ==========================================================================
  function seededRandom(seed) {
    let s = seed % 2147483647;
    if (s <= 0) s += 2147483646;
    return () => {
      s = (s * 16807) % 2147483647;
      return (s - 1) / 2147483646;
    };
  }

  function generateCandlesFromProfile(profileFn, totalBars = 260, seed = 42, basePrice = 1.0800) {
    const rand = seededRandom(seed);
    const candles = [];
    let prevClose = basePrice;
    for (let i = 0; i < totalBars; i++) {
      const t = i / (totalBars - 1);
      const { drift, vol } = profileFn(i, t, totalBars);
      const noise = (rand() - 0.49) * vol;
      const open = prevClose;
      const close = Math.max(0.5, open + drift + noise);
      const bodyHigh = Math.max(open, close);
      const bodyLow = Math.min(open, close);
      const high = bodyHigh + rand() * vol * 0.65;
      const low = bodyLow - rand() * vol * 0.65;
      candles.push({ open, high, low, close });
      prevClose = close;
    }
    return candles;
  }

  function calcSMA(closes, period) {
    const out = new Array(closes.length).fill(null);
    let sum = 0;
    for (let i = 0; i < closes.length; i++) {
      sum += closes[i];
      if (i >= period) sum -= closes[i - period];
      if (i >= period - 1) out[i] = sum / period;
    }
    return out;
  }

  function calcBollinger(closes, period = 20, mult = 2) {
    const mid = calcSMA(closes, period);
    const upper = new Array(closes.length).fill(null);
    const lower = new Array(closes.length).fill(null);
    for (let i = period - 1; i < closes.length; i++) {
      let variance = 0;
      for (let j = i - period + 1; j <= i; j++) {
        const diff = closes[j] - mid[i];
        variance += diff * diff;
      }
      const sd = Math.sqrt(variance / period);
      upper[i] = mid[i] + mult * sd;
      lower[i] = mid[i] - mult * sd;
    }
    return { mid, upper, lower };
  }

  function calcEMA(values, period) {
    const k = 2 / (period + 1);
    const out = new Array(values.length).fill(null);
    let ema = values[0];
    out[0] = ema;
    for (let i = 1; i < values.length; i++) {
      ema = values[i] * k + ema * (1 - k);
      out[i] = ema;
    }
    return out;
  }

  function calcMACD(closes) {
    const ema12 = calcEMA(closes, 12);
    const ema26 = calcEMA(closes, 26);
    const macd = closes.map((_, i) => ema12[i] - ema26[i]);
    const signal = calcEMA(macd, 9);
    const hist = macd.map((v, i) => v - signal[i]);
    return { macd, signal, hist };
  }

  function calcRSI(closes, period = 14) {
    const out = new Array(closes.length).fill(null);
    let avgGain = 0;
    let avgLoss = 0;
    for (let i = 1; i <= period && i < closes.length; i++) {
      const ch = closes[i] - closes[i - 1];
      if (ch >= 0) avgGain += ch; else avgLoss -= ch;
    }
    avgGain /= period;
    avgLoss /= period;
    if (closes.length > period) {
      out[period] = avgLoss === 0 ? 100 : 100 - 100 / (1 + avgGain / avgLoss);
    }
    for (let i = period + 1; i < closes.length; i++) {
      const ch = closes[i] - closes[i - 1];
      const gain = ch > 0 ? ch : 0;
      const loss = ch < 0 ? -ch : 0;
      avgGain = (avgGain * (period - 1) + gain) / period;
      avgLoss = (avgLoss * (period - 1) + loss) / period;
      out[i] = avgLoss === 0 ? 100 : 100 - 100 / (1 + avgGain / avgLoss);
    }
    return out;
  }

  // ==========================================================================
  // 3. MODULE 1 : Laboratoire des Indicateurs & Divergences
  // ==========================================================================
  const IND_SCENARIOS = {
    uptrend: {
      seed: 101,
      base: 1.0550,
      profile: (i, t, n) => {
        const vis = i - (n - 70);
        if (vis < 0) return { drift: 0.00022, vol: 0.0014 };
        if (vis >= 22 && vis <= 35) return { drift: -0.00055, vol: 0.0013 }; // correction baissière (MACD < 0)
        if (vis > 35 && vis <= 55) return { drift: 0.00068, vol: 0.0016 }; // reprise haussière
        return { drift: 0.00032, vol: 0.0014 };
      }
    },
    squeeze: {
      seed: 207,
      base: 1.0900,
      profile: (i, t, n) => {
        const vis = i - (n - 70);
        if (vis < 15) return { drift: 0.00008, vol: 0.0019 };
        if (vis >= 15 && vis <= 42) return { drift: 0.00001, vol: 0.00042 }; // Squeeze serré !
        return { drift: 0.00095, vol: 0.0024 }; // Explosion haussière post-squeeze
      }
    },
    reversal: {
      seed: 319,
      base: 1.0620,
      profile: (i, t, n) => {
        const vis = i - (n - 70);
        if (vis < 32) return { drift: 0.00052, vol: 0.0013 }; // Monte en surachat RSI > 70
        if (vis >= 32 && vis <= 40) return { drift: 0.00018, vol: 0.0011 }; // Essoufflement sommet
        return { drift: -0.00072, vol: 0.0017 }; // Retournement baissier
      }
    },
    range: {
      seed: 412,
      base: 1.1000,
      profile: (i, t, n) => {
        const wave = Math.sin(i * 0.28) * 0.00075;
        return { drift: wave, vol: 0.0012 }; // MM100 complètement à plat
      }
    }
  };

  function loadIndicatorScenario(sceneKey) {
    state.indScene = sceneKey;
    const cfg = IND_SCENARIOS[sceneKey] || IND_SCENARIOS.uptrend;
    state.indCandles = generateCandlesFromProfile(cfg.profile, 260, cfg.seed, cfg.base);
    state.indHoverIdx = -1;
    renderIndicatorChart();
  }

  function renderIndicatorChart() {
    const canvas = document.getElementById('indicator-chart-canvas');
    const setup = setupCanvas(canvas);
    if (!setup || !state.indCandles.length) return;
    const { ctx, w, h } = setup;
    const c = getThemeColors();

    const allCandles = state.indCandles;
    const closes = allCandles.map(k => k.close);
    const sma = calcSMA(closes, state.maPeriod);
    const bb = calcBollinger(closes, 20, 2);
    const macd = calcMACD(closes);
    const rsi = calcRSI(closes, 14);

    const visibleCount = 68;
    const startIdx = allCandles.length - visibleCount;
    const visCandles = allCandles.slice(startIdx);
    const visSMA = sma.slice(startIdx);
    const visBB = {
      mid: bb.mid.slice(startIdx),
      upper: bb.upper.slice(startIdx),
      lower: bb.lower.slice(startIdx)
    };
    const visMACD = {
      macd: macd.macd.slice(startIdx),
      signal: macd.signal.slice(startIdx),
      hist: macd.hist.slice(startIdx)
    };
    const visRSI = rsi.slice(startIdx);

    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = c.bg;
    ctx.fillRect(0, 0, w, h);

    const padL = 14, padR = 58, padT = 16, padB = 18;
    const mainH = Math.floor((h - padT - padB) * 0.67);
    const gapH = 16;
    const subTop = padT + mainH + gapH;
    const subH = h - subTop - padB;
    const plotW = w - padL - padR;

    // Min/Max prix
    let minP = Infinity, maxP = -Infinity;
    for (let i = 0; i < visibleCount; i++) {
      minP = Math.min(minP, visCandles[i].low);
      maxP = Math.max(maxP, visCandles[i].high);
      if (state.showMA && visSMA[i] != null) {
        minP = Math.min(minP, visSMA[i]);
        maxP = Math.max(maxP, visSMA[i]);
      }
      if (state.showBB && visBB.lower[i] != null) {
        minP = Math.min(minP, visBB.lower[i]);
        maxP = Math.max(maxP, visBB.upper[i]);
      }
    }
    const pSpan = (maxP - minP) || 0.01;
    minP -= pSpan * 0.08;
    maxP += pSpan * 0.08;

    const xOf = idx => padL + (idx + 0.5) * (plotW / visibleCount);
    const yPrice = val => padT + ((maxP - val) / (maxP - minP)) * mainH;

    // Grid horizontal prix
    ctx.strokeStyle = c.grid;
    ctx.lineWidth = 1;
    ctx.font = '11px ui-monospace, Consolas, monospace';
    ctx.fillStyle = c.axis;
    for (let g = 0; g <= 4; g++) {
      const y = padT + (mainH / 4) * g;
      const pVal = maxP - ((maxP - minP) / 4) * g;
      ctx.beginPath();
      ctx.moveTo(padL, y);
      ctx.lineTo(padL + plotW, y);
      ctx.stroke();
      ctx.fillText(pVal.toFixed(4), padL + plotW + 6, y + 4);
    }

    // Bandes de Bollinger (remplissage + lignes)
    if (state.showBB) {
      ctx.beginPath();
      for (let i = 0; i < visibleCount; i++) {
        const x = xOf(i);
        const y = yPrice(visBB.upper[i]);
        if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      for (let i = visibleCount - 1; i >= 0; i--) {
        ctx.lineTo(xOf(i), yPrice(visBB.lower[i]));
      }
      ctx.closePath();
      ctx.fillStyle = c.bbFill;
      ctx.fill();

      [visBB.upper, visBB.lower].forEach(arr => {
        ctx.beginPath();
        arr.forEach((val, i) => {
          const x = xOf(i), y = yPrice(val);
          if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        });
        ctx.strokeStyle = c.bb;
        ctx.lineWidth = 1.4;
        ctx.stroke();
      });

      // Médiane BB20 en pointillés fins
      ctx.beginPath();
      ctx.setLineDash([4, 4]);
      visBB.mid.forEach((val, i) => {
        const x = xOf(i), y = yPrice(val);
        if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      });
      ctx.strokeStyle = c.bb;
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.setLineDash([]);
    }

    // Chandeliers japonais
    const candleW = Math.max(3, (plotW / visibleCount) * 0.64);
    for (let i = 0; i < visibleCount; i++) {
      const k = visCandles[i];
      const x = xOf(i);
      const isUp = k.close >= k.open;
      const col = isUp ? c.bull : c.bear;
      ctx.strokeStyle = col;
      ctx.fillStyle = col;
      ctx.lineWidth = 1.25;

      // Mèche
      ctx.beginPath();
      ctx.moveTo(x, yPrice(k.high));
      ctx.lineTo(x, yPrice(k.low));
      ctx.stroke();

      // Corps
      const yO = yPrice(k.open);
      const yC = yPrice(k.close);
      const top = Math.min(yO, yC);
      const bh = Math.max(1.5, Math.abs(yC - yO));
      ctx.fillRect(x - candleW / 2, top, candleW, bh);
    }

    // Moyenne Mobile
    if (state.showMA) {
      ctx.beginPath();
      let started = false;
      for (let i = 0; i < visibleCount; i++) {
        if (visSMA[i] == null) continue;
        const x = xOf(i), y = yPrice(visSMA[i]);
        if (!started) { ctx.moveTo(x, y); started = true; } else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = c.ma;
      ctx.lineWidth = 2.4;
      ctx.stroke();
    }

    // Séparateur sous-graphique
    ctx.strokeStyle = c.grid;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(padL, subTop - 6);
    ctx.lineTo(padL + plotW, subTop - 6);
    ctx.stroke();

    // Sous-graphique : MACD ou RSI
    if (state.oscType === 'macd') {
      let maxAbs = 0.0001;
      for (let i = 0; i < visibleCount; i++) {
        maxAbs = Math.max(maxAbs, Math.abs(visMACD.macd[i]), Math.abs(visMACD.signal[i]), Math.abs(visMACD.hist[i]));
      }
      const yM = v => subTop + subH / 2 - (v / (maxAbs * 1.15)) * (subH / 2);
      const yZero = yM(0);

      // Ligne 0
      ctx.strokeStyle = c.grid;
      ctx.beginPath();
      ctx.moveTo(padL, yZero);
      ctx.lineTo(padL + plotW, yZero);
      ctx.stroke();

      // Histogramme
      for (let i = 0; i < visibleCount; i++) {
        const hv = visMACD.hist[i];
        const x = xOf(i);
        const y = yM(hv);
        ctx.fillStyle = hv >= 0 ? c.histPos : c.histNeg;
        ctx.fillRect(x - candleW * 0.45, Math.min(y, yZero), candleW * 0.9, Math.max(1, Math.abs(y - yZero)));
      }

      // Ligne MACD & Signal
      const drawSeries = (arr, color, lw) => {
        ctx.beginPath();
        arr.forEach((v, i) => {
          const x = xOf(i), y = yM(v);
          if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        });
        ctx.strokeStyle = color;
        ctx.lineWidth = lw;
        ctx.stroke();
      };
      drawSeries(visMACD.macd, c.macdLine, 1.7);
      drawSeries(visMACD.signal, c.macdSig, 1.7);

      ctx.fillStyle = c.axis;
      ctx.fillText('MACD', padL + 4, subTop + 11);
      ctx.fillText('0.00', padL + plotW + 6, yZero + 4);
    } else {
      // RSI (0..100) avec lignes 70 / 30
      const yR = v => subTop + ((100 - v) / 100) * subH;
      const y70 = yR(70), y30 = yR(30);

      // Zones surachat / survente
      ctx.fillStyle = 'rgba(194,65,48,0.08)';
      ctx.fillRect(padL, subTop, plotW, y70 - subTop);
      ctx.fillStyle = 'rgba(42,123,79,0.08)';
      ctx.fillRect(padL, y30, plotW, subTop + subH - y30);

      ctx.setLineDash([4, 4]);
      ctx.strokeStyle = c.bear;
      ctx.beginPath(); ctx.moveTo(padL, y70); ctx.lineTo(padL + plotW, y70); ctx.stroke();
      ctx.strokeStyle = c.bull;
      ctx.beginPath(); ctx.moveTo(padL, y30); ctx.lineTo(padL + plotW, y30); ctx.stroke();
      ctx.setLineDash([]);

      ctx.beginPath();
      visRSI.forEach((v, i) => {
        if (v == null) return;
        const x = xOf(i), y = yR(v);
        if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      });
      ctx.strokeStyle = c.rsi;
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.fillStyle = c.axis;
      ctx.fillText('RSI(14)', padL + 4, subTop + 11);
      ctx.fillText('70', padL + plotW + 6, y70 + 4);
      ctx.fillText('30', padL + plotW + 6, y30 + 4);
    }

    // Crosshair sur survol / toucher
    const inspectIdx = state.indHoverIdx >= 0 && state.indHoverIdx < visibleCount ? state.indHoverIdx : visibleCount - 1;
    if (state.indHoverIdx >= 0 && state.indHoverIdx < visibleCount) {
      const cx = xOf(inspectIdx);
      ctx.strokeStyle = c.axis;
      ctx.setLineDash([3, 3]);
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(cx, padT);
      ctx.lineTo(cx, h - padB);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    // Mise à jour des pills de lecture en direct
    const maNow = visSMA[inspectIdx];
    const maPrev = visSMA[Math.max(0, inspectIdx - 12)];
    const slope = (maNow != null && maPrev != null) ? (maNow - maPrev) : 0;
    const trendLabel = Math.abs(slope) < 0.0012 ? 'À plat (Neutre →)' : (slope > 0 ? 'Haussière ↗' : 'Baissière ↘');
    const bbWidthNow = (visBB.upper[inspectIdx] - visBB.lower[inspectIdx]);
    const bbWidthAvg = visBB.upper.reduce((acc, u, idx) => acc + (u - visBB.lower[idx]), 0) / visibleCount;
    const bbLabel = bbWidthNow < bbWidthAvg * 0.65 ? 'Squeeze serré ⚡' : (bbWidthNow > bbWidthAvg * 1.25 ? 'Expansion forte' : 'Normale');

    const trendPill = document.getElementById('ind-trend-pill');
    const bbPill = document.getElementById('ind-bb-pill');
    const oscPill = document.getElementById('ind-osc-pill');
    if (trendPill) trendPill.textContent = `MM${state.maPeriod} : ${trendLabel} (${visCandles[inspectIdx].close.toFixed(4)})`;
    if (bbPill) bbPill.textContent = `Bollinger : ${bbLabel}`;
    if (oscPill) {
      if (state.oscType === 'rsi') {
        const rv = visRSI[inspectIdx] || 50;
        const zone = rv > 70 ? 'Surachat (>70)' : (rv < 30 ? 'Survente (<30)' : 'Neutre');
        oscPill.textContent = `RSI : ${rv.toFixed(1)} · ${zone}`;
      } else {
        const mv = visMACD.macd[inspectIdx];
        const sv = visMACD.signal[inspectIdx];
        oscPill.textContent = `MACD : ${mv >= sv ? 'Au-dessus signal (Haussier)' : 'Sous signal (Baissier)'}`;
      }
    }
  }

  // --- PARTIE 1B : LES 4 DIVERGENCES ANIMÉES ---
  const DIVERGENCES = {
    'bull-std': {
      badge: 'Retournement haussier',
      badgeClass: 'ps-badge-bull',
      title: 'Divergence haussière standard',
      bullets: [
        '<strong>Sur les prix :</strong> deux creux de plus en plus bas (↘).',
        '<strong>Sur l’indicateur (RSI / MACD) :</strong> deux creux de plus en plus hauts (↗).',
        '<strong>Interprétation :</strong> la baisse perd son élan interne — signal fort de <strong>retournement haussier</strong>.'
      ],
      pricePts: [[0.08, 0.14], [0.28, 0.72], [0.48, 0.42], [0.68, 0.88], [0.92, 0.18]],
      indPts: [[0.08, 0.22], [0.28, 0.88], [0.48, 0.48], [0.68, 0.66], [0.92, 0.16]],
      priceArrow: [1, 3, 'bear'],
      indArrow: [1, 3, 'bull']
    },
    'bull-hid': {
      badge: 'Continuation haussière',
      badgeClass: 'ps-badge-bull',
      title: 'Divergence haussière cachée',
      bullets: [
        '<strong>Sur les prix :</strong> creux de plus en plus hauts (↗) dans une tendance haussière.',
        '<strong>Sur l’indicateur :</strong> creux de plus en plus bas (↘).',
        '<strong>Interprétation :</strong> l’oscillateur a purgé son excès sans que le prix ne casse sa structure — <strong>continuation haussière</strong>.'
      ],
      pricePts: [[0.08, 0.16], [0.28, 0.84], [0.48, 0.42], [0.68, 0.66], [0.92, 0.14]],
      indPts: [[0.08, 0.18], [0.28, 0.65], [0.48, 0.40], [0.68, 0.88], [0.92, 0.20]],
      priceArrow: [1, 3, 'bull'],
      indArrow: [1, 3, 'bear']
    },
    'bear-std': {
      badge: 'Retournement baissier',
      badgeClass: 'ps-badge-bear',
      title: 'Divergence baissière standard',
      bullets: [
        '<strong>Sur les prix :</strong> sommets de plus en plus hauts (↗).',
        '<strong>Sur l’indicateur (RSI / MACD) :</strong> sommets de plus en plus bas (↘).',
        '<strong>Interprétation :</strong> les acheteurs s’essoufflent malgré le nouveau sommet — signal de <strong>retournement baissier</strong>.'
      ],
      pricePts: [[0.08, 0.88], [0.28, 0.34], [0.48, 0.62], [0.68, 0.14], [0.92, 0.84]],
      indPts: [[0.08, 0.84], [0.28, 0.16], [0.48, 0.56], [0.68, 0.36], [0.92, 0.86]],
      priceArrow: [1, 3, 'bull'],
      indArrow: [1, 3, 'bear']
    },
    'bear-hid': {
      badge: 'Continuation baissière',
      badgeClass: 'ps-badge-bear',
      title: 'Divergence baissière cachée',
      bullets: [
        '<strong>Sur les prix :</strong> sommets de plus en plus bas (↘) dans une tendance baissière.',
        '<strong>Sur l’indicateur :</strong> sommets de plus en plus hauts (↗).',
        '<strong>Interprétation :</strong> le rebond technique a rechargé l’indicateur sans casser le dernier sommet — <strong>continuation baissière</strong>.'
      ],
      pricePts: [[0.08, 0.86], [0.28, 0.18], [0.48, 0.58], [0.68, 0.38], [0.92, 0.88]],
      indPts: [[0.08, 0.82], [0.28, 0.38], [0.48, 0.60], [0.68, 0.16], [0.92, 0.80]],
      priceArrow: [1, 3, 'bear'],
      indArrow: [1, 3, 'bull']
    }
  };

  function drawArrow(ctx, x1, y1, x2, y2, color, dashed = false) {
    ctx.save();
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.lineWidth = 2.5;
    if (dashed) ctx.setLineDash([6, 4]);
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
    ctx.setLineDash([]);
    const ang = Math.atan2(y2 - y1, x2 - x1);
    const len = 9;
    ctx.beginPath();
    ctx.moveTo(x2, y2);
    ctx.lineTo(x2 - len * Math.cos(ang - 0.45), y2 - len * Math.sin(ang - 0.45));
    ctx.lineTo(x2 - len * Math.cos(ang + 0.45), y2 - len * Math.sin(ang + 0.45));
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function drawSmoothPolyline(ctx, pts, progress, color, lw = 2.6) {
    if (pts.length < 2) return;
    // Subdivide smoothly
    const samples = [];
    for (let i = 0; i < pts.length - 1; i++) {
      const p0 = pts[Math.max(0, i - 1)];
      const p1 = pts[i];
      const p2 = pts[i + 1];
      const p3 = pts[Math.min(pts.length - 1, i + 2)];
      const steps = 16;
      for (let s = 0; s < steps; s++) {
        const t = s / steps;
        const t2 = t * t, t3 = t2 * t;
        const x = 0.5 * ((2 * p1[0]) + (-p0[0] + p2[0]) * t + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3);
        const y = 0.5 * ((2 * p1[1]) + (-p0[1] + p2[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3);
        samples.push([x, y]);
      }
    }
    samples.push(pts[pts.length - 1]);
    const maxDraw = Math.max(2, Math.floor(samples.length * Math.min(1, progress)));
    ctx.save();
    ctx.beginPath();
    for (let i = 0; i < maxDraw; i++) {
      if (i === 0) ctx.moveTo(samples[i][0], samples[i][1]);
      else ctx.lineTo(samples[i][0], samples[i][1]);
    }
    ctx.strokeStyle = color;
    ctx.lineWidth = lw;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.stroke();
    ctx.restore();
  }

  function selectDivergence(key) {
    state.activeDiv = key;
    const d = DIVERGENCES[key];
    if (!d) return;
    const badge = document.getElementById('div-type-badge');
    const title = document.getElementById('div-title');
    const bullets = document.getElementById('div-bullets');
    if (badge) { badge.className = `ps-badge ${d.badgeClass}`; badge.textContent = d.badge; }
    if (title) title.textContent = d.title;
    if (bullets) bullets.innerHTML = d.bullets.map(b => `<li>${b}</li>`).join('');
    replayDivergenceAnim();
  }

  function replayDivergenceAnim() {
    if (state.divAnimRaf) cancelAnimationFrame(state.divAnimRaf);
    state.divAnimProgress = 0;
    const step = () => {
      state.divAnimProgress = Math.min(1, state.divAnimProgress + 0.032);
      renderDivergenceCanvas();
      if (state.divAnimProgress < 1) {
        state.divAnimRaf = requestAnimationFrame(step);
      }
    };
    state.divAnimRaf = requestAnimationFrame(step);
  }

  function renderDivergenceCanvas() {
    const canvas = document.getElementById('divergence-canvas');
    const setup = setupCanvas(canvas);
    if (!setup) return;
    const { ctx, w, h } = setup;
    const c = getThemeColors();
    const d = DIVERGENCES[state.activeDiv];

    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = c.bg;
    ctx.fillRect(0, 0, w, h);

    const midY = h * 0.5;
    // Séparateur Prix / Indicateur
    ctx.strokeStyle = c.grid;
    ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(12, midY); ctx.lineTo(w - 12, midY); ctx.stroke();

    ctx.font = 'bold 11px Segoe UI, sans-serif';
    ctx.fillStyle = c.axis;
    ctx.fillText('PRIX (COURS)', 14, 18);
    ctx.fillText('INDICATEUR (RSI / MACD)', 14, midY + 18);

    const mapTop = p => [p[0] * w, 24 + p[1] * (midY - 34)];
    const mapBot = p => [p[0] * w, midY + 24 + p[1] * (midY - 34)];

    const pPts = d.pricePts.map(mapTop);
    const iPts = d.indPts.map(mapBot);

    const curveProg = Math.min(1, state.divAnimProgress / 0.78);
    drawSmoothPolyline(ctx, pPts, curveProg, c.ink, 2.6);
    drawSmoothPolyline(ctx, iPts, curveProg, c.bb, 2.4);

    if (state.divAnimProgress > 0.72) {
      const [pa, pb, pColKey] = d.priceArrow;
      const [ia, ib, iColKey] = d.indArrow;
      const pOffset = pColKey === 'bear' && d.title.includes('haussière') ? 10 : (d.title.includes('baissière') ? -10 : 10);
      const iOffset = d.title.includes('haussière') ? 10 : -10;
      drawArrow(ctx, pPts[pa][0], pPts[pa][1] + pOffset, pPts[pb][0], pPts[pb][1] + pOffset, pColKey === 'bull' ? c.bull : c.bear);
      drawArrow(ctx, iPts[ia][0], iPts[ia][1] + iOffset, iPts[ib][0], iPts[ib][1] + iOffset, iColKey === 'bull' ? c.bull : c.bear);
    }
  }

  // ==========================================================================
  // 4. MODULE 2 : Atlas Animé des 12 Figures Chartistes + Défi Visuel
  // ==========================================================================
  const CHART_PATTERNS = [
    {
      id: 'tri-sym',
      name: 'Triangle symétrique',
      cat: 'bilaterale',
      catLabel: 'Bilatérale',
      bias: 'Cassure haussière ou baissière',
      target: 'La taille de la base reportée à la cassure.',
      desc: 'Les prix oscillent entre une résistance oblique baissière et un support oblique haussier. La volatilité se comprime jusqu’à l’impulsion de sortie.',
      rules: [
        'Au moins 2 points de contact sur chaque oblique convergente.',
        'La cassure peut s’effectuer par le haut ou par le bas (souvent suivie d’un pullback).',
        'Objectif théorique : reporter la hauteur de la base à partir du point de cassure.'
      ],
      price: [[0.06,0.88],[0.20,0.28],[0.32,0.72],[0.45,0.36],[0.56,0.62],[0.67,0.44],[0.74,0.54],[0.88,0.14]],
      breakIdx: 5,
      lines: [
        { p1: [0.14,0.26], p2: [0.80,0.50], color: 'bear' },
        { p1: [0.14,0.78], p2: [0.80,0.51], color: 'bull' }
      ],
      measure: { baseX: 0.20, baseY1: 0.76, baseY2: 0.28, projX: 0.67, projY1: 0.45, projY2: 0.14 }
    },
    {
      id: 'tri-asc',
      name: 'Triangle ascendant',
      cat: 'continuation',
      catLabel: 'Continuation / Haussière',
      bias: 'Cassure haussière attendue ↗',
      target: 'La taille de la base reportée à la cassure.',
      desc: 'Une résistance horizontale bloque les acheteurs, mais les creux sont de plus en plus hauts : la pression acheteuse finit par céder le plafond.',
      rules: [
        'Résistance horizontale nette + support oblique ascendant.',
        'Figure majoritairement haussière (souvent continuation de tendance).',
        'Objectif : hauteur de la base reportée au-dessus de la résistance cassée.'
      ],
      price: [[0.08,0.88],[0.20,0.42],[0.32,0.72],[0.44,0.42],[0.54,0.60],[0.64,0.42],[0.71,0.46],[0.86,0.15]],
      breakIdx: 5,
      lines: [
        { p1: [0.14,0.42], p2: [0.84,0.42], color: 'bear' },
        { p1: [0.14,0.80], p2: [0.84,0.42], color: 'bull' }
      ],
      measure: { baseX: 0.20, baseY1: 0.76, baseY2: 0.42, projX: 0.64, projY1: 0.42, projY2: 0.15 }
    },
    {
      id: 'tri-desc',
      name: 'Triangle descendant',
      cat: 'continuation',
      catLabel: 'Continuation / Baissière',
      bias: 'Cassure baissière attendue ↘',
      target: 'La taille de la base reportée à la cassure.',
      desc: 'Un support horizontal résiste provisoirement, mais les sommets sont de plus en plus bas : les vendeurs poussent jusqu’à la rupture du plancher.',
      rules: [
        'Support horizontal + résistance oblique descendante.',
        'Cassure baissière attendue, souvent accompagnée d’un pullback sous l’ancien support.',
        'Objectif : hauteur de la base reportée sous le point de cassure.'
      ],
      price: [[0.08,0.14],[0.20,0.58],[0.31,0.28],[0.42,0.58],[0.52,0.38],[0.62,0.58],[0.70,0.54],[0.84,0.86]],
      breakIdx: 5,
      lines: [
        { p1: [0.15,0.22], p2: [0.84,0.58], color: 'bear' },
        { p1: [0.12,0.58], p2: [0.84,0.58], color: 'bull' }
      ],
      measure: { baseX: 0.20, baseY1: 0.24, baseY2: 0.58, projX: 0.62, projY1: 0.58, projY2: 0.86 }
    },
    {
      id: 'drapeau',
      name: 'Drapeau (Flag)',
      cat: 'continuation',
      catLabel: 'Continuation',
      bias: 'Reprise de la tendance impulsive ↗',
      target: 'La hauteur du mât (impulsion initiale) reportée à la cassure.',
      desc: 'Après une forte jambe impulsive (le mât), le marché respire brièvement dans un petit canal parallèle légèrement incliné à contre-tendance.',
      rules: [
        'Forte impulsion initiale (mât) suivie d’un canal parallèle court.',
        'L’inclinaison du canal est légèrement opposée à la tendance dominante.',
        'Objectif : reporter la hauteur complète du mât à la sortie du canal.'
      ],
      price: [[0.10,0.88],[0.28,0.36],[0.35,0.54],[0.46,0.42],[0.55,0.60],[0.64,0.46],[0.82,0.12]],
      breakIdx: 5,
      lines: [
        { p1: [0.27,0.35], p2: [0.66,0.47], color: 'ma' },
        { p1: [0.27,0.52], p2: [0.66,0.64], color: 'ma' }
      ],
      measure: { baseX: 0.14, baseY1: 0.88, baseY2: 0.36, projX: 0.64, projY1: 0.46, projY2: 0.12 }
    },
    {
      id: 'fanion',
      name: 'Fanion (Pennant)',
      cat: 'continuation',
      catLabel: 'Continuation',
      bias: 'Reprise de la tendance impulsive ↗',
      target: 'La hauteur du mât (impulsion initiale) reportée à la cassure.',
      desc: 'Cousin direct du drapeau : après un mât puissant, la consolidation prend la forme d’un petit triangle symétrique très resserré avant de repartir.',
      rules: [
        'Mât impulsionnel suivi d’un mini-triangle symétrique de respiration.',
        'Consolidation courte avant accélération dans le sens du mouvement principal.',
        'Objectif : reporter la hauteur du mât à la cassure du fanion.'
      ],
      price: [[0.10,0.88],[0.28,0.36],[0.36,0.58],[0.45,0.40],[0.52,0.54],[0.60,0.44],[0.80,0.12]],
      breakIdx: 5,
      lines: [
        { p1: [0.26,0.35], p2: [0.68,0.47], color: 'ma' },
        { p1: [0.26,0.60], p2: [0.68,0.48], color: 'ma' }
      ],
      measure: { baseX: 0.14, baseY1: 0.88, baseY2: 0.36, projX: 0.60, projY1: 0.44, projY2: 0.12 }
    },
    {
      id: 'tasse-anse',
      name: 'Tasse avec anse',
      cat: 'continuation',
      catLabel: 'Continuation / Haussière',
      bias: 'Cassure haussière de la résistance ↗',
      target: 'La profondeur de la tasse reportée à la cassure.',
      desc: 'Un creux arrondi (la tasse) revient tester la résistance, puis forme une petite consolidation (l’anse) dont le retracement reste inférieur à 50 % de la tasse.',
      rules: [
        'Creux arrondi en U (la tasse) sous une résistance horizontale.',
        'Règle clé : l’anse doit corriger moins de 50 % de la profondeur de la tasse.',
        'Objectif : hauteur totale de la tasse reportée au-dessus de la cassure.'
      ],
      price: [[0.08,0.86],[0.20,0.44],[0.34,0.78],[0.48,0.44],[0.56,0.58],[0.64,0.44],[0.71,0.48],[0.84,0.14]],
      breakIdx: 5,
      lines: [
        { p1: [0.16,0.44], p2: [0.80,0.44], color: 'bear' },
        { p1: [0.36,0.61], p2: [0.68,0.61], color: 'axis', dashed: true, label: 'Retracement < 50 %' }
      ],
      measure: { baseX: 0.34, baseY1: 0.78, baseY2: 0.44, projX: 0.64, projY1: 0.44, projY2: 0.14 }
    },
    {
      id: 'biseau-desc',
      name: 'Biseau descendant',
      cat: 'retournement',
      catLabel: 'Retournement haussier',
      bias: 'Sortie haussière ↗',
      target: 'Le niveau du 1er point haut dans le biseau.',
      desc: 'Les prix descendent dans un entonnoir qui se rétrécit : les vendeurs perdent peu à peu l’initiative jusqu’à la cassure par le haut.',
      rules: [
        'Deux droites descendantes qui convergent vers le bas.',
        'Cassure haussière de la borne supérieure (résistance oblique).',
        'Objectif théorique spécifique : retour au niveau du 1er sommet interne du biseau.'
      ],
      price: [[0.08,0.16],[0.18,0.68],[0.30,0.34],[0.42,0.72],[0.52,0.48],[0.60,0.76],[0.68,0.58],[0.86,0.34]],
      breakIdx: 6,
      lines: [
        { p1: [0.22,0.28], p2: [0.80,0.78], color: 'bear' },
        { p1: [0.10,0.68], p2: [0.80,0.80], color: 'bull' }
      ],
      targetHoriz: { y: 0.34, x1: 0.30, x2: 0.88, label: 'Objectif = 1er point haut' }
    },
    {
      id: 'biseau-asc',
      name: 'Biseau ascendant',
      cat: 'retournement',
      catLabel: 'Retournement baissier',
      bias: 'Sortie baissière ↘',
      target: 'Le niveau du 1er point bas dans le biseau.',
      desc: 'Les prix grimpent péniblement dans un entonnoir montant de plus en plus étroit : l’essoufflement acheteur provoque une cassure baissière brutale.',
      rules: [
        'Deux droites ascendantes qui convergent vers le haut.',
        'Cassure baissière de la borne inférieure (support oblique).',
        'Objectif théorique spécifique : retour au niveau du 1er creux interne du biseau.'
      ],
      price: [[0.08,0.86],[0.20,0.28],[0.32,0.62],[0.42,0.24],[0.54,0.44],[0.62,0.20],[0.70,0.34],[0.86,0.62]],
      breakIdx: 6,
      lines: [
        { p1: [0.14,0.28], p2: [0.82,0.16], color: 'bear' },
        { p1: [0.24,0.68], p2: [0.82,0.18], color: 'bull' }
      ],
      targetHoriz: { y: 0.62, x1: 0.32, x2: 0.88, label: 'Objectif = 1er point bas' }
    },
    {
      id: 'double-top',
      name: 'Double / Triple sommets',
      cat: 'retournement',
      catLabel: 'Retournement baissier',
      bias: 'Cassure baissière de la ligne de cou ↘',
      target: 'La taille des sommets reportée à la cassure.',
      desc: 'Le marché bute deux ou trois fois de suite sur la même résistance (forme en M) sans parvenir à la franchir, puis rompt la ligne de support intermédiaire.',
      rules: [
        '2 ou 3 sommets alignés sur une même zone de résistance.',
        'Validation uniquement lors de la cassure franche du support (ligne de cou).',
        'Objectif : hauteur résistance–ligne de cou reportée vers le bas.'
      ],
      price: [[0.10,0.88],[0.24,0.20],[0.36,0.52],[0.48,0.21],[0.60,0.52],[0.70,0.20],[0.77,0.52],[0.88,0.84]],
      breakIdx: 6,
      lines: [
        { p1: [0.16,0.20], p2: [0.82,0.20], color: 'bear' },
        { p1: [0.16,0.52], p2: [0.84,0.52], color: 'bull' }
      ],
      measure: { baseX: 0.77, baseY1: 0.20, baseY2: 0.52, projX: 0.77, projY1: 0.52, projY2: 0.84 }
    },
    {
      id: 'double-bottom',
      name: 'Double / Triple creux',
      cat: 'retournement',
      catLabel: 'Retournement haussier',
      bias: 'Cassure haussière de la ligne de cou ↗',
      target: 'La taille des creux reportée à la cassure.',
      desc: 'Le marché rebondit deux ou trois fois sur le même plancher (forme en W), prouvant l’arrivée d’acheteurs solides avant la cassure de la ligne de cou.',
      rules: [
        '2 ou 3 creux alignés sur un même support majeur.',
        'Validation lors de la cassure haussière du sommet intermédiaire (souvent suivi d’un pullback).',
        'Objectif : hauteur support–ligne de cou reportée vers le haut.'
      ],
      price: [[0.10,0.16],[0.26,0.80],[0.40,0.50],[0.54,0.80],[0.66,0.46],[0.72,0.50],[0.86,0.20]],
      breakIdx: 5,
      lines: [
        { p1: [0.16,0.80], p2: [0.82,0.80], color: 'bear' },
        { p1: [0.16,0.50], p2: [0.84,0.50], color: 'bull' }
      ],
      measure: { baseX: 0.70, baseY1: 0.80, baseY2: 0.50, projX: 0.70, projY1: 0.50, projY2: 0.20 }
    },
    {
      id: 'ete',
      name: 'Épaule-Tête-Épaule (ETE)',
      cat: 'retournement',
      catLabel: 'Retournement baissier',
      bias: 'Cassure baissière de la ligne de cou ↘',
      target: 'La hauteur de la tête (jusqu’à la ligne de cou) reportée à la cassure.',
      desc: 'La figure de retournement baissier la plus célèbre : une épaule gauche, une tête plus haute, puis une épaule droite à hauteur équivalente avant la rupture.',
      rules: [
        '2 épaules sensiblement à la même hauteur encadrant un sommet central plus haut (la tête).',
        'Cassure de la ligne de cou (souvent suivie d’un pullback de retest).',
        'Objectif : distance verticale entre le sommet de la tête et la ligne de cou reportée vers le bas.'
      ],
      price: [[0.08,0.88],[0.22,0.34],[0.30,0.52],[0.40,0.16],[0.50,0.52],[0.60,0.34],[0.68,0.52],[0.74,0.58],[0.78,0.52],[0.88,0.86]],
      breakIdx: 6,
      lines: [
        { p1: [0.14,0.52], p2: [0.86,0.52], color: 'ma', label: 'Ligne de cou' },
        { p1: [0.18,0.34], p2: [0.66,0.34], color: 'axis', dashed: true, label: '2 épaules même hauteur' }
      ],
      measure: { baseX: 0.40, baseY1: 0.16, baseY2: 0.52, projX: 0.40, projY1: 0.52, projY2: 0.86 }
    },
    {
      id: 'ete-inv',
      name: 'Épaule-Tête-Épaule inversée',
      cat: 'retournement',
      catLabel: 'Retournement haussier',
      bias: 'Cassure haussière de la ligne de cou ↗',
      target: 'La hauteur de la tête reportée au-dessus de la ligne de cou.',
      desc: 'Le miroir parfait de l’ETE en bas de tendance baissière : épaule gauche, tête plus basse, épaule droite symétrique, puis cassure haussière de la ligne de cou.',
      rules: [
        '2 épaules inversées à la même hauteur encadrant un creux plus profond (la tête).',
        'Signal d’achat à la cassure de la ligne de cou (avec pullback fréquent).',
        'Objectif : hauteur entre la pointe de la tête et la ligne de cou reportée vers le haut.'
      ],
      price: [[0.08,0.18],[0.22,0.68],[0.30,0.50],[0.40,0.86],[0.50,0.50],[0.60,0.68],[0.68,0.50],[0.74,0.44],[0.78,0.50],[0.88,0.16]],
      breakIdx: 6,
      lines: [
        { p1: [0.14,0.50], p2: [0.86,0.50], color: 'ma', label: 'Ligne de cou' },
        { p1: [0.18,0.68], p2: [0.66,0.68], color: 'axis', dashed: true, label: '2 épaules même hauteur' }
      ],
      measure: { baseX: 0.40, baseY1: 0.86, baseY2: 0.50, projX: 0.40, projY1: 0.50, projY2: 0.16 }
    }
  ];

  function getFilteredPatterns() {
    if (state.patFilter === 'all') return CHART_PATTERNS;
    return CHART_PATTERNS.filter(p => p.cat === state.patFilter);
  }

  function renderPatternGrid() {
    const grid = document.getElementById('patterns-selector-grid');
    if (!grid) return;
    const list = getFilteredPatterns();
    if (state.patIndex >= list.length) state.patIndex = 0;
    const activePat = list[state.patIndex];

    grid.innerHTML = list.map((p, idx) => `
      <button type="button" class="ps-pat-thumb ${p.id === activePat.id ? 'active' : ''}" data-pat-idx="${idx}">
        <span class="ps-pat-thumb-name">${p.name}</span>
        <span class="ps-pat-thumb-meta">${p.catLabel}</span>
      </button>
    `).join('');

    updateActivePatternInfo(activePat, state.patIndex, list.length);
    replayPatternAnim();
  }

  function updateActivePatternInfo(pat, idx, total) {
    if (!pat) return;
    document.getElementById('pat-active-cat').textContent = pat.catLabel;
    document.getElementById('pat-active-bias').textContent = pat.bias;
    document.getElementById('pat-title').textContent = pat.name;
    document.getElementById('pat-desc').textContent = pat.desc;
    document.getElementById('pat-target-text').textContent = pat.target;
    document.getElementById('pat-counter').textContent = `${idx + 1} / ${total}`;
    const rulesEl = document.getElementById('pat-rules');
    if (rulesEl) {
      rulesEl.innerHTML = pat.rules.map(r => `<div class="ps-rule-item">${r}</div>`).join('');
    }
  }

  function drawPatternOnCanvas(canvas, pat, progress, hideBreakout = false) {
    const setup = setupCanvas(canvas);
    if (!setup || !pat) return;
    const { ctx, w, h } = setup;
    const c = getThemeColors();

    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = c.bg;
    ctx.fillRect(0, 0, w, h);

    // Subtle grid
    ctx.strokeStyle = c.grid;
    ctx.lineWidth = 1;
    for (let i = 1; i < 5; i++) {
      ctx.beginPath(); ctx.moveTo(0, (h / 5) * i); ctx.lineTo(w, (h / 5) * i); ctx.stroke();
    }

    const colorMap = { bear: c.bear, bull: c.bull, ma: c.ma, axis: c.axis };

    // 1. Lignes chartistes (supports, résistances, ligne de cou)
    if (progress > 0.2) {
      pat.lines.forEach(ln => {
        ctx.save();
        ctx.strokeStyle = colorMap[ln.color] || c.ma;
        ctx.lineWidth = ln.dashed ? 1.5 : 2.5;
        if (ln.dashed) ctx.setLineDash([5, 5]);
        ctx.beginPath();
        ctx.moveTo(ln.p1[0] * w, ln.p1[1] * h);
        ctx.lineTo(ln.p2[0] * w, ln.p2[1] * h);
        ctx.stroke();
        ctx.setLineDash([]);
        if (ln.label && !hideBreakout) {
          ctx.font = 'bold 11px Segoe UI, sans-serif';
          ctx.fillStyle = colorMap[ln.color] || c.axis;
          ctx.fillText(ln.label, ln.p2[0] * w - 108, ln.p2[1] * h - 7);
        }
        ctx.restore();
      });
    }

    // 2. Courbe de prix
    const ptsAll = pat.price.map(p => [p[0] * w, p[1] * h]);
    const ptsToDraw = hideBreakout ? ptsAll.slice(0, pat.breakIdx + 1) : ptsAll;
    const priceProg = hideBreakout ? 1 : Math.min(1, progress / 0.8);
    drawSmoothPolyline(ctx, ptsToDraw, priceProg, c.ink, 3);

    // 3. Flèches d'objectif théorique (après la cassure)
    if (!hideBreakout && progress > 0.78) {
      if (pat.measure) {
        const m = pat.measure;
        drawArrow(ctx, m.baseX * w, m.baseY1 * h, m.baseX * w, m.baseY2 * h, c.bull, true);
        drawArrow(ctx, m.projX * w, m.projY1 * h, m.projX * w, m.projY2 * h, c.bull, true);
        ctx.save();
        ctx.strokeStyle = c.bull;
        ctx.setLineDash([3, 4]);
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(Math.max(12, m.projX * w - 40), m.projY2 * h);
        ctx.lineTo(Math.min(w - 12, m.projX * w + 100), m.projY2 * h);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.font = 'bold 12px Segoe UI, sans-serif';
        ctx.fillStyle = c.bull;
        ctx.fillText('OBJECTIF', Math.min(w - 75, m.projX * w + 14), m.projY2 * h - 6);
        ctx.restore();
      } else if (pat.targetHoriz) {
        const th = pat.targetHoriz;
        ctx.save();
        ctx.strokeStyle = c.bull;
        ctx.setLineDash([4, 4]);
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(th.x1 * w, th.y * h);
        ctx.lineTo(th.x2 * w, th.y * h);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.font = 'bold 12px Segoe UI, sans-serif';
        ctx.fillStyle = c.bull;
        ctx.fillText(th.label, th.x1 * w + 10, th.y * h - 7);
        ctx.restore();
      }
    }
  }

  function replayPatternAnim() {
    if (state.patAnimRaf) cancelAnimationFrame(state.patAnimRaf);
    const list = getFilteredPatterns();
    const pat = list[state.patIndex] || CHART_PATTERNS[0];
    state.patAnimProgress = 0;
    const step = () => {
      state.patAnimProgress = Math.min(1, state.patAnimProgress + 0.024);
      drawPatternOnCanvas(document.getElementById('pattern-canvas'), pat, state.patAnimProgress, false);
      if (state.patAnimProgress < 1) {
        state.patAnimRaf = requestAnimationFrame(step);
      }
    };
    state.patAnimRaf = requestAnimationFrame(step);
  }

  // --- Mode Défi Visuel Chartiste ---
  function startPatternQuizRound() {
    state.patQuizAnswered = false;
    const target = CHART_PATTERNS[Math.floor(Math.random() * CHART_PATTERNS.length)];
    state.patQuizCurrent = target;
    const distractors = CHART_PATTERNS.filter(p => p.id !== target.id)
      .sort(() => 0.5 - Math.random()).slice(0, 3);
    const opts = [target, ...distractors].sort(() => 0.5 - Math.random());

    drawPatternOnCanvas(document.getElementById('pattern-quiz-canvas'), target, 1, true);

    const optBox = document.getElementById('pat-quiz-options');
    const fb = document.getElementById('pat-quiz-feedback');
    const nextBtn = document.getElementById('pat-quiz-next-btn');
    if (fb) fb.hidden = true;
    if (nextBtn) nextBtn.hidden = true;
    if (optBox) {
      optBox.innerHTML = '';
      opts.forEach(o => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'ps-pat-quiz-opt';
        b.textContent = o.name;
        b.addEventListener('click', () => handlePatternQuizAnswer(o.id === target.id, b, target));
        optBox.appendChild(b);
      });
    }
  }

  function handlePatternQuizAnswer(isCorrect, btn, target) {
    if (state.patQuizAnswered) return;
    state.patQuizAnswered = true;
    state.patQuizTotal++;
    const allBtns = document.querySelectorAll('.ps-pat-quiz-opt');
    allBtns.forEach(b => {
      b.disabled = true;
      if (b.textContent === target.name) b.classList.add('correct');
    });

    if (isCorrect) {
      state.patQuizScore++;
      playChime(true);
      addXP(20, `Figure reconnue : ${target.name}`);
    } else {
      btn.classList.add('wrong');
      playChime(false);
    }

    document.getElementById('pat-quiz-score').textContent = String(state.patQuizScore);
    document.getElementById('pat-quiz-total').textContent = String(state.patQuizTotal);

    // Révèle la cassure et l'objectif en direct !
    drawPatternOnCanvas(document.getElementById('pattern-quiz-canvas'), target, 1, false);

    const fb = document.getElementById('pat-quiz-feedback');
    const nextBtn = document.getElementById('pat-quiz-next-btn');
    if (fb) {
      fb.hidden = false;
      fb.innerHTML = `<strong>${isCorrect ? '✓ Exact !' : '✗ C’était : ' + target.name}</strong> — ${target.bias}. <em>Objectif théorique :</em> ${target.target}`;
    }
    if (nextBtn) nextBtn.hidden = false;
  }

  // ==========================================================================
  // 5. MODULE 3 : Les 2 Plans de Trading Interactifs
  // ==========================================================================
  function evaluatePlanA() {
    const p = state.planA;
    const rr = p.sl > 0 ? p.tp / p.sl : 0;

    // Step 1
    const s1 = document.getElementById('plan-step-1');
    const b1 = document.getElementById('st-badge-1');
    s1.classList.remove('is-ok', 'is-stop');
    if (p.trend === 'flat') { s1.classList.add('is-stop'); b1.textContent = 'Zone neutre'; }
    else if (p.trend) { s1.classList.add('is-ok'); b1.textContent = p.trend === 'up' ? 'Achats ↗' : 'Ventes ↘'; }
    else { b1.textContent = 'À choisir'; }

    // Step 2
    const s2 = document.getElementById('plan-step-2');
    const b2 = document.getElementById('st-badge-2');
    s2.classList.remove('is-ok', 'is-stop');
    if (p.signal === 'none') { s2.classList.add('is-stop'); b2.textContent = 'Attendre'; }
    else if (p.signal) { s2.classList.add('is-ok'); b2.textContent = p.signal === 'sig-a' ? 'Signal A ✓' : 'Signal B ✓'; }
    else { b2.textContent = 'En attente'; }

    // Step 3-4
    const s34 = document.getElementById('plan-step-34');
    const b34 = document.getElementById('st-badge-34');
    s34.classList.remove('is-ok', 'is-stop');
    if (p.sr && p.sltp) { s34.classList.add('is-ok'); b34.textContent = 'Validé ✓'; }
    else { b34.textContent = 'À vérifier'; }

    // Step 5-6
    const s56 = document.getElementById('plan-step-56');
    const b56 = document.getElementById('st-badge-56');
    s56.classList.remove('is-ok', 'is-stop');
    const rrOk = rr >= 2;
    const riskOk = p.risk > 0 && p.risk <= 2;
    if (rrOk && riskOk) { s56.classList.add('is-ok'); b56.textContent = `R:R ${rr.toFixed(1)}:1 ✓`; }
    else { s56.classList.add('is-stop'); b56.textContent = !rrOk ? 'R:R < 2:1' : 'Risque > 2 %'; }

    // Step 7
    const s7 = document.getElementById('plan-step-7');
    const b7 = document.getElementById('st-badge-7');
    s7.classList.remove('is-ok', 'is-stop');
    if (p.eco) { s7.classList.add('is-ok'); b7.textContent = 'Vérifié ✓'; }
    else { b7.textContent = 'Obligatoire'; }

    // Count validated steps (out of 7)
    let okCount = 0;
    if (p.trend === 'up' || p.trend === 'down') okCount++;
    if (p.signal === 'sig-a' || p.signal === 'sig-b') okCount++;
    if (p.sr) okCount++;
    if (p.sltp) okCount++;
    if (rrOk) okCount++;
    if (riskOk) okCount++;
    if (p.eco) okCount++;

    document.getElementById('vm-dir').textContent = p.trend === 'up' ? 'ACHAT ↗' : (p.trend === 'down' ? 'VENTE ↘' : (p.trend === 'flat' ? 'AUCUNE' : '—'));
    document.getElementById('vm-rr').textContent = `${rr.toFixed(2)} : 1`;
    document.getElementById('vm-risk').textContent = `${p.risk.toFixed(1)} %`;
    document.getElementById('vm-progress').textContent = `${okCount} / 7`;

    const panel = document.getElementById('plan-verdict-panel');
    const light = document.getElementById('plan-verdict-light');
    const vTitle = document.getElementById('plan-verdict-title');
    const vMsg = document.getElementById('plan-verdict-msg');

    panel.classList.remove('is-go', 'is-no');
    if (p.trend === 'flat') {
      panel.classList.add('is-no');
      light.textContent = 'TRADE INTERDIT';
      vTitle.textContent = 'MM100 H4 à plat : on ne tente rien !';
      vMsg.textContent = 'La règle n°1 du plan est formelle : sans tendance dominante claire en H4, la patience protège ton capital.';
    } else if (p.signal === 'none') {
      panel.classList.add('is-no');
      light.textContent = 'PATIENTER';
      vTitle.textContent = 'Attends la correction & le signal H1';
      vMsg.textContent = 'Ne poursuis jamais un prix déjà parti : attends que le MACD H1 passe en zone inverse puis donne un Signal A ou B.';
    } else if (!rrOk) {
      panel.classList.add('is-no');
      light.textContent = 'RATIO INSUFFISANT';
      vTitle.textContent = `R:R de ${rr.toFixed(2)}:1 (< 2:1)`;
      vMsg.textContent = 'Le plan A demande un gain visé au moins deux fois supérieur à la perte prévue.';
    } else if (!riskOk) {
      panel.classList.add('is-no');
      light.textContent = 'RISQUE EXCESSIF';
      vTitle.textContent = `Risque à ${p.risk.toFixed(1)} % (> 2 %)`;
      vMsg.textContent = 'Le budget de perte retenu dans cet exercice est limité à 2 % du compte fictif. Réduis la taille simulée pour rester dans ce budget.';
    } else if (okCount === 7) {
      panel.classList.add('is-go');
      light.textContent = 'FEU VERT · 7/7';
      vTitle.textContent = p.trend === 'up' ? 'Achat conforme au plan A' : 'Vente conforme au plan A';
      vMsg.textContent = 'Les critères de cette simulation sont réunis. Le résultat de la position reste incertain.';
      playChime(true);
    } else {
      light.textContent = 'EN COURS';
      vTitle.textContent = `Continue la checklist (${okCount}/7)`;
      vMsg.textContent = 'Vérifie les conditions restantes pour connaître la décision de l’exercice.';
    }
  }

  // --- PLAN B : ARBRE DE DÉCISION (Bollinger H4 + Stochastique H1 + Fibo 38,2 %) ---
  const TREE_NODES = {
    root: {
      step: 'Étape 1 · Format H4',
      question: 'Quel est le sens de la tendance en format 4H ?',
      hint: 'Observe la structure globale en H4 avant de chercher le moindre point d’entrée.',
      options: [
        { label: '↗ Tendance Haussière', next: 'bull_bb', trail: '4H Haussière' },
        { label: '→ Neutre ou indécise', next: 'wait_trend', trail: '4H Neutre' },
        { label: '↘ Tendance Baissière', next: 'bear_bb', trail: '4H Baissière' }
      ]
    },
    wait_trend: {
      verdict: 'wait',
      title: 'Attendre une tendance claire',
      hint: 'Sans direction nette en H4, aucune branche de l’arbre ne s’ouvre. On reste hors marché et on revient plus tard !'
    },
    bull_bb: {
      step: 'Étape 2 · Lignes de tendance & Bollinger H4',
      question: 'Après avoir tracé tes lignes de tendance, la bande de Bollinger BASSE a-t-elle été touchée en H4 ?',
      hint: 'On cherche un repli profond dans la tendance haussière pour acheter à bon prix.',
      options: [
        { label: '✓ Oui, BB basse touchée en H4', next: 'bull_stoch', trail: 'BB basse H4 ✓' },
        { label: '✗ Non, pas encore touchée', next: 'wait_bb_low', trail: 'BB basse non touchée' }
      ]
    },
    wait_bb_low: {
      verdict: 'wait',
      title: 'Attendre le contact avec la BB basse H4',
      hint: 'Le prix est encore trop haut dans son mouvement haussier. Patiente jusqu’au retour sur la bande inférieure.'
    },
    bull_stoch: {
      step: 'Étape 3 · Timing en H1',
      question: 'Le Stochastique en H1 est-il en zone de SURVENTE ?',
      hint: 'Passe en H1 pour vérifier si la correction baissière à court terme s’essouffle.',
      options: [
        { label: '✓ Oui, en survente', next: 'bull_fibo', trail: 'Stoch H1 Survente ✓' },
        { label: '✗ Non, pas encore', next: 'wait_oversold', trail: 'Pas de survente' }
      ]
    },
    wait_oversold: {
      verdict: 'wait',
      title: 'Attendre une survente du Stochastique H1',
      hint: 'Ne te précipite pas : laisse le Stochastique H1 descendre en zone de survente.'
    },
    bull_fibo: {
      step: 'Étape 4 · Retracement Fibonacci',
      question: 'Avons-nous corrigé d’au moins 38,2 % du dernier mouvement haussier ?',
      hint: 'Trace Fibonacci sur la dernière jambe haussière pour vérifier la profondeur de la respiration.',
      options: [
        { label: '✓ Oui, correction ≥ 38,2 %', next: 'go_buy', trail: 'Fibo ≥ 38,2 % ✓' },
        { label: '✗ Non, correction trop faible', next: 'wait_fibo_bull', trail: 'Fibo < 38,2 %' }
      ]
    },
    wait_fibo_bull: {
      verdict: 'wait',
      title: 'Attendre une correction à 38,2 %',
      hint: 'Le repli n’est pas encore suffisant pour offrir un ratio rendement/risque optimal.'
    },
    go_buy: {
      verdict: 'buy',
      title: 'PRENDRE UN ACHAT (LONG) ↗',
      hint: 'Tendance 4H haussière + BB basse H4 touchée + Stochastique H1 en survente + Retracement ≥ 38,2 % : toutes les branches sont validées ! (Pense au SL, R:R ≥ 2:1 et risque ≤ 2 %).'
    },
    bear_bb: {
      step: 'Étape 2 · Lignes de tendance & Bollinger H4',
      question: 'Après avoir tracé tes lignes de tendance, la bande de Bollinger HAUTE a-t-elle été touchée en H4 ?',
      hint: 'On cherche un rebond technique dans la tendance baissière pour vendre haut.',
      options: [
        { label: '✓ Oui, BB haute touchée en H4', next: 'bear_stoch', trail: 'BB haute H4 ✓' },
        { label: '✗ Non, pas encore touchée', next: 'wait_bb_high', trail: 'BB haute non touchée' }
      ]
    },
    wait_bb_high: {
      verdict: 'wait',
      title: 'Attendre le contact avec la BB haute H4',
      hint: 'Patiente jusqu’au retour du prix sur la bande supérieure en H4 avant de chercher une vente.'
    },
    bear_stoch: {
      step: 'Étape 3 · Timing en H1',
      question: 'Le Stochastique en H1 est-il en zone de SURACHAT ?',
      hint: 'Passe en H1 pour vérifier si le rebond technique arrive à bout de souffle.',
      options: [
        { label: '✓ Oui, en surachat', next: 'bear_fibo', trail: 'Stoch H1 Surachat ✓' },
        { label: '✗ Non, pas encore', next: 'wait_overbought', trail: 'Pas de surachat' }
      ]
    },
    wait_overbought: {
      verdict: 'wait',
      title: 'Attendre un surachat du Stochastique H1',
      hint: 'Laisse le Stochastique H1 atteindre sa zone de surachat pour un meilleur timing vendeur.'
    },
    bear_fibo: {
      step: 'Étape 4 · Retracement Fibonacci',
      question: 'Avons-nous corrigé d’au moins 38,2 % du dernier mouvement baissier ?',
      hint: 'Vérifie que le rebond a retracé au moins 38,2 % de la dernière jambe de baisse.',
      options: [
        { label: '✓ Oui, correction ≥ 38,2 %', next: 'go_sell', trail: 'Fibo ≥ 38,2 % ✓' },
        { label: '✗ Non, correction trop faible', next: 'wait_fibo_bear', trail: 'Fibo < 38,2 %' }
      ]
    },
    wait_fibo_bear: {
      verdict: 'wait',
      title: 'Attendre une correction à 38,2 %',
      hint: 'Le rebond reste trop faible : attends le seuil de 38,2 % avant de déclencher la vente.'
    },
    go_sell: {
      verdict: 'sell',
      title: 'PRENDRE UNE VENTE (SHORT) ↘',
      hint: 'Tendance 4H baissière + BB haute H4 touchée + Stochastique H1 en surachat + Retracement ≥ 38,2 % : signal de vente validé !'
    }
  };

  function renderTree() {
    const trailEl = document.getElementById('tree-trail');
    const stageEl = document.getElementById('tree-stage');
    if (!stageEl) return;

    if (trailEl) {
      if (state.treeTrail.length === 0) {
        trailEl.innerHTML = '<span class="ps-trail-node">Départ : Analyse H4</span>';
      } else {
        trailEl.innerHTML = state.treeTrail.map(t => `<span class="ps-trail-node">${t}</span>`).join('<span class="ps-trail-arrow">→</span>');
      }
    }

    const node = TREE_NODES[state.treeNodeId] || TREE_NODES.root;
    if (node.verdict) {
      stageEl.innerHTML = `
        <div class="ps-tree-verdict ${node.verdict}">${node.title}</div>
        <p class="ps-tree-hint">${node.hint}</p>
        <div class="ps-tree-btns">
          <button type="button" class="ps-btn ps-btn-outline" id="tree-stage-reset">Parcourir une autre branche ↻</button>
        </div>
      `;
      document.getElementById('tree-stage-reset')?.addEventListener('click', () => {
        state.treeNodeId = 'root';
        state.treeTrail = [];
        renderTree();
      });
      if (node.verdict === 'buy' || node.verdict === 'sell') playChime(true);
    } else {
      stageEl.innerHTML = `
        <span class="ps-badge ps-badge-gold">${node.step}</span>
        <h4 class="ps-tree-question">${node.question}</h4>
        <p class="ps-tree-hint">${node.hint}</p>
        <div class="ps-tree-btns" id="tree-opt-btns"></div>
      `;
      const btnBox = document.getElementById('tree-opt-btns');
      node.options.forEach(opt => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'ps-btn ps-btn-primary';
        b.textContent = opt.label;
        b.addEventListener('click', () => {
          state.treeTrail.push(opt.trail);
          state.treeNodeId = opt.next;
          renderTree();
        });
        btnBox.appendChild(b);
      });
    }
  }

  // ==========================================================================
  // 6. MODULE 4 : Cockpit Money Management & Simulateur Monte Carlo
  // ==========================================================================
  const formatRiskNumber = new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 2 });
  const formatRiskPrecise = new Intl.NumberFormat('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 4 });
  let equitySimulation;

  function showRiskSlider(id, value) {
    document.getElementById(id).setAttribute('aria-valuetext', value);
    document.querySelector(`output[for="${id}"]`).textContent = value;
  }

  function updateRiskCalculator() {
    const capital = Math.max(100, parseFloat(document.getElementById('calc-capital')?.value) || 10000);
    const pairSel = document.getElementById('calc-pair');
    const pipPerStdLot = parseFloat(pairSel?.selectedOptions?.[0]?.dataset?.pipval || '10');
    const riskPct = parseFloat(document.getElementById('calc-risk-slider')?.value) || 2;
    const slPips = parseFloat(document.getElementById('calc-sl-slider')?.value) || 100;
    const tpPips = parseFloat(document.getElementById('calc-tp-slider')?.value) || 200;

    showRiskSlider('calc-risk-slider', `${formatRiskNumber.format(riskPct)} %`);
    showRiskSlider('calc-sl-slider', `${slPips} pips`);
    showRiskSlider('calc-tp-slider', `${tpPips} pips`);
    const approx = ['USDJPY', 'USDCHF'].includes(pairSel.value) ? '≈ ' : '';
    document.getElementById('calc-pip-hint').textContent =
      `${approx}${formatRiskNumber.format(pipPerStdLot)} $ par pip pour un lot`;

    const riskAmt = capital * (riskPct / 100);
    const valPerPip = riskAmt / slPips;
    const lots = valPerPip / pipPerStdLot;
    const units = Math.round(lots * 100000);
    const rr = tpPips / slPips;
    const rewardAmt = riskAmt * rr;

    const lotsText = `${formatRiskPrecise.format(lots)} lot${lots >= 2 ? 's' : ''}`;
    const unitsText = formatRiskNumber.format(units);
    const pipText = formatRiskPrecise.format(valPerPip);
    const riskText = formatRiskNumber.format(riskAmt);
    document.getElementById('res-lots').textContent = lotsText;
    document.getElementById('res-units').textContent = `${unitsText} unités · ${pipText} $ par pip`;
    document.getElementById('res-risk-amt').textContent = `−${riskText} $`;
    document.getElementById('res-reward-amt').textContent = `+${formatRiskNumber.format(rewardAmt)} $`;
    document.getElementById('res-rr-ratio').textContent = `${formatRiskNumber.format(rr)} : 1`;

    const lossShare = (1 / (1 + rr)) * 100;
    document.getElementById('rr-loss-bar').style.width = `${lossShare.toFixed(1)}%`;
    document.getElementById('rr-win-bar').style.width = `${(100 - lossShare).toFixed(1)}%`;

    const banner = document.getElementById('calc-status-banner');
    const warnings = [];
    if (riskPct > 2) warnings.push('budget supérieur à 2 %');
    if (rr < 2) warnings.push('ratio inférieur à 2 pour 1');
    const status = warnings.length ? `Hors des repères du plan A · ${warnings.join(' et ')}` : 'Conforme aux repères du plan A';
    banner.classList.toggle('is-warn', warnings.length > 0);
    if (banner.textContent !== status) banner.textContent = status;

    document.getElementById('res-formula-box').textContent =
      `${formatRiskNumber.format(riskPct)} % de ${formatRiskNumber.format(capital)} $ = ${riskText} $. ${riskText} $ ÷ ${slPips} pips ≈ ${pipText} $ par pip. Cela représente environ ${lotsText} (${unitsText} unités).`;
  }

  function runMonteCarloSimulation() {
    const winRate = (parseFloat(document.getElementById('mc-winrate')?.value) || 45) / 100;
    const rr = parseFloat(document.getElementById('mc-rr')?.value) || 2;
    const riskPct = (parseFloat(document.getElementById('mc-risk')?.value) || 2) / 100;

    showRiskSlider('mc-winrate', `${Math.round(winRate * 100)} %`);
    showRiskSlider('mc-rr', `${formatRiskNumber.format(rr)} : 1`);
    showRiskSlider('mc-risk', `${formatRiskNumber.format(riskPct * 100)} %`);

    const nTrades = 30;
    const startCap = 10000;
    const equity = [startCap];
    let cap = startCap;
    let peak = startCap;
    let maxDD = 0;
    let winCount = 0;

    for (let i = 0; i < nTrades; i++) {
      const isWin = Math.random() < winRate;
      const riskAmt = cap * riskPct;
      if (isWin) {
        cap += riskAmt * rr;
        winCount++;
      } else {
        cap -= riskAmt;
      }
      if (cap > peak) peak = cap;
      const dd = ((cap - peak) / peak) * 100;
      if (dd < maxDD) maxDD = dd;
      equity.push(cap);
    }

    const expectancyR = winRate * rr - (1 - winRate);
    const expEl = document.getElementById('mc-exp');
    const finalEl = document.getElementById('mc-final-cap');
    const wlEl = document.getElementById('mc-wl');
    const ddEl = document.getElementById('mc-dd');

    if (expEl) {
      expEl.textContent = `${expectancyR >= 0 ? '+' : ''}${formatRiskNumber.format(expectancyR)} R`;
      expEl.className = expectancyR >= 0 ? 'ps-txt-bull' : 'ps-txt-bear';
    }
    if (finalEl) {
      finalEl.textContent = `${Math.round(cap).toLocaleString('fr-FR')} $`;
      finalEl.className = cap >= startCap ? 'ps-txt-bull' : 'ps-txt-bear';
    }
    if (wlEl) wlEl.textContent = `${winCount} / ${nTrades - winCount}`;
    if (ddEl) ddEl.textContent = `${formatRiskNumber.format(Math.round(-maxDD * 10) / 10)} %`;

    document.getElementById('mc-equity-canvas').setAttribute('aria-label',
      `Capital simulé sur 30 opérations, de ${formatRiskNumber.format(startCap)} $ à ${finalEl.textContent}`);
    equitySimulation = { equity, startCap };
    drawEquityCurve();
  }

  function drawEquityCurve() {
    const canvas = document.getElementById('mc-equity-canvas');
    if (!equitySimulation || !canvas?.clientWidth) return;
    const { equity, startCap } = equitySimulation;
    const { ctx, w, h } = setupCanvas(canvas, 1);
    const style = getComputedStyle(canvas);
    const color = (name) => style.getPropertyValue(name).trim();

    ctx.clearRect(0, 0, w, h);
    const padL = 56, padR = 12, padT = 15, padB = 26;
    const plotW = w - padL - padR;
    const plotH = h - padT - padB;

    const minE = Math.min(...equity, startCap * 0.94);
    const maxE = Math.max(...equity, startCap * 1.06);
    const interval = (maxE - minE) / 4;
    const magnitude = 10 ** Math.floor(Math.log10(interval));
    const step = Math.ceil(interval / magnitude) * magnitude;
    const bottom = Math.floor(minE / step) * step;
    const top = Math.ceil(maxE / step) * step;

    const xOf = i => padL + (i / (equity.length - 1)) * plotW;
    const yOf = v => padT + ((top - v) / (top - bottom)) * plotH;

    function horizontalRule(value, stroke) {
      const y = yOf(value);
      ctx.beginPath();
      ctx.strokeStyle = stroke;
      ctx.moveTo(padL, y);
      ctx.lineTo(padL + plotW, y);
      ctx.stroke();
    }

    ctx.font = '11px "Segoe UI", Arial, sans-serif';
    ctx.lineWidth = 1;
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'right';
    ctx.fillStyle = color('--ps-ink-light');
    for (let tick = bottom; tick <= top; tick += step) {
      horizontalRule(tick, color('--risk-chart-grid'));
      ctx.fillText(`${formatRiskNumber.format(tick / 1000)} k$`, padL - 9, yOf(tick));
    }

    const endValue = equity.at(-1);
    const lineColor = color(endValue >= startCap ? '--risk-positive' : '--risk-negative');
    const lastX = xOf(equity.length - 1);
    const path = new Path2D();
    path.moveTo(xOf(0), yOf(equity[0]));
    equity.slice(1).forEach((value, index) => path.lineTo(xOf(index + 1), yOf(value)));
    const area = new Path2D(path);
    area.lineTo(lastX, h - padB);
    area.lineTo(xOf(0), h - padB);
    area.closePath();
    const gradient = ctx.createLinearGradient(0, padT, 0, h - padB);
    gradient.addColorStop(0, lineColor + '3b');
    gradient.addColorStop(1, lineColor + '04');
    ctx.fillStyle = gradient;
    ctx.fill(area);

    ctx.setLineDash([5, 4]);
    horizontalRule(startCap, color('--risk-chart-base'));
    ctx.setLineDash([]);
    ctx.strokeStyle = lineColor;
    ctx.lineWidth = 2.4;
    ctx.lineJoin = 'round';
    ctx.stroke(path);
    ctx.beginPath();
    ctx.arc(lastX, yOf(endValue), 4, 0, Math.PI * 2);
    ctx.fillStyle = lineColor;
    ctx.fill();

    ctx.textAlign = 'center';
    ctx.fillStyle = color('--ps-ink-light');
    for (const operation of [0, 10, 20, 30]) ctx.fillText(String(operation), xOf(operation), h - 11);
  }

  // ==========================================================================
  // 7. MODULE 5 : Salle de Marché — Jeu de Décision Gamifié (8 Scénarios)
  // ==========================================================================
  const ARENA_SCENARIOS = [
    {
      pair: 'EUR / USD',
      plan: 'Plan A · MM100 + MACD/BB',
      eco: { text: 'Calendrier éco : Calme', danger: false },
      brief: [
        { k: 'MM100 (H4)', v: 'Inclinée à la hausse ↗' },
        { k: 'Signal H1', v: 'MACD < 0 puis croise ↗ + bougie hors BB' },
        { k: 'SL / TP proposés', v: 'SL -40 pips · TP +100 pips (R:R 2.5:1)' },
        { k: 'Risque (2 %)', v: '200 $ → Position 0.50 lot' }
      ],
      correct: 'buy',
      pnlWin: 500,
      pnlWrong: -200,
      seed: 511,
      base: 1.0720,
      profile: (i, t, n) => {
        const rel = i - (n - 72);
        if (rel < 38) return { drift: 0.00028, vol: 0.0012 };
        if (rel >= 38 && rel <= 52) return { drift: -0.00055, vol: 0.0013 }; // Pullback
        if (rel > 52 && rel <= 58) return { drift: 0.00058, vol: 0.0015 }; // Signal achat au bar 58
        return { drift: 0.00072, vol: 0.0015 }; // Suite gagnante !
      },
      slOffset: -0.0040,
      tpOffset: 0.0100,
      debrief: 'Setup d’école ! Tendance MM100 H4 haussière, correction avec MACD en zone inverse, Signal A déclenché, ratio 2.5:1 (≥ 2:1) et calendrier calme.',
      points: [
        'MM100 H4 haussière → achats uniquement autorisés.',
        'Signal A validé après correction baissière.',
        'Ratio R:R 2.5:1 avec risque maîtrisé à 2 % (+500 $ pour 200 $ risqués).'
      ]
    },
    {
      pair: 'GBP / USD',
      plan: 'Plan A · Filtre de Tendance H4',
      eco: { text: 'Calendrier éco : Calme', danger: false },
      brief: [
        { k: 'MM100 (H4)', v: 'Totalement À PLAT → (Range)' },
        { k: 'Signal H1', v: 'Beau croisement MACD haussier' },
        { k: 'SL / TP proposés', v: 'SL -35 pips · TP +80 pips (R:R 2.3:1)' },
        { k: 'Question clé', v: 'Faut-il suivre ce signal H1 ?' }
      ],
      correct: 'wait',
      pnlWin: 0,
      pnlWrong: -200,
      seed: 618,
      base: 1.2650,
      profile: (i, t, n) => {
        const rel = i - (n - 72);
        if (rel <= 58) return { drift: Math.sin(i * 0.34) * 0.0008, vol: 0.0012 };
        return { drift: -0.00075, vol: 0.0018 }; // Faux signal balayé
      },
      slOffset: -0.0035,
      tpOffset: 0.0080,
      debrief: 'Piège évité ! Même si le signal H1 semble tentant, la MM100 en H4 est à plat : c’est une zone neutre où les faux signaux pullulent.',
      points: [
        'Étape 1 du plan : MM100 à plat = on ne tente rien !',
        'Savoir rester discipliné et attendre préserve ton capital.'
      ]
    },
    {
      pair: 'AUD / USD',
      plan: 'Plan A · Signal A Baissier',
      eco: { text: 'Calendrier éco : Calme', danger: false },
      brief: [
        { k: 'MM100 (H4)', v: 'Inclinée à la baisse ↘' },
        { k: 'Signal H1', v: 'MACD > 0 puis croise ↘ + bougie hors BB basse' },
        { k: 'SL / TP proposés', v: 'SL -40 pips · TP +96 pips (R:R 2.4:1)' },
        { k: 'Risque (2 %)', v: '200 $ → Position 0.50 lot' }
      ],
      correct: 'sell',
      pnlWin: 480,
      pnlWrong: -200,
      seed: 724,
      base: 0.6720,
      profile: (i, t, n) => {
        const rel = i - (n - 72);
        if (rel < 38) return { drift: -0.00025, vol: 0.0011 };
        if (rel >= 38 && rel <= 52) return { drift: 0.00048, vol: 0.0011 }; // Rebond technique (MACD > 0)
        if (rel > 52 && rel <= 58) return { drift: -0.00062, vol: 0.0014 }; // Signal vente
        return { drift: -0.00070, vol: 0.0014 }; // Suite baissière !
      },
      slOffset: 0.0040,
      tpOffset: -0.0096,
      debrief: 'Vente parfaitement exécutée (exactement comme l’exemple AUD/USD du cours) : tendance H4 baissière, rebond en zone inverse, puis accélération hors Bollinger.',
      points: [
        'MM100 H4 baissière → ventes exclusivement.',
        'MACD passé au-dessus de 0 puis croisement baissier + clôture hors BB.',
        'Ratio R:R 2.4:1 validé → +480 $.'
      ]
    },
    {
      pair: 'USD / JPY',
      plan: 'Plan A · Filtre Ratio R:R',
      eco: { text: 'Calendrier éco : Calme', danger: false },
      brief: [
        { k: 'MM100 (H4)', v: 'Inclinée à la hausse ↗' },
        { k: 'Signal H1', v: 'Signal B valide (cassure + MACD > 0)' },
        { k: 'SL / TP proposés', v: 'SL -45 pips · Résistance proche à +54 pips (R:R 1.2:1)' },
        { k: 'Attention !', v: 'Regarde le ratio rendement/risque' }
      ],
      correct: 'wait',
      pnlWin: 0,
      pnlWrong: -200,
      seed: 811,
      base: 149.20,
      profile: (i, t, n) => {
        const rel = i - (n - 72);
        if (rel < 58) return { drift: 0.035, vol: 0.14 };
        if (rel < 63) return { drift: 0.04, vol: 0.12 };
        return { drift: -0.14, vol: 0.18 }; // Rejet sur la résistance proche
      },
      slOffset: -0.45,
      tpOffset: 0.54,
      debrief: 'Bravo pour ta rigueur mathématique ! Même avec un bon signal technique, un R:R de 1.2:1 ne justifie pas la prise de risque.',
      points: [
        'Étape 5 du plan : minimum 2 pour 1 (R:R ≥ 2:1) obligatoire.',
        'La résistance H4 trop proche écrasait ton potentiel de gain.'
      ]
    },
    {
      pair: 'GBP / JPY',
      plan: 'Plan A · Signal B (Cassure S/R)',
      eco: { text: 'Calendrier éco : Calme', danger: false },
      brief: [
        { k: 'MM100 (H4)', v: 'Inclinée à la hausse ↗' },
        { k: 'Signal H1', v: 'Re-passage MACD > 0 + cassure résistance horizontale' },
        { k: 'SL / TP proposés', v: 'SL -50 pips · TP +130 pips (R:R 2.6:1)' },
        { k: 'Risque (2 %)', v: '200 $ (taille ajustée)' }
      ],
      correct: 'buy',
      pnlWin: 520,
      pnlWrong: -200,
      seed: 905,
      base: 183.10,
      profile: (i, t, n) => {
        const rel = i - (n - 72);
        if (rel < 35) return { drift: 0.03, vol: 0.14 };
        if (rel >= 35 && rel <= 53) return { drift: -0.04, vol: 0.13 };
        if (rel > 53 && rel <= 58) return { drift: 0.09, vol: 0.15 }; // Cassure S/R
        return { drift: 0.11, vol: 0.16 }; // Forte poursuite haussière
      },
      slOffset: -0.50,
      tpOffset: 1.30,
      debrief: 'Magnifique Signal B (inspiré de l’exemple GBP/JPY du cours) ! La cassure de résistance combinée au retour du MACD au-dessus de 0 lance une puissante jambe haussière.',
      points: [
        'Tendance H4 haussière + correction puis cassure S/R confirmée.',
        'Ratio R:R 2.6:1 → +520 $ pour 200 $ risqués.'
      ]
    },
    {
      pair: 'EUR / USD',
      plan: 'Plan A · Étape 7 Calendrier Éco',
      eco: { text: '⚠ ALERTE : Annonce Taux FED / NFP dans 8 min !', danger: true },
      brief: [
        { k: 'MM100 (H4)', v: 'Inclinée à la hausse ↗' },
        { k: 'Signal H1', v: 'Croisement MACD + bougie hors BB' },
        { k: 'SL / TP proposés', v: 'SL -30 pips · TP +75 pips (R:R 2.5:1)' },
        { k: 'Calendrier éco', v: 'Annonce macro majeure imminente !' }
      ],
      correct: 'wait',
      pnlWin: 0,
      pnlWrong: -200,
      seed: 1021,
      base: 1.0840,
      profile: (i, t, n) => {
        const rel = i - (n - 72);
        if (rel <= 58) return { drift: 0.00022, vol: 0.0011 };
        if (rel === 59 || rel === 60) return { drift: -0.0042, vol: 0.0035 }; // Spike violent d'annonce qui chasse le SL
        return { drift: 0.0018, vol: 0.0025 };
      },
      slOffset: -0.0030,
      tpOffset: 0.0075,
      debrief: 'Réflexe de pro ! L’étape 7 rappelle de toujours vérifier le calendrier économique : les annonces majeures provoquent des mèches violentes qui balaient les Stop Loss.',
      points: [
        'Rappel de fin de plan : checker chaque jour le calendrier économique.',
        'Mieux vaut laisser passer la tempête de l’annonce.'
      ]
    },
    {
      pair: 'USD / CAD',
      plan: 'Plan B · Arbre BB H4 + Stoch + Fibo',
      eco: { text: 'Calendrier éco : Calme', danger: false },
      brief: [
        { k: 'Tendance 4H', v: 'Baissière ↘ · BB Haute touchée en H4 ✓' },
        { k: 'Stochastique H1', v: 'En zone de SURACHAT (86) ✓' },
        { k: 'Fibonacci', v: 'Correction de 50 % (≥ 38,2 %) ✓' },
        { k: 'SL / TP proposés', v: 'SL -35 pips · TP +80 pips (R:R 2.3:1)' }
      ],
      correct: 'sell',
      pnlWin: 460,
      pnlWrong: -200,
      seed: 1130,
      base: 1.3680,
      profile: (i, t, n) => {
        const rel = i - (n - 72);
        if (rel < 40) return { drift: -0.00032, vol: 0.0012 };
        if (rel >= 40 && rel <= 58) return { drift: 0.00048, vol: 0.0011 }; // Retracement 50% sur BB haute
        return { drift: -0.00078, vol: 0.0015 }; // Reprise baissière franche
      },
      slOffset: 0.0035,
      tpOffset: -0.0080,
      debrief: 'Arbre de décision Plan B validé à 100 % : tendance H4 baissière, BB haute touchée, Stochastique H1 en surachat et retracement ≥ 38,2 % → Vente gagnante !',
      points: [
        'Toutes les branches du Plan B (Bollinger + Stochastique + Fibo 38,2 %) convergent.',
        'Ratio 2.3:1 respecté → +460 $.'
      ]
    },
    {
      pair: 'EUR / GBP',
      plan: 'Synthèse · Divergence + Double Creux',
      eco: { text: 'Calendrier éco : Calme', danger: false },
      brief: [
        { k: 'Tendance & Figure', v: 'Double creux (W) + cassure ligne de cou ↗' },
        { k: 'Indicateur RSI', v: 'Divergence haussière standard détectée ✓' },
        { k: 'SL / TP proposés', v: 'SL -30 pips · TP +66 pips (R:R 2.2:1)' },
        { k: 'Risque (2 %)', v: '200 $ (conforme au plan)' }
      ],
      correct: 'buy',
      pnlWin: 440,
      pnlWrong: -200,
      seed: 1244,
      base: 0.8580,
      profile: (i, t, n) => {
        const rel = i - (n - 72);
        if (rel < 30) return { drift: -0.00024, vol: 0.0009 };
        if (rel >= 30 && rel <= 42) return { drift: 0.00035, vol: 0.0009 };
        if (rel > 42 && rel <= 52) return { drift: -0.00034, vol: 0.0009 }; // 2e creux
        if (rel > 52 && rel <= 58) return { drift: 0.00048, vol: 0.0011 }; // Cassure ligne de cou
        return { drift: 0.00055, vol: 0.0011 }; // Report objectif du W
      },
      slOffset: -0.0030,
      tpOffset: 0.0066,
      debrief: 'Confluence remarquable ! Double creux + divergence haussière standard + ratio 2.2:1 : tu combines analyse chartiste, indicateurs et money management.',
      points: [
        'Divergence haussière standard = retournement probable.',
        'Cassure de la ligne de cou du Double Creux + objectif reporté.',
        'Gain discipliné : +440 $.'
      ]
    }
  ];

  function startArenaSession() {
    state.arenaIdx = 0;
    state.arenaCapital = 10000;
    state.arenaCorrect = 0;
    state.arenaAnswered = 0;
    state.arenaStreak = 0;
    document.getElementById('arena-results-card').hidden = true;
    document.getElementById('arena-play-card').hidden = false;
    loadArenaScenario();
  }

  function loadArenaScenario() {
    if (state.arenaIdx >= ARENA_SCENARIOS.length) {
      showArenaFinalResults();
      return;
    }
    const sc = ARENA_SCENARIOS[state.arenaIdx];
    state.arenaLocked = false;
    state.arenaRevealed = false;
    state.arenaRevealCount = 0;
    sc._candles = generateCandlesFromProfile(sc.profile, 240, sc.seed, sc.base);

    updateArenaHud();
    document.getElementById('arena-pair-badge').textContent = sc.pair;
    document.getElementById('arena-plan-badge').textContent = sc.plan;

    const ecoBadge = document.getElementById('arena-eco-badge');
    ecoBadge.textContent = sc.eco.text;
    ecoBadge.classList.toggle('is-danger', sc.eco.danger);

    const briefGrid = document.getElementById('arena-brief-grid');
    briefGrid.innerHTML = sc.brief.map(b => `
      <div class="ps-brief-cell">
        <small>${b.k}</small>
        <strong>${b.v}</strong>
      </div>
    `).join('');

    document.querySelectorAll('#arena-decision-btns button').forEach(b => { b.disabled = false; });
    document.getElementById('arena-debrief').hidden = true;
    renderArenaCanvas();
  }

  function updateArenaHud() {
    document.getElementById('arena-step-num').textContent = `${Math.min(state.arenaIdx + 1, ARENA_SCENARIOS.length)} / ${ARENA_SCENARIOS.length}`;
    document.getElementById('arena-capital').textContent = `${Math.round(state.arenaCapital).toLocaleString('fr-FR')} $`;
    document.getElementById('arena-score').textContent = `${state.arenaCorrect} / ${state.arenaAnswered}`;
    document.getElementById('arena-streak').textContent = String(state.arenaStreak);
  }

  function renderArenaCanvas() {
    const canvas = document.getElementById('arena-canvas');
    const setup = setupCanvas(canvas);
    const sc = ARENA_SCENARIOS[state.arenaIdx];
    if (!setup || !sc || !sc._candles) return;
    const { ctx, w, h } = setup;
    const c = getThemeColors();

    const all = sc._candles;
    const closes = all.map(k => k.close);
    const ma100 = calcSMA(closes, 100);
    const bb = calcBollinger(closes, 20, 2);

    const totalSlots = 72; // 58 avant décision + 14 après révélation
    const decisionSlot = 58;
    const startIdx = all.length - totalSlots;
    const shownCount = decisionSlot + state.arenaRevealCount;

    const visAll = all.slice(startIdx);
    const visMA = ma100.slice(startIdx);
    const visBB = { upper: bb.upper.slice(startIdx), lower: bb.lower.slice(startIdx) };
    const decisionPrice = visAll[decisionSlot - 1].close;
    const slPrice = decisionPrice + sc.slOffset;
    const tpPrice = decisionPrice + sc.tpOffset;

    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = c.bg;
    ctx.fillRect(0, 0, w, h);

    const padL = 12, padR = 64, padT = 16, padB = 20;
    const plotW = w - padL - padR;
    const plotH = h - padT - padB;

    let minP = Math.min(slPrice, tpPrice), maxP = Math.max(slPrice, tpPrice);
    for (let i = 0; i < shownCount; i++) {
      minP = Math.min(minP, visAll[i].low);
      maxP = Math.max(maxP, visAll[i].high);
      if (visMA[i] != null) { minP = Math.min(minP, visMA[i]); maxP = Math.max(maxP, visMA[i]); }
    }
    const span = (maxP - minP) || 0.01;
    minP -= span * 0.08;
    maxP += span * 0.08;

    const xOf = i => padL + (i + 0.5) * (plotW / totalSlots);
    const yOf = v => padT + ((maxP - v) / (maxP - minP)) * plotH;

    // Grid
    ctx.strokeStyle = c.grid;
    ctx.lineWidth = 1;
    ctx.font = '11px ui-monospace, Consolas, monospace';
    ctx.fillStyle = c.axis;
    for (let g = 0; g <= 4; g++) {
      const y = padT + (plotH / 4) * g;
      const pv = maxP - ((maxP - minP) / 4) * g;
      ctx.beginPath(); ctx.moveTo(padL, y); ctx.lineTo(padL + plotW, y); ctx.stroke();
      ctx.fillText(pv.toFixed(sc.base > 20 ? 2 : 4), padL + plotW + 6, y + 4);
    }

    // Zone future masquée avant décision
    const decX = xOf(decisionSlot - 0.5);
    if (!state.arenaRevealed) {
      ctx.fillStyle = c.grid;
      ctx.fillRect(decX, padT, padL + plotW - decX, plotH);
      ctx.fillStyle = c.axis;
      ctx.font = 'bold 11px Segoe UI, sans-serif';
      ctx.fillText('SUITE DU MARCHÉ', decX + 10, padT + plotH / 2 - 4);
      ctx.fillText('(révélée après choix)', decX + 10, padT + plotH / 2 + 12);
    }

    // Ligne verticale de décision
    ctx.strokeStyle = c.gold;
    ctx.setLineDash([4, 4]);
    ctx.beginPath(); ctx.moveTo(decX, padT); ctx.lineTo(decX, padT + plotH); ctx.stroke();
    ctx.setLineDash([]);

    // Bandes de Bollinger
    [visBB.upper, visBB.lower].forEach(arr => {
      ctx.beginPath();
      for (let i = 0; i < shownCount; i++) {
        if (arr[i] == null) continue;
        const x = xOf(i), y = yOf(arr[i]);
        if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = c.bb;
      ctx.lineWidth = 1.2;
      ctx.stroke();
    });

    // Chandeliers
    const cw = Math.max(3, (plotW / totalSlots) * 0.65);
    for (let i = 0; i < shownCount; i++) {
      const k = visAll[i];
      const x = xOf(i);
      const col = k.close >= k.open ? c.bull : c.bear;
      ctx.strokeStyle = col;
      ctx.fillStyle = col;
      ctx.beginPath(); ctx.moveTo(x, yOf(k.high)); ctx.lineTo(x, yOf(k.low)); ctx.stroke();
      const yO = yOf(k.open), yC = yOf(k.close);
      ctx.fillRect(x - cw / 2, Math.min(yO, yC), cw, Math.max(1.5, Math.abs(yC - yO)));
    }

    // MM100 orange
    ctx.beginPath();
    let started = false;
    for (let i = 0; i < shownCount; i++) {
      if (visMA[i] == null) continue;
      const x = xOf(i), y = yOf(visMA[i]);
      if (!started) { ctx.moveTo(x, y); started = true; } else ctx.lineTo(x, y);
    }
    ctx.strokeStyle = c.ma;
    ctx.lineWidth = 2.4;
    ctx.stroke();

    // Lignes SL / TP proposées
    const drawLevel = (val, label, col) => {
      const y = yOf(val);
      ctx.save();
      ctx.strokeStyle = col;
      ctx.setLineDash([5, 4]);
      ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.moveTo(decX - 40, y); ctx.lineTo(padL + plotW, y); ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = col;
      ctx.font = 'bold 11px Segoe UI, sans-serif';
      ctx.fillText(label, decX - 36, y - 4);
      ctx.restore();
    };
    drawLevel(tpPrice, 'TP', c.bull);
    drawLevel(slPrice, 'SL', c.bear);
  }

  function handleArenaDecision(choice) {
    if (state.arenaLocked) return;
    state.arenaLocked = true;
    state.arenaRevealed = true;
    state.arenaAnswered++;

    const sc = ARENA_SCENARIOS[state.arenaIdx];
    const isCorrect = choice === sc.correct;
    document.querySelectorAll('#arena-decision-btns button').forEach(b => { b.disabled = true; });

    let pnl = 0;
    if (isCorrect) {
      state.arenaCorrect++;
      state.arenaStreak++;
      pnl = sc.pnlWin;
      state.arenaCapital += pnl;
      playChime(true);
      addXP(choice === 'wait' ? 75 : 90, choice === 'wait' ? 'Discipline récompensée !' : 'Trade conforme au plan !');
    } else {
      state.arenaStreak = 0;
      pnl = choice === 'wait' ? 0 : sc.pnlWrong;
      state.arenaCapital += pnl;
      playChime(false);
    }

    if (state.arenaCapital > state.progress.bestCapital) {
      state.progress.bestCapital = Math.round(state.arenaCapital);
      saveProgress(state.progress);
    }

    updateArenaHud();

    // Anime les 14 bougies futures
    if (state.arenaAnimRaf) cancelAnimationFrame(state.arenaAnimRaf);
    let tick = 0;
    const animateReveal = () => {
      tick++;
      if (tick % 3 === 0 && state.arenaRevealCount < 14) {
        state.arenaRevealCount++;
        renderArenaCanvas();
      }
      if (state.arenaRevealCount < 14) {
        state.arenaAnimRaf = requestAnimationFrame(animateReveal);
      }
    };
    state.arenaAnimRaf = requestAnimationFrame(animateReveal);

    const debrief = document.getElementById('arena-debrief');
    const dTitle = document.getElementById('arena-debrief-title');
    const dPnl = document.getElementById('arena-debrief-pnl');
    const dText = document.getElementById('arena-debrief-text');
    const dPts = document.getElementById('arena-debrief-points');
    const nextBtn = document.getElementById('arena-next-btn');

    debrief.hidden = false;
    debrief.className = `ps-arena-debrief ${isCorrect ? 'is-correct' : 'is-wrong'}`;
    const choiceNames = { buy: 'Acheter', sell: 'Vendre', wait: 'Attendre / Ne rien faire' };
    dTitle.textContent = isCorrect
      ? `✓ Bonne décision (${choiceNames[sc.correct]}) !`
      : `✗ La bonne décision était : ${choiceNames[sc.correct]}`;
    dPnl.textContent = pnl > 0 ? `+${pnl} $` : (pnl < 0 ? `${pnl} $` : 'Capital protégé (0 $)');
    dPnl.className = `ps-debrief-pnl ${pnl >= 0 ? 'ps-txt-bull' : 'ps-txt-bear'}`;
    dText.textContent = sc.debrief;
    dPts.innerHTML = sc.points.map(pt => `<li>${pt}</li>`).join('');
    nextBtn.textContent = state.arenaIdx === ARENA_SCENARIOS.length - 1 ? 'Voir mon bilan final ➔' : 'Scénario suivant ➔';
  }

  function showArenaFinalResults() {
    document.getElementById('arena-play-card').hidden = true;
    const resCard = document.getElementById('arena-results-card');
    resCard.hidden = false;
    const ratio = state.arenaCorrect / ARENA_SCENARIOS.length;
    const rankTitle = ratio >= 0.87 ? 'Maître du Risque & de la Discipline'
      : (ratio >= 0.62 ? 'Stratège Forex Discipliné' : 'Apprenti Prometteur');
    document.getElementById('arena-final-rank').textContent = rankTitle;
    document.getElementById('arena-final-stats').textContent =
      `Capital final : ${Math.round(state.arenaCapital).toLocaleString('fr-FR')} $ · ${state.arenaCorrect} / ${ARENA_SCENARIOS.length} bonnes décisions`;
    document.getElementById('arena-final-msg').textContent = ratio >= 0.75
      ? 'Superbe session ! Tu appliques le filtre MM100, la discipline du R:R ≥ 2:1 et la vigilance sur le calendrier économique.'
      : 'Continue de manipuler les 4 premiers ateliers puis retente la Salle de Marché pour améliorer ton score !';
  }

  // ==========================================================================
  // 8. Thème, Navigation & Événements
  // ==========================================================================
  function applyTheme() {
    const isDark = state.theme === 'dark';
    document.body.classList.toggle('dark', isDark);
    document.querySelector('meta[name="theme-color"]').content = getThemeColors().bg;
    document.getElementById('theme-toggle').setAttribute('aria-pressed', String(isDark));
    const icon = document.getElementById('theme-icon');
    if (icon) {
      icon.innerHTML = isDark
        ? '<svg viewBox="0 0 24 24" focusable="false"><circle cx="12" cy="12" r="4"></circle><path d="M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42"></path></svg>'
        : '<svg viewBox="0 0 24 24" focusable="false"><path d="M20.5 15.4A8.5 8.5 0 0 1 8.6 3.5 8.7 8.7 0 1 0 20.5 15.4Z"></path></svg>';
    }
    redrawVisibleCanvases();
  }

  function redrawVisibleCanvases() {
    if (state.activeTab === 'indicators') {
      renderIndicatorChart();
      renderDivergenceCanvas();
    } else if (state.activeTab === 'patterns') {
      if (state.patQuizMode && state.patQuizCurrent) {
        drawPatternOnCanvas(document.getElementById('pattern-quiz-canvas'), state.patQuizCurrent, 1, !state.patQuizAnswered);
      } else {
        const list = getFilteredPatterns();
        drawPatternOnCanvas(document.getElementById('pattern-canvas'), list[state.patIndex], state.patAnimProgress, false);
      }
    } else if (state.activeTab === 'risk') {
      drawEquityCurve();
    } else if (state.activeTab === 'arena') {
      renderArenaCanvas();
    }
  }

  function setupEvents() {
    // Theme toggle
    document.getElementById('theme-toggle')?.addEventListener('click', () => {
      state.theme = state.theme === 'dark' ? 'light' : 'dark';
      try {
        localStorage.setItem('bm_theme', state.theme);
        localStorage.setItem('ps_theme', state.theme);
      } catch { /* Keep the chosen theme for the current page. */ }
      applyTheme();
    });

    // Main Tabs
    const tabs = Array.from(document.querySelectorAll('.ps-tab'));
    const tablist = tabs[0].parentElement;
    const tabsHorizontal = matchMedia('(max-width: 920px)');
    const setTabOrientation = () => tablist.setAttribute('aria-orientation', tabsHorizontal.matches ? 'horizontal' : 'vertical');
    tabsHorizontal.addEventListener('change', setTabOrientation);
    setTabOrientation();
    tabs.forEach((tab, index) => {
      tab.addEventListener('keydown', (event) => {
        if (tabsHorizontal.matches && (event.key === 'ArrowUp' || event.key === 'ArrowDown')) return;
        const targets = {
          ArrowLeft: (index - 1 + tabs.length) % tabs.length,
          ArrowRight: (index + 1) % tabs.length,
          ArrowUp: (index - 1 + tabs.length) % tabs.length,
          ArrowDown: (index + 1) % tabs.length,
          Home: 0,
          End: tabs.length - 1
        };
        if (!Object.hasOwn(targets, event.key)) return;
        event.preventDefault();
        const next = tabs[targets[event.key]];
        next.focus({ preventScroll: true });
        next.click();
      });
      tab.addEventListener('click', () => {
        tabs.forEach(t => {
          t.classList.remove('active');
          t.setAttribute('aria-selected', 'false');
          t.tabIndex = -1;
        });
        tab.classList.add('active');
        tab.setAttribute('aria-selected', 'true');
        tab.tabIndex = 0;

        const targetId = tab.getAttribute('aria-controls');
        document.querySelectorAll('.ps-panel').forEach(p => {
          p.classList.remove('active');
          p.hidden = true;
        });
        const target = document.getElementById(targetId);
        if (target) {
          target.classList.add('active');
          target.hidden = false;
        }
        state.activeTab = targetId.replace('panel-', '');
        if (tablist.scrollWidth > tablist.clientWidth) {
          tablist.scrollLeft += tab.getBoundingClientRect().left - tablist.getBoundingClientRect().left
            - (tablist.clientWidth - tab.offsetWidth) / 2;
        }
        requestAnimationFrame(redrawVisibleCanvases);
      });
    });

    // Module 1 : Scenarios & Indicators Controls
    document.querySelectorAll('[data-ind-scene]').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('[data-ind-scene]').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        loadIndicatorScenario(btn.dataset.indScene);
      });
    });

    const maChk = document.getElementById('toggle-ma');
    maChk?.addEventListener('change', () => {
      state.showMA = maChk.checked;
      document.getElementById('chip-ma')?.classList.toggle('is-checked', state.showMA);
      renderIndicatorChart();
    });

    document.querySelectorAll('[data-ma]').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('[data-ma]').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        state.maPeriod = parseInt(btn.dataset.ma, 10) || 100;
        renderIndicatorChart();
      });
    });

    const bbChk = document.getElementById('toggle-bb');
    bbChk?.addEventListener('change', () => {
      state.showBB = bbChk.checked;
      document.getElementById('chip-bb')?.classList.toggle('is-checked', state.showBB);
      renderIndicatorChart();
    });

    document.querySelectorAll('[data-osc]').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('[data-osc]').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        state.oscType = btn.dataset.osc;
        renderIndicatorChart();
      });
    });

    // Crosshair hover/touch on Indicator Canvas
    const indCanvas = document.getElementById('indicator-chart-canvas');
    if (indCanvas) {
      const handlePointer = clientX => {
        const rect = indCanvas.getBoundingClientRect();
        const relX = clientX - rect.left - 14;
        const plotW = Math.max(100, rect.width - 72);
        const idx = Math.floor((relX / plotW) * 68);
        if (idx >= 0 && idx < 68 && idx !== state.indHoverIdx) {
          state.indHoverIdx = idx;
          renderIndicatorChart();
        }
      };
      indCanvas.addEventListener('mousemove', e => handlePointer(e.clientX));
      indCanvas.addEventListener('touchmove', e => {
        if (e.touches[0]) handlePointer(e.touches[0].clientX);
      }, { passive: true });
      indCanvas.addEventListener('mouseleave', () => {
        state.indHoverIdx = -1;
        renderIndicatorChart();
      });
    }

    // Divergences Tabs
    document.querySelectorAll('[data-div]').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('[data-div]').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        selectDivergence(btn.dataset.div);
      });
    });
    document.getElementById('div-replay-btn')?.addEventListener('click', replayDivergenceAnim);

    // Module 2 : Patterns
    document.querySelectorAll('[data-pat-cat]').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('[data-pat-cat]').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        state.patFilter = btn.dataset.patCat;
        state.patIndex = 0;
        renderPatternGrid();
      });
    });

    document.getElementById('patterns-selector-grid')?.addEventListener('click', e => {
      const thumb = e.target.closest('[data-pat-idx]');
      if (!thumb) return;
      state.patIndex = parseInt(thumb.dataset.patIdx, 10) || 0;
      renderPatternGrid();
    });

    document.getElementById('pat-prev-btn')?.addEventListener('click', () => {
      const list = getFilteredPatterns();
      state.patIndex = (state.patIndex - 1 + list.length) % list.length;
      renderPatternGrid();
    });

    document.getElementById('pat-next-btn')?.addEventListener('click', () => {
      const list = getFilteredPatterns();
      state.patIndex = (state.patIndex + 1) % list.length;
      renderPatternGrid();
    });

    document.getElementById('pat-replay-btn')?.addEventListener('click', replayPatternAnim);

    const togglePatQuiz = active => {
      state.patQuizMode = active;
      document.getElementById('pattern-atlas-view').hidden = active;
      document.getElementById('pattern-quiz-view').hidden = !active;
      const btn = document.getElementById('pattern-quiz-toggle-btn');
      if (btn) btn.textContent = active ? '← Voir l’Atlas complet' : 'Mode Défi « Devine la figure ! »';
      if (active) startPatternQuizRound();
      else replayPatternAnim();
    };
    document.getElementById('pattern-quiz-toggle-btn')?.addEventListener('click', () => togglePatQuiz(!state.patQuizMode));
    document.getElementById('pat-quiz-exit-btn')?.addEventListener('click', () => togglePatQuiz(false));
    document.getElementById('pat-quiz-next-btn')?.addEventListener('click', startPatternQuizRound);

    // Module 3 : Plans A & B
    document.querySelectorAll('[data-plan-tab]').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('[data-plan-tab]').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        const isA = btn.dataset.planTab === 'plan-a';
        document.getElementById('plan-a-pane').hidden = !isA;
        document.getElementById('plan-b-pane').hidden = isA;
      });
    });

    document.querySelectorAll('[data-p1]').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('[data-p1]').forEach(b => b.classList.remove('active', 'active-danger'));
        const val = btn.dataset.p1;
        btn.classList.add(val === 'flat' ? 'active-danger' : 'active');
        state.planA.trend = val;
        evaluatePlanA();
      });
    });

    document.querySelectorAll('[data-p2]').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('[data-p2]').forEach(b => b.classList.remove('active', 'active-danger'));
        const val = btn.dataset.p2;
        btn.classList.add(val === 'none' ? 'active-danger' : 'active');
        state.planA.signal = val;
        evaluatePlanA();
      });
    });

    document.getElementById('chk-sr-lines')?.addEventListener('change', e => { state.planA.sr = e.target.checked; evaluatePlanA(); });
    document.getElementById('chk-sl-tp')?.addEventListener('change', e => { state.planA.sltp = e.target.checked; evaluatePlanA(); });
    document.getElementById('chk-eco-cal')?.addEventListener('change', e => { state.planA.eco = e.target.checked; evaluatePlanA(); });
    document.getElementById('plan-sl-pips')?.addEventListener('input', e => { state.planA.sl = parseFloat(e.target.value) || 0; evaluatePlanA(); });
    document.getElementById('plan-tp-pips')?.addEventListener('input', e => { state.planA.tp = parseFloat(e.target.value) || 0; evaluatePlanA(); });
    document.getElementById('plan-risk-pct')?.addEventListener('input', e => { state.planA.risk = parseFloat(e.target.value) || 0; evaluatePlanA(); });

    document.getElementById('plan-reset-btn')?.addEventListener('click', () => {
      state.planA = { trend: null, signal: null, sr: false, sltp: false, sl: 40, tp: 90, risk: 2, eco: false };
      document.querySelectorAll('[data-p1],[data-p2]').forEach(b => b.classList.remove('active', 'active-danger'));
      ['chk-sr-lines', 'chk-sl-tp', 'chk-eco-cal'].forEach(id => { const el = document.getElementById(id); if (el) el.checked = false; });
      document.getElementById('plan-sl-pips').value = '40';
      document.getElementById('plan-tp-pips').value = '90';
      document.getElementById('plan-risk-pct').value = '2';
      evaluatePlanA();
    });

    document.getElementById('plan-to-calc-btn')?.addEventListener('click', () => {
      document.getElementById('calc-sl-slider').value = String(Math.min(200, Math.max(10, state.planA.sl || 40)));
      document.getElementById('calc-tp-slider').value = String(Math.min(450, Math.max(10, state.planA.tp || 90)));
      updateRiskCalculator();
      document.getElementById('tab-risk')?.click();
    });

    document.getElementById('tree-reset-btn')?.addEventListener('click', () => {
      state.treeNodeId = 'root';
      state.treeTrail = [];
      renderTree();
    });

    // Module 4 : Money Management & Monte Carlo
    const pairWrap = document.getElementById('calc-pair-wrap');
    const pairNative = document.getElementById('calc-pair');
    const pairTrigger = document.getElementById('calc-pair-trigger');
    const pairMenu = document.getElementById('calc-pair-menu');
    const syncPairSelect = () => {
      if (!pairNative || !pairTrigger || !pairMenu) return;
      const val = pairNative.value;
      const activeOpt = pairNative.selectedOptions?.[0];
      const lbl = pairTrigger.querySelector('.ps-select-label');
      if (lbl && activeOpt) lbl.textContent = activeOpt.textContent;
      pairMenu.querySelectorAll('.ps-select-opt').forEach(btn => {
        const on = btn.dataset.value === val;
        btn.classList.toggle('is-selected', on);
        btn.setAttribute('aria-selected', String(on));
      });
    };
    if (pairWrap && pairNative && pairTrigger && pairMenu) {
      const togglePairMenu = open => {
        const next = typeof open === 'boolean' ? open : pairMenu.hidden;
        pairMenu.hidden = !next;
        pairTrigger.setAttribute('aria-expanded', String(next));
      };
      pairTrigger.addEventListener('click', () => togglePairMenu());
      pairTrigger.addEventListener('keydown', e => {
        if (['ArrowDown', 'Enter', ' '].includes(e.key)) {
          e.preventDefault();
          togglePairMenu(true);
          (pairMenu.querySelector('.ps-select-opt.is-selected') || pairMenu.querySelector('.ps-select-opt'))?.focus();
        } else if (e.key === 'Escape') {
          togglePairMenu(false);
        }
      });
      pairMenu.addEventListener('click', e => {
        const opt = e.target.closest('.ps-select-opt');
        if (!opt) return;
        pairNative.value = opt.dataset.value;
        syncPairSelect();
        togglePairMenu(false);
        pairTrigger.focus();
        updateRiskCalculator();
      });
      pairMenu.addEventListener('keydown', e => {
        const opts = [...pairMenu.querySelectorAll('.ps-select-opt')];
        const idx = opts.indexOf(document.activeElement);
        if (e.key === 'ArrowDown') { e.preventDefault(); opts[Math.min(opts.length - 1, idx + 1)]?.focus(); }
        else if (e.key === 'ArrowUp') { e.preventDefault(); opts[Math.max(0, idx - 1)]?.focus(); }
        else if (e.key === 'Escape' || e.key === 'Tab') {
          if (e.key === 'Escape') e.preventDefault();
          togglePairMenu(false);
          pairTrigger.focus();
        }
      });
      document.addEventListener('click', e => {
        if (!pairWrap.contains(e.target)) togglePairMenu(false);
      });
      syncPairSelect();
    }

    ['calc-capital', 'calc-pair', 'calc-risk-slider', 'calc-sl-slider', 'calc-tp-slider'].forEach(id => {
      document.getElementById(id)?.addEventListener('input', updateRiskCalculator);
    });

    document.getElementById('load-course-example-btn')?.addEventListener('click', () => {
      document.getElementById('calc-capital').value = '10000';
      document.getElementById('calc-pair').value = 'EURUSD';
      syncPairSelect();
      document.getElementById('calc-risk-slider').value = '2';
      document.getElementById('calc-sl-slider').value = '100';
      document.getElementById('calc-tp-slider').value = '200';
      updateRiskCalculator();
      showToast('Exemple du cours chargé : 10 000 $, 2 %, SL 100 pips → 0.20 lot !', 'info');
    });

    ['mc-winrate', 'mc-rr', 'mc-risk'].forEach(id => {
      document.getElementById(id)?.addEventListener('input', runMonteCarloSimulation);
    });
    document.getElementById('mc-run-btn')?.addEventListener('click', runMonteCarloSimulation);

    // Module 5 : Salle de Marché
    document.querySelectorAll('#arena-decision-btns [data-decision]').forEach(btn => {
      btn.addEventListener('click', () => handleArenaDecision(btn.dataset.decision));
    });
    document.getElementById('arena-next-btn')?.addEventListener('click', () => {
      state.arenaIdx++;
      loadArenaScenario();
    });
    document.getElementById('arena-restart-btn')?.addEventListener('click', startArenaSession);
    document.getElementById('arena-play-again-btn')?.addEventListener('click', startArenaSession);
    document.getElementById('arena-to-plans-btn')?.addEventListener('click', () => {
      document.getElementById('tab-plans')?.click();
    });

    // Resize responsive
    let resizeTimer = null;
    window.addEventListener('resize', () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(redrawVisibleCanvases, 120);
    });
  }

  function init() {
    applyTheme();
    setupEvents();

    loadIndicatorScenario('uptrend');
    selectDivergence('bull-std');
    renderPatternGrid();
    evaluatePlanA();
    renderTree();
    updateRiskCalculator();
    runMonteCarloSimulation();
    startArenaSession();
  }

  if (document.readyState !== 'complete') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  return { generateCandlesFromProfile, calcBollinger, calcMACD, calcRSI };
})();

// Parcours guide et lexique

(() => {
  'use strict';

  const get = (id) => document.getElementById(id);
  const price = new Intl.NumberFormat('fr-FR', { minimumFractionDigits: 4, maximumFractionDigits: 4 });
  const number = new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 2 });
  const money = new Intl.NumberFormat('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const formatPrice = (value) => price.format(value);
  const storageKey = 'pipstudio_guide_v1';

  function drawChart(id, options) {
    const canvas = get(id);
    const { width, height } = canvas.getBoundingClientRect();
    if (!width || !height) return;
    const scale = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * scale);
    canvas.height = Math.round(height * scale);
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.setTransform(scale, 0, 0, scale, 0, 0);

    const style = getComputedStyle(document.body);
    const color = (name) => style.getPropertyValue(name).trim();
    const colors = options.hero
      ? { grid: color('--pg-board-grid'), text: color('--pg-board-text'),
          up: color('--pg-board-up'), down: color('--pg-board-down') }
      : { grid: color('--pg-plot-grid'), text: color('--ps-ink-light'),
          up: color('--pg-chart-up'), down: color('--pg-chart-down') };
    const left = 12;
    const right = width - (options.rightMargin || 62);
    const top = 16;
    const bottom = height - 25;
    const x = (index) => left + (index + 0.5) * (right - left) / options.count;
    const y = (value) => bottom - (value - options.min) * (bottom - top) / (options.max - options.min);

    function line(x1, y1, x2, y2, stroke, lineWidth = 1, dash = []) {
      ctx.beginPath();
      ctx.setLineDash(dash);
      ctx.strokeStyle = stroke;
      ctx.lineWidth = lineWidth;
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    ctx.font = '11px Cascadia Mono, Consolas, monospace';
    ctx.textBaseline = 'middle';
    if (options.selected !== undefined) {
      const band = (right - left) / options.count;
      ctx.fillStyle = color('--pg-soft');
      ctx.fillRect(x(options.selected) - band * 0.44, top - 5, band * 0.88, bottom - top + 10);
    }

    for (const tick of options.ticks) {
      line(left, y(tick), right, y(tick), colors.grid);
      ctx.fillStyle = colors.text;
      ctx.fillText(options.format(tick), right + 6, y(tick));
    }

    for (const guide of options.guides || []) {
      const stroke = color(guide.color);
      line(x(guide.from[0]), y(guide.from[1]), x(guide.to[0]), y(guide.to[1]), stroke, 1.4, [5, 4]);
      if (guide.label) {
        ctx.fillStyle = stroke;
        ctx.fillText(guide.label, right + 6, y(guide.to[1]) - 12);
      }
    }

    for (const series of options.series || []) {
      ctx.beginPath();
      ctx.lineWidth = series.width || 2;
      ctx.strokeStyle = color(series.color);
      ctx.setLineDash(series.dash || []);
      let started = false;
      series.values.forEach((value, index) => {
        if (!Number.isFinite(value)) {
          started = false;
          return;
        }
        if (started) ctx.lineTo(x(index), y(value));
        else ctx.moveTo(x(index), y(value));
        started = true;
      });
      ctx.stroke();
      ctx.setLineDash([]);
    }

    const halfBody = Math.min(16, Math.max(2, (right - left) / options.count * 0.29));
    (options.candles || []).forEach(({ open, high, low, close }, index) => {
      const center = x(index);
      const fill = close >= open ? colors.up : colors.down;
      line(center, y(high), center, y(low), fill, 1.5);
      ctx.fillStyle = fill;
      ctx.fillRect(center - halfBody, Math.min(y(open), y(close)), halfBody * 2, Math.max(2, Math.abs(y(open) - y(close))));
    });

    ctx.textAlign = 'center';
    ctx.fillStyle = colors.text;
    for (const [index, label] of options.labels || []) {
      ctx.fillText(label, x(index), bottom + 15);
    }
  }

  const candles = [
    { open: 1.0820, high: 1.0832, low: 1.0816, close: 1.0828 },
    { open: 1.0828, high: 1.0830, low: 1.0818, close: 1.0821 },
    { open: 1.0821, high: 1.0838, low: 1.0820, close: 1.0834 },
    { open: 1.0834, high: 1.0845, low: 1.0830, close: 1.0840 }
  ];
  const groupedCandle = {
    open: candles[0].open,
    high: Math.max(...candles.map((candle) => candle.high)),
    low: Math.min(...candles.map((candle) => candle.low)),
    close: candles.at(-1).close
  };
  const heroCloses = [1.0790, 1.0786, 1.0799, 1.0803, 1.0796, 1.0805, 1.0809, 1.0817, 1.0812, 1.0816, 1.0820];
  const heroCandles = heroCloses.map((close, i) => {
    const open = heroCloses[i - 1] ?? 1.0783;
    return { open, high: Math.max(open, close) + 0.00035, low: Math.min(open, close) - 0.00028, close };
  }).concat(candles);

  const indicatorCandles = pipStudioMath.generateCandlesFromProfile(
    (i) => ({ drift: i < 54 ? 0.00015 : Math.sin(i / 4) * 0.00045, vol: i > 80 ? 0.00042 : 0.00115 }),
    100, 25, 1.0800
  );
  const closes = indicatorCandles.map((candle) => candle.close);
  const stoch = indicatorCandles.map((candle, index) => {
    if (index < 13) return null;
    const recent = indicatorCandles.slice(index - 13, index + 1);
    const high = Math.max(...recent.map((bar) => bar.high));
    const low = Math.min(...recent.map((bar) => bar.low));
    return high === low ? 50 : 100 * (candle.close - low) / (high - low);
  });
  const indicators = {
    ma: ['Dans quel sens évolue le prix moyen ?', 'Ici, la ligne pleine montre la moyenne des 20 dernières clôtures. Dans le plan A, une MM100 fait le même calcul sur 100 bougies. Plus la période est longue, plus la moyenne réagit lentement.'],
    bb: ['De combien les prix s’écartent-ils de leur moyenne ?', 'Observe les deux bandes bleues autour de la moyenne à 20 périodes. Elles se resserrent sur la fin de l’exemple. Elles décrivent la dispersion passée, sans indiquer le sens du prochain mouvement.'],
    rsi: ['Les hausses ou les baisses récentes dominent-elles ?', 'Le RSI se lit de 0 à 100. Les lignes pointillées marquent 30 (survente) et 70 (surachat). Un passage au-dessus de 70 peut traduire un mouvement qui reste fort.'],
    macd: ['Le mouvement accélère-t-il ou ralentit-il ?', 'La ligne pleine est l’écart entre deux moyennes exponentielles (12 et 26 périodes). Les pointillés roses montrent la ligne de signal à 9 périodes. Observe les croisements et le passage de la ligne pleine autour de zéro.'],
    stoch: ['La clôture est-elle proche des plus hauts ou des plus bas récents ?', 'Le stochastique compare la clôture à la fourchette des 14 dernières bougies. Sous 20, elle est proche du bas de la fourchette. Au-dessus de 80, elle est proche du haut. Le plan B combine ce repère avec d’autres critères.']
  };

  const patternPaths = {
    form: { extra: [], reading: 'Le support monte et la résistance reste à plat. Le prix évolue encore à l’intérieur du triangle.' },
    break: { extra: [1.0840, 1.0850, 1.0846, 1.0852], reading: 'Le prix clôture à 1,0852, au-dessus de la résistance. On observe une cassure dans cet exemple. La suite du mouvement reste incertaine.' },
    false: { extra: [1.0840, 1.0850, 1.0839, 1.0833], reading: 'Le prix passe par 1,0850, puis revient sous la résistance et clôture à 1,0833. Le simple franchissement pendant la période ne suffit pas ici.' }
  };
  let timeframe = 'h1';
  let selectedHour = 0;
  let indicator = 'ma';
  let patternStage = 'form';

  function drawHero() {
    drawChart('pg-hero-chart', {
      count: heroCandles.length, candles: heroCandles, min: 1.077, max: 1.086,
      ticks: [1.078, 1.080, 1.082, 1.084, 1.086], labels: [[0, '21 h'], [5, '02 h'], [10, '07 h'], [14, '11 h']],
      format: formatPrice, hero: true
    });
  }

  function drawCandles() {
    const isH4 = timeframe === 'h4';
    const visible = isH4 ? [groupedCandle] : candles;
    drawChart('pg-candle-chart', {
      count: visible.length, candles: visible, selected: isH4 ? 0 : selectedHour,
      min: 1.081, max: 1.085, ticks: [1.081, 1.082, 1.083, 1.084, 1.085],
      labels: isH4 ? [[0, '08 h à 12 h']] : [[0, '08 h'], [1, '09 h'], [2, '10 h'], [3, '11 h']],
      format: formatPrice
    });
  }

  function drawIndicator() {
    const count = 54;
    const series = (values, color, dash) => ({ values: values.slice(-count), color, dash });
    const blue = '--ps-bb';
    const gold = '--pg-chart-gold';
    const red = '--pg-chart-down';

    if (indicator === 'ma' || indicator === 'bb') {
      const { mid, upper, lower } = pipStudioMath.calcBollinger(closes);
      const shownCandles = indicatorCandles.slice(-count);
      const lines = [series(mid, gold)];
      if (indicator === 'bb') lines.push(series(upper, blue, [5, 3]), series(lower, blue, [5, 3]));
      const values = lines.flatMap((line) => line.values).concat(shownCandles.flatMap((bar) => [bar.high, bar.low]));
      const min = Math.floor(Math.min(...values) * 1000) / 1000 - 0.0005;
      const max = Math.ceil(Math.max(...values) * 1000) / 1000 + 0.0005;
      drawChart('pg-indicator-chart', {
        count, candles: shownCandles, series: lines, min, max,
        ticks: [0, 1, 2, 3, 4].map((step) => min + step * (max - min) / 4), format: formatPrice
      });
      return;
    }

    if (indicator === 'macd') {
      const { macd, signal } = pipStudioMath.calcMACD(closes);
      const extent = Math.ceil(1000 * Math.max(...macd.slice(-count).map(Math.abs), ...signal.slice(-count).map(Math.abs))) / 1000;
      drawChart('pg-indicator-chart', {
        count, series: [series(macd, blue), series(signal, red, [5, 3])], min: -extent, max: extent,
        ticks: [-extent, -extent / 2, 0, extent / 2, extent], format: formatPrice
      });
      return;
    }

    const isRsi = indicator === 'rsi';
    const limits = isRsi ? [30, 70] : [20, 80];
    drawChart('pg-indicator-chart', {
      count, series: [series(isRsi ? pipStudioMath.calcRSI(closes) : stoch, blue)],
      min: 0, max: 100, ticks: [0, ...limits, 100], format: String,
      guides: limits.map((limit) => ({ from: [-0.5, limit], to: [count - 0.5, limit], color: gold }))
    });
  }

  function drawPattern() {
    const values = [1.0810, 1.0827, 1.0840, 1.0818, 1.0832, 1.0840, 1.0825, 1.0831, 1.0840, 1.0832, 1.0837]
      .concat(patternPaths[patternStage].extra);
    drawChart('pg-pattern-chart', {
      count: 15, min: 1.0805, max: 1.0856, ticks: [1.081, 1.082, 1.083, 1.084, 1.085],
      rightMargin: 83, format: formatPrice,
      series: [{ values, color: '--ps-bb', width: 2.4 }],
      guides: [
        { from: [1, 1.0840], to: [14.5, 1.0840], color: '--pg-chart-down', label: 'Résistance' },
        { from: [3, 1.0818], to: [10, 1.08345], color: '--pg-chart-up', label: 'Support' }
      ]
    });
  }

  function setPressed(selector, current) {
    document.querySelectorAll(selector).forEach((button) => {
      button.setAttribute('aria-pressed', String(button === current));
    });
  }

  function bindExerciseControls() {
    function watchSlider(id, update) {
      const input = get(id);
      const refresh = () => update(input, input.valueAsNumber);
      input.addEventListener('input', refresh);
      input.addEventListener('change', refresh);
      refresh();
      input.disabled = false;
    }

    watchSlider('pg-pips', (input, pips) => {
      const label = (pips > 0 ? '+' : '') + pips + (Math.abs(pips) === 1 ? ' pip' : ' pips');
      get('pg-pips-label').textContent = label;
      input.setAttribute('aria-valuetext', label);
      get('pg-quote').textContent = formatPrice((10840 + pips) / 10000);
      const message = pips > 0
        ? 'Il faut davantage de dollars pour obtenir un euro. L’euro s’apprécie face au dollar.'
        : 'Il faut moins de dollars pour obtenir un euro. L’euro se déprécie face au dollar.';
      get('pg-quote-text').textContent = pips === 0 ? 'La cotation reste au niveau de départ.' : message;
    });

    watchSlider('pg-stop', (input, stop) => {
      const pipValue = 200 / stop;
      get('pg-stop-label').textContent = stop + ' pips';
      input.setAttribute('aria-valuetext', stop + ' pips');
      get('pg-pip-value').textContent = money.format(pipValue) + ' $';
      get('pg-size').textContent = number.format(Math.floor(2_000_000 / stop)) + ' EUR';
      get('pg-ratio').textContent = number.format(200 / stop) + ' : 1';
      get('pg-risk-text').textContent = `200 $ ÷ ${stop} pips ≈ ${money.format(pipValue)} $ par pip. Sur EUR/USD, un pip vaut 0,0001 $ par euro exposé.`;
    });

    function updateCandleReading() {
      const isH4 = timeframe === 'h4';
      const { open, high, low, close } = isH4 ? groupedCandle : candles[selectedHour];
      get('pg-candle-values').querySelectorAll('dd').forEach((element, i) => {
        element.textContent = formatPrice([open, high, low, close][i]);
      });
      document.querySelector('.pg-hours').hidden = isH4;
      const subject = isH4 ? 'De 08 h à 12 h' : `À ${String(8 + selectedHour).padStart(2, '0')} h`;
      const direction = close >= open ? 'au-dessus de l’ouverture. La bougie est haussière.' : 'sous l’ouverture. La bougie est baissière.';
      get('pg-candle-text').textContent = `${subject}, la clôture est ${direction}`;
      drawCandles();
    }

    document.querySelectorAll('[data-timeframe], [data-hour]').forEach((button) => {
      button.addEventListener('click', () => {
        if ('timeframe' in button.dataset) {
          timeframe = button.dataset.timeframe;
          setPressed('[data-timeframe]', button);
        } else {
          selectedHour = Number(button.dataset.hour);
          setPressed('[data-hour]', button);
        }
        updateCandleReading();
      });
    });

    const reading = get('pg-indicator-reading');
    document.querySelectorAll('[data-read-indicator]').forEach((button) => {
      button.addEventListener('click', () => {
        indicator = button.dataset.readIndicator;
        setPressed('[data-read-indicator]', button);
        reading.querySelector('strong').textContent = indicators[indicator][0];
        reading.querySelector('p').textContent = indicators[indicator][1];
        drawIndicator();
      });
    });

    document.querySelectorAll('[data-pattern-stage]').forEach((button) => {
      button.addEventListener('click', () => {
        patternStage = button.dataset.patternStage;
        setPressed('[data-pattern-stage]', button);
        get('pg-pattern-reading').textContent = patternPaths[patternStage].reading;
        drawPattern();
      });
    });
  }

  function bindGlossary() {
    const fold = (value) => value.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').trim();
    const entries = [...document.querySelectorAll('.pg-glossary-grid details')];
    const search = get('pg-search');
    search.closest('.pg-search').hidden = false;
    search.addEventListener('input', () => {
      const query = fold(search.value);
      let count = 0;
      entries.forEach((entry) => {
        entry.hidden = !fold(entry.textContent).includes(query);
        if (!entry.hidden) count += 1;
      });
      get('pg-search-status').textContent = query ? `${count} terme${count > 1 ? 's' : ''} trouvé${count > 1 ? 's' : ''}.` : '';
    });
  }

  function init() {
    const guide = get('pg-guide');
    const hero = guide.querySelector('.pg-hero');
    const course = get('cours');
    const glossary = get('lexique');
    const workshops = get('ateliers');
    const tabs = [...document.querySelectorAll('.ps-tab')];
    const lessonLinks = [...document.querySelectorAll('[data-lesson]')];
    const lessonIds = lessonLinks.map((link) => link.dataset.lesson);
    const prev = get('pg-prev');
    const next = get('pg-next');
    const plots = {
      'pg-hero-chart': drawHero,
      'pg-candle-chart': drawCandles,
      'pg-indicator-chart': drawIndicator,
      'pg-pattern-chart': drawPattern
    };
    const redraw = () => Object.values(plots).forEach((draw) => draw());
    let saved = {};
    try {
      saved = JSON.parse(localStorage.getItem(storageKey) || '{}') || {};
    } catch { /* Reading the guide does not require storage. */ }
    const completed = new Set(Array.isArray(saved.completed) ? saved.completed.filter((id) => lessonIds.includes(id)) : []);
    let active = lessonIds.includes(saved.last) ? saved.last : lessonIds[0];
    let openingWorkshop = false;

    function save() {
      try {
        localStorage.setItem(storageKey, JSON.stringify({ last: active, completed: [...completed] }));
      } catch { /* Progress still works for the current page. */ }
    }

    function updateProgress() {
      get('pg-progress').value = completed.size;
      get('pg-progress-count').textContent = `${completed.size} / ${lessonIds.length} leçons validées`;
      get('pg-start').textContent = completed.size === lessonIds.length ? 'Revoir le parcours'
        : active === lessonIds[0] && completed.size === 0 ? 'Commencer le parcours' : 'Reprendre le parcours';
      lessonLinks.forEach((link, index) => {
        const done = completed.has(link.dataset.lesson);
        link.toggleAttribute('data-complete', done);
        link.querySelector('.pg-number').textContent = done ? '✓' : String(index + 1).padStart(2, '0');
        link.setAttribute('aria-label', link.lastElementChild.textContent + (done ? ', leçon validée' : ''));
      });
    }

    function focusSection(anchor, target) {
      target.focus({ preventScroll: true });
      anchor.scrollIntoView({ block: 'start' });
    }

    function showLesson(id) {
      active = id;
      lessonLinks.forEach((link) => {
        const selected = link.dataset.lesson === id;
        if (selected) link.setAttribute('aria-current', 'step');
        else link.removeAttribute('aria-current');
        get(link.dataset.lesson).hidden = !selected;
      });
      const index = lessonIds.indexOf(id);
      prev.hidden = index === 0;
      next.textContent = index === lessonIds.length - 1 ? 'Consulter le lexique' : 'Leçon suivante';
      updateProgress();
    }

    function route(shouldFocus) {
      const hash = location.hash.slice(1);
      const plan = hash === 'atelier-plans-b' ? 'plan-b' : hash === 'atelier-plans' ? 'plan-a' : null;
      const workshop = hash === 'ateliers' ? tabs.find((tab) => tab.getAttribute('aria-selected') === 'true') : tabs.find((tab) => hash === 'atelier-' + tab.id.slice(4)
        || (plan === 'plan-b' && tab.id === 'tab-plans'));
      const glossaryOpen = hash === 'lexique';
      const section = workshop ? '#ateliers' : glossaryOpen ? '#lexique' : '#cours';
      document.querySelectorAll('.pg-header-links a').forEach((link) => {
        if (link.hash === section) link.setAttribute('aria-current', 'page');
        else link.removeAttribute('aria-current');
      });
      guide.hidden = Boolean(workshop);
      workshops.hidden = !workshop;
      hero.hidden = glossaryOpen;
      course.hidden = glossaryOpen;
      glossary.hidden = !glossaryOpen;
      if (workshop) {
        openingWorkshop = true;
        workshop.click();
        if (plan) document.querySelector(`[data-plan-tab="${plan}"]`).click();
        openingWorkshop = false;
        if (shouldFocus) {
          const title = get(workshop.getAttribute('aria-controls')).querySelector('h2');
          title.tabIndex = -1;
          focusSection(workshops, title);
        }
        return;
      }

      const directLesson = lessonIds.includes(hash);
      showLesson(directLesson ? hash : active);
      requestAnimationFrame(redraw);
      if (directLesson) save();
      if (shouldFocus && glossaryOpen) {
        focusSection(glossary, get('pg-glossary-title'));
      } else if (shouldFocus && (directLesson || hash === 'cours')) {
        focusSection(course, get(active).querySelector('h3'));
        const current = lessonLinks.find((link) => link.dataset.lesson === active);
        const list = current.parentElement;
        if (list.scrollWidth > list.clientWidth) list.scrollLeft = current.offsetLeft - list.firstElementChild.offsetLeft;
      } else if (shouldFocus) {
        window.scrollTo(0, 0);
      }
    }

    function go(hash) {
      if (location.hash !== '#' + hash) history.pushState(null, '', '#' + hash);
      route(true);
    }

    function showFeedback(button, check) {
      const right = button.hasAttribute('data-correct');
      const feedback = check.querySelector('.pg-feedback');
      check.querySelectorAll('[data-feedback]').forEach((option) => {
        option.removeAttribute('data-result');
        option.setAttribute('aria-pressed', String(option === button));
      });
      if (!right) button.dataset.result = 'try';
      feedback.dataset.result = right ? 'ok' : 'try';
      feedback.textContent = button.dataset.feedback;
      if (right) {
        completed.add(check.closest('.pg-lesson').id);
        save();
        updateProgress();
      }
    }

    for (const check of document.querySelectorAll('[data-check]')) {
      const buttons = [...check.querySelectorAll('[data-feedback]')];
      for (const button of buttons) {
        button.setAttribute('aria-pressed', 'false');
        button.addEventListener('click', () => showFeedback(button, check));
      }
      if (completed.has(check.closest('.pg-lesson').id)) showFeedback(buttons.find((button) => button.hasAttribute('data-correct')), check);
    }

    get('pg-glossary-title').tabIndex = -1;
    document.querySelector('.pg-lesson-nav').hidden = false;
    document.querySelectorAll('[data-continue], [data-glossary], [data-lesson], [data-workshop]').forEach((link) => {
      link.addEventListener('click', (event) => {
        if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        go(link.hash.slice(1));
      });
    });
    tabs.forEach((tab) => tab.addEventListener('click', () => {
      if (!openingWorkshop && !workshops.hidden) {
        const panel = tab.id.slice(4);
        const suffix = panel === 'plans' && !get('plan-b-pane').hidden ? '-b' : '';
        history.replaceState(null, '', '#atelier-' + panel + suffix);
      }
    }));
    document.querySelectorAll('[data-plan-tab]').forEach((button) => button.addEventListener('click', () => {
      if (!openingWorkshop) {
        history.replaceState(null, '', button.dataset.planTab === 'plan-b' ? '#atelier-plans-b' : '#atelier-plans');
      }
    }));
    prev.addEventListener('click', () => go(lessonIds[lessonIds.indexOf(active) - 1]));
    next.addEventListener('click', () => go(lessonIds[lessonIds.indexOf(active) + 1] || 'lexique'));
    document.querySelector('.pg-skip').addEventListener('click', (event) => {
      event.preventDefault();
      const section = !workshops.hidden ? workshops : glossary.hidden ? course : glossary;
      focusSection(section, get('contenu'));
    });
    window.addEventListener('popstate', () => route(true));

    bindExerciseControls();
    bindGlossary();
    get('pg-loading-note').hidden = true;
    route(Boolean(location.hash));
    if (typeof ResizeObserver === 'function') {
      const observer = new ResizeObserver((entries) => {
        for (const entry of entries) plots[entry.target.querySelector('canvas').id]();
      });
      Object.keys(plots).forEach((id) => observer.observe(get(id).parentElement));
    } else {
      window.addEventListener('resize', redraw);
    }
    get('theme-toggle').addEventListener('click', redraw);
  }

  if (document.readyState !== 'complete') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
