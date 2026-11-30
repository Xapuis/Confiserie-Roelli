/* ----------------------------------------------------------------------------
   horaires-fetes.js — Horaires de fin d'année des 5 magasins

   SEULE source des horaires des fêtes : le tableau #horaires-fetes de
   magasins.html est construit ici, dans la langue choisie.
   Les données structurées (specialOpeningHoursSpecification) d'index.html,
   magasins.html et tilleuls.html en sont une copie pour Google :
   build-deploy.sh s'arrête si elles ne concordent pas avec ce fichier.

   « jours » : date → [ouverture, fermeture], ou null = fermé.
   Une date absente n'est pas affichée pour ce magasin.
   Entre les deux marqueurs, garder un objet JSON valide (guillemets
   doubles, pas de virgule finale) : build-deploy.sh le lit tel quel.

   La section et le bandeau de la page d'accueil ([data-fetes]) restent cachés
   (attribut hidden) et ne s'affichent que jusqu'à la dernière date,
   heure de Zurich : dès le lendemain, plus rien, sans laisser de vide.
   ---------------------------------------------------------------------------- */
const HORAIRES_FETES = /* DONNÉES */ {
  "magasins": [
    { "id": "porrentruy-centre", "nom": "Porrentruy Centre", "i18n": "nav.mag1",
      "jours": {
        "2026-12-24": ["06:00", "17:00"],
        "2026-12-25": ["06:30", "12:00"],
        "2026-12-26": null,
        "2026-12-27": ["06:30", "12:00"],
        "2026-12-31": ["06:00", "17:00"],
        "2027-01-01": null,
        "2027-01-02": ["06:30", "12:00"],
        "2027-01-03": ["06:30", "12:00"]
      } },
    { "id": "porrentruy-tilleuls", "nom": "Tea-room Les Tilleuls",
      "jours": {
        "2026-12-24": null,
        "2026-12-25": null,
        "2026-12-26": null,
        "2026-12-27": ["07:00", "12:00"],
        "2026-12-31": null,
        "2027-01-01": null,
        "2027-01-02": null,
        "2027-01-03": ["07:00", "12:00"]
      } },
    { "id": "boncourt", "nom": "Boncourt", "i18n": "nav.mag3",
      "jours": {
        "2026-12-24": ["06:30", "12:30"],
        "2026-12-25": ["07:30", "11:30"],
        "2026-12-26": null,
        "2026-12-27": ["07:30", "11:30"],
        "2026-12-31": ["06:30", "12:30"],
        "2027-01-01": null,
        "2027-01-02": ["07:30", "11:30"],
        "2027-01-03": ["07:30", "11:30"]
      } },
    { "id": "chevenez", "nom": "Chevenez", "i18n": "nav.mag4",
      "jours": {
        "2026-12-24": ["06:00", "12:00"],
        "2026-12-25": ["07:00", "12:00"],
        "2026-12-26": null,
        "2026-12-27": ["07:00", "12:00"],
        "2026-12-31": ["06:00", "12:00"]
      } },
    { "id": "glovelier", "nom": "Glovelier", "i18n": "nav.mag5",
      "jours": {
        "2026-12-24": ["06:00", "12:30"],
        "2026-12-25": ["07:00", "12:00"],
        "2026-12-26": null,
        "2026-12-27": ["07:00", "12:00"],
        "2026-12-31": ["06:00", "12:30"],
        "2027-01-01": null,
        "2027-01-02": ["07:00", "12:00"],
        "2027-01-03": ["07:00", "12:00"]
      } }
  ]
} /* FIN DES DONNÉES */;

