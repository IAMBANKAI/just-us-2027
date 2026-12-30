(function () {
  "use strict";

  const config = window.JUST_US_CONFIG || {};
  const photos = config.photos || {};
  const opening = document.getElementById("opening");
  const openButton = document.getElementById("open-button");
  const main = document.querySelector(".experience");
  const audio = document.getElementById("background-music");
  const soundButton = document.getElementById("sound-button");
  const soundLabel = soundButton.querySelector(".sound-label");
  const pauseButton = document.getElementById("pause-button");
  const pauseIcon = pauseButton.querySelector("span");
  const toast = document.getElementById("toast");
  let toastTimer;
  let hasTrack = typeof config.musicSrc === "string" && config.musicSrc.trim().length > 0;

  document.querySelectorAll("[data-photo]").forEach((image) => {
    const key = image.dataset.photo;
    if (photos[key]) image.src = photos[key];
    image.addEventListener("error", () => {
      image.classList.add("photo-missing");
      image.alt = "This photo could not be found.";
    }, { once: true });
  });

  if (hasTrack) {
    audio.src = config.musicSrc.trim();
    soundButton.title = "Mute or unmute the background music";
    soundButton.setAttribute("aria-label", "Toggle background music");
    soundLabel.textContent = "sound on";
    pauseButton.title = "Pause or resume the background music";
    pauseButton.setAttribute("aria-label", "Pause background music");
  }

  function showToast(message) {
    toast.textContent = message;
    toast.classList.add("is-visible");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => toast.classList.remove("is-visible"), 3200);
  }

  function playMusic() {
    if (!hasTrack) return;
    audio.play().then(() => {
      syncAudioControls();
    }).catch(() => {
      syncAudioControls();
      showToast("The music isn’t playing just now. You can keep exploring and try it again later.");
    });
  }

  function syncAudioControls() {
    const isPlaying = !audio.paused;
    soundButton.classList.toggle("is-playing", isPlaying && !audio.muted);
    soundLabel.textContent = audio.muted ? "muted" : "sound on";
    soundButton.setAttribute("aria-label", audio.muted ? "Unmute background music" : "Mute background music");
    pauseIcon.textContent = audio.paused ? "▶" : "Ⅱ";
    pauseButton.setAttribute("aria-label", audio.paused ? "Resume background music" : "Pause background music");
  }

  openButton.addEventListener("click", () => {
    document.body.classList.add("has-opened");
    document.body.classList.remove("is-locked");
    main.removeAttribute("aria-hidden");
    opening.classList.add("is-leaving");
    window.setTimeout(() => opening.setAttribute("hidden", ""), 1050);
    if (hasTrack) playMusic();
    else showToast("A little song for us will be here soon. ♡");
  });

  soundButton.addEventListener("click", () => {
    if (!hasTrack) {
      showToast("A little song for us will be here soon. ♡");
      return;
    }
    audio.muted = !audio.muted;
    syncAudioControls();
  });

  pauseButton.addEventListener("click", () => {
    if (!hasTrack) {
      showToast("A little song for us will be here soon. ♡");
      return;
    }
    if (audio.paused) playMusic();
    else audio.pause();
    syncAudioControls();
  });

  audio.addEventListener("play", syncAudioControls);
  audio.addEventListener("pause", syncAudioControls);
  audio.addEventListener("volumechange", syncAudioControls);
  audio.addEventListener("error", () => {
    syncAudioControls();
    showToast("The music isn’t available just now. The rest of our little world is still here.");
  });

  const starfield = document.getElementById("starfield");
  let seed = 2037;
  function random() {
    seed = (seed * 9301 + 49297) % 233280;
    return seed / 233280;
  }
  const starCount = window.matchMedia("(max-width: 650px)").matches ? 55 : 95;
  for (let i = 0; i < starCount; i += 1) {
    const star = document.createElement("span");
    star.className = "star";
    const size = (random() * 1.6 + .7).toFixed(2);
    star.style.left = `${(random() * 100).toFixed(2)}%`;
    star.style.top = `${(random() * 100).toFixed(2)}%`;
    star.style.setProperty("--size", `${size}px`);
    star.style.setProperty("--alpha", (random() * .52 + .18).toFixed(2));
    star.style.setProperty("--duration", `${(random() * 3 + 2.2).toFixed(2)}s`);
    star.style.setProperty("--delay", `${(random() * -5).toFixed(2)}s`);
    starfield.appendChild(star);
  }

  const revealItems = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver((entries, currentObserver) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          currentObserver.unobserve(entry.target);
        }
      });
    }, { threshold: .12, rootMargin: "0px 0px -24px 0px" });
    revealItems.forEach((item) => observer.observe(item));
  } else {
    revealItems.forEach((item) => item.classList.add("is-visible"));
  }

  document.querySelectorAll(".reason-card[role='button']").forEach((card) => {
    function toggleCard() {
      const expanded = card.getAttribute("aria-expanded") === "true";
      card.setAttribute("aria-expanded", String(!expanded));
      card.classList.toggle("is-expanded", !expanded);
    }
    card.addEventListener("click", toggleCard);
    card.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        toggleCard();
      }
    });
  });

  document.getElementById("reveal-question").addEventListener("click", (event) => {
    const question = document.getElementById("question-block");
    question.hidden = false;
    event.currentTarget.hidden = true;
    window.setTimeout(() => document.getElementById("yes-button").focus({ preventScroll: true }), 120);
  });

  document.getElementById("yes-button").addEventListener("click", () => {
    document.getElementById("question-block").hidden = true;
    const ending = document.getElementById("yes-ending");
    const endingPhoto = document.getElementById("your-photo");
    if (!endingPhoto.hasAttribute("src") && photos.you) {
      endingPhoto.addEventListener("error", () => {
        endingPhoto.alt = "Your celebration photo could not be loaded.";
        showToast("The celebration photo isn’t available just now.");
      }, { once: true });
      endingPhoto.src = photos.you;
    }
    ending.hidden = false;
    ending.querySelector(".ending-photo").classList.add("is-visible");
    launchCelebration();
    window.setTimeout(() => {
      ending.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "center" });
      document.getElementById("yes-ending-title").focus({ preventScroll: true });
    }, 160);
  });

  let noClicks = 0;
  const noMessages = [
    "The YES button got a tiny growth spurt 🌱",
    "Button level-up unlocked ✨",
    "It found one more sprinkle of sparkle 💫",
    "Tiny button, big main-character energy 🌟",
    "Still your choice, always. The buttons are just being silly ♡"
  ];
  document.getElementById("no-button").addEventListener("click", () => {
    noClicks += 1;
    const yesButton = document.getElementById("yes-button");
    const growth = Math.min(1 + noClicks * .08, 1.64);
    const width = Math.min(Math.round(142 * growth), 230);
    const height = Math.min(Math.round(54 * growth), 88);
    yesButton.style.setProperty("--yes-width", `${width}px`);
    yesButton.style.setProperty("--yes-height", `${height}px`);
    yesButton.style.setProperty("--yes-font", `${Math.min(Math.round(16 * growth), 26)}px`);
    yesButton.style.setProperty("--answer-gap", `${13 + Math.min(noClicks * 3, 24)}px`);
    yesButton.classList.remove("is-growing");
    void yesButton.offsetWidth;
    yesButton.classList.add("is-growing");
    window.setTimeout(() => yesButton.classList.remove("is-growing"), 760);
    const response = document.getElementById("response-message");
    response.textContent = noMessages[Math.min(noClicks - 1, noMessages.length - 1)];
    response.hidden = false;
  });

  document.getElementById("world-sticker").addEventListener("click", () => {
    showToast("Psst… the best parts of our little world are still ahead. ♡");
  });
  document.getElementById("year-surprise").addEventListener("click", () => {
    showToast("A little secret: my favorite chapter has you in it. ✦");
  });

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let tapHearts = [];
  function floatHeart(event) {
    if (reduceMotion || tapHearts.length >= 18) return;
    const heart = document.createElement("span");
    heart.className = "tap-heart";
    heart.setAttribute("aria-hidden", "true");
    heart.textContent = event.clientX % 2 < 1 ? "♡" : "♥";
    heart.style.left = `${event.clientX}px`;
    heart.style.top = `${event.clientY}px`;
    heart.style.setProperty("--heart-drift", `${Math.round(Math.random() * 34 - 17)}px`);
    document.body.appendChild(heart);
    tapHearts.push(heart);
    window.setTimeout(() => {
      heart.remove();
      tapHearts = tapHearts.filter((item) => item !== heart);
    }, 1400);
  }
  opening.addEventListener("click", floatHeart);
  main.addEventListener("click", floatHeart);

  let celebrationStarted = false;
  function launchCelebration() {
    if (celebrationStarted) return;
    celebrationStarted = true;
    const celebration = document.getElementById("celebration");
    const colors = ["#f7d9c6", "#efa9ba", "#cfb8ed", "#f5e7a9", "#e6c3dc", "#fff1df"];
    const confettiCount = reduceMotion ? 0 : 96;
    const heartCount = reduceMotion ? 0 : 15;
    const fireworkCount = reduceMotion ? 0 : 6;
    for (let i = 0; i < confettiCount; i += 1) {
      const piece = document.createElement("i");
      piece.className = "confetti-piece";
      piece.style.setProperty("--x", `${(random() * 100).toFixed(2)}%`);
      piece.style.setProperty("--w", `${(random() * 6 + 4).toFixed(1)}px`);
      piece.style.setProperty("--h", `${(random() * 10 + 6).toFixed(1)}px`);
      piece.style.setProperty("--color", colors[Math.floor(random() * colors.length)]);
      piece.style.setProperty("--fall", `${(random() * 2.2 + 3.3).toFixed(2)}s`);
      piece.style.setProperty("--delay", `${(random() * .85).toFixed(2)}s`);
      piece.style.setProperty("--drift", `${(random() * 200 - 100).toFixed(0)}px`);
      piece.style.setProperty("--spin", `${(random() * 1000 - 500).toFixed(0)}deg`);
      piece.style.setProperty("--round", random() > .65 ? "50%" : "1px");
      celebration.appendChild(piece);
    }
    for (let i = 0; i < heartCount; i += 1) {
      const heart = document.createElement("span");
      heart.className = "celebration-heart";
      heart.setAttribute("aria-hidden", "true");
      heart.textContent = i % 3 === 0 ? "♡" : "♥";
      heart.style.setProperty("--x", `${(random() * 92 + 4).toFixed(2)}%`);
      heart.style.setProperty("--size", `${(random() * 17 + 13).toFixed(0)}px`);
      heart.style.setProperty("--rise", `${(random() * 2 + 3.8).toFixed(2)}s`);
      heart.style.setProperty("--delay", `${(random() * 2.3).toFixed(2)}s`);
      celebration.appendChild(heart);
    }
    for (let i = 0; i < fireworkCount; i += 1) {
      const firework = document.createElement("span");
      firework.className = "celebration-firework";
      firework.setAttribute("aria-hidden", "true");
      firework.style.setProperty("--fire-x", `${(random() * 82 + 9).toFixed(2)}%`);
      firework.style.setProperty("--fire-y", `${(random() * 56 + 16).toFixed(2)}%`);
      firework.style.setProperty("--fire-delay", `${(i * .28).toFixed(2)}s`);
      celebration.appendChild(firework);
    }
    window.setTimeout(() => {
      celebration.replaceChildren();
      celebrationStarted = false;
    }, 7200);
  }
})();
