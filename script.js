document.getElementById("year").textContent = new Date().getFullYear();

// Safe localStorage helpers for Android WebView / Spck
function saveStore(key, val) {
  try { localStorage.setItem(key, String(val)); } catch (e) {}
}
function getStore(key, fallback = null) {
  try {
    const v = localStorage.getItem(key);
    return v !== null ? v : fallback;
  } catch (e) { return fallback; }
}

// Prevent accidental double-tap / gesture zoom on outer webpage (keeps PDF reader zoom intact)
document.addEventListener("gesturestart", (e) => {
  if (!e.target.closest("#readerStage")) e.preventDefault();
});

// ==========================================
// TOP SCROLL PROGRESS BAR & SCROLL REVEAL
// ==========================================
const scrollProgressBar = document.getElementById("scrollProgressBar");
window.addEventListener("scroll", () => {
  const docH = document.documentElement.scrollHeight - window.innerHeight;
  const pct = docH > 0 ? Math.min(100, Math.max(0, (window.scrollY / docH) * 100)) : 0;
  if (scrollProgressBar) scrollProgressBar.style.width = pct + "%";
}, { passive: true });

const revealEls = document.querySelectorAll(".reveal");
if ("IntersectionObserver" in window) {
  const io = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add("revealed");
        io.unobserve(entry.target);
      }
    });
  }, { threshold: 0.08 });
  revealEls.forEach(el => io.observe(el));
} else {
  revealEls.forEach(el => el.classList.add("revealed"));
}

function scrollToSection(e, id) {
  if (e) e.preventDefault();
  const el = document.getElementById(id);
  if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
}

// ==========================================
// SEPARATE INTERNAL PAGES (Contact, About, FAQ, Privacy, Terms)
// ==========================================
const infoPageOverlay = document.getElementById("infoPageOverlay");
const infoPageTopTitle = document.getElementById("infoPageTopTitle");
const infoPageBody = document.getElementById("infoPageBody");

const pageTitles = {
  contact: "Contact Us",
  about: "About Us",
  faq: "FAQ",
  privacy: "Privacy Policy",
  terms: "Terms & Conditions"
};

function openInfoPage(pageKey) {
  if (!infoPageOverlay) return;
  document.querySelectorAll(".info-subpage").forEach(p => p.classList.remove("active"));
  const target = document.getElementById("page-" + pageKey);
  if (target) target.classList.add("active");
  if (infoPageTopTitle) infoPageTopTitle.textContent = pageTitles[pageKey] || "Info";
  infoPageOverlay.classList.add("open");
  if (infoPageBody) infoPageBody.scrollTop = 0;
  document.body.style.overflow = "hidden";
}

function closeInfoPage() {
  if (!infoPageOverlay) return;
  infoPageOverlay.classList.remove("open");
  if (!downloadPageOverlay.classList.contains("open") && !readerOverlay.classList.contains("open")) {
    document.body.style.overflow = "";
  }
}

function toggleFaq(btn) {
  const item = btn.closest(".faq-item");
  if (!item) return;
  item.classList.toggle("open");
}

function sendContactViaWhatsApp() {
  const name = (document.getElementById("contactName").value || "").trim() || "Reader";
  const subject = (document.getElementById("contactSubject").value || "").trim() || "General Inquiry";
  const msg = (document.getElementById("contactMsg").value || "").trim();
  if (!msg) {
    showToast("Pehle apna message likhein");
    return;
  }
  const fullText = `Assalam o Alaikum Sana Ur Rahman!\n\n*Name:* ${name}\n*Subject:* ${subject}\n*Message:* ${msg}`;
  window.open(`https://wa.me/923495310676?text=${encodeURIComponent(fullText)}`, "_blank", "noopener");
}

