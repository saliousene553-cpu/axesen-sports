/* AXESEN Agent — application des agents terrain (A-00 à A-06), fidèle aux maquettes.
   Mode clair par défaut, thème Nuit de stade en option. Données sur le téléphone uniquement. */
(() => {
'use strict';
const KEY = 'axesen-agent-v1', PLAYER_KEY = 'axesen-state-v2', PIN = '2580';
const base = () => ({ dark: false, logged: false, done: {}, queue: [] });
let S; try { S = Object.assign(base(), JSON.parse(localStorage.getItem(KEY)) || {}); } catch(e){ S = base(); }
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch(e){} };
let D = { pin: '', id: 'AXS-DKR-0194', scores: [0,0,0,0], vids: [false,false], t0: 0, mission: null };

// Joueurs du jour (démo). Le premier est relié au passeport créé sur ce téléphone, s’il existe.
function players(){
  let me = null; try { me = JSON.parse(localStorage.getItem(PLAYER_KEY))?.player; } catch(e){}
  const list = [
    { id: 'AXS-DKR-0194', ini: 'MD', nom: 'Moussa Diallo', poste: 'AG', heure: '15:30', lieu: 'Terrain Pikine', paye: true, mineur: true },
    { id: 'AXS-DKR-0207', ini: 'AB', nom: 'Abdou Ba', poste: 'MIL', heure: '16:00', lieu: 'Guédiawaye', paye: true, mineur: false },
    { id: 'AXS-DKR-0213', ini: 'IF', nom: 'Ibrahima Fall', poste: 'DEF', heure: '16:30', lieu: 'Pikine', paye: true, mineur: false },
    { id: 'AXS-DKR-0221', ini: 'SN', nom: 'Saliou Ndiaye', poste: 'ATT', heure: '17:00', lieu: 'Guédiawaye', paye: false, mineur: true }
  ];
  if (me && me.id) { list[0].id = me.id; if (me.prenom) { list[0].nom = (me.prenom + ' ' + me.nom).trim(); list[0].ini = ((me.prenom[0]||'') + (me.nom[0]||'')).toUpperCase() || 'MD'; } }
  return list;
}
const find = id => players().find(p => p.id.toUpperCase() === String(id).trim().toUpperCase());

const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const go = h => { location.hash = h; };
function toast(m){ const t = $('#toast'); t.textContent = m; t.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove('on'), 2600); }

const I = {
  back:'<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 12H5M11 18l-6-6 6-6"/></svg>',
  sound:'<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 5 6 9H2v6h4l5 4V5z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"/></svg>',
  del:'<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 5H9l-6 7 6 7h12z"/><path d="m17 9-6 6M11 9l6 6"/></svg>',
  stadium:'<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="7" width="18" height="12" rx="2"/><path d="M12 7v12M3 13h18M8 3v4M16 3v4"/></svg>',
  sun:'<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>',
  gps:'<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="3"/><circle cx="12" cy="12" r="8"/><path d="M12 1v3M12 20v3M1 12h3M20 12h3"/></svg>',
  badge:'<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2l2.4 2.1 3.2-.3.9 3.1 2.8 1.6-1.2 3 1.2 3-2.8 1.6-.9 3.1-3.2-.3L12 22l-2.4-2.1-3.2.3-.9-3.1-2.8-1.6 1.2-3-1.2-3 2.8-1.6.9-3.1 3.2.3z"/><path d="m8.5 12 2.5 2.5 4.5-5"/></svg>',
  play:'<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M7 5v14l12-7z"/></svg>',
  qr:'<svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><path d="M14 14h3v3M21 14v.01M17 21h4v-4M14 21v-3"/></svg>',
  search:'<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="m21 21-5-5"/></svg>',
  list:'<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4V2h6v2M9 10h6M9 14h6M9 18h3"/></svg>',
  map:'<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 4 3 6v14l6-2 6 2 6-2V4l-6 2z"/><path d="M9 4v14M15 6v14"/></svg>',
  team:'<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="7" r="3"/><circle cx="5" cy="9" r="2.2"/><circle cx="19" cy="9" r="2.2"/><path d="M6 20c0-3.3 2.7-6 6-6s6 2.7 6 6M1.5 18c.3-2.2 1.7-3.6 3.5-3.6M22.5 18c-.3-2.2-1.7-3.6-3.5-3.6"/></svg>',
  shield:'<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>',
  shieldf:'<svg width="26" height="26" viewBox="0 0 24 24" fill="currentColor"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>',
  clock:'<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
  check:'<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10" stroke-width="2"/><path d="m8 12 3 3 5-6"/></svg>',
  ban:'<svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="m5.6 5.6 12.8 12.8"/></svg>',
  user:'<svg width="56" height="56" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 3.6-7 8-7s8 3 8 7"/></svg>',
  video:'<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="6" width="14" height="12" rx="2"/><path d="m16 10 6-3v10l-6-3"/></svg>',
  grid:'<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="4" y="4" width="16" height="16" rx="2"/><path d="M4 9.3h16M4 14.7h16M9.3 4v16M14.7 4v16"/></svg>',
  ball:'<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="m12 7 4 3-1.5 4.5h-5L8 10z"/></svg>',
  upload:'<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 16V4M7 9l5-5 5 5M4 20h16"/></svg>',
  wa:'<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 4h16v12H8l-4 4z"/></svg>'
};

