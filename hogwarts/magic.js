const stars = document.querySelector(".stardust");
if (stars) {
  const dust = document.createDocumentFragment();
  for (let i = 0; i < 57; i++) {
    const mote = document.createElement("i");
    mote.className = i % 9 === 0 ? "mote glint" : "mote";
    mote.style.setProperty("--left", Math.random() * 100 + "%");
    mote.style.setProperty("--top", Math.random() * 97 + "%");
    mote.style.setProperty("--size", (i % 9 === 0 ? 7 : 1 + Math.random() * 1.6) + "px");
    mote.style.setProperty("--period", 2.5 + Math.random() * 3 + "s");
    mote.style.setProperty("--delay", -Math.random() * 6 + "s");
    dust.append(mote);
  }
  stars.append(dust);
}

const portrait = document.querySelector(".portrait-link");
const viewer = document.querySelector(".viewer");
if (portrait && viewer) {
  const finePointer = matchMedia("(hover: hover) and (pointer: fine)");

  function resetTilt() {
    portrait.style.removeProperty("--tilt-x");
    portrait.style.removeProperty("--tilt-y");
  }

  portrait.addEventListener("pointermove", (event) => {
    if (!finePointer.matches) return;
    const box = portrait.getBoundingClientRect();
    const x = (event.clientX - box.left) / box.width - .5;
    const y = (event.clientY - box.top) / box.height - .5;
    portrait.style.setProperty("--tilt-y", (x * 14).toFixed(1) + "deg");
    portrait.style.setProperty("--tilt-x", (-y * 10).toFixed(1) + "deg");
  });
  portrait.addEventListener("pointerleave", resetTilt);

  portrait.addEventListener("click", (event) => {
    if (typeof viewer.showModal !== "function" || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    resetTilt();
    viewer.showModal();
  });
  viewer.querySelector(".close").addEventListener("click", () => viewer.close());
  viewer.addEventListener("click", (event) => {
    if (event.target === viewer) viewer.close();
  });
}

const frogLink = document.querySelector(".frog-link");
const raveDialog = document.querySelector(".rave-dialog");
if (frogLink && raveDialog) {
  const screen = raveDialog.querySelector(".rave-screen");
  const video = screen.querySelector("video");
  const sources = screen.querySelector(".rave-sources");
  let wasFullscreen = false;

  // Keep sources inert until the footer approaches, even if preload="none" is ignored.
  function loadVideo() {
    if (video.firstElementChild) return;
    // Some WebKit builds claim to support every WebM codec, even an invalid one.
    if (video.canPlayType('video/webm; codecs="invalid"') === "probably") {
      sources.content.prepend(sources.content.querySelector('source[type="video/mp4"]'));
    }
    video.append(sources.content);
  }

  if (!navigator.connection?.saveData && "IntersectionObserver" in window) {
    const preload = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      preload.disconnect();
      loadVideo();
    }, { rootMargin: "1400px 0px" });
    preload.observe(frogLink);
  }

  function exitVideoFullscreen() {
    if (document.fullscreenElement === screen) {
      document.exitFullscreen().catch(() => {});
    }
  }

  frogLink.addEventListener("click", (event) => {
    if (typeof raveDialog.showModal !== "function" || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    loadVideo();
    raveDialog.showModal();
    video.controls = false;
    video.play().catch((error) => {
      if (raveDialog.open && error.name !== "AbortError") video.controls = true;
    });
    // The wrapper keeps the close button visible in native fullscreen.
    if (document.fullscreenEnabled) {
      screen.requestFullscreen().then(() => {
        if (!raveDialog.open) exitVideoFullscreen();
      }).catch(() => { /* The dialog already fills the viewport. */ });
    }
  });

  screen.querySelector(".rave-close").addEventListener("click", () => raveDialog.close());
  document.addEventListener("fullscreenchange", () => {
    if (document.fullscreenElement === screen) {
      wasFullscreen = true;
    } else if (wasFullscreen) {
      wasFullscreen = false;
      if (raveDialog.open) raveDialog.close();
    }
  });
  raveDialog.addEventListener("close", () => {
    if (raveDialog.open) return;
    video.pause();
    video.currentTime = 0;
    exitVideoFullscreen();
  });
}

const chapters = document.querySelectorAll(".chronicle section");
if (chapters.length) {
  const dossier = document.getElementById("dossier");
  const navLinks = document.querySelectorAll(".top-nav a");
  const chapterLinks = document.querySelectorAll(".contents a");
  let scheduled = false;

  function markLocation(links, id) {
    for (const link of links) {
      if (link.hash.slice(1) === id) link.setAttribute("aria-current", "location");
      else link.removeAttribute("aria-current");
    }
  }

  function highlightSection() {
    const marker = Math.min(innerHeight * .32, 180);
    let chapter = dossier ? null : chapters[0].id;
    for (const section of chapters) {
      if (section.getBoundingClientRect().top <= marker) chapter = section.id;
    }
    markLocation(chapterLinks, chapter);
    if (dossier) {
      const main = chapter ? "biography" : dossier.getBoundingClientRect().top <= marker ? "dossier" : "card";
      markLocation(navLinks, main);
    }
    scheduled = false;
  }

  function scheduleHighlight() {
    if (!scheduled) {
      scheduled = true;
      requestAnimationFrame(highlightSection);
    }
  }
  addEventListener("scroll", scheduleHighlight, {passive: true});
  addEventListener("resize", scheduleHighlight);
  addEventListener("load", scheduleHighlight);
  highlightSection();
}