function sendContactViaGmail() {
  const name = (document.getElementById("contactName").value || "").trim() || "Reader";
  const subject = (document.getElementById("contactSubject").value || "").trim() || "Message from Book Website";
  const msg = (document.getElementById("contactMsg").value || "").trim();
  if (!msg) {
    showToast("Pehle apna message likhein");
    return;
  }
  const email = "sanaurrahman.author@gmail.com";
  const body = `Name: ${name}\n\n${msg}`;
  window.location.href = `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

// ==========================================
// LOVE THIS BOOK COUNTER + SHARE + QUOTES + WHATSAPP REVIEW
// ==========================================
const loveBookBtn = document.getElementById("loveBookBtn");
const loveCountEl = document.getElementById("loveCount");
let hasLovedBook = getStore("tmld_loved") === "1";
let loveCountVal = Number(getStore("tmld_love_count", "128"));

function syncLoveUI() {
  if (loveCountEl) loveCountEl.textContent = loveCountVal;
  if (loveBookBtn) loveBookBtn.classList.toggle("loved", hasLovedBook);
}
syncLoveUI();

function toggleLoveBook() {
  hasLovedBook = !hasLovedBook;
  loveCountVal = hasLovedBook ? loveCountVal + 1 : Math.max(128, loveCountVal - 1);
  saveStore("tmld_loved", hasLovedBook ? "1" : "0");
  saveStore("tmld_love_count", loveCountVal);
  syncLoveUI();
  if (hasLovedBook) showToast("Thank you for loving the book!");
}

function shareBook() {
  const shareTitle = "The Man Looking For Death — Sana Ur Rahman";
  const shareText = "Read or download 'The Man Looking For Death' by Sana Ur Rahman!";
  const shareUrl = window.location.href;

  if (navigator.share) {
    navigator.share({ title: shareTitle, text: shareText, url: shareUrl }).catch(() => {});
  } else {
    copyTextSilent(`${shareText} ${shareUrl}`, "Book Link Copied!");
  }
}

function copyQuote(elId) {
  const el = document.getElementById(elId);
  if (!el) return;
  copyTextSilent(`"${el.textContent.trim()}" — The Man Looking For Death (Sana Ur Rahman)`, "Quote Copied!");
}

function shareQuoteWA(elId) {
  const el = document.getElementById(elId);
  if (!el) return;
  const msg = `"${el.textContent.trim()}"\n\n— *The Man Looking For Death* by Sana Ur Rahman`;
  window.open(`https://wa.me/?text=${encodeURIComponent(msg)}`, "_blank", "noopener");
}

function sendReviewToWhatsApp() {
  const name = (document.getElementById("reviewName").value || "").trim() || "A Reader";
  const msg = (document.getElementById("reviewMsg").value || "").trim();
  if (!msg) {
    showToast("Pehle apna review ya message likhein");
    return;
  }
  const fullText = `Assalam o Alaikum Sana Ur Rahman!\n\n*Book Review from:* ${name}\n*Book:* The Man Looking For Death\n*Message:* ${msg}`;
  window.open(`https://wa.me/923495310676?text=${encodeURIComponent(fullText)}`, "_blank", "noopener");
}

function copyTextSilent(text, successMsg) {
  if (navigator.clipboard && window.isSecureContext) {
    navigator.clipboard.writeText(text)
      .then(() => showToast(successMsg))
      .catch(() => fallbackCopy(text, successMsg));
  } else {
    fallbackCopy(text, successMsg);
  }
}

// ==========================================
// HEADER DONATE HEART: 3s PINK <-> WHITE + PUNCHY SPARKS
// ==========================================
const navHeartWrap = document.getElementById("navHeartWrap");
const navDonateHeart = document.getElementById("navDonateHeart");
let isHeartPink = false;

function spawnHeartParticles(colorType) {
  if (!navHeartWrap) return;
  const count = 8;
  for (let i = 0; i < count; i++) {
    const dot = document.createElement("span");
    dot.className = `heart-spark-dot ${colorType === "pink" ? "spark-pink" : "spark-white"}`;

    const angle = (Math.PI * 2 * i) / count + (Math.random() * 0.4 - 0.2);
    const dist = 16 + Math.random() * 14;
    dot.style.setProperty("--tx", Math.round(Math.cos(angle) * dist) + "px");
    dot.style.setProperty("--ty", Math.round(Math.sin(angle) * dist) + "px");
    navHeartWrap.appendChild(dot);

    setTimeout(() => dot.remove(), 820);
  }
}

