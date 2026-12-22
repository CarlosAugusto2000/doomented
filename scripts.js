(function () {
  'use strict';

  var prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  var audio = document.getElementById('music');
  var musicButton = document.getElementById('music-toggle');
  var musicLabel = document.getElementById('music-label');

  if (audio && musicButton && musicLabel) {
    var LABEL_IDLE = 'Tocar música';
    var LABEL_PLAYING = 'Pausar música';
    var LABEL_ERROR = 'Áudio indisponível';
    var ERROR_TITLE = 'Não foi possível tocar aic.mp3. Verifique se o arquivo está na mesma pasta da página.';

    var hasError = false;
    var wantsToPlay = false;

    audio.loop = true;

    var renderMusicState = function (isPlaying) {
      musicButton.classList.toggle('is-playing', isPlaying);
      musicButton.setAttribute('aria-pressed', String(isPlaying));

      if (hasError) {
        return;
      }

      musicLabel.textContent = isPlaying ? LABEL_PLAYING : LABEL_IDLE;
      musicButton.removeAttribute('title');
    };

    var showAudioError = function () {
      hasError = true;
      wantsToPlay = false;
      renderMusicState(false);
      musicLabel.textContent = LABEL_ERROR;
      musicButton.setAttribute('title', ERROR_TITLE);
    };

    var clearAudioError = function () {
      if (!hasError) {
        return;
      }

      hasError = false;
      musicLabel.textContent = LABEL_IDLE;
      musicButton.removeAttribute('title');
    };

    var toggleMusic = function () {
      if (wantsToPlay) {
        wantsToPlay = false;
        audio.pause();
        return;
      }

      clearAudioError();
      wantsToPlay = true;

      if (audio.ended) {
        audio.currentTime = 0;
      }

      var playPromise = audio.play();

      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch(function (error) {
          if (error && error.name === 'AbortError') {
            return;
          }
          showAudioError();
        });
      }
    };

    musicButton.addEventListener('click', toggleMusic);


    audio.addEventListener('play', function () {
      renderMusicState(true);
    });

    audio.addEventListener('pause', function () {
      renderMusicState(false);
    });

    audio.addEventListener('ended', function () {
      audio.currentTime = 0;
      wantsToPlay = true;
      var playPromise = audio.play();
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch(function () {
          showAudioError();
        });
      }
    });

    audio.addEventListener('error', showAudioError);

    renderMusicState(false);
  }

  var revealItems = Array.prototype.slice.call(document.querySelectorAll('.reveal'));
  var revealObserver = null;
  var revealPrimed = false;

  function showItem(item) {
    item.classList.add('is-visible');
  }

  function primeReveal() {
    if (revealPrimed || prefersReducedMotion.matches || !revealObserver) {
      return;
    }

    revealPrimed = true;
    var fold = window.innerHeight;

    revealItems.forEach(function (item) {
      if (item.classList.contains('is-visible')) {
        return;
      }

      if (item.getBoundingClientRect().top > fold) {
        item.classList.add('is-primed');
      }
    });
  }

  if (revealItems.length) {
    if (prefersReducedMotion.matches || !('IntersectionObserver' in window)) {
      revealItems.forEach(showItem);
    } else {
      revealObserver = new IntersectionObserver(function (entries, observer) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) {
            return;
          }
          showItem(entry.target);
          observer.unobserve(entry.target);
        });
      }, {
        threshold: 0.08,
        rootMargin: '0px 0px -5% 0px'
      });

      revealItems.forEach(function (item) {
        revealObserver.observe(item);
      });
    }
  }

  window.addEventListener('scroll', function () {
    if (window.scrollY > 0) {
      primeReveal();
    }
  }, { passive: true });
})();
