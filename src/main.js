import * as THREE from 'three';
import { CHAPTERS, HOTSPOTS } from './data/chapters.js';
import { buildTajMahalWorld } from './scene/TajMahalBuilder.js';
import { SkyAtmosphere } from './scene/SkyAtmosphere.js';
import { CameraRig } from './scene/CameraRig.js';

// --- DOM References ---
const canvas = document.getElementById('taj-canvas');
const heroOverlay = document.getElementById('hero-overlay');
const scrollCue = document.getElementById('scroll-cue');
const chapterCard = document.getElementById('chapter-card');
const chapterIndexEl = document.getElementById('chapter-index');
const chapterEraEl = document.getElementById('chapter-era');
const chapterTitleEl = document.getElementById('chapter-title');
const chapterSubtitleEl = document.getElementById('chapter-subtitle');
const chapterDescEl = document.getElementById('chapter-desc');
const chapterProgressFill = document.getElementById('chapter-progress-fill');
const chapterRail = document.getElementById('chapter-rail');

const prevBtn = document.getElementById('prev-chapter-btn');
const nextBtn = document.getElementById('next-chapter-btn');
const toggleModeBtn = document.getElementById('toggle-mode-btn');
const modeBtnLabel = document.getElementById('mode-btn-label');
const resumeScrollBtn = document.getElementById('resume-scroll-btn');
const freeExploreBar = document.getElementById('free-explore-bar');

const hotspotLayer = document.getElementById('hotspot-layer');
const toggleHotspotsBtn = document.getElementById('toggle-hotspots-btn');
const hotspotCard = document.getElementById('hotspot-card');
const hsCardSub = document.getElementById('hs-card-sub');
const hsCardTitle = document.getElementById('hs-card-title');
const hsCardDesc = document.getElementById('hs-card-desc');
const closeHotspotBtn = document.getElementById('close-hotspot-btn');
const hsFlyBtn = document.getElementById('hs-fly-btn');

// --- Renderer & Scene Setup ---
const renderer = new THREE.WebGLRenderer({
  canvas,
  antialias: true,
  powerPreference: 'high-performance'
});
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 0.98;
renderer.outputColorSpace = THREE.SRGBColorSpace;

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(44, window.innerWidth / window.innerHeight, 0.5, 900);

const tajWorld = buildTajMahalWorld();
scene.add(tajWorld.root);

const skyAtmosphere = new SkyAtmosphere(scene, renderer, tajWorld);
const cameraRig = new CameraRig(camera, canvas);

// --- Build Chapter Rail & Hotspot Pins ---
const railDots = [];
CHAPTERS.forEach((chap, idx) => {
  const dot = document.createElement('button');
  dot.type = 'button';
  dot.className = 'rail-dot';
  dot.dataset.label = `${chap.index} · ${chap.title}`;
  dot.setAttribute('aria-label', `Jump to ${chap.title}`);
  dot.addEventListener('click', () => scrollToChapter(idx));
  chapterRail.appendChild(dot);
  railDots.push(dot);
});

let hotspotsVisible = true;
let activeHotspot = null;
const hotspotElements = HOTSPOTS.map((hs) => {
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'hotspot-pin';
  btn.innerHTML = `<span class="beacon hotspot-beacon"></span><span class="hotspot-label">${hs.title}</span>`;
  btn.addEventListener('click', (e) => {
    e.stopPropagation();
    selectHotspot(hs, btn);
  });
  hotspotLayer.appendChild(btn);
  return { data: hs, el: btn, worldPos: new THREE.Vector3(...hs.position) };
});

function selectHotspot(hs, btnEl) {
  activeHotspot = hs;
  hotspotElements.forEach((item) => item.el.classList.toggle('is-selected', item.el === btnEl));
  hsCardSub.textContent = hs.subtitle;
  hsCardTitle.textContent = hs.title;
  hsCardDesc.textContent = hs.description;
  hotspotCard.classList.remove('is-hidden');
}

function closeHotspot() {
  activeHotspot = null;
  hotspotElements.forEach((item) => item.el.classList.remove('is-selected'));
  hotspotCard.classList.add('is-hidden');
}

closeHotspotBtn.addEventListener('click', closeHotspot);

hsFlyBtn.addEventListener('click', () => {
  if (!activeHotspot) return;
  const target = new THREE.Vector3(...activeHotspot.position);
  // Compute a flattering vantage point offset toward the Charbagh side (+Z, +X, slightly elevated)
  const offset = new THREE.Vector3(16, 8, 22);
  if (target.x < -10) offset.set(22, 8, 16);
  const camGoal = target.clone().add(offset);
  setExploreMode(true, [camGoal.x, camGoal.y, camGoal.z], [target.x, target.y, target.z]);
});

toggleHotspotsBtn.addEventListener('click', () => {
  hotspotsVisible = !hotspotsVisible;
  toggleHotspotsBtn.classList.toggle('is-active', hotspotsVisible);
  hotspotLayer.classList.toggle('is-hidden', !hotspotsVisible);
  if (!hotspotsVisible) closeHotspot();
});

// --- Atmosphere Preset Switching ---
document.querySelectorAll('.atmo-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    const preset = btn.dataset.preset;
    document.querySelectorAll('.atmo-btn').forEach((b) => b.classList.toggle('is-active', b === btn));
    skyAtmosphere.setPreset(preset);
  });
});

// --- Scroll & Chapter Logic ---
let currentChapterIdx = -1;

