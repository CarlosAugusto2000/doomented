
(() => {
  'use strict';

  document.documentElement.classList.add('js');

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');



  const audio = document.getElementById('soundtrack');
  const sound = document.getElementById('sound');
  const soundState = document.getElementById('sound-state');
  const hintIcon = document.getElementById('hint-icon');
  const hintText = document.getElementById('hint-text');

  let hasStarted = false;

  if (audio) {
    audio.loop = true;
    audio.volume = 0.6;
  }

  function syncSoundUI() {
    const playing = Boolean(audio) && !audio.paused && !audio.ended;

    document.body.classList.toggle('is-playing', playing);

    if (sound) {
      sound.setAttribute('aria-pressed', String(playing));
      sound.setAttribute('aria-label', playing ? 'Pause soundtrack' : 'Play soundtrack');
    }

    if (soundState) {
      soundState.textContent = playing ? 'ON' : hasStarted ? 'PAUSED' : 'PLAY';
    }

    if (hintIcon) {
      hintIcon.textContent = playing ? '❚❚' : '▶';
    }

    if (hintText) {
      hintText.textContent = playing
        ? 'NOW PLAYING — CLICK ANYWHERE TO PAUSE'
        : hasStarted
          ? 'PAUSED — CLICK ANYWHERE TO RESUME'
          : 'CLICK ANYWHERE TO START THE TAPE';
    }
  }

  function playAudio() {
    if (!audio) return;

    const attempt = audio.play();

    if (attempt && typeof attempt.catch === 'function') {
      attempt.catch(() => {
        if (soundState) soundState.textContent = 'BLOCKED';
      });
    }
  }

  if (audio) {
    audio.addEventListener('play', () => {
      hasStarted = true;
      syncSoundUI();
    });
    audio.addEventListener('pause', syncSoundUI);
    audio.addEventListener('error', () => {
      if (soundState) soundState.textContent = 'ERROR';
    });

    syncSoundUI();
  }

  function spawnRipple(event) {
    if (reduceMotion.matches) return;
    if (event.detail === 0) return;

    const ripple = document.createElement('span');
    ripple.className = 'ripple';
    ripple.style.left = `${event.clientX}px`;
    ripple.style.top = `${event.clientY}px`;
    document.body.appendChild(ripple);

    const remove = () => ripple.remove();
    ripple.addEventListener('animationend', remove, { once: true });
    window.setTimeout(remove, 1100);
  }

  document.addEventListener('click', (event) => {
    spawnRipple(event);

    if (!audio) return;

    if (audio.paused) {
      playAudio();
    } else {
      audio.pause();
    }
  });

 

  const TEXT = "I got one word or two, to say about the things that you do. You tell all those lies, about the good things that we can have if we close our eyes. Do what you want to do, and go where you going to. Think for yoursel cause I won't be there with you.";

  const section = document.getElementById('transmission');
  const content = document.getElementById('typewriter-content');
  const ghost = document.getElementById('typewriter-ghost');
  const fill = document.getElementById('decode-fill');
  const percent = document.getElementById('decode-percent');
  const status = document.getElementById('decode-status');
  const typewriter = document.querySelector('.typewriter');

  if (ghost) ghost.textContent = TEXT;

  let started = false;
  let finished = false;

  function setProgress(value) {
    if (fill) fill.style.width = `${value}%`;
    if (percent) percent.textContent = `${String(value).padStart(2, '0')}%`;
  }

  function finishTyping() {
    if (finished) return;
    finished = true;

    setProgress(100);
    if (typewriter) typewriter.classList.add('is-complete');

    if (status) {
      status.classList.add('is-complete');
      status.innerHTML = '<i class="dot dot--green"></i> COMPLETE';
    }
  }

  function startTyping() {
    if (started) return;
    started = true;

    if (section) section.classList.add('is-visible');
    if (!content) return;

    if (reduceMotion.matches) {
      content.textContent = TEXT;
      finishTyping();
      return;
    }

    let index = 0;

    const tick = () => {
      index += 1;
      content.textContent = TEXT.slice(0, index);
      setProgress(Math.round((index / TEXT.length) * 100));

      if (index >= TEXT.length) {
        finishTyping();
        return;
      }

      const char = TEXT.charAt(index - 1);
      let delay = 22 + Math.random() * 20;

      if (/[.,!?]/.test(char)) {
        delay = 280 + Math.random() * 170;
      } else if (char === ' ') {
        delay = 38 + Math.random() * 32;
      }

      window.setTimeout(tick, delay);
    };

    window.setTimeout(tick, 420);
  }

  if (section && content) {
    if ('IntersectionObserver' in window) {
      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            startTyping();
            observer.disconnect();
          });
        },
        { threshold: 0.3, rootMargin: '-5% 0px -5% 0px' }
      );

      observer.observe(section);
    } else {
      startTyping();
    }
  }
})();
