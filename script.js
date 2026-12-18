document.getElementById("year").textContent = new Date().getFullYear();

// ==========================================
// DOWNLOAD NEXT PAGE & DONATION AD LOGIC
// ==========================================
const downloadPageOverlay = document.getElementById("downloadPageOverlay");
const donateOverlay = document.getElementById("donateOverlay");
const donateModal = document.getElementById("donateModal");

let pendingReadAfterDonate = false;

function openDownloadPage() {
  downloadPageOverlay.classList.add("open");
  document.body.style.overflow = "hidden";
}

function closeDownloadPage() {
  downloadPageOverlay.classList.remove("open");
  document.body.style.overflow = readerOverlay.classList.contains("open") ? "hidden" : "";
}

function handleNextPageDownload() {
  showToast("Downloading Book PDF...");
  // Download start hone ke foran baad Donation Pop automatic open hoga
  setTimeout(() => {
    openDonateFromDownload();
  }, 450);
}

function openDonateFromDownload() {
  pendingReadAfterDonate = false;
  donateModal.classList.add("from-left");
  donateOverlay.classList.add("open");
}

// ==========================================
// READ BOOK -> DONATION POP (AD) -> CROSS -> READER
// ==========================================
function openReaderWithAd() {
  pendingReadAfterDonate = true;
  donateModal.classList.remove("from-left");
  donateOverlay.classList.add("open");
}

// ==========================================
// DONATION MODAL
// ==========================================
function openDonate() {
  pendingReadAfterDonate = false;
  donateModal.classList.remove("from-left");
  donateOverlay.classList.add("open");
}

function closeDonate() {
  donateOverlay.classList.remove("open");
  donateModal.classList.remove("from-left");

  if (pendingReadAfterDonate) {
    pendingReadAfterDonate = false;
    openReader();
  }
}

function pickAmt(amt, el) {
  document.querySelectorAll(".amt-pill").forEach(p => p.classList.remove("active"));
  el.classList.add("active");
  document.getElementById("epAmtTag").textContent = "Rs. " + amt;
}

function copyEP() {
  const num = "03495310676";
  if (navigator.clipboard && window.isSecureContext) {
    navigator.clipboard.writeText(num)
      .then(() => showToast("EasyPaisa Copied: " + num))
      .catch(() => fallbackCopy(num));
  } else { fallbackCopy(num); }
}

function fallbackCopy(text) {
  const ta = document.createElement("textarea");
  ta.value = text; ta.style.position = "fixed"; ta.style.opacity = "0";
  document.body.appendChild(ta); ta.select();
  try { document.execCommand("copy"); showToast("EasyPaisa Copied: " + text); }
  catch (e) { showToast("Number: " + text); }
  document.body.removeChild(ta);
}

function showToast(msg) {
  const t = document.getElementById("toast");
  t.textContent = msg; t.classList.add("show");
  setTimeout(() => t.classList.remove("show"), 2500);
}

// ==========================================
// 5 MUSIC TRACKS PLAYER
// ==========================================
const bgMusic = document.getElementById("bgMusic");
const eqBars = document.getElementById("eqBars");
let activeTrack = null;

function selectMusic(num) {
  const file = `music${num}.mp3`;
  const pills = document.querySelectorAll(".music-pill");
  if (activeTrack === num) { togglePlayPause(); return; }
  activeTrack = num;
  pills.forEach(p => p.classList.toggle("active", Number(p.dataset.track) === num));
  bgMusic.src = file;
  bgMusic.play().then(() => {
    eqBars.classList.add("playing");
    showToast(`Playing Music ${num}`);
  }).catch(() => {
    eqBars.classList.remove("playing");
    showToast(`${file} Spck folder mein add karein`);
  });
}

function togglePlayPause() {
  if (!activeTrack) { selectMusic(1); return; }
  if (bgMusic.paused) {
    bgMusic.play().then(() => { eqBars.classList.add("playing"); showToast(`Music ${activeTrack} Resumed`); })
      .catch(() => showToast(`music${activeTrack}.mp3 nahi mili`));
  } else {
    bgMusic.pause(); eqBars.classList.remove("playing"); showToast("Music Paused");
  }
}

function stopBgMusic() {
  if (!bgMusic.paused) {
    bgMusic.pause();
    eqBars.classList.remove("playing");
  }
}

// ==========================================
// HD BOOK READER
// ==========================================
if (window.pdfjsLib) {
  pdfjsLib.GlobalWorkerOptions.workerSrc =
    "https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/pdf.worker.min.js";
}

