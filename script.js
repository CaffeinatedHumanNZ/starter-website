// --- Navigation ---
document.querySelectorAll('.sidebar a[data-page]').forEach(link => {
  link.addEventListener('click', e => {
    e.preventDefault();
    const { page, title, types } = link.dataset;
    document.getElementById('main-heading').textContent = title;
    document.getElementById('type-badge').textContent = types;
    document.title = title;
    document.querySelectorAll('.page-content').forEach(p => p.classList.remove('active'));
    document.getElementById(page).classList.add('active');
  });
});

// Helper to swap object URLs without leaking memory
function setObjectUrl(element, file, stateKey, urlStore) {
  if (urlStore[stateKey]) URL.revokeObjectURL(urlStore[stateKey]);
  urlStore[stateKey] = URL.createObjectURL(file);
  element.src = urlStore[stateKey];
}
const activeUrls = {};

// --- Page 1: Text Document ---
document.getElementById('textPicker').addEventListener('change', e => {
  const f = e.target.files[0];
  if (!f) return;
  document.getElementById('textFileName').textContent = f.name;
  const reader = new FileReader();
  reader.onload = ev => {
    const display = document.getElementById('textDisplay');
    display.textContent = ev.target.result;
    display.style.display = 'block';
  };
  reader.readAsText(f);
});

// --- Page 2: Audio ---
document.getElementById('audioPicker').addEventListener('change', e => {
  const f = e.target.files[0];
  if (!f) return;
  document.getElementById('audioFileName').textContent = f.name;
  const player = document.getElementById('audioPlayer');
  setObjectUrl(player, f, 'audio', activeUrls);
  player.load();
});

// --- Page 3: Video ---
document.getElementById('videoPicker').addEventListener('change', e => {
  const f = e.target.files[0];
  if (!f) return;
  document.getElementById('videoFileName').textContent = f.name;
  const player = document.getElementById('videoPlayer');
  setObjectUrl(player, f, 'video', activeUrls);
  player.load();
});

// --- Page 4: Image Viewer ---
let cur = 1;
let imgs = [];
let idx = 0;

function showPicked() {
  const viewer = document.getElementById('viewer');
  setObjectUrl(viewer, imgs[idx], 'image', activeUrls);
  document.getElementById('counter').textContent = `${idx + 1} / ${imgs.length} (${imgs[idx].name})`;
  document.getElementById('prevBtn').disabled = idx === 0;
  document.getElementById('nextBtn').disabled = idx === imgs.length - 1;
}

document.getElementById('imagePicker').addEventListener('change', e => {
  if (!e.target.files.length) return;
  imgs = Array.from(e.target.files);
  idx = 0;
  showPicked();
});

function loadNum(n) {
  const testImg = new Image();
  testImg.onload = () => {
    cur = n;
    document.getElementById('viewer').src = `${cur}.png`;
    document.getElementById('counter').textContent = `Image ${cur}`;
    document.getElementById('prevBtn').disabled = cur === 1;
  };
  testImg.onerror = () => alert('No more numbered PNG images found.');
  testImg.src = `${n}.png`;
}

function goPrev() {
  if (imgs.length) {
    if (idx > 0) { idx--; showPicked(); }
  } else if (cur > 1) {
    loadNum(cur - 1);
  }
}

function goNext() {
  if (imgs.length) {
    if (idx < imgs.length - 1) { idx++; showPicked(); }
  } else {
    loadNum(cur + 1);
  }
}

document.getElementById('prevBtn').addEventListener('click', goPrev);
document.getElementById('nextBtn').addEventListener('click', goNext);

document.addEventListener('keydown', e => {
  if (!document.getElementById('page4').classList.contains('active')) return;
  if (e.key === 'ArrowLeft') goPrev();
  if (e.key === 'ArrowRight') goNext();
});

// --- Page 5: PDF Viewer ---
document.getElementById('pdfPicker').addEventListener('change', e => {
  const f = e.target.files[0];
  if (!f) return;
  document.getElementById('pdfFileName').textContent = f.name;
  const frame = document.getElementById('pdfFrame');
  setObjectUrl(frame, f, 'pdf', activeUrls);
  frame.style.display = 'block';
});

// --- Offline Visitor Counter ---
(function initVisitorCounter() {
  const display = document.getElementById('visitCounter');
  const resetBtn = document.getElementById('resetVisitsBtn');
  if (!display || !resetBtn) return;

  const STORAGE_KEY = 'offline_page_visits';
  let visits = 1;

  try {
    const saved = parseInt(localStorage.getItem(STORAGE_KEY), 10);
    visits = isNaN(saved) ? 1 : saved + 1;
    localStorage.setItem(STORAGE_KEY, visits);
  } catch (err) {
    console.warn('Storage unavailable offline:', err);
  }

  display.textContent = `Visits: ${visits}`;

  resetBtn.addEventListener('click', () => {
    visits = 0;
    try {
      localStorage.setItem(STORAGE_KEY, visits);
    } catch (err) {
      // Ignore storage errors on reset
    }
    display.textContent = `Visits: ${visits}`;
  });
})();