setInterval(() => {
  if (!navDonateHeart) return;
  isHeartPink = !isHeartPink;

  navDonateHeart.classList.remove("is-pink", "is-white", "punch");
  void navDonateHeart.offsetWidth;

  if (isHeartPink) {
    navDonateHeart.classList.add("is-pink", "punch");
    spawnHeartParticles("pink");
  } else {
    navDonateHeart.classList.add("is-white", "punch");
    spawnHeartParticles("white");
  }
}, 3000);

// ==========================================
// CONTINUE READING & BOOKMARK SYNC
// ==========================================
const continueBox = document.getElementById("continueBox");
const continueTitle = document.getElementById("continueTitle");
const continuePct = document.getElementById("continuePct");
const continueFill = document.getElementById("continueFill");
const jumpBookmarkBtn = document.getElementById("jumpBookmarkBtn");
const bmPageText = document.getElementById("bmPageText");

let pendingTargetPage = null;
let pendingSectionRatio = null;

function refreshContinueBanner() {
  const savedPage = Number(getStore("tmld_last_page", "0"));
  const savedTotal = Number(getStore("tmld_total_pages", "0"));
  const savedBookmark = Number(getStore("tmld_bookmark_page", "0"));

  if (savedPage >= 1 && savedTotal >= 1) {
    const pct = Math.min(100, Math.round((savedPage / savedTotal) * 100));
    continueTitle.textContent = `Continue Reading — Page ${savedPage} / ${savedTotal}`;
    continuePct.textContent = pct + "%";
    continueFill.style.width = pct + "%";
    continueBox.classList.add("show");
  }

  if (savedBookmark >= 1) {
    bmPageText.textContent = "P." + savedBookmark;
    jumpBookmarkBtn.style.display = "inline-flex";
  } else {
    jumpBookmarkBtn.style.display = "none";
  }
}
refreshContinueBanner();

function resumeSavedReading() {
  const savedPage = Number(getStore("tmld_last_page", "1"));
  pendingTargetPage = savedPage > 0 ? savedPage : 1;
  pendingSectionRatio = null;
  openReaderWithAd();
}

function jumpToBookmarkedPage() {
  const savedBookmark = Number(getStore("tmld_bookmark_page", "1"));
  pendingTargetPage = savedBookmark > 0 ? savedBookmark : 1;
  pendingSectionRatio = null;
  openReaderWithAd();
}

function openReaderAtRatio(ratio) {
  pendingTargetPage = null;
  pendingSectionRatio = ratio;
  openReaderWithAd();
}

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
  document.body.style.overflow = (readerOverlay.classList.contains("open") || infoPageOverlay.classList.contains("open")) ? "hidden" : "";
}

function handleNextPageDownload() {
  showToast("Downloading Book PDF...");
  setTimeout(() => {
    openDonateFromDownload();
  }, 450);
}

function openDonateFromDownload() {
  pendingReadAfterDonate = false;
  donateModal.classList.add("from-left");
  donateOverlay.classList.add("open");
}

function openReaderWithAd() {
  pendingReadAfterDonate = true;
  donateModal.classList.remove("from-left");
  donateOverlay.classList.add("open");
}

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
  copyTextSilent(num, "EasyPaisa Copied: " + num);
}

function fallbackCopy(text, successMsg = "Copied: " + text) {
  const ta = document.createElement("textarea");
  ta.value = text; ta.style.position = "fixed"; ta.style.opacity = "0";
  document.body.appendChild(ta); ta.select();
  try { document.execCommand("copy"); showToast(successMsg); }
  catch (e) { showToast("Text: " + text); }
  document.body.removeChild(ta);
}

function showToast(msg) {
  const t = document.getElementById("toast");
  t.textContent = msg; t.classList.add("show");
  setTimeout(() => t.classList.remove("show"), 2500);
}

// ==========================================
// COMPACT UPWARD MUSIC LIST (1-5) + PAUSE WITH SOFT RED LINE
// ==========================================
const bgMusic = document.getElementById("bgMusic");
const eqBars = document.getElementById("eqBars");
const musicPopover = document.getElementById("musicPopover");
const musicMenuBtn = document.getElementById("musicMenuBtn");
const musicPauseBtn = document.getElementById("musicPauseBtn");

