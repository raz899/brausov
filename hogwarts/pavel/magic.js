const portrait = document.querySelector(".portrait-link");
const viewer = document.querySelector(".viewer");
const stars = document.querySelector(".stardust");
const finePointer = matchMedia("(hover: hover) and (pointer: fine)");

function resetTilt() {
  portrait.style.removeProperty("--tilt-x");
  portrait.style.removeProperty("--tilt-y");
}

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

const navLinks = [...document.querySelectorAll(".top-nav a, .contents a")];
const chapters = [...document.querySelectorAll(".chronicle section")];
const dossier = document.getElementById("dossier");
let scheduled = false;

function highlightSection() {
  const marker = Math.min(innerHeight * .32, 180);
  let chapter = null;
  for (const section of chapters) {
    if (section.getBoundingClientRect().top <= marker) chapter = section.id;
  }
  const main = chapter ? "biography" : dossier.getBoundingClientRect().top <= marker ? "dossier" : "card";
  for (const link of navLinks) {
    const active = link.hash.slice(1) === (link.closest(".contents") ? chapter : main);
    if (active) link.setAttribute("aria-current", "location");
    else link.removeAttribute("aria-current");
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