const wolof = () => `<button class="pill v" data-wolof>${I.sound} Écouter en wolof</button>`;
const back = h => `<button class="back" aria-label="Retour" data-go="${h}">${I.back}</button>`;
const offline = () => navigator.onLine ? '' : '<div class="offline">Réseau faible : les envois partiront automatiquement.</div>';
const shell = (inner, bg = 'cone') => `<section class="screen enter"><div class="bgimg soft" style="background-image:url(bg-${bg}.jpg)"></div><div class="wash"></div><div class="content">${offline()}${inner}</div></section>`;
const keypad = () => `<div class="keypad">${[1,2,3,4,5,6,7,8,9].map(n=>`<button class="key" data-k="${n}">${n}</button>`).join('')}<span></span><button class="key" data-k="0">0</button><button class="key del" data-k="del" aria-label="Effacer">${I.del}</button></div>`;
function boxes(v){ return `<div class="boxes" style="margin-top:0">${[0,1,2,3].map(i=>{ const cur = i === Math.min(v.length,3) && !(v.length===4 && i!==3); const ch = v[i]; let inner = ch === undefined ? (cur ? '' : '<span class="dash"></span>') : (i === v.length-1 ? esc(ch) : '<span class="dot"></span>'); return `<div class="box ${cur?'cur':''} ${ch!==undefined?'filled':''}">${inner}</div>`; }).join('')}</div>`; }
const modeBtn = () => `<button class="mode" id="mode">${S.dark ? I.stadium + ' NUIT DE STADE' : I.sun + ' MODE CLAIR'}</button>`;
const nav = on => `<nav class="agentbar">${[['missions','Missions',I.list],['carte','Carte',I.map],['equipe','Équipe',I.team]].map(([k,l,i])=>`<a href="#/${k}" class="${on===k?'on':''}">${i}${l}</a>`).join('')}</nav>`;
const pending = () => S.queue.filter(q => !q.sent).length;
const cur = () => D.mission || players()[0];