(function () {
  /* Jours, mois et heures dans chaque langue. Les textes (titre,
     « Fermé », vœux…) sont dans i18n.js, clés « fetes.* ». */
  const FORMATS = {
    fr: { court: ['dim.', 'lun.', 'mar.', 'mer.', 'jeu.', 'ven.', 'sam.'],
          long:  ['Dimanche', 'Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi'],
          mois:  { 12: 'déc.', 1: 'janv.' },
          date:  (j, m) => j + ' ' + m,
          heure: (h, mn) => h + 'h' + (mn === '00' ? '' : mn) },
    de: { court: ['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa'],
          long:  ['Sonntag', 'Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag'],
          mois:  { 12: 'Dez.', 1: 'Jan.' },
          date:  (j, m) => j + '. ' + m,
          heure: (h, mn) => h + ':' + mn },
    en: { court: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
          long:  ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
          mois:  { 12: 'Dec', 1: 'Jan' },
          date:  (j, m) => j + ' ' + m,
          heure: (h, mn) => h + ':' + mn },
    it: { court: ['dom', 'lun', 'mar', 'mer', 'gio', 'ven', 'sab'],
          long:  ['Domenica', 'Lunedì', 'Martedì', 'Mercoledì', 'Giovedì', 'Venerdì', 'Sabato'],
          mois:  { 12: 'dic', 1: 'gen' },
          date:  (j, m) => j + ' ' + m,
          heure: (h, mn) => h + ':' + mn },
  };

  const magasins = HORAIRES_FETES.magasins;
  const dates = [...new Set(magasins.flatMap(m => Object.keys(m.jours)))].sort();
  const derniere = dates[dates.length - 1];

  /* Date du jour « AAAA-MM-JJ » à Zurich, quel que soit le fuseau
     de l'appareil (même règle que pour le menu des Tilleuls). */
  function aujourdhuiZurich() {
    const d = new Date();
    try {
      const p = {};
      new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Zurich', year: 'numeric', month: '2-digit', day: '2-digit' })
        .formatToParts(d).forEach(x => { p[x.type] = x.value; });
      return p.year + '-' + p.month + '-' + p.day;
    } catch (e) {
      return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
    }
  }

  if (aujourdhuiZurich() > derniere) return;   // fêtes passées : tout reste caché

  const blocs = document.querySelectorAll('[data-fetes]');
  blocs.forEach(el => { el.hidden = false; });

  /* La section des fêtes a une hauteur fractionnaire (carrousel, titre,
     lignes de texte) : tout ce qui la suit serait décalé d'une fraction
     de pixel, et les photos des magasins seraient redessinées entre deux
     pixels (légèrement décalées / floues). On arrondit sa hauteur au
     pixel supérieur par une marge basse de moins d'1 px, recalculée à
     chaque changement de taille (langue, fenêtre, polices). */
  const section = document.querySelector('section[data-fetes]');
  if (section && 'ResizeObserver' in window) {
    let ajout = 0;
    new ResizeObserver(() => {
      const base = section.getBoundingClientRect().height - ajout;
      /* Valeur exacte, sans arrondi : le navigateur compte en 1/64 de px. */
      const nouveau = Math.ceil(base - 0.001) - base;
      if (Math.abs(nouveau - ajout) > 0.0001) {
        ajout = nouveau;
        section.style.marginBottom = ajout ? ajout + 'px' : '';
      }
    }).observe(section);
  }

  const cible = document.querySelector('[data-fetes-tableau]');   // magasins.html seulement

  const echapper = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

  function rendre(lang) {
    const f = FORMATS[lang] || FORMATS.fr;
    const dict = (typeof translations !== 'undefined' && (translations[lang] || translations.fr)) || {};
    const t = (cle, defaut) => dict[cle] || defaut;
    const nom = m => echapper(m.i18n ? t(m.i18n, m.nom) : m.nom);
    const ferme = echapper(t('fetes.ferme', 'Fermé'));

    const ms = iso => Date.parse(iso + 'T00:00:00Z');
    const infos = dates.map((iso, i) => {
      const [, mo, j] = iso.split('-').map(Number);
      const jour = new Date(ms(iso)).getUTCDay();
      /* Coupure entre deux dates non consécutives (27 → 31 déc.). */
      const coupure = i > 0 && ms(iso) - ms(dates[i - 1]) > 86400000;
      return { iso, coupure, court: f.court[jour], long: f.long[jour], date: f.date(j, f.mois[mo]) };
    });

    const plage = h => {
      const [o, c] = h.map(x => { const [hh, mm] = x.split(':'); return f.heure(+hh, mm); });
      return o + ' – ' + c;
    };
    const cellule = h => h ? plage(h) : '<span class="fetes-ferme">' + ferme + '</span>';

    /* Écran large : un tableau, une ligne par date, une colonne par magasin. */
    let html = '<table class="fetes-table"><caption class="visually-hidden">' +
      echapper(t('fetes.caption', '')) + '</caption><thead><tr>' +
      '<th scope="col"><span class="visually-hidden">' + echapper(t('fetes.date', 'Date')) + '</span></th>' +
      magasins.map(m => '<th scope="col">' + nom(m) + '</th>').join('') + '</tr></thead><tbody>';
    infos.forEach(d => {
      html += '<tr' + (d.coupure ? ' class="is-coupure"' : '') + '><th scope="row">' +
        '<span class="fetes-table__jour" aria-hidden="true">' + echapper(d.court) + '</span>' +
        '<span class="visually-hidden">' + echapper(d.long) + ' </span>' +
        '<span class="fetes-table__date">' + echapper(d.date) + '</span></th>' +
        magasins.map(m => d.iso in m.jours
          ? '<td' + (m.jours[d.iso] ? '' : ' class="is-ferme"') + '>' + cellule(m.jours[d.iso]) + '</td>'
          : '<td></td>').join('') + '</tr>';
    });
    html += '</tbody></table>';

    /* Mobile : une carte par magasin, seulement ses propres dates. */
    html += '<div class="fetes-cartes">' + magasins.map(m =>
      '<article class="fetes-carte"><h3 class="fetes-carte__nom">' + nom(m) + '</h3><dl class="fetes-carte__liste">' +
      infos.filter(d => d.iso in m.jours).map(d =>
        '<div class="fetes-carte__ligne' + (m.jours[d.iso] ? '' : ' is-ferme') + (d.coupure ? ' is-coupure' : '') + '">' +
        '<dt><span class="fetes-carte__jour">' + echapper(d.long) + '</span> ' + echapper(d.date) + '</dt>' +
        '<dd>' + cellule(m.jours[d.iso]) + '</dd></div>').join('') +
      '</dl></article>').join('') + '</div>';

    cible.innerHTML = html;
  }

  /* Rendu immédiat (l'ancre #horaires-fetes trouve la section dès le
     chargement), puis à chaque changement de langue (i18n.js). */
  const langue = (typeof lireLangue === 'function' && lireLangue()) || 'fr';
  if (cible) {
    rendre(langue);
    document.addEventListener('langchange', e => rendre(e.detail));
  }

  const carrousel = document.querySelector('[data-affiches]');
  if (carrousel) carrouselAffiches(carrousel, langue);
})();

