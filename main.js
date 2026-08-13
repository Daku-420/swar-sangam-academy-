/**
 * SWAR SANGAM ACADEMY - INTERACTIVE CLIENT SCRIPT
 * Web Audio API Synthesizer, Course Filters, Video Modal, Scroll Logic
 */

document.addEventListener('DOMContentLoaded', () => {
  initNavbar();
  initHeroBackgroundVideo();
  initWebAudioPiano();
  initMelodyRecorder();
  initRiyazTool();
  initFaqAccordion();
  initCourseFilters();
  initVideoPlayerModal();
  initEnrollmentModal();
  initFormHandler();
  initScrollAnimations();
});

/* ==========================================================================
   0. HERO BACKGROUND VIDEO AUDIO TOGGLE
   ========================================================================== */
function initHeroBackgroundVideo() {
  const video = document.getElementById('heroBgVideo');
  const soundToggleBtn = document.getElementById('heroVideoSoundToggle');

  if (video && soundToggleBtn) {
    soundToggleBtn.addEventListener('click', () => {
      video.muted = !video.muted;
      if (video.muted) {
        soundToggleBtn.innerHTML = `<i class="fas fa-volume-mute"></i> Sound Off`;
        soundToggleBtn.classList.remove('btn-primary');
        soundToggleBtn.classList.add('btn-secondary');
      } else {
        soundToggleBtn.innerHTML = `<i class="fas fa-volume-up"></i> Sound On`;
        soundToggleBtn.classList.remove('btn-secondary');
        soundToggleBtn.classList.add('btn-primary');
      }
    });
  }
}

/* ==========================================================================
   1. NAVBAR & MOBILE NAVIGATION TOGGLE
   ========================================================================== */
function initNavbar() {
  const header = document.querySelector('.header');
  const navToggle = document.getElementById('mobileNavToggle');
  const navLinks = document.getElementById('navLinks');

  window.addEventListener('scroll', () => {
    if (window.scrollY > 40) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
  });

  if (navToggle && navLinks) {
    navToggle.addEventListener('click', () => {
      navLinks.classList.toggle('active');
      const icon = navToggle.querySelector('i');
      if (icon) {
        icon.classList.toggle('fa-bars');
        icon.classList.toggle('fa-times');
      }
    });

    // Close mobile nav when clicking link
    document.querySelectorAll('.nav-link').forEach(link => {
      link.addEventListener('click', () => {
        navLinks.classList.remove('active');
        const icon = navToggle.querySelector('i');
        if (icon) {
          icon.classList.add('fa-bars');
          icon.classList.remove('fa-times');
        }
      });
    });
  }
}

/* ==========================================================================
   2. WEB AUDIO API VIRTUAL PIANO SYNTHESIZER (Piano & Harmonium Presets)
   ========================================================================== */
let audioCtx = null;

const NOTE_FREQUENCIES = {
  'C4': { freq: 261.63, swara: 'Sa (सा)', keyboard: 'A' },
  'C#4': { freq: 277.18, swara: 'Komal Re (रे॒)', keyboard: 'W' },
  'D4': { freq: 293.66, swara: 'Shuddha Re (रे)', keyboard: 'S' },
  'D#4': { freq: 311.13, swara: 'Komal Ga (ग॒)', keyboard: 'E' },
  'E4': { freq: 329.63, swara: 'Shuddha Ga (ग)', keyboard: 'D' },
  'F4': { freq: 349.23, swara: 'Shuddha Ma (म)', keyboard: 'F' },
  'F#4': { freq: 369.99, swara: 'Teevra Ma (म॑)', keyboard: 'T' },
  'G4': { freq: 392.00, swara: 'Pa (प)', keyboard: 'G' },
  'G#4': { freq: 415.30, swara: 'Komal Dha (ध॒)', keyboard: 'Y' },
  'A4': { freq: 440.00, swara: 'Shuddha Dha (ध)', keyboard: 'H' },
  'A#4': { freq: 466.16, swara: 'Komal Ni (नि॒)', keyboard: 'U' },
  'B4': { freq: 493.88, swara: 'Shuddha Ni (नि)', keyboard: 'J' },
  'C5': { freq: 523.25, swara: 'Taar Sa (सां)', keyboard: 'K' }
};