let activeTrack = null;

function toggleMusicPopover() {
  closeVoicePopover();
  const isOpen = musicPopover.classList.toggle("open");
  musicMenuBtn.classList.toggle("active-btn", isOpen);
}

function closeMusicPopover() {
  musicPopover.classList.remove("open");
  musicMenuBtn.classList.remove("active-btn");
}

function updateMusicPauseUI(isPlaying) {
  if (isPlaying) {
    eqBars.classList.add("playing");
    musicPauseBtn.classList.remove("is-off");
  } else {
    eqBars.classList.remove("playing");
    musicPauseBtn.classList.add("is-off");
  }
}

function selectMusic(num) {
  const file = `music${num}.mp3`;
  const pills = document.querySelectorAll(".up-track-btn");

  activeTrack = num;
  pills.forEach(p => p.classList.toggle("active", Number(p.dataset.track) === num));

  bgMusic.src = file;
  bgMusic.play().then(() => {
    updateMusicPauseUI(true);
  }).catch(() => {
    updateMusicPauseUI(false);
  });

  closeMusicPopover();
}

function togglePlayPause() {
  closeMusicPopover();
  closeVoicePopover();

  if (!activeTrack) {
    selectMusic(1);
    return;
  }

  if (bgMusic.paused) {
    bgMusic.play().then(() => {
      updateMusicPauseUI(true);
    }).catch(() => {
      updateMusicPauseUI(false);
    });
  } else {
    bgMusic.pause();
    updateMusicPauseUI(false);
  }
}

function stopBgMusic() {
  if (!bgMusic.paused) {
    bgMusic.pause();
  }
  updateMusicPauseUI(false);
}

// ==========================================
// BOOK AUDIO READER (TTS) + MALE / FEMALE VOICE SELECTOR
// ==========================================
const audioReadBtn = document.getElementById("audioReadBtn");
const voiceMenuBtn = document.getElementById("voiceMenuBtn");
const voicePopover = document.getElementById("voicePopover");
const voiceMaleBtn = document.getElementById("voiceMaleBtn");
const voiceFemaleBtn = document.getElementById("voiceFemaleBtn");

let isAudioReading = false;
let voiceGender = "male";
let availableVoices = [];

function loadTTSVoices() {
  if (!("speechSynthesis" in window)) return;
  availableVoices = window.speechSynthesis.getVoices() || [];
}
if ("speechSynthesis" in window) {
  loadTTSVoices();
  window.speechSynthesis.onvoiceschanged = loadTTSVoices;
}

function toggleVoicePopover() {
  closeMusicPopover();
  const isOpen = voicePopover.classList.toggle("open");
  voiceMenuBtn.classList.toggle("active-btn", isOpen);
  voiceMenuBtn.classList.toggle("open-arrow", isOpen);
}

function closeVoicePopover() {
  voicePopover.classList.remove("open");
  voiceMenuBtn.classList.remove("active-btn");
  voiceMenuBtn.classList.remove("open-arrow");
}

function setVoiceGender(gender) {
  voiceGender = gender;
  voiceMaleBtn.classList.toggle("active", gender === "male");
  voiceFemaleBtn.classList.toggle("active", gender === "female");
  closeVoicePopover();

  if (isAudioReading) {
    stopBookAudio();
    isAudioReading = true;
    audioReadBtn.classList.add("speaking");
    startBookAudioOnPage(currentPage);
  }
}

function pickVoiceForGender(gender) {
  if (!availableVoices.length) loadTTSVoices();
  const enVoices = availableVoices.filter(v => v.lang && v.lang.toLowerCase().startsWith("en"));
  const pool = enVoices.length ? enVoices : availableVoices;

  const maleKeys = ["male", "david", "mark", "alex", "daniel", "george", "rishi", "james", "tpd", "gbb", "iom", "man"];
  const femaleKeys = ["female", "zira", "samantha", "victoria", "karen", "veena", "lekha", "heera", "susan", "hazel", "sfg", "gba", "ena", "woman"];
  const keys = gender === "male" ? maleKeys : femaleKeys;

  for (const k of keys) {
    const found = pool.find(v => v.name.toLowerCase().includes(k));
    if (found) return found;
  }
  return pool[0] || null;
}

