/* ============================================================
   QGIS Specialists Survey — survey.js
   - Real-time progress bar
   - Inline validation before submit
   ============================================================ */

(function () {
  'use strict';

  const TOTAL_SECTIONS = 7;

  // ---- Utility helpers ----
  function $(sel, ctx) { return (ctx || document).querySelector(sel); }
  function $$(sel, ctx) { return Array.from((ctx || document).querySelectorAll(sel)); }

  function showError(fieldId, msg) {
    const el = document.getElementById('err_' + fieldId);
    if (!el) return;
    el.textContent = msg;
  }
  function clearError(fieldId) {
    const el = document.getElementById('err_' + fieldId);
    if (el) el.textContent = '';
  }
  function markInvalid(el) { el && el.classList.add('invalid'); }
  function markValid(el)   { el && el.classList.remove('invalid'); }

  // ---- Progress bar ----
  function computeProgress() {
    let filled = 0;

    // Section 1 — text / email fields
    ['full_name', 'email', 'country'].forEach(function (id) {
      const el = document.getElementById(id);
      if (el && el.value.trim()) filled++;
    });

    // Section 2
    const yearsEl = document.getElementById('years_experience');
    if (yearsEl && yearsEl.value) filled++;
    if ($$('[name="proficiency_level"]:checked').length) filled++;

    // Section 3 — at least one skill
    if ($$('[name="skills"]:checked').length) filled++;

    // Section 4 — optional, count if any plugin selected
    if ($$('[name="plugins"]:checked').length) filled++;

    // Section 5
    if ($$('[name="ai_experience"]:checked').length) filled++;

    // Section 6
    const hoursEl = document.getElementById('hours_per_week');
    const startEl = document.getElementById('start_date');
    if (hoursEl && hoursEl.value) filled++;
    if (startEl && startEl.value) filled++;

    // Section 7
    const motEl = document.getElementById('motivation');
    if (motEl && motEl.value.trim()) filled++;

    // total answerable fields used for %
    const TOTAL_FIELDS = 10;
    return Math.min(Math.round((filled / TOTAL_FIELDS) * 100), 100);
  }

  function updateProgress() {
    const pct = computeProgress();
    const bar = document.getElementById('progressBar');
    const label = document.getElementById('progressLabel');
    if (bar) bar.style.width = pct + '%';

    // Estimate which section the user is in based on scroll / visibility
    let currentSection = 1;
    $$('.survey-section').forEach(function (sec) {
      const rect = sec.getBoundingClientRect();
      if (rect.top < window.innerHeight * 0.6) {
        currentSection = parseInt(sec.dataset.section, 10);
      }
    });
    if (label) label.textContent = 'Section ' + currentSection + ' of ' + TOTAL_SECTIONS + ' — ' + pct + '%';
  }

  // ---- Validation ----
  function validateEmail(val) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val);
  }

  function validateForm() {
    let valid = true;

    // Full name
    const nameEl = document.getElementById('full_name');
    if (!nameEl.value.trim()) {
      showError('full_name', 'Full name is required.');
      markInvalid(nameEl);
      valid = false;
    } else { clearError('full_name'); markValid(nameEl); }

    // Email
    const emailEl = document.getElementById('email');
    if (!emailEl.value.trim()) {
      showError('email', 'Email address is required.');
      markInvalid(emailEl);
      valid = false;
    } else if (!validateEmail(emailEl.value.trim())) {
      showError('email', 'Please enter a valid email address.');
      markInvalid(emailEl);
      valid = false;
    } else { clearError('email'); markValid(emailEl); }

    // Country
    const countryEl = document.getElementById('country');
    if (!countryEl.value.trim()) {
      showError('country', 'Country is required.');
      markInvalid(countryEl);
      valid = false;
    } else { clearError('country'); markValid(countryEl); }

    // Years of experience
    const yearsEl = document.getElementById('years_experience');
    if (!yearsEl.value) {
      showError('years_experience', 'Please select your years of experience.');
      markInvalid(yearsEl);
      valid = false;
    } else { clearError('years_experience'); markValid(yearsEl); }

    // Proficiency level
    if (!$$('[name="proficiency_level"]:checked').length) {
      showError('proficiency_level', 'Please select your proficiency level.');
      valid = false;
    } else { clearError('proficiency_level'); }

    // Skills (at least one)
    if (!$$('[name="skills"]:checked').length) {
      showError('skills', 'Please select at least one geospatial skill.');
      valid = false;
    } else { clearError('skills'); }

    // AI experience
    if (!$$('[name="ai_experience"]:checked').length) {
      showError('ai_experience', 'Please select your AI/ML experience level.');
      valid = false;
    } else { clearError('ai_experience'); }

    // Hours per week
    const hoursEl = document.getElementById('hours_per_week');
    if (!hoursEl.value) {
      showError('hours_per_week', 'Please select your weekly availability.');
      markInvalid(hoursEl);
      valid = false;
    } else { clearError('hours_per_week'); markValid(hoursEl); }

    // Start date
    const startEl = document.getElementById('start_date');
    if (!startEl.value) {
      showError('start_date', 'Please provide an earliest start date.');
      markInvalid(startEl);
      valid = false;
    } else { clearError('start_date'); markValid(startEl); }

    // Motivation
    const motEl = document.getElementById('motivation');
    if (!motEl.value.trim()) {
      showError('motivation', 'Please share your motivation for joining the project.');
      markInvalid(motEl);
      valid = false;
    } else { clearError('motivation'); markValid(motEl); }

    return valid;
  }

  // ---- Event wiring ----
  function init() {
    const form = document.getElementById('surveyForm');
    if (!form) return;

    // Progress updates on any interaction
    form.addEventListener('input', updateProgress);
    form.addEventListener('change', updateProgress);
    window.addEventListener('scroll', updateProgress, { passive: true });

    // Real-time inline validation on blur
    const textInputs = $$('input[type="text"], input[type="email"], input[type="tel"], input[type="url"], input[type="date"], select, textarea', form);
    textInputs.forEach(function (el) {
      el.addEventListener('blur', function () {
        if (el.required && !el.value.trim()) {
          markInvalid(el);
        } else {
          markValid(el);
          if (el.name && document.getElementById('err_' + el.name)) {
            clearError(el.name);
          }
        }
        if (el.type === 'email' && el.value && !validateEmail(el.value)) {
          showError('email', 'Please enter a valid email address.');
          markInvalid(el);
        }
      });
    });

    // Form submit
    form.addEventListener('submit', function (e) {
      const ok = validateForm();
      if (!ok) {
        e.preventDefault();
        // Scroll to first error
        const firstError = document.querySelector('.field-error:not(:empty), .invalid');
        if (firstError) {
          firstError.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
      }
    });

    // Initial progress render
    updateProgress();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