const KEYBOARD_MAP = {
  'a': 'C4',
  'w': 'C#4',
  's': 'D4',
  'e': 'D#4',
  'd': 'E4',
  'f': 'F4',
  't': 'F#4',
  'g': 'G4',
  'y': 'G#4',
  'h': 'A4',
  'u': 'A#4',
  'j': 'B4',
  'k': 'C5'
};

function initWebAudioPiano() {
  const pianoKeys = document.querySelectorAll('.piano-key');
  const noteBadge = document.getElementById('activeNoteBadge');
  const presetSelect = document.getElementById('synthPresetSelect');

  function getAudioContext() {
    if (!audioCtx) {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      audioCtx = new AudioContextClass();
    }
    if (audioCtx.state === 'suspended') {
      audioCtx.resume();
    }
    return audioCtx;
  }

  function playHarmoniumNote(ctx, data, now) {
    const masterGain = ctx.createGain();
    masterGain.gain.setValueAtTime(0.001, now);
    masterGain.gain.linearRampToValueAtTime(0.45, now + 0.04);
    masterGain.gain.linearRampToValueAtTime(0.35, now + 0.3);
    masterGain.gain.exponentialRampToValueAtTime(0.001, now + 1.2);

    // Filter to shape authentic brass reed body sound
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(2200, now);

    // Primary Reed (Sawtooth fundamental)
    const reed1 = ctx.createOscillator();
    reed1.type = 'sawtooth';
    reed1.frequency.setValueAtTime(data.freq, now);

    // Secondary Reed (slightly detuned by +3 cents for natural harmonium chorus)
    const reed2 = ctx.createOscillator();
    reed2.type = 'sawtooth';
    reed2.frequency.setValueAtTime(data.freq * 1.003, now);

    // Octave Reed (Square wave octave accent)
    const reed3 = ctx.createOscillator();
    reed3.type = 'square';
    reed3.frequency.setValueAtTime(data.freq * 2, now);
    const reed3Gain = ctx.createGain();
    reed3Gain.gain.setValueAtTime(0.18, now);
    reed3.connect(reed3Gain);

    reed1.connect(filter);
    reed2.connect(filter);
    reed3Gain.connect(filter);

    filter.connect(masterGain);
    masterGain.connect(ctx.destination);

    reed1.start(now);
    reed2.start(now);
    reed3.start(now);

    reed1.stop(now + 1.2);
    reed2.stop(now + 1.2);
    reed3.stop(now + 1.2);
  }

  function playTanpuraNote(ctx, data, now) {
    const masterGain = ctx.createGain();
    masterGain.gain.setValueAtTime(0.001, now);
    masterGain.gain.linearRampToValueAtTime(0.4, now + 0.12);
    masterGain.gain.exponentialRampToValueAtTime(0.001, now + 2.4);

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(data.freq * 1.5, now);
    filter.Q.setValueAtTime(2.5, now);

    const osc1 = ctx.createOscillator();
    osc1.type = 'triangle';
    osc1.frequency.setValueAtTime(data.freq, now);

    const osc2 = ctx.createOscillator();
    osc2.type = 'sawtooth';
    osc2.frequency.setValueAtTime(data.freq * 0.5, now);

    osc1.connect(masterGain);
    osc2.connect(filter);
    filter.connect(masterGain);
    masterGain.connect(ctx.destination);

    osc1.start(now);
    osc2.start(now);
    osc1.stop(now + 2.4);
    osc2.stop(now + 2.4);
  }

  function playGuitarNote(ctx, data, now) {
    const masterGain = ctx.createGain();
    masterGain.gain.setValueAtTime(0.001, now);
    masterGain.gain.linearRampToValueAtTime(0.7, now + 0.005);
    masterGain.gain.exponentialRampToValueAtTime(0.08, now + 0.2);
    masterGain.gain.exponentialRampToValueAtTime(0.001, now + 1.8);

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(3200, now);

    const stringOsc = ctx.createOscillator();
    stringOsc.type = 'triangle';
    stringOsc.frequency.setValueAtTime(data.freq, now);

    const pluckOsc = ctx.createOscillator();
    pluckOsc.type = 'sawtooth';
    pluckOsc.frequency.setValueAtTime(data.freq * 2.01, now);
    const pluckGain = ctx.createGain();
    pluckGain.gain.setValueAtTime(0.25, now);
    pluckGain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
    pluckOsc.connect(pluckGain);

    stringOsc.connect(filter);
    pluckGain.connect(filter);
    filter.connect(masterGain);
    masterGain.connect(ctx.destination);

    stringOsc.start(now);
    pluckOsc.start(now);
    stringOsc.stop(now + 1.8);
    pluckOsc.stop(now + 1.8);
  }

  function playPianoNote(ctx, data, now) {
    const masterGain = ctx.createGain();
    masterGain.gain.setValueAtTime(0.001, now);
    masterGain.gain.linearRampToValueAtTime(0.6, now + 0.02);
    masterGain.gain.exponentialRampToValueAtTime(0.001, now + 1.4);

    const osc1 = ctx.createOscillator();
    osc1.type = 'triangle';
    osc1.frequency.setValueAtTime(data.freq, now);

    const osc2 = ctx.createOscillator();
    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(data.freq * 2, now);
    const osc2Gain = ctx.createGain();
    osc2Gain.gain.setValueAtTime(0.2, now);
    osc2.connect(osc2Gain);

    osc1.connect(masterGain);
    osc2Gain.connect(masterGain);
    masterGain.connect(ctx.destination);

    osc1.start(now);
    osc2.start(now);
    osc1.stop(now + 1.4);
    osc2.stop(now + 1.4);
  }

  function playNote(noteName) {
    const data = NOTE_FREQUENCIES[noteName];
    if (!data) return;

    const ctx = getAudioContext();
    const preset = presetSelect ? presetSelect.value : 'piano';
    const now = ctx.currentTime;

    if (preset === 'harmonium') {
      playHarmoniumNote(ctx, data, now);
    } else if (preset === 'tanpura') {
      playTanpuraNote(ctx, data, now);
    } else if (preset === 'guitar') {
      playGuitarNote(ctx, data, now);
    } else {
      playPianoNote(ctx, data, now);
    }

    if (typeof recordPlayedNote === 'function') {
      recordPlayedNote(noteName);
    }

    // UI Feedback
    const keyEl = document.querySelector(`.piano-key[data-note="${noteName}"]`);
    if (keyEl) {
      keyEl.classList.add('active');
      setTimeout(() => keyEl.classList.remove('active'), 250);
    }

    if (noteBadge) {
      noteBadge.innerHTML = `<i class="fas fa-music"></i> Playing [${preset.toUpperCase()}]: ${noteName} | ${data.swara}`;
    }
  }

  window.playSynthNote = playNote;

  // Click events on keys
  pianoKeys.forEach(key => {
    key.addEventListener('mousedown', (e) => {
      e.preventDefault();
      const note = key.getAttribute('data-note');
      playNote(note);
    });

    key.addEventListener('touchstart', (e) => {
      e.preventDefault();
      const note = key.getAttribute('data-note');
      playNote(note);
    }, { passive: false });
  });

  // Keyboard binding press events
  window.addEventListener('keydown', (e) => {
    // Ignore input if user is typing in form inputs
    if (['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement.tagName)) {
      return;
    }
    const keyChar = e.key.toLowerCase();
    if (KEYBOARD_MAP[keyChar]) {
      playNote(KEYBOARD_MAP[keyChar]);
    }
  });
}

/* ==========================================================================
   3. COURSE FILTER TABS
   ========================================================================== */
function initCourseFilters() {
  const filterBtns = document.querySelectorAll('.filter-btn');
  const courseCards = document.querySelectorAll('.course-card');

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      const filterCategory = btn.getAttribute('data-filter');

      courseCards.forEach(card => {
        const category = card.getAttribute('data-category');
        if (filterCategory === 'all' || category === filterCategory) {
          card.style.display = 'flex';
          card.style.opacity = '1';
        } else {
          card.style.display = 'none';
        }
      });
    });
  });
}