const V = {
  // A-00 Connexion agent
  '': () => shell(`
    <div class="bar"><span class="brand">AXESEN AGENT</span>${wolof()}</div>
    <div style="height:7vh"></div>
    <div>${modeBtn()}</div>
    <h1 class="caps" style="margin-top:12px">Connexion agent<br>terrain</h1>
    <p class="sub">Entre ton code PIN à 4 chiffres pour ouvrir ta session.</p>
    <div class="panel" style="margin-top:18px"><div class="ph"><span>CODE PIN AGENT</span><span>4 CHIFFRES</span></div>${boxes(D.pin)}</div>
    <p class="sub" style="font-size:13px;margin-top:8px">Démo : PIN agent <b>${PIN}</b>.</p>
    <div class="spacer" style="min-height:20px"></div>
    <button class="cta" id="login" ${D.pin.length===4?'':'disabled'}>Ouvrir ma session</button>
    ${keypad()}`),

  // A-01 Missions du jour
  'missions': () => { const ps = players(), first = ps[0], n = pending();
    return shell(`
    <div class="bar" style="align-items:flex-start"><span class="eyebrow" style="line-height:1.25">Session<br>terrain</span><button class="status-pill" data-go="#/envois">${I.gps} ${navigator.onLine?'En ligne':'Hors réseau'} · GPS actif · ${n} en attente</button></div>
    <h1 class="caps soft" style="margin-top:8px">Pikine /<br>Guédiawaye</h1>
    <div style="display:flex;justify-content:space-between;align-items:center;margin-top:20px"><b style="letter-spacing:.04em;font-size:15px">RDV DU JOUR (${ps.length})</b><button class="textlink" style="width:auto;padding:0;text-decoration:underline;color:var(--green)" data-toast="Tous les RDV de la semaine : à venir.">Voir tout</button></div>
    <div class="hot" style="margin-top:10px">
      <div style="display:flex;justify-content:space-between;align-items:center"><span class="time">${first.heure}</span><span class="paid">${S.done[first.id] ? I.check + ' Évalué' : I.check + ' Certification · payée'}</span></div>
      <div style="display:flex;gap:12px;align-items:center;margin-top:10px"><span class="mission av" style="border:0;padding:0;width:42px;background:#1C2437;color:#fff;cursor:default;display:grid">${esc(first.ini)}</span><div><b style="font-size:18px">${esc(first.nom)}</b><small style="display:block">${esc(first.lieu)}</small></div></div>
      <button class="ghost" style="margin-top:14px;display:flex;align-items:center;justify-content:center;gap:10px" data-start="${esc(first.id)}">${I.play} ${S.done[first.id] ? 'Réévaluer' : 'Démarrer'}</button>
    </div>
    <div style="display:flex;flex-direction:column;gap:8px;margin-top:8px">${ps.slice(1).map(p => `<button class="mission" data-start="${esc(p.id)}"><span class="av">${esc(p.ini)}</span><span><b>${esc(p.nom)}</b><small>${p.heure} • ${esc(p.lieu)}</small></span><span class="paid ${S.done[p.id]?'done':p.paye?'':'no'}">${S.done[p.id] ? 'Évalué' : p.paye ? I.check + ' Payée' : 'Non payée'}</span></button>`).join('')}</div>
    <div class="spacer" style="min-height:24px"></div>
    <button class="cta" data-go="#/scanner">${I.qr.replace('width="30" height="30"','width="22" height="22"')} Scanner un joueur</button>
    ${nav('missions')}`); },

  'carte': () => shell(`<div class="bar"><span class="brand">AXESEN AGENT</span>${modeBtn()}</div><h1 class="caps soft" style="margin-top:20px">Carte des terrains</h1><p class="sub">Pikine, Guédiawaye : itinéraires vers les RDV du jour. Disponible dans une prochaine version.</p><div class="spacer"></div>${nav('carte')}`),
  'equipe': () => shell(`<div class="bar"><span class="brand">AXESEN AGENT</span>${modeBtn()}</div><h1 class="caps soft" style="margin-top:20px">Mon équipe</h1><p class="sub">Agents de la zone et superviseur. Disponible dans une prochaine version.</p><div class="card" style="margin-top:16px"><button class="ghost" id="logout">Fermer ma session</button></div><div class="spacer"></div>${nav('equipe')}`),

  // A-01b Scanner
  'scanner': () => shell(`
    <div class="bar">${back('#/missions')}<span class="eyebrow">Contrôle terrain • KYC</span></div>
    <div style="height:3vh"></div>
    <p class="eyebrow">Étape 1 • Scanner</p>
    <h1 class="caps" style="margin-top:6px">Scanner un<br>joueur</h1>
    <p class="sub">Vérifie l’identité et le paiement de la certification avant d’ouvrir l’évaluation.</p>
    <div class="qr" style="margin-top:16px" id="qr"><i></i><i></i><i></i><i></i>${I.qr}<span>Place le QR joueur dans le cadre</span></div>
    <div class="panel" style="margin-top:12px"><div class="ph" style="margin-bottom:8px"><span style="color:var(--volt)">SAISIE MANUELLE EN SECOURS</span><span></span></div>
      <label style="display:flex;justify-content:space-between;align-items:center;font-weight:700">Identifiant<input class="idinput" id="pid" value="${esc(D.id)}" autocapitalize="characters" aria-label="Identifiant joueur"></label></div>
    <p class="sub" style="font-size:13px;margin-top:8px">Démo : AXS-DKR-0221 = paiement non confirmé.</p>
    <div class="spacer" style="min-height:16px"></div>
    <button class="cta" id="verify">${I.search} Vérifier le dossier</button>`),

  // A-01c Identité confirmée
  'identite': () => { const p = cur(); return shell(`
    <div class="bar">${back('#/scanner')}<span class="pill" style="min-height:40px">${esc(p.id)}</span></div>
    <div style="height:10vh"></div>
    <span class="okp" style="display:inline-flex;align-self:flex-start;align-items:center;gap:8px;border-radius:999px;padding:6px 14px;background:var(--green);color:#0A0E14;font-weight:700;font-size:13px">${I.check} KYC VALIDÉ • CERTIFICATION PAYÉE</span>
    <h1 class="caps" style="margin-top:12px">Identité<br>confirmée</h1>
    <div class="verdict ok" style="margin-top:20px"><div class="photo-ring">${I.user}</div><b style="font-size:17px">Comparaison photo & pièce<br>enregistrées</b><span class="sub" style="margin:0">${esc(p.nom)} • ${esc(p.id)}</span></div>
    <div class="spacer" style="min-height:24px"></div>
    <button class="cta" id="openFiche">Ouvrir la fiche joueur</button>`); },

  // A-01d Paiement non confirmé
  'bloque': () => { const p = cur(); return shell(`
    <div class="bar">${back('#/scanner')}<span class="pill" style="min-height:40px">${esc(p.id)}</span></div>
    <div style="height:10vh"></div>
    <p class="eyebrow" style="color:var(--red)">Contrôle paiement</p>
    <h1 class="caps" style="margin-top:6px">Certification<br>bloquée</h1>
    <div class="verdict no" style="margin-top:20px"><div style="display:flex;align-items:center;gap:10px;color:var(--red);font-weight:700;letter-spacing:.04em">${I.ban} ACCÈS REFUSÉ</div><b style="color:var(--red);font-size:17px">Paiement de la certification non confirmé : certification impossible</b><p class="sub" style="margin:0">Aucun contournement possible sur le terrain. Le joueur doit finaliser son paiement avant le rendez-vous.</p></div>
    <div class="spacer" style="min-height:24px"></div>
    <button class="ghost" data-go="#/missions">Retour aux missions</button>`); },

  // A-05 Double accord (mineur)
  'accord': () => shell(`
    <div class="bar">${back('#/identite')}${wolof()}</div>
    <div style="height:3vh"></div>
    <p class="eyebrow">${I.shield} Joueur mineur • Garde-fou</p>
    <h1 class="caps soft" style="margin-top:6px">Double accord</h1>
    <p class="sub">La certification d’un joueur mineur exige la présence et la validation du parent ou tuteur légal.</p>
    <div class="hot" style="margin-top:22px"><div style="display:flex;justify-content:space-between;align-items:center;gap:10px"><b style="font-size:18px;font-family:Sora">Accord agent<br>AXESEN</b><span class="paid" style="background:#1C2437">${I.check} Confirmé</span></div><small style="display:block;margin-top:8px">Agent terrain présent</small></div>
    <div class="card" style="margin-top:12px"><div style="display:flex;justify-content:space-between;align-items:center;gap:10px"><b style="font-size:18px;font-family:Sora">Accord parent (vérifié 2/3)</b>${D.parentOk ? `<span class="paid">${I.check} Confirmé</span>` : `<button class="paid" style="background:var(--gold);color:#0A0E14;border:0;cursor:pointer" id="parentOk">${I.clock} Requis</button>`}</div><p class="sub" style="margin-top:6px">Pièce vérifiée sur place : niveau 3, renforcé</p></div>
    <div class="card" style="margin-top:12px;display:flex;gap:12px"><span style="color:var(--text)">${I.shieldf}</span><div><b style="font-family:Sora;font-size:17px">Protection garantie</b><p class="sub" style="margin-top:4px">Aucun visage identifiable publié. Révocation parentale possible à tout moment.</p></div></div>
    <p class="sub" style="font-size:13px;margin-top:8px">Touche « Requis » quand le parent a présenté sa pièce.</p>
    <div class="spacer" style="min-height:20px"></div>
    <button class="cta" id="double" ${D.parentOk?'':'disabled'}>Valider le double accord</button>`),

  // A-02 / A-03 Évaluation
  'eval12': () => evalScreen(0),
  'eval34': () => evalScreen(2),

  // A-02b / A-04 Captation vidéo
  'video12': () => camScreen(0),
  'video34': () => camScreen(1),

  // A-04b Validation des séquences
  'videos': () => { const p = cur(); return shell(`
    <div class="bar">${back('#/eval34')}<span class="eyebrow">Preuves vidéo • 2 / 2</span></div>
    <div style="height:10vh"></div>
    <p class="eyebrow">${esc(p.nom.toUpperCase())} • CERTIFICATION</p>
    <h1 class="caps" style="margin-top:6px">Vérifier les 2<br>vidéos</h1>
    <p class="sub">Chaque évaluation dispose de sa preuve vidéo compressée sans visage.</p>
    <div style="display:flex;flex-direction:column;gap:10px;margin-top:18px">
      ${[['CRITÈRES 1 & 2','Technique & vitesse',0],['CRITÈRES 3 & 4','Endurance & régularité',1]].map(([a,b,i])=>`<div class="vrow"><div class="th"><span>00:${D.durs?.[i]||'15'}</span></div><div style="flex:1"><div style="display:flex;justify-content:space-between"><b>${a}</b><span style="color:var(--green);font-weight:700;font-size:13px">${D.vids[i]?'Prêt':'Manquante'}</span></div><span style="font-weight:500">${b}</span><small>720p · Plan large dos</small></div></div>`).join('')}
    </div>
    <div class="spacer" style="min-height:24px"></div>
    <button class="cta" id="sendAll">${I.upload} Valider les 2 vidéos</button>`); },

  // A-06 Envois en réseau faible
  'envois': () => { const n = pending(); return shell(`
    <div class="bar">${back('#/missions')}<span class="eyebrow">Envois</span></div>
    <div style="height:6vh"></div>
    <p class="eyebrow" style="color:var(--gold)">${I.wa} Réseau faible • Reprise auto</p>
    <div style="display:flex;align-items:baseline;gap:12px;margin-top:6px"><span class="big2">${n}</span><span style="font-size:18px">élément${n>1?'s':''} en attente</span></div>
    <div style="display:flex;flex-direction:column;gap:10px;margin-top:22px">
      ${S.queue.length ? S.queue.slice().reverse().map(q => `<div class="queue"><div><b>${esc(q.label)}</b><small>${esc(q.sub)}</small></div><span class="infile ${q.sent?'sent':''}">${q.sent?'Envoyé':'En file'}</span></div>`).join('') : '<p class="sub">Rien en attente. Tout est envoyé.</p>'}
    </div>
    ${S.queue.some(q=>q.sent) ? `<div class="card" style="margin-top:12px;display:flex;gap:10px;align-items:center;color:var(--green)">${I.check}<b>Notification WhatsApp envoyée</b></div>` : ''}
    <div class="spacer" style="min-height:24px"></div>
    <button class="cta" id="retry" ${n?'':'disabled'}>Relancer l’envoi</button>`); }
};

