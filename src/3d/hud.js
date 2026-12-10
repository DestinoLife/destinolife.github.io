// Interface du quartier : cartes crème, bulles de dialogue dans le monde, panneau de discussion,
// invite d'interaction, joystick mobile. Seuls transform et opacity sont animés.
import { Vector3 } from '@babylonjs/core/Maths/math.vector';

const P = (d) => `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
export const ICONES = {
  soleil: P('<circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2.2M12 19.3v2.2M4.6 4.6l1.6 1.6M17.8 17.8l1.6 1.6M2.5 12h2.2M19.3 12h2.2M4.6 19.4l1.6-1.6M17.8 6.2l1.6-1.6"/>'),
  coucher: P('<path d="M4 17h16M7.5 17a4.5 4.5 0 0 1 9 0M12 6.5v3M5.6 10.1l1.6 1.6M18.4 10.1l-1.6 1.6M7 20.5h10"/>'),
  lune: P('<path d="M19.5 14.6A8 8 0 0 1 9.4 4.5a8 8 0 1 0 10.1 10.1z"/>'),
  nuage: P('<path d="M7 18.5h10.2a4 4 0 0 0 .5-7.97A5.6 5.6 0 0 0 6.9 11.1 3.7 3.7 0 0 0 7 18.5z"/>'),
  pluie: P('<path d="M7 15.5h10.2a4 4 0 0 0 .5-7.97A5.6 5.6 0 0 0 6.9 8.1 3.7 3.7 0 0 0 7 15.5zM9 18.5l-1 2M13 18.5l-1 2M17 18.5l-1 2"/>'),
  x: P('<path d="M6 6l12 12M18 6L6 18"/>'),
  bulle: P('<path d="M20 12a7.5 7.5 0 0 1-11 6.6L4.5 20l1.4-4A7.5 7.5 0 1 1 20 12z"/>'),
  rire: P('<circle cx="12" cy="12" r="8.5"/><path d="M8.3 13.5a4 4 0 0 0 7.4 0M9 9.5h.01M15 9.5h.01"/>'),
  etoile: P('<path d="M12 3.5l1.9 5.1 5.1 1.9-5.1 1.9L12 17.5l-1.9-5.1-5.1-1.9 5.1-1.9zM18.5 16.5l.7 1.8 1.8.7-1.8.7-.7 1.8-.7-1.8-1.8-.7 1.8-.7z"/>'),
  plume: P('<path d="M20 4c-6 0-11.5 4-12.8 11.5L5 20M7.2 15.5C13 15.5 17 11 20 4M10 12.5h5"/>'),
  marche: P('<path d="M8.5 4.5c1.6 0 2.4 1.7 2.2 4.1-.2 2-1.1 3.4-2.6 3.4S5.9 10.6 6 8.6c.1-2.4.9-4.1 2.5-4.1zM15.5 9.5c1.6 0 2.4 1.7 2.2 4.1-.2 2-1.1 3.4-2.6 3.4s-2.2-1.4-2.1-3.4c.1-2.4.9-4.1 2.5-4.1zM6.5 15l3 .5-.5 3.5M13.5 20l3 .5"/>'),
  coeur: P('<path d="M12 20s-7.5-4.4-7.5-10A4.3 4.3 0 0 1 12 7.4 4.3 4.3 0 0 1 19.5 10c0 5.6-7.5 10-7.5 10z"/>'),
  sortie: P('<path d="M14 4h4.5A1.5 1.5 0 0 1 20 5.5v13a1.5 1.5 0 0 1-1.5 1.5H14M10 16l4-4-4-4M14 12H4"/>'),
  maison: P('<path d="M4 11l8-6.5 8 6.5M6.5 9.5V20h11V9.5"/>'),
};

const AVATARS = [['#f2b661', '#e07a4f'], ['#9cc3a5', '#5f8f73'], ['#f0a7a0', '#c96a72'], ['#a9b8e8', '#6a7ec4'], ['#e8c39a', '#b3804f']];
const teinte = (nom) => AVATARS[[...nom].reduce((a, c) => a + c.charCodeAt(0), 0) % AVATARS.length];
const avatar = (nom, taille = 40) => { const [a, b] = teinte(nom); return `<span class="q-av" style="width:${taille}px;height:${taille}px;background:linear-gradient(145deg,${a},${b})">${nom.slice(0, 1).toUpperCase()}</span>`; };
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

export function creerHud(racine, cb) {
  const tactile = matchMedia('(pointer: coarse)').matches;
  racine.insertAdjacentHTML('beforeend', `
    <div class="q-chargement" role="status">
      <div class="q-ch-in">
        <div class="q-marque">Destino</div>
        <div class="q-sous">Le quartier · aperçu 3D</div>
        <div class="q-barre"><i></i></div>
        <div class="q-etape">Préparation…</div>
        <p class="q-astuce">Astuce : clique sur quelqu’un pour aller lui parler.</p>
      </div>
    </div>
    <div class="q-ui" hidden>
      <header class="q-haut">
        <div class="q-carte q-moi"></div>
        <div class="q-outils">
          <div class="q-carte q-heure" aria-live="off"><b>--:--</b><small></small></div>
          <button class="q-rond" data-q="moment" title="Changer le moment de la journée" aria-label="Changer le moment de la journée"></button>
          <button class="q-rond" data-q="meteo" title="Changer la météo" aria-label="Changer la météo"></button>
          <button class="q-rond q-quitter" data-q="quitter" title="Revenir à Destino" aria-label="Revenir à Destino">${ICONES.x}</button>
        </div>
      </header>
      <div class="q-aide">${tactile ? '<span>Joystick pour marcher</span><span>Touche un endroit pour y aller</span><span>Touche quelqu’un pour lui parler</span>' : ''}</div>
      <button class="q-rond q-pause" data-q="pause" title="Pause et réglages" aria-label="Pause et réglages"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M9 6v12M15 6v12"/></svg></button>
      <div class="q-cible" aria-hidden="true"></div>
      <button class="q-invite" data-q="invite" aria-hidden="true" tabindex="-1"><kbd>${tactile ? '' : 'E'}</kbd><span></span></button>
      <div class="q-toasts" aria-live="polite"></div>
      <section class="q-dlg" aria-hidden="true">
        <div class="q-dlg-tete"></div>
        <blockquote class="q-replique" aria-live="polite"><cite></cite><p></p></blockquote>
        <div class="q-choix"></div>
        <button class="q-aurevoir" data-q="fermer">${ICONES.sortie}<span>Au revoir</span>${tactile ? '' : '<kbd>Échap</kbd>'}</button>
      </section>
      ${tactile ? '<div class="q-joy"><i></i></div>' : ''}
      <div class="q-dev" hidden></div>
    </div>
    <div class="q-bulles"></div>`);
  const $ = (s) => racine.querySelector(s);
  const cibleEl = racine.querySelector('.q-cible');
  let ciblePerso = null;
  const ui = $('.q-ui'), bullesEl = $('.q-bulles'), toasts = $('.q-toasts'), dlg = $('.q-dlg'), invite = $('.q-invite');

  racine.addEventListener('click', (e) => {
    const b = e.target.closest('[data-q]');
    if (!b) return;
    const q = b.dataset.q;
    if (q === 'choix') cb.onChoix(b.dataset.v);
    else cb['on' + q[0].toUpperCase() + q.slice(1)]?.();
  });

  // Joystick tactile
  const joy = { x: 0, y: 0, actif: false };
  const joyEl = $('.q-joy');
  if (joyEl) {
    const knob = joyEl.querySelector('i');
    let id = null, cx = 0, cy = 0;
    joyEl.addEventListener('pointerdown', (e) => {
      id = e.pointerId;
      joyEl.setPointerCapture(id);
      const r = joyEl.getBoundingClientRect();
      cx = r.left + r.width / 2; cy = r.top + r.height / 2;
      joy.actif = true;
      mv(e);
    });
    const mv = (e) => {
      if (e.pointerId !== id) return;
      let dx = (e.clientX - cx) / 50, dy = (e.clientY - cy) / 50;
      const l = Math.hypot(dx, dy);
      if (l > 1) { dx /= l; dy /= l; }
      joy.x = dx; joy.y = -dy;
      knob.style.transform = `translate3d(${dx * 34}px,${dy * 34}px,0)`;
    };
    joyEl.addEventListener('pointermove', mv);
    const fin = (e) => { if (e.pointerId !== id) return; id = null; joy.actif = false; joy.x = joy.y = 0; knob.style.transform = ''; };
    joyEl.addEventListener('pointerup', fin);
    joyEl.addEventListener('pointercancel', fin);
  }

  // Bulles au-dessus des têtes
  const bulles = [];
  const tete = new Vector3();
  let temps = 0;

  setTimeout(() => $('.q-aide')?.classList.add('q-fondu'), 12000);

  let dlgDef = null;
  return {
    joy,
    chargement(p, txt) {
      $('.q-barre i').style.transform = `scaleX(${p})`;
      if (txt) $('.q-etape').textContent = txt;
    },
    pret() {
      ui.hidden = false;
      const ch = $('.q-chargement');
      ch.classList.add('q-fondu');
      setTimeout(() => ch.remove(), 900);
    },
    erreur(msg) { $('.q-etape').textContent = msg; $('.q-chargement').classList.add('q-err'); },
    moi(def, sous) { $('.q-moi').innerHTML = `${avatar(def.prenom)}<div><b>${esc(def.prenom)}</b><small>${esc(sous)}</small></div>`; },
    horloge(h, moment, meteo, nuit) {
      const hh = Math.floor(h), mm = Math.floor((h - hh) * 60 / 5) * 5;
      const txt = `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`;
      const el = $('.q-heure b');
      if (el.textContent !== txt) el.textContent = txt;
      const sm = $('.q-heure small');
      const lab = `${moment} · ${meteo.nom}`;
      if (sm.textContent !== lab) sm.textContent = lab;
      const im = nuit > 0.6 ? 'lune' : h > 17.5 || h < 7.5 ? 'coucher' : 'soleil';
      const bm = $('[data-q="moment"]');
      if (bm.dataset.i !== im) { bm.dataset.i = im; bm.innerHTML = ICONES[im]; }
      const iw = meteo.id === 'pluie' ? 'pluie' : meteo.id === 'nuageux' ? 'nuage' : 'soleil';
      const bw = $('[data-q="meteo"]');
      if (bw.dataset.i !== iw) { bw.dataset.i = iw; bw.innerHTML = ICONES[iw]; }
    },
    invite(txt) {
      const on = !!txt && !dlgDef;
      if (on) { const s = invite.querySelector('span'); if (s.textContent !== txt) s.textContent = txt; }
      if (invite.classList.contains('q-on') !== on) { invite.classList.toggle('q-on', on); invite.setAttribute('aria-hidden', on ? 'false' : 'true'); invite.tabIndex = on ? 0 : -1; }
    },
    dialogue(o) {
      dlgDef = o?.def || null;
      dlg.classList.toggle('q-on', !!o);
      racine.classList.toggle('q-dlg-on', !!o);
      dlg.setAttribute('aria-hidden', o ? 'false' : 'true');
      if (!o) return;
      const d = o.def;
      const lie = d.rid != null;
      $('.q-dlg-tete').innerHTML = `${avatar(d.prenom, 50)}<div class="q-id"><b>${esc(d.prenom)}</b><span class="q-lien">${esc(d.lien || 'Voisin')}${lie ? '<em>Ta vie</em>' : ''}</span>
        <div class="q-aff"><small>Affinité</small><div class="q-jauge"><i style="transform:scaleX(${Math.max(0.02, d.rel / 100)})"></i></div><small>${Math.round(d.rel)}</small></div></div>`;
      $('.q-choix').innerHTML = o.choix.map((c) => `<button class="q-c" data-q="choix" data-v="${c.id}" ${o.occupe ? 'disabled' : ''}><span class="q-ic">${ICONES[c.icone]}</span><span class="q-ct">${c.t}${c.vie ? '<em>Compte dans ta vie</em>' : ''}</span></button>`).join('');
      dlg.classList.toggle('q-occupe', !!o.occupe);
      let note = dlg.querySelector('.q-note');
      if (o.note && !note) { note = document.createElement('p'); note.className = 'q-note'; dlg.querySelector('.q-choix').before(note); }
      if (note) { note.textContent = o.note || ''; note.hidden = !o.note; }
    },
    replique(nom, txt) {
      const q = $('.q-replique');
      q.querySelector('cite').textContent = nom;
      q.querySelector('p').textContent = txt;
      q.classList.remove('q-pop');
      void q.offsetWidth;
      q.classList.add('q-pop');
    },
    bulle(perso, txt, duree = 2.6, discret = false) {
      for (const b of bulles) if (b.perso === perso) b.fin = Math.min(b.fin, temps + 0.01);
      const el = document.createElement('div');
      el.className = 'q-bulle' + (discret ? ' q-discret' : '');
      el.innerHTML = `<span>${esc(txt)}</span>`;
      bullesEl.appendChild(el);
      requestAnimationFrame(() => el.classList.add('q-on'));
      bulles.push({ el, perso, fin: temps + duree });
    },
    toast(txt, type = '') {
      const el = document.createElement('div');
      el.className = 'q-toast ' + (type ? 'q-' + type : '');
      el.innerHTML = `${type === 'vie' ? '<b>Destino</b>' : ''}<span>${esc(txt)}</span>`;
      toasts.appendChild(el);
      requestAnimationFrame(() => el.classList.add('q-on'));
      setTimeout(() => { el.classList.remove('q-on'); setTimeout(() => el.remove(), 400); }, 3600);
      while (toasts.children.length > 3) toasts.firstChild.remove();
    },
    marqueur(p) { cb.onMarqueur?.(p); },
    // Aide en bas de l'écran, avec les touches réellement configurées (clavier seulement)
    aide(touches, lib) {
      if (tactile) return;
      const k = (id) => (touches[id] || []).slice(0, 1).map((t) => `<kbd>${esc(lib(t))}</kbd>`).join('');
      $('.q-aide').innerHTML = `<span>${k('avancer')}${k('gauche')}${k('reculer')}${k('droite')} marcher</span><span>Clic : aller</span><span>${k('interagir')} parler</span><span>${k('tournerG')}${k('tournerD')} tourner</span><span>${k('carte')} carte</span><span>${k('pause')} pause</span>`;
    },
    cible(perso) { ciblePerso = perso; cibleEl.classList.toggle('q-on', !!perso); },
    dev(txt) { const d = $('.q-dev'); d.hidden = false; d.textContent = txt; },
    update(dt, ecran) {
      temps += dt;
      if (ciblePerso) {
        ciblePerso.teteMonde(tete);
        tete.y += 0.15;
        const s = ecran(tete);
        cibleEl.style.transform = s ? `translate3d(${s.x.toFixed(1)}px,${s.y.toFixed(1)}px,0)` : 'translate3d(-99px,-99px,0)';
      }
      for (let i = bulles.length - 1; i >= 0; i--) {
        const b = bulles[i];
        if (temps > b.fin) {
          if (!b.sortie) { b.sortie = true; b.el.classList.remove('q-on'); b.fin = temps + 0.35; continue; }
          b.el.remove();
          bulles.splice(i, 1);
          continue;
        }
        b.perso.teteMonde(tete);
        tete.y += 0.32;
        const s = ecran(tete);
        if (!s) { b.el.style.opacity = '0'; continue; }
        b.el.style.opacity = '';
        b.el.style.transform = `translate3d(${s.x.toFixed(1)}px,${s.y.toFixed(1)}px,0)`;
      }
    },
  };
}