function toggleBookAudio() {
  closeMusicPopover();
  closeVoicePopover();

  if (!("speechSynthesis" in window)) return;
  if (!pdfDoc || isEndingActive) return;

  if (isAudioReading) {
    stopBookAudio();
  } else {
    isAudioReading = true;
    audioReadBtn.classList.add("speaking");
    startBookAudioOnPage(currentPage);
  }
}

function stopBookAudio() {
  isAudioReading = false;
  audioReadBtn.classList.remove("speaking");
  if ("speechSynthesis" in window) {
    window.speechSynthesis.cancel();
  }
}

function startBookAudioOnPage(pageNum) {
  if (!pdfDoc || !isAudioReading || isEndingActive) return;
  window.speechSynthesis.cancel();

  pdfDoc.getPage(pageNum).then((page) => page.getTextContent()).then((textContent) => {
    if (!isAudioReading) return;

    const text = textContent.items.map(item => item.str).join(" ").replace(/\s+/g, " ").trim();
    if (!text) {
      stopBookAudio();
      return;
    }

    const utterance = new SpeechSynthesisUtterance(text);
    const chosenVoice = pickVoiceForGender(voiceGender);
    if (chosenVoice) utterance.voice = chosenVoice;

    if (voiceGender === "male") {
      utterance.pitch = 0.82;
      utterance.rate = 0.96;
    } else {
      utterance.pitch = 1.2;
      utterance.rate = 1.0;
    }

    utterance.onend = () => {
      if (!isAudioReading || isEndingActive) return;
      if (currentPage < totalPages) {
        renderPage(currentPage + 1, 1);
      } else {
        stopBookAudio();
      }
    };

    utterance.onerror = () => {
      if (isAudioReading) stopBookAudio();
    };

    window.speechSynthesis.speak(utterance);
  }).catch(() => {
    stopBookAudio();
  });
}

// ==========================================
// HD BOOK READER (SMOOTH OPEN + ZERO BLACK GLITCH + SLOWER SWIPE + BOOKMARK)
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
const offscreenCanvas = document.createElement("canvas");
const offscreenCtx = offscreenCanvas.getContext("2d", { alpha: false });

const readerStatus = document.getElementById("readerStatus");
const readerSpinner = document.getElementById("readerSpinner");
const readerStatusText = document.getElementById("readerStatusText");
const fallbackActions = document.getElementById("fallbackActions");
const pageCounter = document.getElementById("pageCounter");
const arrowPrev = document.getElementById("arrowPrev");
const arrowNext = document.getElementById("arrowNext");
const bookEndBtn = document.getElementById("bookEndBtn");
const themeBtn = document.getElementById("themeBtn");
const bookmarkBtn = document.getElementById("bookmarkBtn");
const readerBottom = document.getElementById("readerBottom");
const zoomOutBtn = document.getElementById("zoomOutBtn");
const zoomInBtn = document.getElementById("zoomInBtn");

const inbookVideoWrap = document.getElementById("inbookVideoWrap");
const videoUnfoldCard = document.getElementById("videoUnfoldCard");
const endingVideo = document.getElementById("endingVideo");
const videoMissingNote = document.getElementById("videoMissingNote");
const postVideoActions = document.getElementById("postVideoActions");

let pdfDoc = null;
let currentPage = 1;
let totalPages = 1;
let isRendering = false;
let pendingRenderArgs = null;
let isEndingActive = false;
let hasRenderedOnce = false;

let scale = 1, panX = 0, panY = 0, fitScale = 1, cssW = 300, cssH = 450;
let themeIndex = 0;
let arrowTimer = null;
let arrowsVisible = false;
let hdZoomTimer = null;

function syncBookmarkBtnUI() {
  const savedBm = Number(getStore("tmld_bookmark_page", "0"));
  if (bookmarkBtn) bookmarkBtn.classList.toggle("r-btn-active", savedBm === currentPage);
}

