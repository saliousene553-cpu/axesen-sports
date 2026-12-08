/* AXESEN Pro — espace recruteurs (R-00 à R-12), Nuit de stade + mode clair. Démo locale. */
(() => {
'use strict';
const KEY = 'axesen-pro-v1';
const base = () => ({ light: false, kyc: 'none', profil: { nom: 'Amadou Ndiaye', structure: 'Académie Dakar Football', role: 'Académie', ville: 'Sénégal • Dakar', tel: '+221 77 412 88 90' },
  docs: { cni: false, mandat: false }, plan: 'decouverte', vues: 0, shortlist: ['AXS-PKN-0118'], cmp: ['AXS-DKR-0194','AXS-PKN-0118','AXS-THS-0281'],
  convs: [{ id: 'AXS-DKR-0194', date: '25/11/2026', heure: '10:00', lieu: 'Stade Demba Diop', statut: 'Confirmée' }, { id: 'AXS-THS-0281', date: '28/11/2026', heure: '16:00', lieu: 'Stade Iba Mar Diop', statut: 'En attente parent' }],
  exports: [{ id: 'AXS-DKR-0194', date: '05/12/2026', etat: 'Partagée' }, { id: 'AXS-PKN-0118', date: '03/12/2026', etat: 'Partagée' }, { id: 'AXS-DKR-0221', date: '28/11/2026', etat: 'Brouillon' }],
  msgs: { 'AXS-DKR-0194': [['them','Bonjour, merci ! Je suis disponible. Ma mère a reçu la convocation.','Lun. 19:12'],['me','Bonjour Moussa, votre fiche certifiée nous intéresse. Nous proposons un essai U20 samedi à 10:00 à l’AS Pikine.','Lun. 18:05'],['them','Merci, je serai là samedi.','10:42']] } });
let S; try { S = Object.assign(base(), JSON.parse(localStorage.getItem(KEY)) || {}); } catch(e){ S = base(); }
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch(e){} };
let F = { poste: 'Tous', palier: 'Tous', age: 'Tous', zone: 'Tous', q: '' }, modal = null, thread = 'AXS-DKR-0194', period = '12';

const P = [
  { id: 'AXS-DKR-0194', ini: 'MD', nom: 'Moussa Diallo', poste: 'AG', posteL: 'Ailier gauche', age: 19, ville: 'Dakar', zone: 'Pikine', pied: 'Gaucher', taille: '1m78', palier: 'Certifié', stars: 3, score: 87, notes: [4,5,4,4], date: '18/11/2026' },
  { id: 'AXS-PKN-0118', ini: 'IS', nom: 'Ibrahima Sarr', poste: 'MOC', posteL: 'Milieu offensif', age: 18, ville: 'Pikine', zone: 'Pikine', pied: 'Droitier', taille: '1m75', palier: 'Certifié', stars: 2, score: 79, notes: [4,3,4,4], date: '12/11/2026' },
  { id: 'AXS-THS-0281', ini: 'CF', nom: 'Cheikh Fall', poste: 'DC', posteL: 'Défenseur central', age: 17, ville: 'Thiès', zone: 'Thiès', pied: 'Droitier', taille: '1m84', palier: 'Vérifié', stars: 0, score: 72, notes: null },
  { id: 'AXS-GDW-0307', ini: 'AB', nom: 'Abdou Ba', poste: 'BU', posteL: 'Attaquant', age: 20, ville: 'Guédiawaye', zone: 'Guédiawaye', pied: 'Droitier', taille: '1m80', palier: 'Gratuit', stars: 0, score: null, notes: null },
  { id: 'AXS-DKR-0221', ini: 'SN', nom: 'Saliou Ndiaye', poste: 'DC', posteL: 'Latéral', age: 16, ville: 'Dakar', zone: 'Dakar', pied: 'Gaucher', taille: '1m72', palier: 'Certifié', stars: 2, score: 76, notes: [4,4,3,4], date: '02/11/2026' }
];
const get = id => P.find(p => p.id === id);
const minor = p => p.age < 18;
const valid = () => S.kyc === 'valid';
const paid = () => S.plan !== 'decouverte';

const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const go = h => { location.hash = h; };
function toast(m){ const t = $('#toast'); t.textContent = m; t.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove('on'), 2800); }