/* ==========================================================================
   4. YOUTUBE VIDEO PLAYER MODAL
   ========================================================================== */
function initVideoPlayerModal() {
  const videoCards = document.querySelectorAll('.video-thumbnail-container');
  const modal = document.getElementById('videoModal');
  const modalIframe = document.getElementById('videoIframe');
  const closeModalBtn = document.getElementById('closeVideoModal');

  videoCards.forEach(card => {
    card.addEventListener('click', () => {
      const videoId = card.getAttribute('data-video-id');
      if (videoId && modal && modalIframe) {
        modalIframe.src = `https://www.youtube.com/embed/${videoId}?autoplay=1`;
        modal.classList.add('active');
      }
    });
  });

  if (closeModalBtn && modal && modalIframe) {
    closeModalBtn.addEventListener('click', () => {
      modal.classList.remove('active');
      modalIframe.src = '';
    });

    modal.addEventListener('click', (e) => {
      if (e.target === modal) {
        modal.classList.remove('active');
        modalIframe.src = '';
      }
    });
  }
}

/* ==========================================================================
   5. ENROLLMENT & ADMISSION INQUIRY MODAL
   ========================================================================== */
function initEnrollmentModal() {
  const enrollBtns = document.querySelectorAll('.trigger-enroll-modal');
  const modal = document.getElementById('enrollmentModal');
  const closeModalBtn = document.getElementById('closeEnrollModal');
  const selectedCourseInput = document.getElementById('inquiryCourseSelect');

  enrollBtns.forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      const courseName = btn.getAttribute('data-course');
      if (selectedCourseInput && courseName) {
        selectedCourseInput.value = courseName;
      }
      if (modal) {
        modal.classList.add('active');
      }
    });
  });

  if (closeModalBtn && modal) {
    closeModalBtn.addEventListener('click', () => {
      modal.classList.remove('active');
    });

    modal.addEventListener('click', (e) => {
      if (e.target === modal) {
        modal.classList.remove('active');
      }
    });
  }
}