function toggleBookmarkPage() {
  if (!pdfDoc || isEndingActive) return;
  const savedBm = Number(getStore("tmld_bookmark_page", "0"));
  if (savedBm === currentPage) {
    saveStore("tmld_bookmark_page", "0");
    showToast("Bookmark Removed");
  } else {
    saveStore("tmld_bookmark_page", currentPage);
    showToast(`Page ${currentPage} Bookmarked!`);
  }
  syncBookmarkBtnUI();
  refreshContinueBanner();
}

function showArrows() {
  if (isEndingActive) return;
  arrowsVisible = true;
  arrowPrev.classList.remove("hidden-arrow");
  arrowNext.classList.remove("hidden-arrow");
  clearTimeout(arrowTimer);
  arrowTimer = setTimeout(() => {
    hideArrows();
  }, 3000);
}

function hideArrows() {
  arrowsVisible = false;
  arrowPrev.classList.add("hidden-arrow");
  arrowNext.classList.add("hidden-arrow");
  clearTimeout(arrowTimer);
}

function toggleArrows() {
  if (isEndingActive) return;
  if (arrowsVisible) hideArrows();
  else showArrows();
}

function resolveOpeningPage() {
  if (pendingTargetPage !== null) {
    currentPage = Math.max(1, Math.min(totalPages, pendingTargetPage));
    pendingTargetPage = null;
  } else if (pendingSectionRatio !== null) {
    currentPage = Math.max(1, Math.min(totalPages, Math.round(totalPages * pendingSectionRatio) || 1));
    pendingSectionRatio = null;
  }
}

function openReader() {
  resetEndingScene();
  if (!hasRenderedOnce) {
    transformLayer.classList.remove("animate");
    transformLayer.style.opacity = "0";
  }
  readerOverlay.classList.add("open");
  document.body.style.overflow = "hidden";
  showArrows();

  if (!pdfDoc) {
    loadBookPDF();
  } else {
    resolveOpeningPage();
    renderPage(currentPage, 0, 1, true);
  }
}

