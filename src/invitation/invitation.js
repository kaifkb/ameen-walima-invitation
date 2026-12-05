"use strict";

// Leave the document readable without scripting. While the envelope is open
// the page is covered and briefly rescaled, so its geometry cannot cue a reveal.
function prepareReveals() {
  if (!("IntersectionObserver" in window)) return;
  document.documentElement.classList.add("reveal-ready");
  let observer;
  function watchPending() {
    if (observer) observer.disconnect();
    const bottomInset = Math.min(144, Math.round(window.innerHeight * .18));
    observer = new IntersectionObserver((entries, source) => {
      for (const entry of entries) {
        if (entry.isIntersecting && entry.intersectionRatio >= .12) {
          entry.target.classList.add("arrived");
          source.unobserve(entry.target);
        }
      }
    }, {rootMargin: `0px 0px -${bottomInset}px 0px`, threshold: .12});
    document.querySelectorAll("[data-reveal]:not(.arrived)").forEach(el => observer.observe(el));
  }
  function start() {
    watchPending();
    let resizeFrame;
    window.addEventListener("resize", () => {
      cancelAnimationFrame(resizeFrame);
      resizeFrame = requestAnimationFrame(watchPending);
    });
  }
  document.addEventListener("focusin", event => {
    for (let el = event.target; el instanceof Element; el = el.parentElement) {
      if (el.hasAttribute("data-reveal")) el.classList.add("arrived");
    }
  });
  if (envelope.open) envelope.addEventListener("close", start, {once:true});
  else start();
}

const garden = document.querySelector(".painting");
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
let gardenInView = true;

function updateGarden() {
  garden.classList.toggle("in-motion", !reducedMotion.matches && gardenInView && !document.hidden);
}
if ("IntersectionObserver" in window) {
  const gardenObserver = new IntersectionObserver(([entry]) => {
    gardenInView = entry.isIntersecting;
    updateGarden();
  });
  gardenObserver.observe(garden);
}
if (reducedMotion.addEventListener) reducedMotion.addEventListener("change", updateGarden);
else reducedMotion.addListener(updateGarden);
document.addEventListener("visibilitychange", updateGarden);
updateGarden();

const music = document.querySelector("#wedding-music");
const musicButton = document.querySelector("#music-toggle");
const musicLabel = musicButton.querySelector("span");
const musicIcon = musicButton.querySelector("use");
const notice = document.querySelector(".music-notice");
let hasPlayed = false;
let resumeWhenVisible = false;
let attempt = 0;
music.volume = 0.56;
musicButton.hidden = false;

function updateMusicControl() {
  const audible = !music.paused && !music.muted;
  const action = audible ? "Mute" : (hasPlayed ? "Unmute" : "Play music");
  musicButton.setAttribute("aria-pressed", String(audible));
  musicButton.title = localize(audible ? "Mute background music" : "Play background music");
  musicIcon.setAttribute("href", audible ? "#music-on" : "#music-off");
  musicLabel.textContent = localize(action);
}
async function playMusic() {
  const currentAttempt = ++attempt;
  notice.textContent = "";
  music.muted = false;
  try {
    await music.play();
  } catch (error) {
    if (currentAttempt !== attempt || error.name === "AbortError") return;
    if (error.name !== "NotAllowedError") {
      notice.textContent = localize("Music couldn’t load. Tap the music button to try again.");
    }
    updateMusicControl();
  }
}
music.addEventListener("playing", () => {
  hasPlayed = true;
  updateMusicControl();
});
for (const event of ["play", "pause", "volumechange", "ended"]) {
  music.addEventListener(event, updateMusicControl);
}
musicButton.addEventListener("click", () => {
  resumeWhenVisible = false;
  if (!music.paused && !music.muted) {
    attempt++;
    music.muted = true;
    music.pause();
  } else {
    if (music.error) music.load();
    playMusic();
  }
  updateMusicControl();
});
document.addEventListener("visibilitychange", () => {
  if (document.hidden) {
    resumeWhenVisible = !music.paused && !music.muted;
    music.pause();
  } else if (resumeWhenVisible) {
    resumeWhenVisible = false;
    playMusic();
  }
});

const envelope = document.querySelector("#envelope-intro");
const innerPage = document.querySelector(".invitation-page");

// Keep the card behind the photographed pocket until its bottom edge
// clears the opening. The same sheet then carries its painting into place.
async function unfoldPage() {
  const letter = envelope.querySelector(".envelope-letter");
  const lift = letter.getAnimations()[0];
  if (lift) {
    try { await lift.finished; }
    catch (error) { if (error.name === "AbortError") return; throw error; }
  }
  if (!envelope.open || reducedMotion.matches) return;

  const art = letter.querySelector(".letter-garden");
  const inscription = letter.querySelector(".letter-inscription");
  const paper = letter.getBoundingClientRect();
  const picture = art.getBoundingClientRect();
  const text = inscription.getBoundingClientRect();
  innerPage.classList.add("unfolding");
  const destination = innerPage.querySelector(".painting > img").getBoundingClientRect();
  const frame = envelope.getBoundingClientRect();

  function box(x, y, width, height) {
    return {left:x+"px", top:y+"px", width:width+"px", height:height+"px"};
  }
  const paperStart = box(paper.left,paper.top,paper.width,paper.height);
  const artStart = box(picture.left-paper.left,picture.top-paper.top,picture.width,picture.height);
  letter.style.animation = "none";
  letter.classList.add("extracted-letter");
  envelope.append(letter);
  Object.assign(letter.style, paperStart, {borderWidth:"0"});
  Object.assign(art.style, artStart);
  Object.assign(inscription.style, box(text.left-paper.left,text.top-paper.top,text.width,text.height));

  const duration = 1750;
  const timing = {duration, easing:"cubic-bezier(.4,.06,.22,1)", fill:"both"};
  const expansion = letter.animate([paperStart, box(0,0,frame.width,frame.height)],timing);
  art.animate([artStart, box(destination.left,destination.top,destination.width,destination.height)],timing);
  inscription.animate([{opacity:1},{opacity:0}],{duration:780,fill:"forwards"});
  const handoff = envelope.animate([
    {opacity:1},{opacity:1,offset:.79},{opacity:0}
  ],{duration:duration+450,fill:"both"});
  try {
    await Promise.all([expansion.finished,handoff.finished]);
  } finally {
    innerPage.classList.remove("unfolding");
  }
}
if (!location.hash && typeof envelope.showModal === "function") {
  envelope.showModal();
  const opener = envelope.querySelector(".open-invitation");
  opener.addEventListener("click", async () => {
    if (envelope.classList.contains("opening")) return;
    // Start playback during the seal tap, before the opening animation awaits.
    void playMusic();
    dockLanguageIsland();
    if (reducedMotion.matches) {
      envelope.close();
      return;
    }
    envelope.classList.add("opening");
    try {
      if (typeof innerPage.animate === "function") await unfoldPage();
    } finally {
      if (envelope.open) envelope.close();
    }
  });
  envelope.addEventListener("close", () => {
    document.querySelector("#title").focus({preventScroll:true});
  }, {once:true});
}

setupLanguageIsland();
prepareReveals();
