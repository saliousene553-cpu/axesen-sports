/* AXESEN Sports — PWA. Lot 1 : espace joueur (J-01 à J-09b), fidèle aux maquettes Figma.
   Données gardées sur le téléphone uniquement (localStorage). */
(() => {
'use strict';

// ---------- État ----------
const KEY = 'axesen-state-v2';
const DEMO_OTP = '4821';
const base = () => ({
  player: null,            // {phone, channel, pin, poste, naissance, prenom, nom, id}
  parent: { level: 0 },    // 0 aucun, 1 déclaré, 2 vérifié, 3 renforcé
  videos: [],
  identity: { doc: false, selfie: false, sent: false },
  evaluation: null,
  settings: { sun: false }
});
let S = load();
function load(){ try { return Object.assign(base(), JSON.parse(localStorage.getItem(KEY)) || {}); } catch(e){ return base(); } }
function save(){ try { localStorage.setItem(KEY, JSON.stringify({...S, videos: S.videos.map(v => ({dur: v.dur}))})); } catch(e){} }
let D = { channel: 'whatsapp', phone: '', otp: '', pin: '', login: '', reset: '' }; // saisie en cours

// ---------- Utilitaires ----------
const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const go = h => { location.hash = h; };
function toast(m){ const t = $('#toast'); t.textContent = m; t.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove('on'), 2600); }
const fmtPhone = d => d.replace(/^(\d{0,2})(\d{0,3})(\d{0,2})(\d{0,2}).*/, (_, a, b, c, e) => [a,b,c,e].filter(Boolean).join(' '));
function parseDate(s){ const m = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(s||''); if(!m) return null; const d = new Date(+m[3], +m[2]-1, +m[1]); return d.getDate() == +m[1] ? d : null; }
function age(s){ const b = parseDate(s); if(!b) return null; const n = new Date(); let a = n.getFullYear()-b.getFullYear(); if (n < new Date(n.getFullYear(), b.getMonth(), b.getDate())) a--; return a; }
const minor = () => S.player && age(S.player.naissance) < 18;

// ---------- Icônes (traits fins, style des maquettes) ----------
const I = {
  back:'<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 12H5M11 18l-6-6 6-6"/></svg>',
  sound:'<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 5 6 9H2v6h4l5 4V5z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"/></svg>',
  playc:'<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="m10 8 6 4-6 4z"/></svg>',
  userplus:'<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="8" r="4"/><path d="M2 21c0-3.3 3.1-6 7-6s7 2.7 7 6M19 8v6M16 11h6"/></svg>',
  playsq:'<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="16" rx="2"/><path d="m10 9 5 3-5 3z" fill="currentColor"/></svg>',
  wa:'<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 4h16v12H8l-4 4z"/><path d="M8 8h8M8 12h5"/></svg>',
  sms:'<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 4h16v12H8l-4 4z"/><path d="M9 10h.01M12 10h.01M15 10h.01"/></svg>',
  del:'<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 5H9l-6 7 6 7h12z"/><path d="m17 9-6 6M11 9l6 6"/></svg>',
  cal:'<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/></svg>',
  shield:'<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>',
  chev:'<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="m9 6 6 6-6 6"/></svg>',
  clock:'<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
  check:'<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="m5 12 5 5L20 7"/></svg>',
  verified:'<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2l2.4 2.1 3.2-.3.9 3.1 2.8 1.6-1.2 3 1.2 3-2.8 1.6-.9 3.1-3.2-.3L12 22l-2.4-2.1-3.2.3-.9-3.1-2.8-1.6 1.2-3-1.2-3 2.8-1.6.9-3.1 3.2.3z"/><path d="m8.5 12 2.5 2.5 4.5-5"/></svg>',
  plusc:'<svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="10"/><path d="M12 8v8M8 12h8"/></svg>',
  idcard:'<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="9" cy="11" r="2"/><path d="M6 16c.6-1.3 1.7-2 3-2s2.4.7 3 2M15 10h3M15 14h2"/></svg>',
  vitrine:'<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="m10 8 6 4-6 4z"/></svg>',
  msg:'<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a8.5 8.5 0 0 1-12.4 7.6L3 21l1.4-5.6A8.5 8.5 0 1 1 21 12z"/></svg>',
  sparkle:'<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10 3l1.8 4.7L16.5 9.5l-4.7 1.8L10 16l-1.8-4.7L3.5 9.5l4.7-1.8zM18 14l.9 2.1L21 17l-2.1.9L18 20l-.9-2.1L15 17l2.1-.9z"/></svg>',
  camera:'<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h3l2-3h6l2 3h3v13H4z"/><circle cx="12" cy="13" r="3.5"/></svg>',
  badgeid:'<svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V4h6v3"/><circle cx="9" cy="13" r="2"/><path d="M6.5 17.5c.5-1 1.4-1.5 2.5-1.5s2 .5 2.5 1.5M14 12h4M14 15h3"/></svg>',
  person:'<svg width="70" height="70" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.2" stroke-dasharray="2 2" stroke-linecap="round"><circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 3.6-7 8-7s8 3 8 7"/></svg>',
  body:'<svg width="40" height="58" viewBox="0 0 40 58" fill="currentColor"><circle cx="20" cy="7" r="7"/><path d="M8 18c0-2.5 2-4 4-4h16c2 0 4 1.5 4 4l-3 17h-3l-2 21h-5l-1-15-1 15h-5l-2-21h-3z"/></svg>'
};

// ---------- Blocs communs ----------
const logo = () => `<img class="logo" src="icons/${S.settings.sun ? 'logo-light' : 'logo'}.png" alt="AXESEN Sports">`;
const wolof = () => `<button class="pill v" data-wolof>${I.sound} Écouter en wolof</button>`;
const backBtn = h => `<button class="back" aria-label="Retour" data-go="${h}">${I.back}</button>`;
const prog = (n, on) => `<div class="progress" style="grid-template-columns:repeat(${n},1fr)" aria-label="Étape ${on} sur ${n}">${Array.from({length:n},(_,i)=>`<i class="${i<on?'on':''}"></i>`).join('')}</div>`;
const offline = () => navigator.onLine ? '' : '<div class="offline">Hors réseau : tes actions partiront au retour du réseau.</div>';
function shell(inner, bg = 'cone', wash = ''){
  return `<section class="screen enter"><div class="bgimg" style="background-image:url(icons/bg-${bg}.jpg)"></div><div class="wash ${wash}"></div><div class="content">${offline()}${inner}</div></section>`;
}
const keypad = target => `<div class="keypad" data-pad="${target}">${[1,2,3,4,5,6,7,8,9].map(n=>`<button class="key" data-k="${n}">${n}</button>`).join('')}<button class="key blank" tabindex="-1" aria-hidden="true"></button><button class="key" data-k="0">0</button><button class="key del" data-k="del" aria-label="Effacer">${I.del}</button></div>`;
function boxes(val, masked = false, reveal = -1){
  return `<div class="boxes" aria-label="${val.length} chiffre(s) saisi(s) sur 4">${[0,1,2,3].map(i => {
    const ch = val[i], cur = i === Math.min(val.length, 3) && !(val.length === 4 && i !== 3);
    let inner = '<span class="dash"></span>';
    if (ch !== undefined) inner = masked && i !== reveal ? '<span class="dot"></span>' : esc(ch);
    if (ch === undefined && cur) inner = '';
    return `<div class="box ${cur ? 'cur' : ''} ${ch !== undefined ? 'filled' : ''}">${inner}</div>`;
  }).join('')}</div>`;
}
function trajectory(done, now){
  const steps = ['Vidéo','Éval.','Certif.','Partage','Opport.'];
  const pct = Math.min(done, 4) / 4 * 80;
  return `<div class="steps"><span class="line"></span><span class="fill" style="width:${pct}%"></span>${steps.map((s,i)=>{
    const cls = i < done ? 'done' : i === now ? 'now' : (i === 2 ? 'badge' : '');
    const inside = i < done ? I.check : (i === 2 && i !== now ? I.verified : '');
    return `<div class="step ${cls}"><span class="c">${inside}</span>${s}</div>`;
  }).join('')}</div>`;
}
const tabbar = on => `<nav class="tabbar" aria-label="Navigation principale">${[['passeport','Passeport',I.idcard],['vitrine','Vitrine',I.vitrine],['certif','Certif.',I.verified],['messages','Messages',I.msg]].map(([k,l,i])=>`<a class="tab ${on===k?'on':''}" href="#/${k}" ${on===k?'aria-current="page"':''}>${i}${l}</a>`).join('')}</nav>`;
function ring(size, pct, labelHtml){
  const r = size/2 - 8, C = 2*Math.PI*r, id = 'g' + size;
  return `<svg viewBox="0 0 ${size} ${size}" width="${size}" height="${size}" aria-hidden="true">
    <defs><linearGradient id="${id}" x1="1" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#22D35C"/><stop offset="1" stop-color="#DFFF00"/></linearGradient></defs>
    <circle cx="${size/2}" cy="${size/2}" r="${r}" fill="none" stroke="var(--line)" stroke-width="${size>150?14:9}"/>
    <circle cx="${size/2}" cy="${size/2}" r="${r}" fill="none" stroke="url(#${id})" stroke-width="${size>150?14:9}" stroke-linecap="round" stroke-dasharray="${C}" stroke-dashoffset="${C*(1-pct)}" transform="rotate(-90 ${size/2} ${size/2})"/></svg>${labelHtml||''}`;
}

// ---------- Écrans ----------
const V = {

  // J-01 Accueil visiteur
  '': () => shell(`
    <div class="bar">${logo()}${wolof()}</div>
    <div style="height:18vh"></div>
    <h1 class="hero-title">Découvre ton potentiel et fais-toi repérer par les académies</h1>
    <div style="display:flex;flex-direction:column;gap:14px;align-items:flex-start;margin-top:22px">
      <button class="pill outline" data-toast="Tutoriel vidéo de 15 s : à venir.">${I.playc} Tutoriel vidéo (15s)</button>
      <button class="pill outline" data-go="#/inscription">${I.userplus} Créer mon passeport gratuit</button>
    </div>
    <div class="card" style="margin-top:22px">
      <div class="traj-head"><h3>Ta Trajectoire AXESEN</h3><span class="count">5 ÉTAPES</span></div>
      ${trajectory(0, 0)}
    </div>
    <div class="spacer" style="min-height:40px"></div>
    <button class="cta" data-go="#/vitrine">${I.playsq} Découvrir la vitrine des talents</button>
    <button class="textlink" data-go="#/connexion">J’ai déjà mon passeport — Connexion PIN</button>
  `, 'portrait', 'blue'),

  // J-02 Inscription téléphone
  'inscription': () => shell(`
    ${prog(4,1)}
    <div class="bar">${backBtn('#/')}${wolof()}</div>
    <div style="height:12vh"></div>
    <h1 class="title">Ton numéro de téléphone</h1>
    <p class="sub">Choisis comment recevoir ton code de sécurité.</p>
    <div class="toggle" role="radiogroup" aria-label="Recevoir le code par">
      <button class="pill ${D.channel==='whatsapp'?'on':''}" role="radio" aria-checked="${D.channel==='whatsapp'}" data-ch="whatsapp">${I.wa} WhatsApp</button>
      <button class="pill ${D.channel==='sms'?'on':''}" role="radio" aria-checked="${D.channel==='sms'}" data-ch="sms">${I.sms} SMS</button>
    </div>
    <div class="phone"><span class="cc">+221</span><span class="num" data-ph="77 000 00 00">${fmtPhone(D.phone)}</span></div>
    <div class="spacer" style="min-height:28px"></div>
    <button class="cta" id="next" ${D.phone.length===9?'':'disabled'}>Recevoir mon code</button>
    ${keypad('phone')}
  `),

  // J-02b Vérification OTP
  'otp': () => shell(`
    ${prog(4,2)}
    <div class="bar">${backBtn('#/inscription')}${wolof()}</div>
    <div style="height:12vh"></div>
    <h1 class="title">Entre le code à 4 chiffres</h1>
    <p class="sub">Envoyé par ${D.channel==='sms'?'SMS':'WhatsApp'} au <b>+221 ${fmtPhone(D.phone)}</b></p>
    ${boxes(D.otp)}
    <div class="row-between"><span class="timer" id="timer">00:45</span><button class="pill" id="resend">${I.sms} Renvoyer par SMS</button></div>
    <p class="sub" style="margin-top:10px;font-size:13px">Démo : le code est <b>${DEMO_OTP}</b>.</p>
    <div class="spacer" style="min-height:20px"></div>
    <button class="cta" id="next" ${D.otp.length===4?'':'disabled'}>Vérifier le code</button>
    ${keypad('otp')}
  `, 'sprint'),

  // J-03 Code PIN
  'pin': () => shell(`
    ${prog(4,3)}
    <div class="bar">${backBtn('#/otp')}${wolof()}</div>
    <div style="height:14vh"></div>
    <h1 class="title">Crée ton code PIN secret</h1>
    <p class="sub">4 chiffres pour ouvrir ton passeport sur n’importe quel téléphone.</p>
    ${boxes(D.pin, true, D.pin.length - 1)}
    <div class="spacer" style="min-height:40px"></div>
    <button class="cta" id="next" ${D.pin.length===4?'':'disabled'}>Confirmer mon PIN</button>
    ${keypad('pin')}
  `, 'sprint'),

  // J-04 Poste et date de naissance
  'profil': () => {
    const a = age(D.naissance);
    return shell(`
    ${prog(4,4)}
    <div class="bar">${backBtn('#/pin')}${wolof()}</div>
    <div style="height:14vh"></div>
    <h1 class="title">Ton poste et ton âge</h1>
    <p class="sub">Pour calibrer ta Carte Joueur et ta catégorie.</p>
    <p class="label">Poste principal</p>
    <div class="chips">${['Gardien','Défenseur','Milieu','Attaquant / Ailier'].map(p=>`<button class="chip ${D.poste===p?'on':''}" data-poste="${p}" aria-pressed="${D.poste===p}">${p}</button>`).join('')}</div>
    <p class="label" style="margin-top:26px">Date de naissance (JJ/MM/AAAA)</p>
    <label class="date"><input id="naiss" inputmode="numeric" placeholder="14/05/2008" maxlength="10" value="${esc(D.naissance||'')}" aria-label="Date de naissance">${I.cal}</label>
    <div id="minorNote">${a !== null && a < 18 ? `<p class="note">${I.shield}<span>Moins de 18 ans : consentement parental requis à l’étape suivante.</span></p>` : ''}</div>
    <div class="spacer" style="min-height:40px"></div>
    <button class="cta" id="next">Continuer</button>
  `);},

  // J-07b Passeport prêt
  'pret': () => shell(`
    ${prog(3,3)}
    <div class="bar">${logo()}<span class="pill gold">${I.sparkle} Gratuit</span></div>
    <div style="height:7vh"></div>
    <h1 class="caps center">Ton passeport<br>est prêt</h1>
    <div class="bigring"><span class="halo"></span>${ring(220, .62, '')}<div class="center" style="position:relative"><div style="width:64px;height:9px;background:var(--text);margin:0 auto 34px"></div><span class="eyebrow" style="font-size:16px">Passeport gratuit</span></div></div>
    <div class="card" style="margin-top:26px"><h3>Prochaine étape : la certification</h3><p class="txt">Ton niveau sera attribué après ta certification sur le terrain. Il ne garantit pas ton talent : il le rend visible.</p></div>
    <div class="spacer" style="min-height:28px"></div>
    <button class="ghost" data-go="#/vitrine">Voir la vitrine des talents</button>
    <button class="cta" style="margin-top:12px" data-go="#/identite">Comment me faire certifier ?</button>
  `),

  // J-05 Reconnexion par PIN
  'connexion': () => shell(`
    <div class="bar">${backBtn('#/')}${wolof()}</div>
    <div style="height:12vh"></div>
    <h1 class="title">Bon retour sur AXESEN</h1>
    <p class="sub">${S.player ? `Entre ton code PIN pour le <b>+221 ${fmtPhone(S.player.phone)}</b>` : 'Aucun passeport sur ce téléphone. Crée-le d’abord.'}</p>
    ${boxes(D.login, true)}
    <div style="display:flex;justify-content:center;margin-top:18px"><button class="pill" data-go="#/recuperation">Code PIN oublié ?</button></div>
    <div class="spacer" style="min-height:28px"></div>
    <button class="cta" id="next" ${D.login.length===4?'':'disabled'}>Se connecter</button>
    ${keypad('login')}
  `),

  // J-06 Récupération du PIN
  'recuperation': () => shell(`
    <div class="bar">${backBtn('#/connexion')}${wolof()}</div>
    <div style="height:12vh"></div>
    <h1 class="title">Récupérer ton code PIN</h1>
    <p class="sub">Entre le numéro lié à ton passeport pour recevoir un code de réinitialisation.</p>
    <div class="phone"><span class="cc">+221</span><span class="num" data-ph="77 000 00 00">${fmtPhone(D.reset)}</span></div>
    <div class="toggle">
      <button class="pill ${D.channel==='whatsapp'?'on':''}" data-ch="whatsapp">${I.wa} WhatsApp</button>
      <button class="pill ${D.channel==='sms'?'on':''}" data-ch="sms">${I.sms} SMS</button>
    </div>
    <div class="spacer" style="min-height:28px"></div>
    <button class="cta" id="next" ${D.reset.length===9?'':'disabled'}>Réinitialiser mon PIN</button>
    ${keypad('reset')}
  `),

  // J-07 Passeport joueur actif
  'passeport': () => {
    if (!S.player) return redirect('#/');
    const p = S.player, ev = S.evaluation, lv = S.parent.level;
    const done = (S.videos.length ? 1 : 0) + (ev ? 1 : 0);
    const consent = minor() ? `<button class="consent ${lv>=2?'ok':''}" data-toast="Espace parent : prochain lot.">${I.shield}<span>${lv ? `Accord parental : ${['','déclaré','vérifié','renforcé'][lv]} • ${lv} sur 3` : 'Accord parental requis : profil caché'}</span>${I.chev}</button>` : '';
    const poste = (p.poste || '').startsWith('Attaquant') ? 'AG' : (p.poste || '').slice(0,2).toUpperCase();
    return shell(`
      <div class="bar" style="align-items:flex-start"><div>${logo()}<p class="id">${esc(p.id)}</p></div>${wolof()}</div>
      <div style="display:flex;flex-direction:column;gap:12px;margin-top:14px">
        ${consent}
        <section class="pcard" aria-label="Carte joueur">
          <div class="top">
            <div class="ring">${ring(84, ev ? ev.moyenne/5 : .7, '')}</div>
            <div class="pmeta">
              <span class="lv">${ev ? 'NIVEAU ' + ev.moyenne.toFixed(1) : 'NIVEAU NON ÉVALUÉ'}</span>
              <span class="free">${ev ? 'PASSEPORT CERTIFIÉ' : 'PASSEPORT GRATUIT'}</span>
              <span class="agepill">${esc(poste)} • ${age(p.naissance) ?? '?'} ANS</span>
            </div>
            <div class="silhouette">${I.body}</div>
          </div>
          <div class="namebar"><b>${esc(((p.prenom||'') + ' ' + (p.nom||'')).trim().toUpperCase() || 'MON PASSEPORT')}</b><span class="st ${ev?'ok':''}">${I.clock} ${ev ? 'Certifié' : 'Non certifié'}</span></div>
        </section>
        <section class="card"><div class="traj-head"><h3 style="font-size:20px">Trajectoire</h3><span class="count">${done} / 5</span></div>${trajectory(done, done)}</section>
      </div>
      <div class="sec-head"><h2>Mes vidéos (${S.videos.length})</h2><span>Plan large • Sans visage</span></div>
      <div class="vids">
        ${S.videos.map(v => `<div class="vid">${v.url ? `<video src="${v.url}" muted playsinline preload="metadata"></video>` : `<img src="icons/thumb-pitch.jpg" alt="">`}<span>${esc(v.dur)}</span></div>`).join('')}
        ${S.videos.length < 3 ? `<label class="vid add">${I.plusc}<span style="background:none;color:inherit;font-size:16px">Ajouter</span><input type="file" accept="video/*" capture="environment" hidden id="addVideo"></label>` : ''}
      </div>
      <button class="cta" style="margin-top:12px" data-go="#/identite">Choisir un palier</button>
      ${tabbar('passeport')}
    `);
  },

  // J-09b Pièce d'identité et photo
  'identite': () => {
    const id = S.identity;
    return shell(`
    <div class="bar">${backBtn(S.player ? '#/passeport' : '#/')}${wolof()}</div>
    <div style="height:9vh"></div>
    <p class="eyebrow">Étape 1 sur 3 • Identité</p>
    <h1 class="title" style="margin-top:6px">Pièce d’identité et photo</h1>
    ${minor() ? `<div class="alert">${I.shield}<span>Mineur : l’accord du parent ou tuteur est requis avant l’envoi de ton extrait de naissance.</span></div>` : ''}
    <section class="card upload">
      <div class="h"><b>Pièce ou extrait de naissance</b><span style="color:var(--volt)">${I.badgeid}</span></div>
      <label class="drop ${id.doc?'done':''}">${id.doc ? I.check + ' Document ajouté' : I.camera + ' Photographier le document'}<input type="file" accept="image/*" capture="environment" hidden id="doc"></label>
    </section>
    <section class="card upload">
      <div class="h"><b>Pour prouver ton existence</b><span class="tagv">CAMÉRA SEULE</span></div>
      <label class="drop dashed ${id.selfie?'done':''}">${id.selfie ? I.check + '<span>Selfie pris</span>' : `<span style="color:var(--muted)">${I.person}</span><span>Photo en temps réel uniquement</span>`}<input type="file" accept="image/*" capture="user" hidden id="selfie"></label>
    </section>
    <div class="spacer" style="min-height:28px"></div>
    <button class="cta" id="next">${id.sent ? 'Envoyé : vérification sous 48 h' : 'Envoyer pour vérification'}</button>
  `);},

  // Écrans du prochain lot (provisoires)
  'vitrine': () => soon('Vitrine des talents', 'vitrine'),
  'certif': () => soon('Certification', 'certif'),
  'messages': () => soon('Messages', 'messages'),

  'reglages': () => shell(`
    <div class="bar">${backBtn('#/passeport')}</div>
    <h1 class="title" style="margin-top:20px">Réglages</h1>
    <label class="card" style="display:flex;justify-content:space-between;align-items:center;margin-top:16px"><span><b>Mode Plein soleil</b><br><span class="sub" style="font-size:13px">Fond blanc, contraste renforcé.</span></span><input type="checkbox" id="sun" ${S.settings.sun?'checked':''} style="width:24px;height:24px"></label>
    <button class="ghost" id="reset" style="margin-top:16px">Effacer les données de démo</button>
  `)
};
function soon(t, tab){
  return shell(`<div class="bar">${logo()}${wolof()}</div><h1 class="title" style="margin-top:24px">${t}</h1><p class="sub">Cet écran arrive avec le prochain lot de maquettes.</p><div class="spacer"></div>${S.player ? tabbar(tab) : `<button class="cta" data-go="#/">Retour à l’accueil</button>`}`);
}
function redirect(h){ setTimeout(() => go(h)); return ''; }

// ---------- Rendu ----------
let timerId, last = null;
function render(){
  clearInterval(timerId);
  document.body.classList.toggle('sun', !!S.settings.sun);
  const r = location.hash.replace(/^#\/?/, '');
  let html = (V[r] || V[''])();
  if (r === last) html = html.replace('screen enter', 'screen'); else window.scrollTo(0,0);
  last = r;
  $('#app').innerHTML = html;
  bind(r);
}

function onKey(target, k){
  const max = { phone: 9, reset: 9 }[target] || 4;
  let v = D[target] || '';
  v = k === 'del' ? v.slice(0, -1) : (v.length < max ? v + k : v);
  D[target] = v;
  if (navigator.vibrate) navigator.vibrate(8);
  render();
}

function bind(r){
  $$('[data-go]').forEach(b => b.onclick = () => go(b.dataset.go));
  $$('[data-toast]').forEach(b => b.onclick = () => toast(b.dataset.toast));
  $$('[data-wolof]').forEach(b => b.onclick = () => toast('Audio en wolof : enregistrements à intégrer.'));
  $$('[data-ch]').forEach(b => b.onclick = () => { D.channel = b.dataset.ch; render(); });
  const pad = $('[data-pad]');
  if (pad) pad.querySelectorAll('[data-k]').forEach(b => b.onclick = () => onKey(pad.dataset.pad, b.dataset.k));
  const next = $('#next');

  if (r === 'inscription') next.onclick = () => { if (!/^7\d{8}$/.test(D.phone)) return toast('Numéro sénégalais à 9 chiffres, commençant par 7.'); D.otp = ''; go('#/otp'); };
  if (r === 'otp') {
    let s = 45; const t = $('#timer');
    timerId = setInterval(() => { s = Math.max(0, s-1); t.textContent = '00:' + String(s).padStart(2,'0'); }, 1000);
    $('#resend').onclick = () => { D.channel = 'sms'; toast('Code renvoyé par SMS.'); };
    next.onclick = () => D.otp === DEMO_OTP ? (D.pin = '', go('#/pin')) : (D.otp = '', render(), toast('Code incorrect. Démo : ' + DEMO_OTP + '.'));
  }
  if (r === 'pin') next.onclick = () => go('#/profil');
  if (r === 'profil') {
    $$('[data-poste]').forEach(b => b.onclick = () => { D.poste = b.dataset.poste; D.naissance = $('#naiss').value; render(); });
    const inp = $('#naiss');
    inp.oninput = () => {
      let d = inp.value.replace(/\D/g,'').slice(0,8);
      inp.value = d.length > 4 ? `${d.slice(0,2)}/${d.slice(2,4)}/${d.slice(4)}` : d.length > 2 ? `${d.slice(0,2)}/${d.slice(2)}` : d;
      D.naissance = inp.value; const a = age(inp.value);
      $('#minorNote').innerHTML = a !== null && a < 18 ? `<p class="note">${I.shield}<span>Moins de 18 ans : consentement parental requis à l’étape suivante.</span></p>` : '';
    };
    next.onclick = () => {
      const a = age(D.naissance);
      if (!D.poste) return toast('Choisis ton poste principal.');
      if (a === null) return toast('Date au format JJ/MM/AAAA.');
      if (a < 10 || a > 35) return toast('Vérifie ta date de naissance.');
      S.player = { phone: D.phone, channel: D.channel, pin: D.pin, poste: D.poste, naissance: D.naissance, prenom: '', nom: '', id: 'AXS-DKR-' + String(1000 + Math.floor(Math.random()*9000)) };
      S.parent = { level: 0 }; S.videos = []; S.identity = { doc:false, selfie:false, sent:false }; S.evaluation = null;
      save(); go('#/pret');
    };
  }
  if (r === 'connexion') next.onclick = () => {
    if (!S.player) return toast('Aucun passeport sur ce téléphone.');
    if (D.login === S.player.pin) { D.login = ''; go('#/passeport'); } else { D.login = ''; render(); toast('Code PIN incorrect.'); }
  };
  if (r === 'recuperation') next.onclick = () => {
    if (!S.player || D.reset !== S.player.phone) return toast('Ce numéro n’est lié à aucun passeport sur ce téléphone.');
    D.phone = D.reset; D.otp = ''; toast('Code envoyé. Crée ensuite un nouveau PIN.'); go('#/otp');
  };
  if (r === 'passeport') {
    const f = $('#addVideo');
    if (f) f.onchange = () => {
      const file = f.files[0]; if (!file) return;
      const url = URL.createObjectURL(file), v = document.createElement('video');
      v.preload = 'metadata'; v.src = url;
      const add = d => { S.videos.push({ dur: '00:' + String(Math.min(Math.max(d,1),59)).padStart(2,'0'), url }); save(); render(); if (d && (d < 30 || d > 60)) toast('Conseil : une vidéo de 30 à 60 s.'); };
      v.onloadedmetadata = () => add(Math.round(v.duration || 30));
      v.onerror = () => add(30);
    };
  }
  if (r === 'identite') {
    [['doc','Document ajouté.'],['selfie','Selfie pris.']].forEach(([k, m]) => { const el = $('#'+k); el.onchange = () => { if (el.files[0]) { S.identity[k] = true; save(); render(); toast(m); } }; });
    next.onclick = () => {
      if (minor() && S.parent.level < 1) return toast('Il faut d’abord l’accord de ton parent ou tuteur.');
      if (!S.identity.doc || !S.identity.selfie) return toast('Ajoute la photo du document et ton selfie.');
      S.identity.sent = true; save(); render(); toast('Envoyé : vérification sous 48 h.');
    };
  }
  if (r === 'reglages') {
    $('#sun').onchange = e => { S.settings.sun = e.target.checked; save(); render(); };
    $('#reset').onclick = () => { S = base(); save(); toast('Données effacées.'); go('#/'); };
  }
}

window.addEventListener('hashchange', render);
window.addEventListener('online', render);
window.addEventListener('offline', render);
render();
if ('serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register('sw.js').catch(() => {});
})();