function closeReader() {
  endingVideo.pause();
  stopBookAudio();
  closeMusicPopover();
  closeVoicePopover();
  resetEndingScene();
  readerOverlay.classList.remove("open");
  document.body.style.overflow = (downloadPageOverlay.classList.contains("open") || infoPageOverlay.classList.contains("open")) ? "hidden" : "";
  clearTimeout(arrowTimer);
  stopBgMusic();
  refreshContinueBanner();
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
    saveStore("tmld_total_pages", totalPages);
    resolveOpeningPage();
    renderPage(currentPage, 0, 1, true);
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

function renderPage(num, swipeDir = 0, targetZoom = 1, isOpening = false) {
  if (!pdfDoc) return;
  if (isRendering) {
    pendingRenderArgs = { num, swipeDir, targetZoom, isOpening };
    return;
  }
  isRendering = true;

  if (swipeDir !== 0) {
    transformLayer.classList.add("animate");
    transformLayer.style.opacity = "0";
    transformLayer.style.transform = `translate3d(${swipeDir * -58}px, 0px, 0px) scale(1)`;
  }

  pdfDoc.getPage(num).then((page) => {
    const stageW = readerStage.clientWidth - 12;
    const stageH = readerStage.clientHeight - 12;
    const baseViewport = page.getViewport({ scale: 1 });

    fitScale = Math.min(stageW / baseViewport.width, stageH / baseViewport.height);
    cssW = Math.floor(baseViewport.width * fitScale);
    cssH = Math.floor(baseViewport.height * fitScale);

    const dpr = Math.max(window.devicePixelRatio || 1, 2.5);
    let hdScale = fitScale * dpr * Math.max(targetZoom, 2.25);
    const maxSide = Math.max(baseViewport.width * hdScale, baseViewport.height * hdScale);
    if (maxSide > 3800) hdScale = hdScale * (3800 / maxSide);

    const renderViewport = page.getViewport({ scale: hdScale });

    offscreenCanvas.width = Math.floor(renderViewport.width);
    offscreenCanvas.height = Math.floor(renderViewport.height);
    offscreenCtx.fillStyle = "#ffffff";
    offscreenCtx.fillRect(0, 0, offscreenCanvas.width, offscreenCanvas.height);

    return page.render({ canvasContext: offscreenCtx, viewport: renderViewport }).promise;
  }).then(() => {
    canvas.width = offscreenCanvas.width;
    canvas.height = offscreenCanvas.height;
    canvas.style.width = cssW + "px";
    canvas.style.height = cssH + "px";
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(offscreenCanvas, 0, 0);

    isRendering = false;
    currentPage = num;
    pageCounter.textContent = `${num} / ${totalPages}`;
    readerStatus.classList.remove("show");

    saveStore("tmld_last_page", num);
    saveStore("tmld_total_pages", totalPages);
    syncBookmarkBtnUI();
    refreshContinueBanner();

    if (num === totalPages && !isEndingActive) bookEndBtn.classList.add("show");
    else bookEndBtn.classList.remove("show");

    if (targetZoom === 1) resetZoom(false);

    if (!hasRenderedOnce || isOpening) {
      hasRenderedOnce = true;
      transformLayer.classList.remove("animate");
      transformLayer.style.opacity = "0";
      transformLayer.style.transform = `translate3d(0px, 0px, 0px) scale(0.985)`;
      void transformLayer.offsetWidth;
      transformLayer.classList.add("animate");
      transformLayer.style.opacity = "1";
      transformLayer.style.transform = `translate3d(0px, 0px, 0px) scale(1)`;
    } else if (swipeDir !== 0) {
      transformLayer.classList.remove("animate");
      transformLayer.style.opacity = "0";
      transformLayer.style.transform = `translate3d(${swipeDir * 58}px, 0px, 0px) scale(1)`;
      void transformLayer.offsetWidth;
      transformLayer.classList.add("animate");
      transformLayer.style.opacity = "1";
      transformLayer.style.transform = `translate3d(0px, 0px, 0px) scale(1)`;
    }

    if (num < totalPages) pdfDoc.getPage(num + 1).catch(() => {});

    if (isAudioReading && targetZoom === 1 && swipeDir !== 0) {
      startBookAudioOnPage(num);
    }

    if (pendingRenderArgs !== null) {
      const nextArgs = pendingRenderArgs;
      pendingRenderArgs = null;
      renderPage(nextArgs.num, nextArgs.swipeDir, nextArgs.targetZoom, nextArgs.isOpening);
    }
  }).catch(() => {
    isRendering = false;
  });
}

function triggerHDZoomRender() {
  clearTimeout(hdZoomTimer);
  if (scale > 1.15 && pdfDoc && !isEndingActive) {
    hdZoomTimer = setTimeout(() => renderPage(currentPage, 0, scale), 140);
  }
}

function prevPage() {
  if (isEndingActive || currentPage <= 1 || !pdfDoc) return;
  renderPage(currentPage - 1, -1);
  if (arrowsVisible) showArrows();
}

function nextPage() {
  if (isEndingActive || currentPage >= totalPages || !pdfDoc) return;
  renderPage(currentPage + 1, 1);
  if (arrowsVisible) showArrows();
}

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
// FINGER PINCH ZOOM (CENTERED), PAN, SMOOTH SWIPE & TAP TOGGLE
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

  transformLayer.style.transform = `translate3d(${panX}px, ${panY}px, 0px) scale(${scale})`;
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
let pinchStartDist = 0, pinchStartScale = 1, swipeDeltaX = 0, swipeDeltaY = 0;
let touchStartTime = 0, lastTapTime = 0, singleTapTimer = null, lastTouchEndTime = 0;

function getTouchDist(t1, t2) { return Math.hypot(t1.clientX - t2.clientX, t1.clientY - t2.clientY); }

readerStage.addEventListener("touchstart", (e) => {
  closeMusicPopover();
  closeVoicePopover();
  if (!pdfDoc || isEndingActive) return;

  if (e.touches.length === 2) {
    clearTimeout(singleTapTimer);
    touchMode = "pinch";
    pinchStartDist = getTouchDist(e.touches[0], e.touches[1]);
    pinchStartScale = scale;
    return;
  }

  if (e.touches.length === 1) {
    touchStartTime = Date.now();
    startX = e.touches[0].clientX;
    startY = e.touches[0].clientY;
    swipeDeltaX = 0;
    swipeDeltaY = 0;

    if (scale > 1.05) {
      touchMode = "pan";
      startPanX = panX;
      startPanY = panY;
    } else {
      touchMode = "swipe";
    }
  }
}, { passive: true });

readerStage.addEventListener("touchmove", (e) => {
  if (!pdfDoc || isEndingActive) return;

  if (touchMode === "pinch" && e.touches.length === 2) {
    scale = Math.max(1, Math.min(4, pinchStartScale * (getTouchDist(e.touches[0], e.touches[1]) / pinchStartDist)));
    applyTransform(false);
    return;
  }

  if (touchMode === "pan" && e.touches.length === 1) {
    panX = startPanX + (e.touches[0].clientX - startX);
    panY = startPanY + (e.touches[0].clientY - startY);
    applyTransform(false);
    return;
  }

  if (touchMode === "swipe" && e.touches.length === 1) {
    swipeDeltaX = e.touches[0].clientX - startX;
    swipeDeltaY = e.touches[0].clientY - startY;
    if (Math.abs(swipeDeltaX) > 4) {
      transformLayer.classList.remove("animate");
      transformLayer.style.transform = `translate3d(${swipeDeltaX * 0.55}px, 0px, 0px) scale(1)`;
    }
  }
}, { passive: true });

readerStage.addEventListener("touchend", (e) => {
  lastTouchEndTime = Date.now();
  if (isEndingActive) return;

  if (touchMode === "pinch") {
    if (e.touches.length < 2) {
      if (scale < 1.05) resetZoom(true);
      else triggerHDZoomRender();
      touchMode = "none";
    }
    return;
  }

  if (touchMode === "pan") {
    if (Math.abs(e.changedTouches[0].clientX - startX) < 8 && Math.abs(e.changedTouches[0].clientY - startY) < 8) {
      handleStageTap();
    }
    touchMode = "none";
    return;
  }

  if (touchMode === "swipe") {
    const elapsed = Math.max(Date.now() - touchStartTime, 1);
    const velocity = Math.abs(swipeDeltaX) / elapsed;

    const isNextSwipe = (swipeDeltaX < -24 || (swipeDeltaX < -12 && velocity > 0.24)) && currentPage < totalPages;
    const isPrevSwipe = (swipeDeltaX > 24 || (swipeDeltaX > 12 && velocity > 0.24)) && currentPage > 1;

    if (isNextSwipe) {
      nextPage();
    } else if (isPrevSwipe) {
      prevPage();
    } else {
      transformLayer.classList.add("animate");
      transformLayer.style.transform = `translate3d(0px, 0px, 0px) scale(1)`;

      if (Math.abs(swipeDeltaX) < 10 && Math.abs(swipeDeltaY) < 10) {
        handleStageTap();
      }
    }
  }
  touchMode = "none";
});

function handleStageTap() {
  const now = Date.now();
  if (now - lastTapTime < 250) {
    clearTimeout(singleTapTimer);
    lastTapTime = 0;
    if (scale > 1.1) resetZoom(true);
    else {
      scale = 2.3; panX = 0; panY = 0;
      applyTransform(true);
      triggerHDZoomRender();
    }
  } else {
    lastTapTime = now;
    clearTimeout(singleTapTimer);
    singleTapTimer = setTimeout(() => {
      toggleArrows();
    }, 240);
  }
}

readerStage.addEventListener("click", (e) => {
  if (Date.now() - lastTouchEndTime < 450) return;
  if (e.target.closest(".stage-arrow") || e.target.closest(".book-end-btn")) return;
  closeMusicPopover();
  closeVoicePopover();
  if (pdfDoc && !isEndingActive) toggleArrows();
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
  stopBookAudio();
  closeMusicPopover();
  closeVoicePopover();
  clearTimeout(arrowTimer);

  bookEndBtn.classList.remove("show");
  hideArrows();
  readerBottom.classList.add("hidden-bar");
  bookmarkBtn.style.display = "none";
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
  bookmarkBtn.style.display = "grid";
  zoomOutBtn.style.display = "grid";
  zoomInBtn.style.display = "grid";
}