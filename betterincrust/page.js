// Page de présentation de BetterIncrust : la démonstration de l'ouverture et le
// lecteur d'essai. Aucune requête vers un autre site, rien n'est enregistré.
"use strict";
const T = JSON.parse(document.getElementById("textes").textContent);
const $ = (id) => document.getElementById(id);
const VIDEOS = ["spring", "coffee", "wing"];
const calme = matchMedia("(prefers-reduced-motion: reduce)").matches;
const dire = (texte, n) => texte.replace("{n}", n);

/* ------------------------------------------------ démonstration (simulée) */
{
  const page = $("demo-page"), fenetre = $("fenetre"), petite = $("demo-fenetre");
  const etroit = matchMedia("(max-width: 1020px)");
  let i = 0, changements = 0, avec = true, marche = !calme, minuterie = 0;

  const montrer = () => {
    for (const v of [page, petite]) {
      v.poster = `media/${VIDEOS[i]}.webp`;
      v.src = `media/${VIDEOS[i]}-boucle.webm`;
      if (marche) v.play().catch(() => {}); else v.load();
    }
    document.querySelectorAll(".file li").forEach((e, n) => e.toggleAttribute("aria-current", n === i));
  };
  const constater = () => {
    const texte = !changements ? T.constat_debut
      : fenetre.hidden ? T.constat_ferme : changements === 1 ? T.constat_un : dire(T.constat_reste, changements);
    $("constat").textContent = texte;
    if (!fenetre.hidden) $("legende").textContent = texte;
    $("prise").hidden = fenetre.hidden; // comme Firefox : le lecteur de la page est noir pendant l'incrustation
  };
  const suivante = () => {
    i = (i + 1) % VIDEOS.length;
    changements++;
    if (!avec) fenetre.hidden = true;
    montrer();
    constater();
  };
  const programmer = () => {
    clearInterval(minuterie);
    if (marche) minuterie = setInterval(() => { if (!document.hidden) suivante(); }, 5000);
    $("demo-pause").textContent = marche ? T.pause : T.lecture;
  };

  $("demo-suivante").addEventListener("click", () => { suivante(); programmer(); });
  $("demo-pause").addEventListener("click", () => {
    marche = !marche;
    for (const v of [page, petite]) if (marche) v.play().catch(() => {}); else v.pause();
    programmer();
  });
  for (const r of document.querySelectorAll("input[name=mode]")) r.addEventListener("change", () => {
    avec = r.value === "avec";
    changements = 0;
    fenetre.hidden = false;
    montrer(); constater(); programmer();
  });
  $("fermer").addEventListener("click", () => { fenetre.hidden = true; $("prise").hidden = true; });
  // La fenêtre quitte le coin quand le vrai lecteur d'essai est à l'écran.
  new IntersectionObserver(([e]) => { fenetre.style.visibility = e.isIntersecting && !etroit.matches ? "hidden" : ""; },
    { threshold: 0.15 }).observe($("essai"));
  // Sur un petit écran, elle reste sur la démonstration.
  const placer = () => (etroit.matches ? $("cadre") : document.body).append(fenetre);
  etroit.addEventListener("change", placer);
  placer(); montrer(); constater(); programmer();
}

/* ------------------------------------------------------- lecteur d'essai (réel) */
{
  const scene = $("scene");
  let i = 0, passes = 0;
  let v = scene.querySelector("video");

  const etat = () => {
    const p = document.pictureInPictureElement;
    $("etat-incrust").textContent = p ? T.etat_ouverte : T.etat_fermee;
    $("etat-passes").textContent = passes;
    $("lire").textContent = v.paused ? T.lire : T.mettre_pause;
  };
  const ecouter = (x) => {
    for (const t of ["play", "pause", "enterpictureinpicture", "leavepictureinpicture"]) x.addEventListener(t, () => setTimeout(etat, 150));
    x.addEventListener("ended", suivante);
    x.addEventListener("click", basculer);
  };
  const neuve = () => {
    const x = document.createElement("video");
    x.playsInline = true;
    x.setAttribute("aria-label", T.essai_video);
    ecouter(x);
    return x;
  };
  function basculer() { if (v.paused) v.play().catch(() => {}); else v.pause(); }

  function suivante() {
    i = (i + 1) % VIDEOS.length;
    const adresse = `media/${VIDEOS[i]}.webm`;
    const facon = document.querySelector("input[name=facon]:checked").value;
    const ouverte = !!document.pictureInPictureElement;
    if (facon === "remplace") {           // comme Facebook Reels
      v.pause(); v.removeAttribute("src"); v.load(); v.remove();
      v = neuve(); v.src = adresse; scene.append(v);
    } else if (facon === "deplace") {     // comme YouTube Shorts
      const boite = document.createElement("div");
      boite.style.height = "100%";
      boite.append(v); scene.replaceChildren(boite);
      v.src = adresse;
    } else {                              // comme Twitch
      v.removeAttribute("src"); v.load();
      setTimeout(() => { v.src = adresse; v.play().catch(() => {}); }, 1500);
    }
    if (facon !== "vide") v.play().catch(() => {});
    setTimeout(() => { if (ouverte && document.pictureInPictureElement) passes++; etat(); }, 3000);
  }

  ecouter(v);
  $("lire").addEventListener("click", basculer);
  $("suivante").addEventListener("click", suivante);

  const firefox = /firefox/i.test(navigator.userAgent) && !/android|mobile/i.test(navigator.userAgent);
  $("etat-extension").textContent = window.__betterIncrust ? T.ext_oui : T.ext_non;
  if (!firefox) { $("avis").hidden = false; $("avis").textContent = T.avis_navigateur; }
  etat();
}

// Menu des langues : se referme avec Échap, ou d'un clic ailleurs.
(() => {
  const menu = document.querySelector("header details");
  if (!menu) return;
  document.addEventListener("click", (e) => { if (!menu.contains(e.target)) menu.open = false; });
  menu.addEventListener("keydown", (e) => {
    if (e.key !== "Escape" || !menu.open) return;
    menu.open = false;
    menu.querySelector("summary").focus();
  });
})();