const readerOverlay = document.getElementById("readerOverlay");
const readerStage = document.getElementById("readerStage");
const transformLayer = document.getElementById("transformLayer");
const canvas = document.getElementById("pdfCanvas");
const ctx = canvas.getContext("2d", { alpha: false });
const readerStatus = document.getElementById("readerStatus");
const readerSpinner = document.getElementById("readerSpinner");
const readerStatusText = document.getElementById("readerStatusText");
const fallbackActions = document.getElementById("fallbackActions");
const pageCounter = document.getElementById("pageCounter");
const zoomResetPill = document.getElementById("zoomResetPill");
const zoomPercent = document.getElementById("zoomPercent");
const arrowPrev = document.getElementById("arrowPrev");
const arrowNext = document.getElementById("arrowNext");
const bookEndBtn = document.getElementById("bookEndBtn");
const themeBtn = document.getElementById("themeBtn");
const readerBottom = document.getElementById("readerBottom");
const zoomOutBtn = document.getElementById("zoomOutBtn");
const zoomInBtn = document.getElementById("zoomInBtn");

// In-book Video elements
const inbookVideoWrap = document.getElementById("inbookVideoWrap");
const videoUnfoldCard = document.getElementById("videoUnfoldCard");
const endingVideo = document.getElementById("endingVideo");
const videoMissingNote = document.getElementById("videoMissingNote");
const postVideoActions = document.getElementById("postVideoActions");

let pdfDoc = null;
let currentPage = 1;
let totalPages = 1;
let isRendering = false;
let pendingPage = null;
let isEndingActive = false;

let scale = 1, panX = 0, panY = 0, fitScale = 1, cssW = 300, cssH = 450;
let themeIndex = 0; // 0 = White/Light, 1 = Sepia, 2 = Night/Dark
let arrowTimer = null;
let hdZoomTimer = null;

function showArrows() {
  if (isEndingActive) return;
  arrowPrev.classList.remove("hidden-arrow");
  arrowNext.classList.remove("hidden-arrow");
  clearTimeout(arrowTimer);
  arrowTimer = setTimeout(() => {
    arrowPrev.classList.add("hidden-arrow");
    arrowNext.classList.add("hidden-arrow");
  }, 3000);
}

function openReader() {
  resetEndingScene();
  readerOverlay.classList.add("open");
  document.body.style.overflow = "hidden";
  showArrows();
  if (!pdfDoc) loadBookPDF();
  else renderPage(currentPage);
}

function closeReader() {
  endingVideo.pause();
  resetEndingScene();
  readerOverlay.classList.remove("open");
  document.body.style.overflow = downloadPageOverlay.classList.contains("open") ? "hidden" : "";
  clearTimeout(arrowTimer);
  stopBgMusic();
}

function loadBookPDF() {
  if (!window.pdfjsLib) {
    showReaderError("Reader load nahi hua (Internet check karein) ya PDF open karein.");
    return;
  }
  readerStatus.classList.add("show");
  readerSpinner.style.display = "block";
  fallbackActions.style.display = "none";
  readerStatusText.textContent = "Loading HD Book...";

  pdfjsLib.getDocument("book.pdf").promise.then((pdf) => {
    pdfDoc = pdf;
    totalPages = pdf.numPages;
    readerStatus.classList.remove("show");
    renderPage(currentPage);
  }).catch(() => {
    showReaderError("book.pdf nahi mili. Spck mein file ka naam 'book.pdf' rakhein.");
  });
}

function showReaderError(msg) {
  readerStatus.classList.add("show");
  readerSpinner.style.display = "none";
  readerStatusText.textContent = msg;
  fallbackActions.style.display = "flex";
}