/* ==========================================================================
   6. FORM SUBMISSION & SUCCESS ALERT
   ========================================================================== */
function initFormHandler() {
  const forms = document.querySelectorAll('.academy-form');
  forms.forEach(form => {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const btn = form.querySelector('button[type="submit"]');
      const origText = btn ? btn.innerHTML : '';
      
      if (btn) {
        btn.innerHTML = `<i class="fas fa-spinner fa-spin"></i> Submitting...`;
        btn.disabled = true;
      }

      setTimeout(() => {
        alert('Thank you for contacting Swar Sangam Academy! Our team will call you back shortly regarding admission and class schedules.');
        form.reset();
        if (btn) {
          btn.innerHTML = origText;
          btn.disabled = false;
        }
        const enrollModal = document.getElementById('enrollmentModal');
        if (enrollModal) enrollModal.classList.remove('active');
      }, 1000);
    });
  });
}

/* ==========================================================================
   7. SCROLL ANIMATION OBSERVER
   ========================================================================== */
function initScrollAnimations() {
  const observerOptions = {
    threshold: 0.1
  };

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('in-view');
      }
    });
  }, observerOptions);

  document.querySelectorAll('.course-card, .video-card, .testimonial-card, .feature-mini-card, .faculty-card, .riyaz-card').forEach(el => {
    observer.observe(el);
  });
}

/* ==========================================================================
   8. MELODY RECORDER & PLAYBACK
   ========================================================================== */
let isRecording = false;
let recordedSequence = [];
let recordStartTime = 0;

function recordPlayedNote(noteName) {
  if (!isRecording) return;
  const timeOffset = Date.now() - recordStartTime;
  recordedSequence.push({ note: noteName, delay: timeOffset });
}

function initMelodyRecorder() {
  const recordBtn = document.getElementById('recordMelodyBtn');
  const playBtn = document.getElementById('playMelodyBtn');

  if (!recordBtn || !playBtn) return;

  recordBtn.addEventListener('click', () => {
    isRecording = !isRecording;
    if (isRecording) {
      recordedSequence = [];
      recordStartTime = Date.now();
      recordBtn.innerHTML = `<i class="fas fa-square text-danger"></i> Stop Recording`;
      recordBtn.classList.add('btn-primary');
      recordBtn.classList.remove('btn-secondary');
      playBtn.disabled = true;
    } else {
      recordBtn.innerHTML = `<i class="fas fa-circle" style="color: #FF4D4D;"></i> Record Melody`;
      recordBtn.classList.remove('btn-primary');
      recordBtn.classList.add('btn-secondary');
      if (recordedSequence.length > 0) {
        playBtn.disabled = false;
      }
    }
  });

  playBtn.addEventListener('click', () => {
    if (recordedSequence.length === 0) return;
    playBtn.disabled = true;
    playBtn.innerHTML = `<i class="fas fa-spinner fa-spin text-gold"></i> Playing...`;

    recordedSequence.forEach(item => {
      setTimeout(() => {
        if (typeof window.playSynthNote === 'function') {
          window.playSynthNote(item.note);
        }
      }, item.delay);
    });

    const totalDuration = recordedSequence[recordedSequence.length - 1].delay + 500;
    setTimeout(() => {
      playBtn.disabled = false;
      playBtn.innerHTML = `<i class="fas fa-play text-gold"></i> Playback`;
    }, totalDuration);
  });
}