const ic = d => `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
const I = {
  dash: ic('<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>'),
  cat: ic('<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.6-3.6 3.3-6 6.5-6s5.9 2.4 6.5 6M16 4.5a3.5 3.5 0 0 1 0 7M18 14c2 .7 3.2 2.8 3.5 6"/>'),
  cmp: ic('<path d="M4 8h13l-3-3M20 16H7l3 3"/>'),
  book: ic('<path d="M6 3h12v18l-6-4-6 4z"/>'),
  cal: ic('<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>'),
  msg: ic('<path d="M21 12a8.5 8.5 0 0 1-12.6 7.4L3 21l1.6-5.1A8.5 8.5 0 1 1 21 12z"/>'),
  file: ic('<path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/><path d="M14 3v6h6M12 12v6M9 15l3 3 3-3"/>'),
  card: ic('<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20"/>'),
  shield: ic('<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/>'),
  search: ic('<circle cx="11" cy="11" r="7"/><path d="m21 21-4.5-4.5"/>'),
  bell: ic('<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9M10 21a2 2 0 0 0 4 0"/>'),
  back: ic('<path d="M19 12H5M11 18l-6-6 6-6"/>'),
  play: ic('<path d="M7 5v14l12-7z"/>'),
  lock: ic('<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>'),
  check: ic('<circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/>'),
  user: '<svg width="56" height="70" viewBox="0 0 40 60" fill="currentColor"><circle cx="20" cy="8" r="7"/><path d="M10 18h20l3 20h-5l-2 20h-4l-2-18-2 18h-4l-2-20H7z"/></svg>',
  up: ic('<path d="M12 16V4M7 9l5-5 5 5M4 20h16"/>'),
  sun: ic('<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>'),
  moon: ic('<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/>')
};

const NAV = [['TALENTS'],['', 'Tableau de bord', I.dash],['catalogue','Catalogue talents', I.cat, () => P.length],['comparateur','Comparateur', I.cmp],['shortlist','Shortlist', I.book],['SUIVI'],['convocations','Convocations', I.cal],['messages','Messages', I.msg],['exports','Fiches exportées', I.file],['abonnement','Abonnement', I.card],['profil','Profil & KYC', I.shield]];
const kycLabel = () => ({ none: ['KYC à compléter','var(--gold)'], submitted: ['KYC en cours','var(--gold)'], correction: ['Correction requise','var(--red)'], valid: ['Recruteur validé','var(--green)'] })[S.kyc];

function layout(route, inner){
  const [kl, kc] = kycLabel();
  const side = `<aside class="side"><div class="logo"><img src="${S.light ? 'logo-light' : 'logo'}.png" alt="AXESEN Sports"><span class="tag">RECRUTEUR</span></div>
    <button class="newsearch" data-go="#/catalogue">+ Nouvelle recherche</button>
    ${NAV.map(n => n.length === 1 ? `<div class="sec">${n[0]}</div>` : `<a href="#/${n[0]}" class="${route===n[0]?'on':''}">${n[2]}${n[1]}${n[3] ? `<span class="n">${n[3]()}</span>` : ''}</a>`).join('')}
    <div class="me"><b>Ousmane Ndiaye</b><small style="color:${kc}">${I.check} ${kl}</small><button class="themebtn" id="theme">${S.light ? I.moon + ' Nuit de stade' : I.sun + ' Mode clair'}</button></div></aside>`;
  const mob = `<nav class="mobnav">${[['','Accueil',I.dash],['catalogue','Talents',I.cat],['shortlist','Shortlist',I.book],['messages','Messages',I.msg],['profil','Profil',I.shield]].map(([k,l,i])=>`<a href="#/${k}" class="${route===k?'on':''}">${i}${l}</a>`).join('')}</nav>`;
  return `<div class="layout">${side}<main>${inner}</main></div>${mob}${modal ? `<div class="overlay" id="ov">${modal()}</div>` : ''}`;
}
const top = () => `<div class="top"><label class="search">${I.search}<input id="q" type="search" aria-label="Rechercher un joueur" placeholder="Rechercher un joueur, un poste, une zone…" value="${esc(F.q)}"></label><button class="btn noprint" style="min-height:44px;min-width:44px;padding:0 10px;background:none;border:0" data-toast="Aucune nouvelle notification." aria-label="Notifications">${I.bell}</button><button class="avatar" data-go="#/profil" aria-label="Profil">ON</button></div>`;
const head = (t, sub, right = '') => `<div class="head"><div><h1>${t}</h1>${sub ? `<p>${sub}</p>` : ''}</div>${right}</div>`;
const palierBadge = p => p.palier === 'Certifié' ? `<span class="badge b-ok">${I.check} Certifié</span>` : p.palier === 'Vérifié' ? '<span class="badge b-ver">Vérifié</span>' : '<span class="badge b-free">Gratuit</span>';
const starsTxt = p => p.stars === 3 ? '★★★ Élite' : p.stars === 2 ? '★★ Confirmé' : '—';
const limited = () => valid() ? '' : `<div class="alert">${I.lock}<div><b>Accès recherche limité</b><p>Dossier KYC non validé : les coordonnées de contact et vidéos complètes restent masquées.</p></div><button class="btn" data-go="#/profil">Compléter mon KYC</button></div>`;
const ring = (pct, txt) => { const r = 46, c = 2*Math.PI*r; return `<div class="ring"><svg width="110" height="110" viewBox="0 0 110 110"><circle cx="55" cy="55" r="${r}" fill="none" stroke="var(--card2)" stroke-width="9"/><circle cx="55" cy="55" r="${r}" fill="none" stroke="url(#rg)" stroke-width="9" stroke-linecap="round" stroke-dasharray="${c*pct} ${c}" transform="rotate(-90 55 55)"/><defs><linearGradient id="rg"><stop offset="0" stop-color="#DFFF00"/><stop offset="1" stop-color="#22D35C"/></linearGradient></defs></svg><b>${txt}</b></div>`; };

function chart(){
  const d26 = period === '12' ? [14,18,17,22,21,24,29,31,28,33,38,41] : period === '6' ? [24,29,31,28,33,38] : [8,9,7,11];
  const d25 = d26.map((v,i) => Math.round(v*0.55 + i*0.6));
  const lab = period === '12' ? ['Jan','Fév','Mar','Avr','Mai','Juin','Juil','Août','Sep','Oct','Nov','Déc'] : period === '6' ? ['Juil','Août','Sep','Oct','Nov','Déc'] : ['S1','S2','S3','S4'];
  const W = 560, H = 190, max = 45, n = d26.length, x = i => 10 + i*(W-20)/(n-1), y = v => H - 10 - v/max*(H-30);
  const path = d => d.map((v,i) => `${i?'L':'M'}${x(i).toFixed(1)},${y(v).toFixed(1)}`).join(' ');
  return `<svg viewBox="0 0 ${W} ${H+24}" width="100%" role="img" aria-label="Certifications terrain par mois">
    ${[0,1,2,3].map(i=>`<line x1="10" x2="${W-10}" y1="${20+i*45}" y2="${20+i*45}" stroke="var(--line)"/>`).join('')}
    <path d="${path(d26)} L${x(n-1)},${H-10} L${x(0)},${H-10}Z" fill="rgba(223,255,0,.16)"/>
    <path d="${path(d25)}" fill="none" stroke="var(--muted)" stroke-width="2" stroke-dasharray="5 6"/>
    <path d="${path(d26)}" fill="none" stroke="#C6E400" stroke-width="3"/>
    ${d26.map((v,i)=>`<circle cx="${x(i)}" cy="${y(v)}" r="9" fill="transparent"><title>${lab[i]} 2026 : ${v} certifiés</title></circle>`).join('')}
    ${lab.map((l,i)=>`<text x="${x(i)}" y="${H+16}" text-anchor="middle" font-size="12" fill="var(--muted)">${l}</text>`).join('')}</svg>
    <p style="font-size:13px;color:var(--muted);margin:6px 0 0"><span style="color:#C6E400">●</span> Certifiés 2026 &nbsp; ● 2025</p>`;
}

const V = {
  // R-00 Tableau de bord
  '': () => { const certs = P.filter(p => p.palier === 'Certifié');
    return top() + `<div class="head"><div><h1 style="text-transform:none;font-size:26px">Bonjour Ousmane, <span style="font-family:Satoshi,DM Sans;font-weight:400;font-size:16px;color:var(--muted)">voici les talents certifiés cette semaine</span></h1></div></div>
    ${limited()}
    <div class="grid g4"><div class="card kpi hot"><small>PROFILS CERTIFIÉS</small><b>248 <span class="delta">+18 %</span></b></div><div class="card kpi"><small>NOUVEAUX CETTE SEMAINE</small><b>12 <span class="delta">+4</span></b></div><div class="card kpi"><small>ESSAIS PLANIFIÉS</small><b>${S.convs.length} <span class="delta y">${S.convs.length} cette semaine</span></b></div><div class="card kpi"><small>TAUX DE RÉPONSE</small><b>86 % <span class="delta neg">-2 %</span></b></div></div>
    <div class="grid g21" style="margin-top:16px"><div class="card"><div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px"><h2 style="margin:0">Certifications terrain</h2><div class="seg">${[['12','12 mois'],['6','6 mois'],['1','30 jours']].map(([k,l])=>`<button class="${period===k?'on':''}" data-period="${k}">${l}</button>`).join('')}</div></div>${chart()}</div>
      <div class="card"><h2>Talents par zone</h2>${[['Pikine',64],['Guédiawaye',51],['Parcelles Assainies',38],['Rufisque',27],['Thiès',19]].map(([z,v])=>`<div style="display:flex;justify-content:space-between"><span>${z}</span><b>${v}</b></div><div class="bar"><i style="width:${v/64*90}%;opacity:${.4+v/64*.6}"></i></div>`).join('')}</div></div>
    <div class="grid g21" style="margin-top:16px"><div class="card" style="padding:0"><div style="display:flex;justify-content:space-between;padding:16px 18px 6px"><h2 style="margin:0">Derniers talents certifiés</h2><button class="link" data-go="#/catalogue">Voir le catalogue ›</button></div><div class="tablewrap"><table class="table"><tbody>${P.slice(0,4).map(p=>`<tr><td><div class="who"><span class="ini">${p.ini}</span><div><b>${esc(p.nom)}</b><small>${p.posteL} • ${p.age} ans</small></div></div></td><td class="stars">${starsTxt(p)}</td><td>${palierBadge(p)}</td><td>${p.zone}</td><td><button class="link" data-fiche="${p.id}">Voir</button></td></tr>`).join('')}</tbody></table></div></div>
      <div class="card"><h2>Prochains essais</h2>${S.convs.map(c=>{const p=get(c.id);return `<div class="card" style="padding:12px;margin-bottom:8px;display:flex;gap:14px;background:var(--card2)"><b class="stars">${c.heure}</b><div><b>${esc(p.nom)}</b><small style="display:block;color:var(--muted)">${esc(c.lieu)} • ${c.date}</small></div></div>`}).join('') || '<p style="color:var(--muted)">Aucun essai planifié.</p>'}<p style="font-size:12px;color:var(--muted)">Parent notifié automatiquement pour les mineurs</p></div></div>`; },

  // R-01 Profil & KYC (+ R-02, R-03 selon l’état)
  'profil': () => {
    if (S.kyc === 'submitted' || S.kyc === 'correction') return V.suivi();
    const pr = S.profil;
    return top() + head('Profil recruteur pro', 'Renseignez votre structure et votre fonction pour accéder aux fiches certifiées et contacter les joueurs.', S.kyc==='valid' ? '<span class="badge b-ok">'+I.check+' Recruteur validé</span>' : '') +
    `<div class="grid g21"><form class="card" id="pf"><div class="grid g2"><div class="field"><label for="f1">Nom complet</label><input id="f1" name="nom" value="${esc(pr.nom)}" required></div><div class="field"><label for="f2">Structure / Organisation</label><input id="f2" name="structure" value="${esc(pr.structure)}" required></div></div>
      <div class="field"><label>Rôle</label><div class="chips" style="margin:0">${['Club','Académie','Agent licencié','Recruteur indépendant'].map(r=>`<button type="button" class="chip ${pr.role===r?'on':''}" data-role="${r}">${r}</button>`).join('')}</div></div>
      <div class="grid g2"><div class="field"><label for="f3">Pays / Ville</label><input id="f3" name="ville" value="${esc(pr.ville)}"></div><div class="field"><label for="f4">Téléphone WhatsApp</label><input id="f4" name="tel" type="tel" value="${esc(pr.tel)}"></div></div>
      <button class="btn p" style="width:100%">${S.kyc==='valid' ? 'Enregistrer' : 'Enregistrer et continuer'}</button></form>
      <div class="card"><h2>Validation KYC</h2><div class="steps"><div class="${S.kyc==='none'?'on':'ok'}"><i>01</i>Identité & structure</div><div class="${S.kyc==='valid'?'ok':''}"><i>02</i>Dépôt des justificatifs</div><div class="${S.kyc==='valid'?'ok':''}"><i>03</i>Validation manuelle AXESEN</div></div><p style="color:var(--muted);font-size:14px;margin-top:16px">L’accès complet au catalogue et aux coordonnées est débloqué après validation KYC.</p>${S.kyc==='valid'?`<button class="btn" style="width:100%" id="resetKyc">Revoir le parcours KYC (démo)</button>`:''}</div></div>`; },

  'justificatifs': () => top() + head('Justificatifs pro', 'Déposez votre pièce d’identité et votre mandat ou licence pour activer l’accès recruteur.') +
    `<div class="grid g21"><div class="card">${docRow('cni','Pièce d’identité officielle','CNI ou passeport en cours de validité')}${docRow('mandat','Mandat, licence ou attestation club','PDF, JPG ou PNG lisible avec cachet visible')}
      <div style="display:flex;gap:10px;margin-top:8px"><button class="btn" data-go="#/profil">Retour</button><button class="btn p" style="flex:1" id="submitKyc" ${S.docs.cni&&S.docs.mandat?'':'disabled'}>Soumettre le dossier KYC</button></div></div>
      <div class="card"><h2>Vérification & sécurité</h2><ul style="color:var(--muted);line-height:1.9;padding-left:18px;margin:0"><li>Contrôle manuel sous 24 à 48 h ouvrées.</li><li>Formats acceptés : PDF, JPG, PNG (max 10 Mo).</li><li>Protection stricte des profils mineurs.</li></ul></div></div>`,

  suivi: () => top() + head('Suivi validation KYC', 'Dossier #KYC-REC-0412 • Mis à jour le ' + new Date().toLocaleDateString('fr-FR'), S.kyc==='correction' ? '<span class="badge b-wait">Correction requise</span>' : '<span class="badge b-ver">En cours d’examen</span>') +
    `<div class="grid g21"><div class="card"><div class="drop ok">${I.check}<div><b>Identité vérifiée</b><small>${S.docs.cniName||'CNI_Amadou_Ndiaye.pdf'} conforme</small></div><span class="badge b-ok" style="margin-left:auto">Validé</span></div>
      ${S.kyc==='correction' ? `<div class="drop bad">${I.file}<div><b>Mandat / Licence club</b><small style="color:var(--red)">Cachet de la structure illisible sur la copie transmise.</small></div><label class="btn">Remplacer<input type="file" hidden accept=".pdf,image/*" data-doc="mandat"></label></div>` : `<div class="drop">${I.file}<div><b>Mandat / Licence club</b><small>En attente de vérification manuelle</small></div></div>`}
      ${S.kyc==='correction' ? `<button class="btn p" style="width:100%" id="resend" ${S.docs.fixed?'':'disabled'}>Renvoyer le dossier corrigé</button>` : `<button class="btn p" style="width:100%" id="approve">Simuler la validation AXESEN (démo)</button>`}</div>
      <div class="card"><h2>Accès recherche limité</h2><p style="color:var(--muted);font-size:14px">Tant que votre dossier KYC n’est pas validé, vous pouvez parcourir les profils sans accéder aux coordonnées ni aux vidéos complètes.</p><div class="kv"><span>Aperçu du catalogue</span><span class="badge b-ok">Actif</span></div><div class="kv"><span>Accès catalogue complet</span><span class="badge b-ver">Limité</span></div></div></div>`,

  // R-04 Catalogue
  'catalogue': () => { const list = filtered();
    return top() + head('Catalogue de talents', 'Joueurs détectés au Sénégal • 14–25 ans', `<span style="color:var(--muted)">${list.length} profil${list.length>1?'s':''} affiché${list.length>1?'s':''}</span>`) + limited() +
    `<div class="grid" style="grid-template-columns:220px 1fr;align-items:start" id="catgrid"><div class="card"><div style="display:flex;justify-content:space-between"><h2>Filtres</h2><button class="link" id="reset" style="text-decoration:underline">Réinitialiser</button></div>
      ${filt('Poste','poste',['Tous','AG','MOC','DC','BU'])}${filt('Palier','palier',['Tous','Certifié','Vérifié','Gratuit'])}${filt('Âge','age',['Tous','14–16','17–19','20–25'])}${filt('Zone','zone',['Tous','Dakar','Pikine','Guédiawaye','Thiès'])}</div>
      <div class="grid g3">${list.map(tcard).join('') || '<p style="color:var(--muted)">Aucun profil pour ces filtres.</p>'}</div></div>`; },

  // R-05 Fiche joueur
  'fiche': id => { const p = get(id); if (!p) return V.catalogue(); const cert = !!p.notes, inS = S.shortlist.includes(p.id);
    return `<div class="head"><div style="display:flex;gap:14px;align-items:center"><button class="btn" style="width:44px;padding:0;border-radius:50%" data-go="#/catalogue" aria-label="Retour">${I.back}</button><div><h1 style="text-transform:none">${esc(p.nom)} ${palierBadge(p)}</h1><p>${p.posteL.toUpperCase()} • ${p.poste} • ${p.age} ANS • ${p.ville} • ${p.pied} • ${p.taille} • ${p.id}</p></div></div><b class="stars">${p.stars===3?'★★★ ÉLITE':p.stars===2?'★★ CONFIRMÉ':''}</b></div>
    ${limited()}
    <div class="grid g12"><div class="video"><div style="display:flex;justify-content:space-between"><span class="tagv">00:15 • 720p</span><span class="tagv">Aucun visage</span></div>
      ${valid() && paid() ? '' : `<div style="align-self:center;text-align:center;background:rgba(10,14,20,.8);color:#fff;border-radius:14px;padding:14px">${I.lock}<p style="margin:6px 0 0;font-size:14px">${valid() ? 'Vidéo complète réservée aux plans payants' : 'Vidéo complète après validation KYC'}</p></div>`}
      <div class="cap"><div style="display:flex;justify-content:space-between;align-items:flex-end"><div><p class="eyebrow" style="margin:0">CAPTATION TERRAIN</p><span>Sprint & conduite de balle • ${p.zone}</span></div><button class="btn" style="width:44px;padding:0;border-radius:50%" data-short="${p.id}" aria-label="Shortlist">${inS ? '★' : I.book}</button></div></div></div>
    <div><div class="grid g2"><div class="card"><div style="display:flex;justify-content:space-between"><h2>Niveau certifié</h2><small style="color:var(--muted)">4 critères</small></div>${cert ? `<div style="display:flex;gap:18px;align-items:center">${ring(p.score/100, p.score)}<div style="flex:1">${['Technique','Vitesse','Endurance','Régularité'].map((c,i)=>`<div class="kv" style="padding:4px 0"><span>${i+1}. ${c}</span><b style="color:var(--green)">${p.notes[i]}/5</b></div>`).join('')}</div></div>` : `<p style="color:var(--muted)">Profil non évalué sur le terrain. ${p.palier==='Vérifié'?'Identité vérifiée.':''}</p>`}</div>
      <div class="card"><h2>Certification terrain</h2><div class="kv"><span>Date d’évaluation</span><b>${p.date||'—'}</b></div><div class="kv"><span>Zone</span><span>${p.zone}</span></div><div class="kv"><span>Palier</span><span style="color:var(--green)">${cert?'Certifié · valable 12 mois':p.palier}</span></div><div class="kv"><span>Statut légal</span><span>${minor(p)?'Mineur ('+p.age+' ans) · accord parent requis':'Majeur ('+p.age+' ans)'}</span></div></div></div>
      <div class="card" style="margin-top:16px"><div style="display:flex;justify-content:space-between"><h2>Trajectoire AXESEN</h2><small class="eyebrow">${cert?'Étape 4 : Progression':'Étape 1'}</small></div><div class="traj">${['Vidéo','Éval.','Certif.','Progr.','Opport.'].map((l,i)=>`<div class="${cert&&i<3?'d':cert&&i===3?'n':''}"><i>${cert&&i<3?'✓':''}</i>${l}</div>`).join('')}</div></div>
      <div style="display:flex;gap:12px;margin-top:16px;flex-wrap:wrap"><button class="btn" data-export="${p.id}">Exporter la fiche</button><button class="btn p" style="flex:1" data-conv="${p.id}">Contacter / Planifier un essai</button></div></div></div>`; },

  // R-06 Comparateur
  'comparateur': () => { const L = S.cmp.map(get).filter(Boolean);
    return top() + head('Comparateur multi-profils', `${L.length} profils sélectionnés côte à côte • Critères niveau et statut de certification`, `<button class="btn" data-go="#/catalogue">+ Ajouter un profil</button>`) +
    (L.length ? `<div class="card tablewrap"><table class="table cmp keep"><thead><tr><th>Critère</th>${L.map(p=>`<th><div style="display:flex;flex-direction:column;align-items:center;gap:6px"><span class="ini" style="width:44px;height:44px">${p.ini}</span><b style="font-size:14px;color:var(--text)">${esc(p.nom.toUpperCase())}</b><button class="link" style="font-size:12px" data-uncmp="${p.id}">Retirer</button></div></th>`).join('')}</tr></thead><tbody>
      <tr><td>Score X</td>${L.map(p=>`<td><b style="font-family:Sora;font-size:24px">${p.score??'—'}</b></td>`).join('')}</tr>
      <tr><td>Statut</td>${L.map(p=>`<td>${palierBadge(p)}</td>`).join('')}</tr>
      <tr><td>Poste</td>${L.map(p=>`<td>${p.poste} • ${p.posteL}</td>`).join('')}</tr>
      <tr><td>Profil</td>${L.map(p=>`<td>${p.age} ans • ${p.ville} • ${p.pied} • ${p.taille}</td>`).join('')}</tr>
      ${['Technique','Vitesse','Endurance','Régularité'].map((c,i)=>{const best=Math.max(...L.map(p=>p.notes?.[i]||0));return `<tr><td>${c}</td>${L.map(p=>`<td style="${p.notes&&p.notes[i]===best?'color:var(--green);font-weight:700':''}">${p.notes?p.notes[i]+' / 5':'—'}</td>`).join('')}</tr>`}).join('')}
      <tr><td>Accord parent</td>${L.map(p=>`<td>${minor(p)?'<span class="badge b-ver">Requis</span>':'Non requis'}</td>`).join('')}</tr>
      <tr><td></td>${L.map(p=>`<td><div style="display:flex;flex-direction:column;gap:6px"><button class="btn p" data-conv="${p.id}">Convoquer</button><button class="btn" data-fiche="${p.id}">Voir la fiche</button></div></td>`).join('')}</tr></tbody></table></div>` : '<div class="card"><p>Aucun profil. Ajoute des joueurs depuis le catalogue (bouton « Comparer »).</p></div>'); },

  // R-07 Abonnement
  'abonnement': () => top() + `<p class="eyebrow">ESSAI GRATUIT 14 JOURS SUR LES PLANS PAYANTS</p>` + head('Choisissez votre plan', 'Recruteur ou académie : même accès aux talents certifiés, même garde-fous pour les mineurs. Aucun débit pendant les 14 jours d’essai.') +
    `<div class="grid g3">${[['decouverte','Découverte','0','FCFA','Pour tester AXESEN avant de s’engager.',['Catalogue en aperçu (profils masqués)','3 fiches certifiées consultables / mois'],'Commencer gratuitement'],
      ['recruteur','Recruteur','5 000','FCFA / mois','Pour les recruteurs et agents indépendants.',['Catalogue complet & vidéos 720p','Fiches certifiées illimitées','Comparateur multi-profils','Convocations d’essai encadrées'],'Essai gratuit 14 jours'],
      ['academie','Académie','30 000','FCFA / mois','Pour les académies et clubs avec staff.',['Tout le plan Recruteur','Jusqu’à 5 comptes staff','Shortlists partagées','Export fiches club PDF + QR'],'Essai gratuit 14 jours']].map(([k,n,pr,u,d,f,cta])=>`<div class="card plan ${k==='recruteur'?'best':''}">${k==='recruteur'?'<span class="badge b-ok" style="align-self:flex-start">Le plus choisi</span>':''}<h2 style="margin:0">${n}</h2><p style="color:var(--muted);margin:0">${d}</p><div><span class="price">${pr}</span> <span style="color:var(--muted)">${u}</span></div><ul>${f.map(x=>`<li>${x}</li>`).join('')}</ul><button class="btn ${S.plan===k?'':'p'}" data-plan="${k}" ${S.plan===k?'disabled':''}>${S.plan===k?'Plan actuel':cta}</button></div>`).join('')}</div>
    <p style="color:var(--muted);font-size:13px;margin-top:14px">Paiement après l’essai via Wave ou Orange Money. Sans engagement.</p>`,

  // R-09 Shortlist & convocations
  'shortlist': () => shortTable(),
  'convocations': () => shortTable(),

  // R-11 Messages
  'messages': () => { const ids = Object.keys(S.msgs).concat(S.convs.map(c=>c.id)).filter((v,i,a)=>a.indexOf(v)===i); if (!ids.includes(thread)) thread = ids[0]; const p = get(thread), M = S.msgs[thread] || [];
    return top() + head('Messages', 'Échanges encadrés avec les joueurs, leurs parents et les agents AXESEN.') +
    `<div class="card msgs"><div>${ids.map(id=>{const q=get(id),m=(S.msgs[id]||[]).slice(-1)[0];return `<button class="thread ${id===thread?'on':''}" data-thread="${id}"><span class="ini">${q.ini}</span><span style="flex:1;min-width:0"><b>${esc(q.nom)}</b>${minor(q)?' <span class="badge b-ver" style="font-size:11px">Parent en copie</span>':''}<small style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(m?m[1]:'Nouvelle conversation')}</small></span><small>${m?m[2]:''}</small></button>`}).join('')}</div>
      <div class="conv"><div style="padding:14px 18px;border-bottom:1px solid var(--line);display:flex;gap:10px;align-items:center"><span class="ini">${p.ini}</span><b>${esc(p.nom)}</b>${palierBadge(p)}${minor(p)?'<span class="badge b-ver">Parent en copie</span>':''}</div>
      ${minor(p)?`<p style="margin:12px 18px 0;font-size:13px;color:var(--muted)">Joueur mineur : chaque message est aussi envoyé à son parent. Les coordonnées directes restent masquées.</p>`:''}
      <div class="msgsList">${M.map(([w,t,h])=>`<div class="bub ${w==='me'?'me':''}">${esc(t)}<small>${h}</small></div>`).join('') || '<p style="color:var(--muted)">Écris le premier message.</p>'}</div>
      <form class="compose" id="send"><input id="msg" placeholder="${valid()?'Écrire un message…':'Messagerie disponible après validation KYC'}" ${valid()?'':'disabled'} aria-label="Message"><button class="btn p" ${valid()?'':'disabled'}>Envoyer</button></form></div></div>`; },

  // R-12 Fiches exportées
  'exports': () => top() + head('Fiches exportées', 'Fiches techniques PDF avec QR code, prêtes pour le staff du club.') +
    `<div class="grid g3"><div class="card kpi"><small>FICHES EXPORTÉES CE MOIS</small><b>${S.exports.length}</b></div><div class="card kpi"><small>PARTAGÉES AU STAFF</small><b>${S.exports.filter(e=>e.etat==='Partagée').length}</b></div><div class="card kpi"><small>SCANS DU QR CODE</small><b>38</b></div></div>
    <div class="card" style="margin-top:16px;padding:0"><h2 style="padding:16px 18px 0">Historique des exports</h2><table class="table"><tbody>${S.exports.map(e=>{const p=get(e.id);return `<tr><td><div class="who"><span class="ini">${p.ini}</span><div><b>${esc(p.nom)}</b><small>${p.posteL} · ${starsTxt(p)}</small></div></div></td><td>PDF + QR · ${e.date}</td><td><span class="badge ${e.etat==='Partagée'?'b-ok':'b-free'}">${e.etat}</span></td><td><button class="link" data-export="${p.id}">Télécharger</button></td></tr>`}).join('')}</tbody></table></div>
    <p style="color:var(--muted);font-size:13px;margin-top:12px">Les fiches de joueurs mineurs n’affichent ni coordonnées ni visage. Le QR code expire après 12 mois, comme la certification.</p>`
};

function docRow(k, t, sub){ const ok = S.docs[k]; return `<div class="drop ${ok?'ok':''}">${ok?I.check:I.up}<div><b>${t}</b><small>${ok ? esc(S.docs[k+'Name']||'document') + ' • Chargé' : sub}</small></div><label class="btn">${ok?'Remplacer':'Choisir un fichier'}<input type="file" hidden accept=".pdf,image/*" data-doc="${k}"></label></div>`; }
const filt = (l, k, opts) => `<p style="margin:0;font-size:14px;font-weight:700">${l}</p><div class="chips">${opts.map(o=>`<button class="chip ${F[k]===o?'on':''}" data-f="${k}:${o}">${o}</button>`).join('')}</div>`;
function filtered(){ const q = F.q.toLowerCase(); return P.filter(p => (F.poste==='Tous'||p.poste===F.poste) && (F.palier==='Tous'||p.palier===F.palier) && (F.zone==='Tous'||p.zone===F.zone||p.ville===F.zone) && (F.age==='Tous'||(F.age==='14–16'?p.age<=16:F.age==='17–19'?p.age>=17&&p.age<=19:p.age>=20)) && (!q || (p.nom+' '+p.poste+' '+p.posteL+' '+p.ville+' '+p.zone).toLowerCase().includes(q))); }
function tcard(p){ const cls = p.palier==='Certifié'?'c':p.palier==='Vérifié'?'v':'f'; const blur = !valid() && p.palier!=='Certifié';
  return `<article class="tcard ${cls}"><div style="display:flex;justify-content:space-between;align-items:flex-start"><span class="score">${p.score&&p.notes?p.score:''}</span><div style="text-align:right">${p.palier==='Certifié'?`<span class="badge" style="background:#0A0E14;color:var(--volt)">✓ Certifié</span><div style="font-weight:700;font-size:13px;margin-top:4px">${starsTxt(p).toUpperCase()}</div>`:`<span class="badge" style="background:#0A0E14;color:${p.palier==='Vérifié'?'#F5C842':'#fff'}">${p.palier}</span><div style="font-size:12px;margin-top:4px">${p.palier.toUpperCase()} · NON ÉVALUÉ</div>`}</div></div>
    <span class="pos">${p.poste} • ${p.posteL.toUpperCase()}</span><div class="sil" style="${cls==='f'?'color:#C9CFD8':'color:#141A22'}">${I.user}</div>
    <div class="nm"><b>${blur ? esc(p.nom.split(' ')[0]) + ' •••' : esc(p.nom)}</b><small>${p.age} ans • ${p.ville} • ${p.pied}</small></div>
    <div style="display:flex;gap:6px"><button class="btn" style="flex:1" data-fiche="${p.id}">${p.palier==='Certifié'?'Voir la fiche':'Aperçu profil'}</button><button class="btn" style="padding:0 12px" data-addcmp="${p.id}" title="Comparer" aria-label="Comparer">${I.cmp}</button></div></article>`; }
function shortTable(){
  const rows = S.convs.map(c => ({ p: get(c.id), c })).concat(S.shortlist.filter(id => !S.convs.some(c=>c.id===id)).map(id => ({ p: get(id), c: null })));
  return top() + head('Shortlist & convocations', 'Suivi des profils retenus et des réponses parentales', `<button class="btn p" data-go="#/catalogue">Nouvelle convocation</button>`) +
  `<div class="card tablewrap" style="padding:6px 8px"><table class="table"><thead><tr><th>JOUEUR</th><th>STATUT</th><th>POSTE • SCORE X</th><th>ESSAI PRÉVU</th><th>ACTION</th></tr></thead><tbody>${rows.map(({p,c})=>`<tr><td><div class="who"><span class="ini">${p.ini}</span><div><b>${esc(p.nom)}</b> ${minor(p)?'<small style="display:inline">(Mineur)</small>':''}<small>${p.id} • ${p.age} ans</small></div></div></td>
    <td>${c ? (c.statut==='Confirmée'?'<span class="badge b-ok">Confirmée</span>':`<button class="badge b-ver" style="background:none" data-parentok="${p.id}" title="Simuler l’accord parent">${c.statut}</button>`) : '<span class="badge b-free">Shortlisté</span>'}</td>
    <td>${p.poste} • ${p.score??'—'}</td><td>${c ? `${c.date} • ${esc(c.lieu)}` : '—'}</td>
    <td>${c ? `<button class="link" data-export="${p.id}">Fiche club</button>` : `<button class="link" data-conv="${p.id}">Convoquer</button>`}</td></tr>`).join('') || '<tr><td>Shortlist vide.</td></tr>'}</tbody></table></div>
    <p style="color:var(--muted);font-size:13px;margin-top:10px">Touche « En attente parent » pour simuler la réponse du parent (démo).</p>`;
}

// R-08 Convocation (modal) et R-10 Fiche club (modal)
const convModal = p => () => `<form class="card modal" id="convf" style="background:var(--side)"><h2 style="font-size:22px">Convocation d’essai encadrée</h2><p style="color:var(--muted);margin-top:-6px">Joueur ciblé : ${esc(p.nom)} (${p.age} ans${minor(p)?' • Mineur':''} • ${p.ville}) • Réf. ${p.id}</p>
  <div class="grid g2"><div class="field"><label for="cd">Date de l’essai</label><input id="cd" type="date" required value="2026-12-12"></div><div class="field"><label for="ch">Heure</label><input id="ch" type="time" required value="16:00"></div></div>
  <div class="field"><label for="cl">Terrain / Centre d’essai</label><input id="cl" required value="Stade Iba Mar Diop — Dakar"></div>
  <div class="field"><label for="cn">Précisions d’accueil</label><textarea id="cn">Séance supervisée. Prévoir protège-tibias${minor(p)?' et pièce d’identité du tuteur':''}.</textarea></div>
  <h2>Garde-fous obligatoires</h2>
  ${minor(p)?`<div class="drop"><div><b>1. Accord parent / tuteur</b><small>Notification WhatsApp + validation parentale requise avant tout déplacement.</small></div><span class="badge b-ver" style="margin-left:auto">Requis</span></div>`:''}
  <div class="drop ok"><div><b>${minor(p)?'2':'1'}. Coach local informé</b><small>Copie envoyée au référent local AXESEN.</small></div><span class="badge b-ok" style="margin-left:auto">Activé</span></div>
  <div style="display:flex;gap:10px"><button type="button" class="btn" data-close>Annuler</button><button class="btn p" style="flex:1">Envoyer la convocation encadrée</button></div></form>`;
const sheetModal = p => () => `<div class="modal"><div class="sheet" id="sheet"><div style="display:flex;justify-content:space-between;align-items:flex-start;gap:16px"><div><small style="letter-spacing:.08em;font-weight:700;color:#0B7A3E">DOSSIER CERTIFIÉ AXESEN</small><h3>${esc(p.nom)}</h3><p style="margin:4px 0;color:#4A5568">${p.posteL} (${p.poste}) • ${p.age} ans • ${p.ville} • ${p.taille} • ${p.pied}</p></div><div style="text-align:center"><b style="font-family:Sora;font-size:36px">${p.score??'—'}</b><div style="font-size:12px">${starsTxt(p)}</div></div></div>
  <div style="margin-top:14px">${p.notes?['Technique','Vitesse','Endurance','Régularité'].map((c,i)=>`<div class="row"><span>${c}</span><b>${p.notes[i]} / 5</b></div>`).join(''):'<div class="row"><span>Évaluation terrain</span><b>Non évalué</b></div>'}
  <div class="row"><span>Trajectoire & vérification</span><b>${p.notes?'Évalué le '+p.date+' • Vidéo 720p vérifiée':p.palier}</b></div><div class="row"><span>Statut légal</span><b>${minor(p)?'Mineur • accord parental requis':'Majeur'}</b></div></div>
  <div style="display:flex;gap:16px;align-items:center;margin-top:16px"><div class="qr" aria-label="QR code vidéo"></div><p style="font-size:12px;color:#4A5568;margin:0">QR code : vidéo terrain 720p sans visage + signature de l’agent AXESEN. Réf. ${p.id}. Expire 12 mois après la certification.${minor(p)?' Aucune coordonnée ni visage du joueur mineur.':''}</p></div></div>
  <div class="card noprint" style="margin-top:12px;background:var(--side)"><h2>Options de diffusion</h2><label class="toggle">Inclure la vidéo 9:16<input type="checkbox" checked></label><label class="toggle">Inclure l’historique Nawetaan<input type="checkbox"></label>
  <div style="display:flex;gap:10px;margin-top:8px;flex-wrap:wrap"><button class="btn" data-close>Fermer</button><button class="btn" id="share">Partager au staff</button><button class="btn p" style="flex:1" id="pdf">Télécharger la fiche PDF</button></div></div></div>`;

let last = null;
function render(){
  document.body.classList.toggle('light', S.light);
  document.documentElement.style.background = S.light ? '#F7F8FA' : '#0C1218';
  document.querySelector('meta[name=theme-color]').content = S.light ? '#F7F8FA' : '#0C1218';
  const [r, arg] = location.hash.replace(/^#\/?/, '').split('/');
  const route = V[r] ? r : '';
  const nav = route === 'fiche' ? 'catalogue' : route === 'justificatifs' ? 'profil' : route;
  const keepFocus = document.activeElement && document.activeElement.id === 'q';
  $('#app').innerHTML = layout(nav, V[route](arg));
  if (route !== last) window.scrollTo(0,0); last = route;
  bind(route, arg);
  if (keepFocus) { const q = $('#q'); q.focus(); q.setSelectionRange(q.value.length, q.value.length); }
}
function openModal(m){ modal = m; render(); }
function closeModal(){ modal = null; render(); }

function bind(r, arg){
  $$('[data-go]').forEach(b => b.onclick = () => { modal = null; go(b.dataset.go); });
  $$('[data-toast]').forEach(b => b.onclick = () => toast(b.dataset.toast));
  $$('[data-close]').forEach(b => b.onclick = closeModal);
  const ov = $('#ov'); if (ov) ov.onclick = e => { if (e.target === ov) closeModal(); };
  $('#theme').onclick = () => { S.light = !S.light; save(); render(); };
  const q = $('#q'); if (q) q.oninput = () => { F.q = q.value; if (r !== 'catalogue') go('#/catalogue'); else render(); };
  $$('[data-period]').forEach(b => b.onclick = () => { period = b.dataset.period; render(); });
  $$('[data-fiche]').forEach(b => b.onclick = () => {
    const p = get(b.dataset.fiche);
    if (!paid() && !S.seen?.includes(p.id)) { if (S.vues >= 3) { toast('3 fiches gratuites consultées ce mois. Passe à un plan payant.'); return go('#/abonnement'); } S.vues++; S.seen = (S.seen||[]).concat(p.id); save(); toast(`Plan Découverte : ${3 - S.vues} fiche(s) gratuite(s) restante(s) ce mois.`); }
    go('#/fiche/' + p.id); });
  $$('[data-f]').forEach(b => b.onclick = () => { const [k,v] = b.dataset.f.split(':'); F[k] = v; render(); });
  const rs = $('#reset'); if (rs) rs.onclick = () => { F = { poste: 'Tous', palier: 'Tous', age: 'Tous', zone: 'Tous', q: '' }; render(); };
  $$('[data-addcmp]').forEach(b => b.onclick = () => { const id = b.dataset.addcmp; if (S.cmp.includes(id)) return toast('Déjà dans le comparateur.'); if (S.cmp.length >= 4) return toast('4 profils maximum dans le comparateur.'); S.cmp.push(id); save(); toast('Ajouté au comparateur (' + S.cmp.length + '/4).'); });
  $$('[data-uncmp]').forEach(b => b.onclick = () => { S.cmp = S.cmp.filter(x => x !== b.dataset.uncmp); save(); render(); });
  $$('[data-short]').forEach(b => b.onclick = () => { const id = b.dataset.short; S.shortlist = S.shortlist.includes(id) ? S.shortlist.filter(x => x !== id) : S.shortlist.concat(id); save(); render(); toast(S.shortlist.includes(id) ? 'Ajouté à la shortlist.' : 'Retiré de la shortlist.'); });
  $$('[data-conv]').forEach(b => b.onclick = () => { if (!valid()) { toast('Convocation possible après validation KYC.'); return go('#/profil'); } if (!paid()) { toast('Les convocations encadrées sont incluses dans les plans payants.'); return go('#/abonnement'); } openModal(convModal(get(b.dataset.conv))); });
  $$('[data-export]').forEach(b => b.onclick = () => { if (!valid()) { toast('Export possible après validation KYC.'); return go('#/profil'); } openModal(sheetModal(get(b.dataset.export))); });
  $$('[data-plan]').forEach(b => b.onclick = () => { S.plan = b.dataset.plan; save(); render(); toast(S.plan === 'decouverte' ? 'Plan Découverte activé.' : 'Essai gratuit 14 jours activé. Aucun débit avant la fin de l’essai.'); });
  $$('[data-thread]').forEach(b => b.onclick = () => { thread = b.dataset.thread; render(); });
  $$('[data-parentok]').forEach(b => b.onclick = () => { const c = S.convs.find(x => x.id === b.dataset.parentok); c.statut = 'Confirmée'; save(); render(); toast('Accord parent reçu : convocation confirmée.'); });
  $$('[data-role]').forEach(b => b.onclick = () => { S.profil.role = b.dataset.role; save(); $$('[data-role]').forEach(x => x.classList.toggle('on', x === b)); });
  $$('input[data-doc]').forEach(inp => inp.onchange = () => { const f = inp.files[0]; if (!f) return; if (f.size > 10*1024*1024) return toast('Fichier trop lourd : 10 Mo maximum.'); const k = inp.dataset.doc; S.docs[k] = true; S.docs[k+'Name'] = f.name; if (S.kyc === 'correction') S.docs.fixed = true; save(); render(); toast(f.name + ' chargé.'); });

  const pf = $('#pf'); if (pf) pf.onsubmit = e => { e.preventDefault(); const d = new FormData(pf); Object.assign(S.profil, { nom: d.get('nom'), structure: d.get('structure'), ville: d.get('ville'), tel: d.get('tel') }); save(); if (S.kyc === 'valid') toast('Profil enregistré.'); else go('#/justificatifs'); };
  const sk = $('#submitKyc'); if (sk) sk.onclick = () => { S.kyc = 'correction'; save(); go('#/profil'); toast('Dossier soumis. Démo : AXESEN demande une correction du mandat.'); };
  const rsd = $('#resend'); if (rsd) rsd.onclick = () => { S.kyc = 'submitted'; S.docs.fixed = false; save(); render(); toast('Dossier corrigé renvoyé pour validation express.'); };
  const ap = $('#approve'); if (ap) ap.onclick = () => { S.kyc = 'valid'; save(); go('#/'); toast('KYC validé : accès complet au catalogue et aux coordonnées.'); };
  const rk = $('#resetKyc'); if (rk) rk.onclick = () => { S.kyc = 'none'; S.docs = { cni: false, mandat: false }; save(); render(); };
  const cf = $('#convf'); if (cf) cf.onsubmit = e => { e.preventDefault(); const p = modal && get(cf.querySelector('p').textContent.match(/AXS-[A-Z]+-\d+/)[0]); const dt = new Date($('#cd').value); const c = { id: p.id, date: dt.toLocaleDateString('fr-FR'), heure: $('#ch').value, lieu: $('#cl').value.split('—')[0].trim(), statut: minor(p) ? 'En attente parent' : 'Confirmée' }; S.convs = S.convs.filter(x => x.id !== p.id).concat(c); if (!S.shortlist.includes(p.id)) S.shortlist.push(p.id); S.msgs[p.id] = (S.msgs[p.id]||[]).concat([['me', `Convocation : essai le ${c.date} à ${c.heure}, ${c.lieu}.`, 'Maintenant']]); save(); modal = null; go('#/convocations'); render(); toast(minor(p) ? 'Convocation envoyée. Le parent valide par WhatsApp avant tout déplacement.' : 'Convocation envoyée au joueur.'); };
  const pdf = $('#pdf'); if (pdf) pdf.onclick = () => { logExport('Brouillon'); window.print(); };
  const sh = $('#share'); if (sh) sh.onclick = async () => { logExport('Partagée'); const url = location.href.split('#')[0] + '#/fiche/' + currentSheet(); try { if (navigator.share) await navigator.share({ title: 'Fiche AXESEN', url }); else { await navigator.clipboard.writeText(url); toast('Lien de la fiche copié pour le staff.'); } } catch(e){} };
  const sf = $('#send'); if (sf) sf.onsubmit = e => { e.preventDefault(); const v = $('#msg').value.trim(); if (!v) return; S.msgs[thread] = (S.msgs[thread]||[]).concat([['me', v, new Date().toLocaleTimeString('fr-FR',{hour:'2-digit',minute:'2-digit'})]]); save(); render(); };
}
function currentSheet(){ const t = $('#sheet p'); return (t && t.parentElement.parentElement.parentElement.textContent.match(/AXS-[A-Z]+-\d+/) || [''])[0]; }
function logExport(etat){ const id = currentSheet(); if (!id) return; const d = new Date().toLocaleDateString('fr-FR'); const ex = S.exports.find(e => e.id === id && e.date === d); if (ex) { if (etat === 'Partagée') ex.etat = etat; } else S.exports.unshift({ id, date: d, etat }); save(); }

window.addEventListener('hashchange', () => { modal = null; render(); });
render();
if ('serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register('sw.js').catch(() => {});
})();