function renderPage(num, swipeDir = 0, targetZoom = 1) {
  if (!pdfDoc) return;
  if (isRendering) { pendingPage = num; return; }
  isRendering = true;

  pdfDoc.getPage(num).then((page) => {
    const stageW = readerStage.clientWidth - 12;
    const stageH = readerStage.clientHeight - 12;
    const baseViewport = page.getViewport({ scale: 1 });

    fitScale = Math.min(stageW / baseViewport.width, stageH / baseViewport.height);
    cssW = Math.floor(baseViewport.width * fitScale);
    cssH = Math.floor(baseViewport.height * fitScale);

    // Zero zoom (1x) par bhi ultra-HD crisp text render karein
    const dpr = Math.max(window.devicePixelRatio || 1, 2.5);
    let hdScale = fitScale * dpr * Math.max(targetZoom, 2.25);
    const maxSide = Math.max(baseViewport.width * hdScale, baseViewport.height * hdScale);
    if (maxSide > 3800) hdScale = hdScale * (3800 / maxSide);

    const renderViewport = page.getViewport({ scale: hdScale });
    canvas.width = Math.floor(renderViewport.width);
    canvas.height = Math.floor(renderViewport.height);
    canvas.style.width = cssW + "px";
    canvas.style.height = cssH + "px";

    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";

    return page.render({ canvasContext: ctx, viewport: renderViewport }).promise;
  }).then(() => {
    isRendering = false;
    currentPage = num;
    pageCounter.textContent = `${num} / ${totalPages}`;

    if (num === totalPages && !isEndingActive) bookEndBtn.classList.add("show");
    else bookEndBtn.classList.remove("show");

    if (targetZoom === 1) resetZoom(false);

    if (swipeDir !== 0) {
      transformLayer.classList.remove("animate");
      transformLayer.style.opacity = "0.25";
      transformLayer.style.transform = `translate(${swipeDir * 60}px, 0px) scale(1)`;
      requestAnimationFrame(() => {
        transformLayer.classList.add("animate");
        transformLayer.style.opacity = "1";
        transformLayer.style.transform = `translate(0px, 0px) scale(1)`;
      });
    }

    if (pendingPage !== null) {
      const next = pendingPage; pendingPage = null; renderPage(next);
    }
  });
}

function triggerHDZoomRender() {
  clearTimeout(hdZoomTimer);
  if (scale > 1.15 && pdfDoc && !isEndingActive) {
    hdZoomTimer = setTimeout(() => renderPage(currentPage, 0, scale), 150);
  }
}

function prevPage() {
  if (isEndingActive || currentPage <= 1 || !pdfDoc) return;
  renderPage(currentPage - 1, -1);
  showArrows();
}

function nextPage() {
  if (isEndingActive || currentPage >= totalPages || !pdfDoc) return;
  renderPage(currentPage + 1, 1);
  showArrows();
}

// Mode Order: 0 = White/Light -> 1 = Tez Sepia -> 2 = Night/Dark
function cycleTheme() {
  themeIndex = (themeIndex + 1) % 3;
  readerStage.classList.remove("dark", "sepia");
  themeBtn.classList.remove("r-btn-active");

  if (themeIndex === 1) {
    readerStage.classList.add("sepia");
    themeBtn.classList.add("r-btn-active");
    showToast("Sepia Mode");
  } else if (themeIndex === 2) {
    readerStage.classList.add("dark");
    themeBtn.classList.add("r-btn-active");
    showToast("Night Mode");
  } else {
    showToast("White Mode");
  }
}

// ==========================================
// FINGER PINCH ZOOM (CENTERED), PAN & SWIPE
// ==========================================
function applyTransform(animate = false) {
  if (animate) transformLayer.classList.add("animate");
  else transformLayer.classList.remove("animate");

  const maxPanX = (cssW * (scale - 1)) / 2 + 30;
  const maxPanY = (cssH * (scale - 1)) / 2 + 30;

  if (scale <= 1) { panX = 0; panY = 0; }
  else {
    panX = Math.max(-maxPanX, Math.min(maxPanX, panX));
    panY = Math.max(-maxPanY, Math.min(maxPanY, panY));
  }

  transformLayer.style.transform = `translate(${panX}px, ${panY}px) scale(${scale})`;

  if (scale > 1.05) {
    zoomResetPill.classList.add("show");
    zoomPercent.textContent = Math.round(scale * 100) + "%";
  } else {
    zoomResetPill.classList.remove("show");
  }
}

function zoomStep(delta) {
  if (isEndingActive) return;
  scale = Math.max(1, Math.min(4, scale + delta));
  applyTransform(true);
  if (scale > 1.15) triggerHDZoomRender();
}

function resetZoom(animate = true) {
  scale = 1; panX = 0; panY = 0; applyTransform(animate);
}

let touchMode = "none", startX = 0, startY = 0, startPanX = 0, startPanY = 0;
let pinchStartDist = 0, pinchStartScale = 1, swipeDeltaX = 0, swipeDeltaY = 0, lastTapTime = 0;

function getTouchDist(t1, t2) { return Math.hypot(t1.clientX - t2.clientX, t1.clientY - t2.clientY); }