function evalScreen(start){
  const p = cur(), names = ['1. Technique & contrôle','2. Vitesse & explosivité','3. Endurance terrain','4. Régularité vidéo'];
  const curIdx = [start, start+1].find(i => !D.scores[i]);
  const doneCount = D.scores.filter(Boolean).length;
  return shell(`
    <div class="bar">${back(start ? '#/video34' : '#/video12')}<span style="font-weight:700">${esc(p.nom)} • ${esc(p.poste)}</span></div>
    <div class="segs">${[0,1,2,3].map(i=>`<i class="${D.scores[i]?'on':''}"></i>`).join('')}</div>
    <div style="display:flex;justify-content:space-between;align-items:flex-end;margin-top:10px"><div><p class="eyebrow" style="color:var(--text)">Évaluation • ≤ 30 s <span id="tm" style="color:var(--volt);margin-left:6px"></span></p><h1 class="caps" style="font-size:28px;margin-top:4px">Critères ${start+1} et ${start+2}</h1></div><span class="big2" style="font-size:44px;color:var(--green)">${Math.max(doneCount,start+1)}/4</span></div>
    <div style="display:flex;flex-direction:column;gap:12px;margin-top:22px">
      ${[start,start+1].map(i=>`<section class="critcard ${i===curIdx?'cur':''}"><div class="ch">${names[i]}<span>${D.scores[i]||'–'} / 5</span></div><div class="scale" role="radiogroup" aria-label="${names[i]}">${[1,2,3,4,5].map(n=>`<button role="radio" aria-checked="${D.scores[i]===n}" class="${D.scores[i]===n?'sel':''}" data-s="${i}:${n}">${n}</button>`).join('')}</div></section>`).join('')}
    </div>
    <div class="spacer" style="min-height:24px"></div>
    <button class="cta" id="film" ${D.scores[start]&&D.scores[start+1]?'':'disabled'}>${start ? I.upload + ' Vérifier les 2 vidéos' : I.video + ' Filmer critères 3 & 4 (30–60 s)'}</button>`);
}
function camScreen(k){
  const t = [['1/2','Technique &<br>vitesse','1 et 2','FILMER CRITÈRES 1 & 2'],['2/2','Endurance &<br>régularité','3 et 4','FILMER CRITÈRES 3 & 4']][k];
  return `<section class="cam enter"><img src="bg-sprint.jpg" alt=""><div class="dim"></div>
    <div class="hud">${back(k ? '#/eval12' : '#/missions')}<span class="rectime"><small>REC</small>00:15</span><span class="pill" style="min-height:40px;padding:0 12px">720p</span></div>
    <div class="info"><p class="eyebrow">${t[0]} • Captation vidéo</p><h2>${t[1]}</h2><p style="font-size:15px;line-height:1.45;color:#D9DEE6">Filme d’abord l’exercice, tu noteras juste après en revoyant la séquence. Plan large de dos, aucun visage.</p></div>
    <div class="tools"><span>${I.grid}</span><span>${I.ball}</span></div>
    <div class="shoot"><label class="btnrec" aria-label="${t[3]}"><input type="file" accept="video/*" capture="environment" hidden id="rec"></label>${t[3]}<button class="textlink" style="color:#fff;padding:0;font-size:13px" id="skip">Passer (démo sans caméra)</button></div></section>`;
}