/* ==========================================================================
   9. STUDENT RIYAZ & METRONOME TOOL
   ========================================================================== */
let isDronePlaying = false;
let droneInterval = null;

let isMetronomePlaying = false;
let metronomeInterval = null;
let currentBpm = 100;
let currentBeat = 0;

function initRiyazTool() {
  // Tanpura Drone Toggle
  const droneBtn = document.getElementById('toggleTanpuraDroneBtn');
  const pitchSelect = document.getElementById('tanpuraPitchSelect');

  if (droneBtn && pitchSelect) {
    droneBtn.addEventListener('click', () => {
      isDronePlaying = !isDronePlaying;
      if (isDronePlaying) {
        droneBtn.innerHTML = `<i class="fas fa-stop"></i> Stop Tanpura Drone`;
        droneBtn.classList.add('btn-primary');
        droneBtn.classList.remove('btn-outline-gold');

        const triggerPitch = () => {
          const pitch = pitchSelect.value;
          if (typeof window.playSynthNote === 'function') {
            window.playSynthNote(pitch);
          }
        };
        triggerPitch();
        droneInterval = setInterval(triggerPitch, 2200);
      } else {
        droneBtn.innerHTML = `<i class="fas fa-play"></i> Start Tanpura Drone`;
        droneBtn.classList.remove('btn-primary');
        droneBtn.classList.add('btn-outline-gold');
        if (droneInterval) clearInterval(droneInterval);
      }
    });
  }

  // Metronome Slider & Toggle
  const bpmSlider = document.getElementById('bpmSlider');
  const bpmDisplay = document.getElementById('bpmDisplay');
  const metronomeBtn = document.getElementById('toggleMetronomeBtn');
  const beatDots = document.querySelectorAll('#beatIndicators .beat-dot');

  if (bpmSlider && bpmDisplay) {
    bpmSlider.addEventListener('input', (e) => {
      currentBpm = parseInt(e.target.value, 10);
      bpmDisplay.textContent = `${currentBpm} BPM`;
      if (isMetronomePlaying) {
        restartMetronome();
      }
    });
  }

  function restartMetronome() {
    if (metronomeInterval) clearInterval(metronomeInterval);
    const intervalMs = (60 / currentBpm) * 1000;
    metronomeInterval = setInterval(() => {
      currentBeat = (currentBeat + 1) % 4;
      
      beatDots.forEach((dot, idx) => {
        if (idx === currentBeat) dot.classList.add('active');
        else dot.classList.remove('active');
      });

      // Play metronome click sound
      if (typeof window.playSynthNote === 'function') {
        window.playSynthNote(currentBeat === 0 ? 'C5' : 'G4');
      }
    }, intervalMs);
  }

  if (metronomeBtn) {
    metronomeBtn.addEventListener('click', () => {
      isMetronomePlaying = !isMetronomePlaying;
      if (isMetronomePlaying) {
        metronomeBtn.innerHTML = `<i class="fas fa-stop"></i> Stop Metronome`;
        metronomeBtn.classList.add('btn-secondary');
        metronomeBtn.classList.remove('btn-primary');
        currentBeat = -1;
        restartMetronome();
      } else {
        metronomeBtn.innerHTML = `<i class="fas fa-play"></i> Start Metronome`;
        metronomeBtn.classList.remove('btn-secondary');
        metronomeBtn.classList.add('btn-primary');
        if (metronomeInterval) clearInterval(metronomeInterval);
        beatDots.forEach(dot => dot.classList.remove('active'));
      }
    });
  }
}

/* ==========================================================================
   10. INTERACTIVE FAQ ACCORDION
   ========================================================================== */
function initFaqAccordion() {
  const faqItems = document.querySelectorAll('.faq-item');
  faqItems.forEach(item => {
    const questionBtn = item.querySelector('.faq-question');
    if (questionBtn) {
      questionBtn.addEventListener('click', () => {
        const isActive = item.classList.contains('active');
        faqItems.forEach(i => i.classList.remove('active'));
        if (!isActive) {
          item.classList.add('active');
        }
      });
    }
  });
}