readerStage.addEventListener("touchstart", (e) => {
  if (!pdfDoc || isEndingActive) return;
  if (e.touches.length === 2) {
    touchMode = "pinch";
    pinchStartDist = getTouchDist(e.touches[0], e.touches[1]);
    pinchStartScale = scale;
    return;
  }
  if (e.touches.length === 1) {
    const now = Date.now();
    if (now - lastTapTime < 270) {
      if (scale > 1.1) resetZoom(true);
      else { scale = 2.3; panX = 0; panY = 0; applyTransform(true); triggerHDZoomRender(); }
      lastTapTime = 0; touchMode = "none"; return;
    }
    lastTapTime = now;
    startX = e.touches[0].clientX; startY = e.touches[0].clientY;
    swipeDeltaX = 0; swipeDeltaY = 0;
    if (scale > 1.05) { touchMode = "pan"; startPanX = panX; startPanY = panY; }
    else { touchMode = "swipe"; }
  }
}, { passive: true });

readerStage.addEventListener("touchmove", (e) => {
  if (!pdfDoc || isEndingActive) return;
  if (touchMode === "pinch" && e.touches.length === 2) {
    scale = Math.max(1, Math.min(4, pinchStartScale * (getTouchDist(e.touches[0], e.touches[1]) / pinchStartDist)));
    applyTransform(false); return;
  }
  if (touchMode === "pan" && e.touches.length === 1) {
    panX = startPanX + (e.touches[0].clientX - startX);
    panY = startPanY + (e.touches[0].clientY - startY);
    applyTransform(false); return;
  }
  if (touchMode === "swipe" && e.touches.length === 1) {
    swipeDeltaX = e.touches[0].clientX - startX;
    swipeDeltaY = e.touches[0].clientY - startY;
    transformLayer.classList.remove("animate");
    transformLayer.style.transform = `translate(${swipeDeltaX * 0.45}px, 0px) scale(1)`;
  }
}, { passive: true });

readerStage.addEventListener("touchend", (e) => {
  if (isEndingActive) return;
  if (touchMode === "pinch") {
    if (e.touches.length < 2) {
      if (scale < 1.05) resetZoom(true);
      else triggerHDZoomRender();
      touchMode = "none";
    }
    return;
  }
  if (touchMode === "swipe") {
    if (swipeDeltaX < -55 && currentPage < totalPages) nextPage();
    else if (swipeDeltaX > 55 && currentPage > 1) prevPage();
    else {
      transformLayer.classList.add("animate");
      transformLayer.style.transform = `translate(0px, 0px) scale(1)`;
      if (Math.abs(swipeDeltaX) < 10 && Math.abs(swipeDeltaY) < 10) showArrows();
    }
  }
  touchMode = "none";
});

window.addEventListener("resize", () => {
  if (readerOverlay.classList.contains("open") && pdfDoc && !isEndingActive) {
    renderPage(currentPage, 0, scale);
  }
});

// ==========================================
// BOOK END: PAGE FOLD -> VIDEO UNFOLD IN BOOK SURROUNDING
// ==========================================
function triggerBookEnd() {
  isEndingActive = true;
  stopBgMusic();
  clearTimeout(arrowTimer);

  bookEndBtn.classList.remove("show");
  arrowPrev.classList.add("hidden-arrow");
  arrowNext.classList.add("hidden-arrow");
  zoomResetPill.classList.remove("show");
  readerBottom.classList.add("hidden-bar");
  zoomOutBtn.style.display = "none";
  zoomInBtn.style.display = "none";

  videoMissingNote.classList.remove("show");
  postVideoActions.classList.remove("show");
  endingVideo.style.display = "block";
  endingVideo.currentTime = 0;
  endingVideo.muted = false;
  endingVideo.volume = 1.0;

  resetZoom(false);
  transformLayer.classList.add("fold-away");

  inbookVideoWrap.classList.add("active");
  setTimeout(() => {
    videoUnfoldCard.classList.add("unfolded");
  }, 320);

  endingVideo.play().catch(() => {
    showToast("Video play karne ke liye screen tap karein");
  });
}

endingVideo.addEventListener("ended", () => {
  postVideoActions.classList.add("show");
});

endingVideo.addEventListener("error", () => {
  endingVideo.style.display = "none";
  videoMissingNote.classList.add("show");
  postVideoActions.classList.add("show");
});

function resetEndingScene() {
  isEndingActive = false;
  transformLayer.classList.remove("fold-away");
  inbookVideoWrap.classList.remove("active");
  videoUnfoldCard.classList.remove("unfolded");
  postVideoActions.classList.remove("show");
  readerBottom.classList.remove("hidden-bar");
  zoomOutBtn.style.display = "grid";
  zoomInBtn.style.display = "grid";
}