let last = null, tId;
function render(){
  clearInterval(tId);
  document.body.classList.toggle('light', !S.dark); document.documentElement.style.background = S.dark ? '#0C1218' : '#F7F8FA';
  document.querySelector('meta[name=theme-color]').content = S.dark ? '#0C1218' : '#F7F8FA';
  let r = location.hash.replace(/^#\/?/, '');
  if (!S.logged && r) { go('#/'); return; }
  if (S.logged && !r) r = 'missions';
  let html = (V[r] || V[''])();
  if (r === last) html = html.replace(/(screen|cam) enter/, '$1'); else window.scrollTo(0,0);
  last = r; $('#app').innerHTML = html; bind(r);
}

function startMission(id){
  const p = find(id); if (!p) return toast('Identifiant inconnu.');
  D.mission = p; D.id = p.id; D.scores = [0,0,0,0]; D.vids = [false,false]; D.parentOk = false; D.t0 = 0;
  go(p.paye ? '#/identite' : '#/bloque');
}

function finish(){
  const p = cur(), moyenne = D.scores.reduce((a,b)=>a+b,0)/4;
  const items = [{ label: 'Évaluation ' + p.nom, sub: 'Critères 1–4 • ' + (navigator.onLine ? 'Envoyé' : 'En attente d’envoi'), sent: navigator.onLine },
                 { label: 'Vidéos terrain 720p (30–60 s)', sub: p.id + ' • ' + (navigator.onLine ? 'Envoyé' : 'En attente d’envoi'), sent: navigator.onLine }];
  S.queue.push(...items); S.done[p.id] = true; save();
  // Relie l’évaluation au passeport du joueur créé sur ce téléphone (démo).
  try { const ps = JSON.parse(localStorage.getItem(PLAYER_KEY)); if (ps && ps.player && ps.player.id === p.id) { ps.evaluation = { scores: D.scores.slice(), moyenne, date: new Date().toISOString() }; if (p.mineur && ps.parent) ps.parent.level = 3; localStorage.setItem(PLAYER_KEY, JSON.stringify(ps)); } } catch(e){}
  toast(navigator.onLine ? 'Évaluation et vidéos envoyées. Le joueur reçoit son niveau.' : 'Réseau faible : envoi en file, reprise automatique.');
  go(navigator.onLine ? '#/missions' : '#/envois');
}

function bind(r){
  $$('[data-go]').forEach(b => b.onclick = () => go(b.dataset.go));
  $$('[data-toast]').forEach(b => b.onclick = () => toast(b.dataset.toast));
  $$('[data-wolof]').forEach(b => b.onclick = () => toast('Audio en wolof : enregistrements à intégrer.'));
  $$('[data-start]').forEach(b => b.onclick = () => startMission(b.dataset.start));
  const m = $('#mode'); if (m) m.onclick = () => { S.dark = !S.dark; save(); render(); };
  $$('[data-k]').forEach(b => b.onclick = () => { const k = b.dataset.k; D.pin = k === 'del' ? D.pin.slice(0,-1) : (D.pin.length < 4 ? D.pin + k : D.pin); render(); });

  if (r === '') $('#login').onclick = () => { if (D.pin === PIN) { S.logged = true; save(); D.pin = ''; go('#/missions'); } else { D.pin = ''; render(); toast('PIN incorrect. Démo : ' + PIN + '.'); } };
  if (r === 'equipe') $('#logout').onclick = () => { S.logged = false; save(); go('#/'); };
  if (r === 'scanner') {
    $('#verify').onclick = () => startMission($('#pid').value);
    $('#qr').onclick = async () => {
      if (!navigator.mediaDevices?.getUserMedia) return toast('Caméra indisponible : utilise la saisie manuelle.');
      try { const st = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } }); const v = document.createElement('video'); v.srcObject = st; v.playsInline = true; v.muted = true; v.play(); $('#qr').prepend(v); toast('Lecture QR : à brancher au serveur. Utilise la saisie manuelle.'); setTimeout(() => st.getTracks().forEach(t => t.stop()), 6000); } catch(e){ toast('Accès caméra refusé.'); }
    };
  }
  if (r === 'identite') $('#openFiche').onclick = () => { D.t0 = 0; go(cur().mineur ? '#/accord' : '#/video12'); };
  if (r === 'accord') { const po = $('#parentOk'); if (po) po.onclick = () => { D.parentOk = true; render(); }; $('#double').onclick = () => go('#/video12'); }
  if (r === 'eval12' || r === 'eval34') {
    if (!D.t0) D.t0 = Date.now();
    const tm = $('#tm'); const tick = () => { const s = Math.round((Date.now()-D.t0)/1000); tm.textContent = s + ' s'; tm.style.color = s > 30 ? 'var(--red)' : ''; }; tick(); tId = setInterval(tick, 1000);
    $$('[data-s]').forEach(b => b.onclick = () => { const [i,n] = b.dataset.s.split(':').map(Number); D.scores[i] = n; if (navigator.vibrate) navigator.vibrate(10); render(); });
    $('#film').onclick = () => go(r === 'eval12' ? '#/video34' : '#/videos');
  }
  if (r === 'video12' || r === 'video34') {
    const k = r === 'video12' ? 0 : 1, nextR = k ? '#/eval34' : '#/eval12';
    const done = d => { D.vids[k] = true; D.durs = D.durs || []; D.durs[k] = String(Math.min(Math.max(d||15,1),59)).padStart(2,'0'); toast('Séquence ' + (k+1) + '/2 enregistrée (720p).'); go(nextR); };
    const rec = $('#rec'); rec.onchange = () => { const f = rec.files[0]; if (!f) return; const v = document.createElement('video'); v.preload = 'metadata'; v.src = URL.createObjectURL(f); v.onloadedmetadata = () => done(Math.round(v.duration)); v.onerror = () => done(15); };
    $('#skip').onclick = () => done(15);
  }
  if (r === 'videos') $('#sendAll').onclick = () => { if (!D.vids[0] || !D.vids[1]) return toast('Il manque une séquence vidéo.'); finish(); };
  if (r === 'envois') $('#retry').onclick = () => { if (!navigator.onLine) return toast('Toujours hors réseau : nouvel essai automatique.'); S.queue.forEach(q => { q.sent = true; q.sub = q.sub.replace('En attente d’envoi','Envoyé'); }); save(); render(); toast('Tout est envoyé.'); };
}

window.addEventListener('online', () => { if (S.queue.some(q => !q.sent)) { S.queue.forEach(q => { q.sent = true; q.sub = q.sub.replace('En attente d’envoi','Envoyé'); }); save(); toast('Réseau retrouvé : envois terminés.'); } render(); });
window.addEventListener('offline', render);
window.addEventListener('hashchange', render);
render();
if ('serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register('sw.js').catch(() => {});
})();