/* ── Carrousel des affiches (magasins.html#horaires-fetes) ──────────────
   La carte du centre est en avant, ses voisines dépassent de chaque côté
   (positions calculées ici, trajet « baraja » animé). Pas de défilement
   automatique : les affiches ne changent que si la personne les passe
   (flèches, puces, glissement, clavier, clic sur une carte de côté).
   « Réduire les animations » : changement direct, sans mouvement.
   Clic / Entrée sur l'affiche du centre : visionneuse (<dialog> modal). */
function carrouselAffiches(racine, langue) {
  const cartes  = [...racine.querySelectorAll('.affiche')];
  const points  = [...racine.querySelectorAll('[data-affiches-point]')];
  const scene   = racine.querySelector('.affiches__scene');
  const fenetre = racine.querySelector('[data-visionneuse]');
  const n = cartes.length;
  if (n < 2) return;

  const calme = window.matchMedia('(prefers-reduced-motion: reduce)');
  let courant = 0;
  let dict = {};
  const avant = cartes.map(() => null);    // dernière position de chaque carte

  const t = (cle, defaut) => dict[cle] || defaut;

  /* Écart de la carte i par rapport au centre, ramené à −2…2 (boucle). */
  function ecart(i) {
    let d = (i - courant) % n;
    if (d > n / 2) d -= n;
    if (d < -n / 2) d += n;
    return d;
  }

  /* ── Mouvement « baraja » ─────────────────────────────────────────────
     Les cartes ne sont jamais recréées : on déplace les mêmes nœuds.
     Position de repos = style en ligne (transform, opacity, z-index)
     calculé ici ; le trajet entre deux positions est une animation Web
     Animations (transform + opacity seulement), avec une image
     intermédiaire pour la carte qui part et celle qui arrive :
       – la carte du centre glisse de côté, s'incline (−9°), rapetisse
         et passe DERRIÈRE ;
       – la suivante avance depuis l'arrière, grandit et passe DEVANT.
     Le z-index bascule à mi-course, quand elles se croisent.
     « Réduire les animations » : placement direct, sans animation. */
  const ANIM = 720;
  const COURBE = 'cubic-bezier(0.22, 0.61, 0.36, 1)';
  let mesure = null;
  let anims = [];

  /* Largeur de carte et réglages CSS selon l'écran (--ratio, --loin). */
  function mesurer() {
    const cs = getComputedStyle(racine);
    const w = cartes[0].offsetWidth;
    mesure = { w, pas: w * (parseFloat(cs.getPropertyValue('--ratio')) || 0.8),
               loin: parseFloat(cs.getPropertyValue('--loin')) || 0.85 };
  }

  /* Forme d'une carte à la position d (0 centre, ±1 voisines, ±2 loin ;
     fractionnaire pendant un glissement). inc = inclinaison passagère.
     Toujours la même liste de fonctions : l'interpolation reste propre. */
  function forme(d, inc = 0) {
    const a = Math.abs(d), c = Math.max(-1, Math.min(1, d));
    const echelle = 1 - 0.16 * Math.min(a, 1) - 0.14 * Math.max(a - 1, 0);
    return {
      transform: 'perspective(1400px) translateX(' + (d * mesure.pas - mesure.w / 2).toFixed(1) + 'px) ' +
                 'rotateY(' + (c * -14).toFixed(2) + 'deg) rotate(' + inc + 'deg) scale(' + echelle.toFixed(4) + ')',
      opacity: +Math.max(0, 1 - 0.15 * Math.min(a, 1) - mesure.loin * Math.max(a - 1, 0)).toFixed(3),
    };
  }
  const zDe = d => 10 - Math.round(Math.abs(d));

  /* Place toutes les cartes. p = décalage du doigt (en cartes) pendant un
     glissement ; anime = jouer le trajet ; sens = +1 suivante, −1 précédente. */
  function placer(p = 0, anime = false, sens = 0) {
    if (!mesure) mesurer();
    const enCours = anims.some(an => an.playState === 'running');
    /* Interrompu en plein vol : on repart de l'état affiché, pas de la cible. */
    const affiche = enCours ? cartes.map(c => { const s = getComputedStyle(c); return { transform: s.transform, opacity: +s.opacity, z: s.zIndex }; }) : null;
    anims.forEach(an => an.cancel());
    anims = [];

    cartes.forEach((carte, i) => {
      let d = ecart(i) + p;
      if (d > n / 2) d -= n;
      if (d < -n / 2) d += n;
      const dAvant = avant[i];
      avant[i] = d;
      const fin = forme(d);
      const zFin = zDe(d);
      carte.style.transform = fin.transform;
      carte.style.opacity = fin.opacity;
      carte.style.zIndex = zFin;

      if (anime && dAvant !== null && dAvant !== d) {
        const de = affiche ? affiche[i] : { ...forme(dAvant), z: zDe(dAvant) };
        let images;
        if (Math.abs(d - dAvant) > 2) {
          /* D'un bord à l'autre : s'efface sur place, réapparaît de l'autre côté. */
          images = [{ transform: de.transform, opacity: de.opacity },
                    { transform: de.transform, opacity: 0, offset: 0.5 },
                    { transform: fin.transform, opacity: 0, offset: 0.5 },
                    fin];
        } else if (sens && Math.round(dAvant) === 0 && d === -sens) {
          images = [de, { ...forme(-0.5 * sens, -9 * sens), offset: 0.5 }, fin];   // part derrière
        } else if (sens && d === 0 && Math.round(dAvant) === sens) {
          images = [de, { ...forme(0.3 * sens, 3 * sens), offset: 0.5 }, fin];     // arrive devant
        } else {
          images = [de, fin];
        }
        images = images.map(({ transform, opacity, offset }) => offset === undefined ? { transform, opacity } : { transform, opacity, offset });
        anims.push(carte.animate(images, { duration: ANIM, easing: COURBE }));
        if (String(de.z) !== String(zFin)) {
          anims.push(carte.animate([{ zIndex: de.z }, { zIndex: de.z, offset: 0.5 },
                                    { zIndex: zFin, offset: 0.5 }, { zIndex: zFin }],
                                   { duration: ANIM, easing: COURBE }));
        }
      }

      if (p) return;
      carte.dataset.pos = d === 0 ? 'centre' : Math.abs(d) === 1 ? 'proche' : 'loin';
      carte.setAttribute('aria-hidden', d === 0 ? 'false' : 'true');
      carte.querySelector('.affiche__agrandir').tabIndex = d === 0 ? 0 : -1;
    });
    if (!p) points.forEach((pt, i) => pt.setAttribute('aria-current', i === courant ? 'true' : 'false'));
  }

  function aller(i) {
    const cible = ((i % n) + n) % n;
    let delta = (cible - courant) % n;
    if (delta > n / 2) delta -= n;
    if (delta < -n / 2) delta += n;
    courant = cible;
    placer(0, !calme.matches, Math.abs(delta) === 1 ? delta : 0);
  }

  function etiquettes(lang) {
    const deuxPoints = lang === 'fr' ? '\u00A0: ' : ': ';
    dict = (typeof translations !== 'undefined' && (translations[lang] || translations.fr)) || {};
    racine.setAttribute('aria-label', t('fetes.carrousel', 'Affiches des horaires de fin d’année'));
    racine.setAttribute('aria-roledescription', t('fetes.carrousel_role', 'carrousel'));
    cartes.forEach(c => {
      c.setAttribute('aria-roledescription', t('fetes.affiche', 'affiche'));
      c.querySelector('.affiche__agrandir').setAttribute('aria-label',
        t('fetes.agrandir', 'Agrandir l’affiche') + deuxPoints + c.getAttribute('aria-label'));
    });
    racine.querySelector('[data-affiches-prec]').setAttribute('aria-label', t('fetes.prec', 'Affiche précédente'));
    racine.querySelector('[data-affiches-suiv]').setAttribute('aria-label', t('fetes.suiv', 'Affiche suivante'));
    fenetre.querySelector('[data-visionneuse-fermer]').setAttribute('aria-label', t('fetes.fermer', 'Fermer'));
  }

  /* Boutons, puces, clavier */
  racine.querySelector('[data-affiches-prec]').addEventListener('click', () => aller(courant - 1));
  racine.querySelector('[data-affiches-suiv]').addEventListener('click', () => aller(courant + 1));
  points.forEach((p, i) => p.addEventListener('click', () => aller(i)));
  racine.addEventListener('keydown', e => {
    if (fenetre.open) return;
    if (e.key === 'ArrowLeft')  { e.preventDefault(); aller(courant - 1); }
    if (e.key === 'ArrowRight') { e.preventDefault(); aller(courant + 1); }
  });

  /* Glisser du doigt (touch-action: pan-y laisse défiler la page).
     Les cartes suivent le doigt en temps réel (sans animation) ; au
     lâcher, elles rejoignent leur place avec la même courbe.
     « Réduire les animations » : pas de suivi, la carte change au lâcher. */
  let x0 = null, y0 = 0, dx = 0, suivi = false, glisse = false, pas = 1, image = 0;
  scene.addEventListener('pointerdown', e => {
    if (e.button > 0) return;
    x0 = e.clientX; y0 = e.clientY; dx = 0; suivi = false; glisse = false;
  });
  scene.addEventListener('pointermove', e => {
    if (x0 === null) return;
    dx = e.clientX - x0;
    if (!suivi) {
      if (calme.matches || Math.abs(dx) < 8 || Math.abs(dx) < Math.abs(e.clientY - y0)) return;
      suivi = true;
      pas = mesure.pas;
      scene.classList.add('is-glisse');
      try { scene.setPointerCapture(e.pointerId); } catch (err) { /* pointeur déjà relâché */ }
    }
    if (!image) image = requestAnimationFrame(() => {
      image = 0;
      if (suivi) placer(Math.max(-2, Math.min(2, dx / pas)));
    });
  });
  const lacher = e => {
    if (x0 === null) return;
    const vers = Math.abs(dx) > 40 && (suivi || Math.abs(dx) > Math.abs(e.clientY - y0));
    if (e.type === 'pointerup' && vers) {
      const saut = Math.max(1, Math.round(Math.abs(dx) / (suivi ? pas : Infinity)));
      courant = ((courant - Math.sign(dx) * saut) % n + n) % n;
    }
    if (suivi || vers) {
      glisse = true;
      setTimeout(() => { glisse = false; }, 400);
    }
    cancelAnimationFrame(image); image = 0;
    scene.classList.remove('is-glisse');
    const fini = suivi;
    x0 = null; suivi = false;
    placer(0, fini && !calme.matches);   // depuis la position sous le doigt jusqu'à la place finale
  };
  scene.addEventListener('pointerup', lacher);
  scene.addEventListener('pointercancel', lacher);

  /* Clic : une carte de côté vient au centre ; celle du centre s'ouvre. */
  scene.addEventListener('click', e => {
    const carte = e.target.closest('.affiche');
    if (!carte || glisse) return;
    const i = cartes.indexOf(carte);
    if (i !== courant) aller(i);
    else ouvrir(i);
  });

  /* Visionneuse */
  const grande = fenetre.querySelector('.visionneuse__img');
  const source = fenetre.querySelector('source');
  function ouvrir(i) {
    if (typeof fenetre.showModal !== 'function') return;
    const img = cartes[i].querySelector('img');
    source.srcset = cartes[i].querySelector('source').srcset;
    grande.src = img.getAttribute('src');
    grande.alt = img.alt;
    fenetre.setAttribute('aria-label', cartes[i].getAttribute('aria-label'));
    fenetre.showModal();
    fenetre.querySelector('[data-visionneuse-fermer]').focus();
  }
  fenetre.querySelector('[data-visionneuse-fermer]').addEventListener('click', () => fenetre.close());
  /* Focus gardé dans la fenêtre : Tab ne sort pas vers le navigateur
     (le seul élément focalisable est le bouton Fermer). */
  fenetre.addEventListener('keydown', e => {
    if (e.key !== 'Tab') return;
    e.preventDefault();
    fenetre.querySelector('[data-visionneuse-fermer]').focus();
  });
  /* Clic hors de l'affiche : sur le fond de la fenêtre elle-même. */
  fenetre.addEventListener('click', e => { if (e.target === fenetre) fenetre.close(); });
  fenetre.addEventListener('close', () => {
    cartes[courant].querySelector('.affiche__agrandir').focus({ preventScroll: true });
  });

  etiquettes(langue);
  document.addEventListener('langchange', e => etiquettes(e.detail));
  mesurer();
  placer();
  /* Largeur d'écran modifiée (rotation, fenêtre) : nouvelles mesures. */
  if ('ResizeObserver' in window) {
    new ResizeObserver(() => { mesurer(); placer(); }).observe(scene);
  }
  racine.classList.add('is-pret');
}
