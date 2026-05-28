/* =========================================================
   SARITA GOMI · AI AUTOMATION ROADMAP
   Vanilla JS — no libraries
   ========================================================= */

const STORAGE_KEY = 'sg_roadmap_progress';
const STUDY_KEY   = 'sg_study_mode';
const TOTAL_DAYS  = 21;

/* ---------- PROGRESS STORE ---------- */
function getProgress() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || {};
  } catch { return {}; }
}
function setProgress(p) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(p));
}
function toggleDay(day) {
  const p = getProgress();
  p[day] = !p[day];
  if (!p[day]) delete p[day];
  setProgress(p);
  updateAllUI();
}
function completedCount() {
  return Object.keys(getProgress()).length;
}

/* ---------- UI UPDATERS ---------- */
function updateProgressBar() {
  const bar = document.querySelector('.progress-bar');
  if (!bar) return;
  const pct = (completedCount() / TOTAL_DAYS) * 100;
  bar.style.width = pct + '%';
}
function updateDayCards() {
  const p = getProgress();
  document.querySelectorAll('.day').forEach(el => {
    const d = el.dataset.day;
    if (p[d]) {
      el.classList.add('complete');
      const status = el.querySelector('.day-status');
      if (status) status.textContent = '✓ Completed';
      const checkBtn = el.querySelector('.check-btn');
      if (checkBtn) {
        checkBtn.querySelector('.txt').textContent = 'Completed';
        checkBtn.querySelector('.box').textContent = '✓';
      }
    } else {
      el.classList.remove('complete');
      const status = el.querySelector('.day-status');
      if (status) status.textContent = 'Not started';
      const checkBtn = el.querySelector('.check-btn');
      if (checkBtn) {
        checkBtn.querySelector('.txt').textContent = 'Mark complete';
        checkBtn.querySelector('.box').textContent = '';
      }
    }
  });
}
function updateWeekDots() {
  const p = getProgress();
  document.querySelectorAll('.week-progress').forEach(strip => {
    strip.querySelectorAll('.dot').forEach(dot => {
      const d = dot.dataset.day;
      dot.classList.toggle('done', !!p[d]);
    });
  });
}
function updateHomeStats() {
  const completed = completedCount();
  const completedEl = document.querySelector('[data-stat="completed"]');
  const pctEl       = document.querySelector('[data-stat="percent"]');
  if (completedEl) completedEl.textContent = completed;
  if (pctEl) pctEl.textContent = Math.round((completed / TOTAL_DAYS) * 100) + '%';
}
function updateAllUI() {
  updateProgressBar();
  updateDayCards();
  updateWeekDots();
  updateHomeStats();
}

/* ---------- DAY EXPAND/COLLAPSE ---------- */
function setupDayToggles() {
  document.querySelectorAll('.day-head').forEach(head => {
    head.addEventListener('click', (e) => {
      if (e.target.closest('.check-btn') || e.target.closest('.btn')) return;
      const card = head.closest('.day');
      card.classList.toggle('open');
    });
  });

  document.querySelectorAll('.check-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const day = btn.dataset.day;
      toggleDay(day);
    });
  });
}

/* ---------- STUDY MODE ---------- */
function isStudyMode() { return localStorage.getItem(STUDY_KEY) === '1'; }
function applyStudyMode() {
  document.body.classList.toggle('study-mode', isStudyMode());
  const btn = document.getElementById('studyBtn');
  if (btn) btn.classList.toggle('active', isStudyMode());
}
function toggleStudyMode() {
  localStorage.setItem(STUDY_KEY, isStudyMode() ? '0' : '1');
  applyStudyMode();
}

/* ---------- COPY CODE ---------- */
function setupCodeCopy() {
  document.querySelectorAll('.copy-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const pre = btn.closest('.code-block').querySelector('pre');
      const txt = pre.textContent;
      navigator.clipboard.writeText(txt).then(() => {
        const original = btn.textContent;
        btn.textContent = 'Copied ✓';
        setTimeout(() => btn.textContent = original, 1500);
      });
    });
  });
}

/* ---------- KEYBOARD SHORTCUTS ---------- */
function setupShortcuts() {
  document.addEventListener('keydown', (e) => {
    // Ignore when typing
    if (['INPUT','TEXTAREA'].includes(document.activeElement.tagName)) return;
    if (e.key === 's' && (e.metaKey || e.ctrlKey) && e.shiftKey) {
      e.preventDefault();
      toggleStudyMode();
    } else if (e.key === 'Escape' && isStudyMode()) {
      toggleStudyMode();
    }
  });
}

/* ---------- EXPAND ALL / COLLAPSE ALL ---------- */
function setupExpandControls() {
  const expandAll = document.getElementById('expandAll');
  if (expandAll) {
    expandAll.addEventListener('click', () => {
      const days = document.querySelectorAll('.day');
      const anyClosed = Array.from(days).some(d => !d.classList.contains('open'));
      days.forEach(d => d.classList.toggle('open', anyClosed));
      expandAll.querySelector('.txt').textContent = anyClosed ? 'Collapse all' : 'Expand all';
    });
  }
}

/* ---------- RESET PROGRESS ---------- */
function setupReset() {
  const btn = document.getElementById('resetBtn');
  if (!btn) return;
  btn.addEventListener('click', () => {
    if (confirm('Reset all progress? This cannot be undone.')) {
      localStorage.removeItem(STORAGE_KEY);
      updateAllUI();
    }
  });
}

/* ---------- INIT ---------- */
document.addEventListener('DOMContentLoaded', () => {
  applyStudyMode();
  setupDayToggles();
  setupCodeCopy();
  setupShortcuts();
  setupExpandControls();
  setupReset();
  updateAllUI();

  const studyBtn = document.getElementById('studyBtn');
  if (studyBtn) studyBtn.addEventListener('click', toggleStudyMode);

  const exitStudy = document.getElementById('exitStudy');
  if (exitStudy) exitStudy.addEventListener('click', toggleStudyMode);

  // Auto-open day on hash
  if (window.location.hash) {
    const target = document.querySelector(window.location.hash);
    if (target && target.classList.contains('day')) {
      target.classList.add('open');
      setTimeout(() => target.scrollIntoView({behavior:'smooth', block:'start'}), 100);
    }
  }
});