function getScrollProgress() {
  const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
  return THREE.MathUtils.clamp(window.scrollY / maxScroll, 0, 1);
}

function scrollToChapter(index) {
  const clamped = THREE.MathUtils.clamp(index, 0, CHAPTERS.length - 1);
  if (cameraRig.mode === 'free') {
    setExploreMode(false);
  }
  const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
  const targetY = CHAPTERS[clamped].progress * maxScroll;
  window.scrollTo({ top: targetY, behavior: 'smooth' });
}

function updateChapterUI(progress) {
  // Find nearest chapter threshold
  let activeIdx = 0;
  for (let i = 0; i < CHAPTERS.length; i++) {
    if (progress >= CHAPTERS[i].progress - 0.055) {
      activeIdx = i;
    }
  }

  if (activeIdx !== currentChapterIdx || !chapterTitleEl.textContent) {
    currentChapterIdx = activeIdx;
    const c = CHAPTERS[activeIdx];
    chapterIndexEl.textContent = c.index;
    chapterEraEl.textContent = c.era;
    chapterTitleEl.textContent = c.title;
    chapterSubtitleEl.textContent = c.subtitle;
    chapterDescEl.textContent = c.description;
    railDots.forEach((dot, idx) => dot.classList.toggle('is-active', idx === activeIdx));
  }

  chapterProgressFill.style.width = `${(progress * 100).toFixed(1)}%`;
  const fadeHero = progress > 0.035 || cameraRig.mode === 'free';
  heroOverlay.classList.toggle('is-faded', fadeHero);
  if (scrollCue) scrollCue.classList.toggle('is-faded', fadeHero);
}

prevBtn.addEventListener('click', () => scrollToChapter(currentChapterIdx - 1));
nextBtn.addEventListener('click', () => scrollToChapter(currentChapterIdx + 1));

// --- Free Explore 360 Mode Toggle ---
function setExploreMode(enableFree, goalPos = null, goalLook = null) {
  if (enableFree) {
    document.body.classList.add('free-explore-active');
    cameraRig.enterFreeExplore(goalPos, goalLook);
    modeBtnLabel.textContent = 'Resume Scroll Tour';
    chapterCard.classList.add('is-hidden');
    freeExploreBar.classList.remove('is-hidden');
    heroOverlay.classList.add('is-faded');
    if (scrollCue) scrollCue.classList.add('is-faded');
  } else {
    document.body.classList.remove('free-explore-active');
    cameraRig.resumeScrollTour();
    modeBtnLabel.textContent = '360° Free Explore';
    chapterCard.classList.remove('is-hidden');
    freeExploreBar.classList.add('is-hidden');
    updateChapterUI(getScrollProgress());
  }
}

toggleModeBtn.addEventListener('click', () => {
  setExploreMode(cameraRig.mode === 'scroll');
});

resumeScrollBtn.addEventListener('click', () => setExploreMode(false));

// --- Input Listeners ---
window.addEventListener(
  'scroll',
  () => {
    if (cameraRig.mode !== 'scroll') return;
    const p = getScrollProgress();
    cameraRig.setScrollProgress(p);
    updateChapterUI(p);
  },
  { passive: true }
);

window.addEventListener('pointermove', (e) => {
  const nx = (e.clientX / window.innerWidth) * 2 - 1;
  const ny = (e.clientY / window.innerHeight) * 2 - 1;
  cameraRig.setPointer(nx, ny);
});

window.addEventListener('keydown', (e) => {
  if (cameraRig.mode !== 'scroll') {
    if (e.key === 'Escape') setExploreMode(false);
    return;
  }
  if (e.key === 'ArrowDown' || e.key === 'ArrowRight') {
    e.preventDefault();
    scrollToChapter(currentChapterIdx + 1);
  } else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') {
    e.preventDefault();
    scrollToChapter(currentChapterIdx - 1);
  }
});

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

// --- Project 3D Hotspots to Screen ---
const projVec = new THREE.Vector3();
function updateHotspotPositions() {
  if (!hotspotsVisible) return;
  const w = window.innerWidth;
  const h = window.innerHeight;

  hotspotElements.forEach(({ el, worldPos }) => {
    projVec.copy(worldPos).project(camera);
    if (projVec.z > 1 || projVec.z < -1) {
      el.style.opacity = '0';
      el.style.pointerEvents = 'none';
      return;
    }
    const x = (projVec.x * 0.5 + 0.5) * w;
    const y = (-projVec.y * 0.5 + 0.5) * h;
    const inBounds = x > 40 && x < w - 40 && y > 68 && y < h - 40;
    el.style.opacity = inBounds ? '1' : '0';
    el.style.pointerEvents = inBounds ? 'auto' : 'none';
    el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) translate(-50%, -50%)`;
  });
}

// --- Initialize UI & Animation Loop ---
updateChapterUI(0);
const clock = new THREE.Clock();
let firstFrameRendered = false;

function animate() {
  requestAnimationFrame(animate);
  const dt = clock.getDelta();
  const elapsed = clock.elapsedTime;

  cameraRig.update(dt);
  tajWorld.update(elapsed);
  skyAtmosphere.update(dt, elapsed);
  updateHotspotPositions();

  renderer.render(scene, camera);

  if (!firstFrameRendered) {
    firstFrameRendered = true;
    setTimeout(() => preloader.classList.add('is-done'), 350);
  }
}

animate();
