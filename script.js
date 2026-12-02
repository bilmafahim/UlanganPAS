/**
 * =========================================================
 * HUMAN BODY EXPLORER — script.js
 * Media Pembelajaran Biologi: Sistem Saraf & Sistem Gerak Manusia
 * Fitur: Navbar interaktif, Animasi scroll, Simulasi alur gerak sadar, Kuis interaktif
 * Vanilla JavaScript (Murni tanpa dependensi)
 * =========================================================
 */

(function () {
  "use strict";

  /* ---------------------------------------------------------
     1. NAVBAR: Menu Mobile, Efek Scroll, & Navigasi Aktif
     --------------------------------------------------------- */
  const navbar = document.getElementById("navbar");
  const navToggle = document.getElementById("navToggle");
  const navMenu = document.getElementById("navMenu");
  const navLinks = Array.from(document.querySelectorAll(".nav-link"));

  function closeMobileMenu() {
    if (navMenu) {
      navMenu.classList.remove("open");
      if (navToggle) {
        navToggle.setAttribute("aria-expanded", "false");
        navToggle.setAttribute("aria-label", "Buka menu navigasi");
      }
    }
  }

  if (navToggle && navMenu) {
    navToggle.addEventListener("click", function () {
      const isOpen = navMenu.classList.toggle("open");
      navToggle.setAttribute("aria-expanded", String(isOpen));
      navToggle.setAttribute("aria-label", isOpen ? "Tutup menu navigasi" : "Buka menu navigasi");
    });
  }

  navLinks.forEach(function (link) {
    link.addEventListener("click", function () {
      closeMobileMenu();
    });
  });

  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape") {
      closeMobileMenu();
    }
  });

  document.addEventListener("click", function (event) {
    if (navbar && !navbar.contains(event.target)) {
      closeMobileMenu();
    }
  });

  function handleNavbarScroll() {
    if (navbar) {
      navbar.classList.toggle("scrolled", window.scrollY > 15);
    }
  }
  window.addEventListener("scroll", handleNavbarScroll, { passive: true });
  handleNavbarScroll();

  // ScrollSpy untuk menandai link navbar aktif sesuai posisi halaman
  function setActiveNavLink(sectionId) {
    navLinks.forEach(function (link) {
      const href = link.getAttribute("href");
      link.classList.toggle("active", href === "#" + sectionId);
    });
  }

  const navSections = Array.from(document.querySelectorAll("[data-nav]"));
  if ("IntersectionObserver" in window && navSections.length > 0) {
    const sectionRatios = new Map();
    const sectionObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          sectionRatios.set(entry.target, entry.isIntersecting ? entry.intersectionRatio : 0);
        });

        let highestSection = null;
        let highestRatio = 0;
        sectionRatios.forEach(function (ratio, section) {
          if (ratio > highestRatio) {
            highestRatio = ratio;
            highestSection = section;
          }
        });

        if (highestSection && highestSection.dataset.nav) {
          setActiveNavLink(highestSection.dataset.nav);
        }
      },
      { rootMargin: "-70px 0px -40% 0px", threshold: [0, 0.2, 0.4, 0.6, 0.8, 1] }
    );

    navSections.forEach(function (sec) {
      sectionObserver.observe(sec);
    });
  }

  /* ---------------------------------------------------------
     2. ANIMASI KONTEN SAAT SCROLL (REVEAL)
     --------------------------------------------------------- */
  const revealElements = document.querySelectorAll(
    ".section-head, .card, .illustration-frame, .steps, .sim-controls"
  );

  if ("IntersectionObserver" in window) {
    const revealObserver = new IntersectionObserver(
      function (entries, observer) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            const el = entry.target;
            el.classList.add("visible");
            observer.unobserve(el);

            // Lepas kelas reveal setelah selesai animasi agar tidak mengganggu efek hover
            setTimeout(function () {
              el.classList.remove("reveal", "visible");
            }, 600);
          }
        });
      },
      { threshold: 0.1 }
    );

    revealElements.forEach(function (el) {
      if (el.closest(".hero")) return; // Lewati hero agar langsung terlihat
      el.classList.add("reveal");
      revealObserver.observe(el);
    });
  }

  /* ---------------------------------------------------------
     3. SIMULASI ALUR GERAK SADAR
     --------------------------------------------------------- */
  const simCards = Array.from(document.querySelectorAll("#simSteps .step-card"));
  const simStart = document.getElementById("simStart");
  const simReset = document.getElementById("simReset");
  const simHint = document.getElementById("simHint");
  const simProgressBar = document.getElementById("simProgressBar");

  const DEFAULT_HINT = "Tekan mulai untuk melihat urutan proses.";
  const STEP_DURATION = 1600; // durasi tiap langkah dalam ms

  const simStepMessages = [
    "<strong>Langkah 1 — Otak:</strong> Reseptor mata menangkap keberadaan objek, lalu otak mengolah informasi dan merencanakan keputusan untuk menggerakkan tangan.",
    "<strong>Langkah 2 — Saraf motorik:</strong> Impuls perintah dihantarkan dari otak menuruni sumsum tulang belakang menuju serabut saraf motorik ke lengan.",
    "<strong>Langkah 3 — Otot:</strong> Otot bisep menerima asetilkolin di membran selnya dan berkontraksi (memendek), menarik tulang melalui tendon.",
    "<strong>Langkah 4 — Gerakan:</strong> Sendi siku menekuk (fleksi), lengan bawah terangkat mulus ke atas dan tangan berhasil memegang objek."
  ];

  let simTimers = [];
  let isSimRunning = false;

  function clearAllSimTimers() {
    simTimers.forEach(function (timerId) {
      clearTimeout(timerId);
    });
    simTimers = [];
  }

  function setSimStep(step) {
    // step: 0 = keadaan awal/reset, 1..4 = langkah aktif, 5 = selesai
    simCards.forEach(function (card, index) {
      const cardNumber = index + 1;
      card.classList.toggle("active", cardNumber === step);
      card.classList.toggle("done", cardNumber < step || (step === 5 && cardNumber <= 4));
    });

    if (simProgressBar) {
      const progressPercent = (Math.min(step, 4) / 4) * 100;
      simProgressBar.style.width = progressPercent + "%";
    }

    if (simHint) {
      if (step === 0) {
        simHint.textContent = DEFAULT_HINT;
      } else if (step >= 1 && step <= 4) {
        simHint.innerHTML = simStepMessages[step - 1];
      } else if (step === 5) {
        simHint.innerHTML =
          "<strong>Simulasi selesai!</strong> Gerak sadar membutuhkan waktu analisis di otak, berbeda dengan gerak refleks yang memintas langsung di sumsum tulang belakang. Tekan <em>Ulangi</em> untuk memutar kembali.";
      }
    }
  }

  function resetSimulation() {
    clearAllSimTimers();
    isSimRunning = false;
    if (simStart) simStart.disabled = false;
    setSimStep(0);
  }

  function startSimulation() {
    if (isSimRunning) return;
    clearAllSimTimers();
    setSimStep(0);
    isSimRunning = true;
    if (simStart) simStart.disabled = true;

    for (let step = 1; step <= 5; step++) {
      const timer = setTimeout(
        function () {
          setSimStep(step);
          if (step === 5) {
            isSimRunning = false;
            if (simStart) simStart.disabled = false;
          }
        },
        200 + (step - 1) * STEP_DURATION
      );
      simTimers.push(timer);
    }
  }

  if (simStart) {
    simStart.addEventListener("click", startSimulation);
  }

  if (simReset) {
    simReset.addEventListener("click", function () {
      resetSimulation();
      // Jeda sejenak sebelum mengulang otomatis
      const restartTimer = setTimeout(startSimulation, 400);
      simTimers.push(restartTimer);
    });
  }

  setSimStep(0);

  /* ---------------------------------------------------------
     4. KUIS INTERAKTIF BIOLOGI
     --------------------------------------------------------- */
  const quizData = [
    {
      question: "Bagian sistem saraf pusat yang berfungsi mengolah informasi, ingatan, dan kesadaran adalah...",
      options: ["Otak", "Tendon", "Tulang rawan", "Kulit"],
      answer: 0,
      explanation: "Otak merupakan bagian utama Sistem Saraf Pusat (SSP) yang mengolah data sensorik dan memprogram perintah tubuh."
    },
    {
      question: "Saraf yang membawa perintah dari sistem saraf pusat menuju efektor (otot atau kelenjar) adalah...",
      options: ["Saraf sensorik", "Saraf motorik", "Dendrit", "Reseptor"],
      answer: 1,
      explanation: "Saraf motorik (eferen) menghantarkan sinyal perintah dari SSP ke otot agar terjadi kontraksi gerakan."
    },
    {
      question: "Mengapa tulang dikelompokkan sebagai alat gerak pasif?",
      options: [
        "Karena tidak memiliki pembuluh darah",
        "Karena tidak dapat bergerak sendiri tanpa tarikan kontraksi otot",
        "Karena bentuknya selalu kaku dan tidak dapat patah",
        "Karena hanya berfungsi sebagai penghasil sel darah"
      ],
      answer: 1,
      explanation: "Tulang tidak memiliki protein kontraktil untuk memendek, sehingga hanya bergerak saat ditarik oleh kontraksi otot rangka."
    },
    {
      question: "Pada gerak refleks saat tangan menyentuh benda panas, impuls langsung diproses di...",
      options: ["Otak besar", "Sumsum tulang belakang", "Sendi siku", "Tulang lengan"],
      answer: 1,
      explanation: "Lengkung gerak refleks memintas langsung di sumsum tulang belakang tanpa menunggu otak, menghasilkan respons protektif super cepat."
    },
    {
      question: "Saat siku ditekuk (gerak fleksi), keadaan kerja otot bisep dan trisep yang benar adalah...",
      options: [
        "Bisep dan trisep sama-sama berelaksasi",
        "Bisep berkontraksi dan trisep berelaksasi",
        "Trisep berkontraksi dan bisep berelaksasi",
        "Bisep dan trisep sama-sama berkontraksi maksimal"
      ],
      answer: 1,
      explanation: "Bisep dan trisep bekerja secara antagonis (berlawanan). Saat fleksi siku, bisep berkontraksi (memendek) sedangkan trisep berelaksasi."
    }
  ];

  const LETTERS = ["A", "B", "C", "D"];

  const quizBody = document.getElementById("quizBody");
  const quizProgress = document.getElementById("quizProgress");
  const quizDots = document.getElementById("quizDots");
  const quizQuestion = document.getElementById("quizQuestion");
  const quizOptions = document.getElementById("quizOptions");
  const quizFeedback = document.getElementById("quizFeedback");
  const quizNext = document.getElementById("quizNext");
  const quizResult = document.getElementById("quizResult");
  const quizRestart = document.getElementById("quizRestart");
  const scoreRing = document.getElementById("scoreRing");
  const scoreValue = document.getElementById("scoreValue");
  const scoreTitle = document.getElementById("scoreTitle");
  const scoreMessage = document.getElementById("scoreMessage");

  let currentQuestionIndex = 0;
  let userScore = 0;
  let isAnswered = false;
  let questionResults = [];

  function animateFade(element) {
    if (!element) return;
    element.classList.remove("fade-in");
    void element.offsetWidth; // Trigger reflow
    element.classList.add("fade-in");
  }

  function renderQuizDots() {
    if (!quizDots) return;
    quizDots.innerHTML = "";
    quizData.forEach(function (_, idx) {
      const dot = document.createElement("span");
      if (questionResults[idx] === true) {
        dot.className = "correct";
      } else if (questionResults[idx] === false) {
        dot.className = "wrong";
      } else if (idx === currentQuestionIndex) {
        dot.className = "current";
      }
      quizDots.appendChild(dot);
    });
  }

  function displayQuestion() {
    const currentQ = quizData[currentQuestionIndex];
    isAnswered = false;

    if (quizProgress) {
      quizProgress.textContent = "PERTANYAAN " + (currentQuestionIndex + 1) + " / " + quizData.length;
    }

    if (quizQuestion) {
      quizQuestion.textContent = currentQ.question;
    }

    if (quizFeedback) {
      quizFeedback.textContent = "";
      quizFeedback.className = "quiz-feedback";
    }

    if (quizNext) {
      quizNext.hidden = true;
      quizNext.textContent = currentQuestionIndex === quizData.length - 1 ? "Lihat hasil akhir" : "Soal berikutnya";
    }

    if (quizOptions) {
      quizOptions.innerHTML = "";
      currentQ.options.forEach(function (optionText, optIdx) {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "quiz-option";
        btn.dataset.index = String(optIdx);
        btn.innerHTML =
          "<span><strong>" + LETTERS[optIdx] + ".</strong> " + optionText + "</span>" +
          "<span class=\"mark\" aria-hidden=\"true\"></span>";

        btn.addEventListener("click", function () {
          selectAnswer(optIdx);
        });

        quizOptions.appendChild(btn);
      });
    }

    renderQuizDots();
    animateFade(quizBody);
  }

  function selectAnswer(selectedIndex) {
    if (isAnswered) return;
    isAnswered = true;

    const currentQ = quizData[currentQuestionIndex];
    const isCorrect = selectedIndex === currentQ.answer;
    const optionButtons = Array.from(quizOptions.querySelectorAll(".quiz-option"));

    optionButtons.forEach(function (btn, idx) {
      btn.disabled = true;
      const mark = btn.querySelector(".mark");

      if (idx === currentQ.answer) {
        btn.classList.add("correct");
        if (mark) mark.textContent = "✓";
      } else if (idx === selectedIndex) {
        btn.classList.add("wrong");
        if (mark) mark.textContent = "✕";
      } else {
        btn.classList.add("dimmed");
      }
    });

    if (isCorrect) {
      userScore++;
      if (quizFeedback) {
        quizFeedback.className = "quiz-feedback is-correct";
        quizFeedback.innerHTML = "<strong>Benar sekali!</strong> " + currentQ.explanation;
      }
    } else {
      if (quizFeedback) {
        quizFeedback.className = "quiz-feedback is-wrong";
        quizFeedback.innerHTML =
          "<strong>Jawaban belum tepat.</strong> Pilihan yang benar adalah <strong>" +
          LETTERS[currentQ.answer] + ". " + currentQ.options[currentQ.answer] + "</strong>. " + currentQ.explanation;
      }
    }

    questionResults[currentQuestionIndex] = isCorrect;
    renderQuizDots();

    if (quizNext) {
      quizNext.hidden = false;
      quizNext.focus({ preventScroll: true });
    }
  }

  function showFinalResult() {
    if (quizBody) quizBody.hidden = true;
    if (quizResult) quizResult.hidden = false;

    const totalQuestions = quizData.length;
    const percentage = Math.round((userScore / totalQuestions) * 100);

    if (scoreValue) {
      scoreValue.textContent = userScore + " / " + totalQuestions;
    }

    if (scoreRing) {
      scoreRing.style.setProperty("--pct", "0");
      let currentDisplayPct = 0;
      const animStep = function () {
        currentDisplayPct = Math.min(currentDisplayPct + 3, percentage);
        scoreRing.style.setProperty("--pct", String(currentDisplayPct));
        if (currentDisplayPct < percentage) {
          requestAnimationFrame(animStep);
        }
      };
      requestAnimationFrame(animStep);
    }

    if (scoreTitle && scoreMessage) {
      if (userScore === totalQuestions) {
        scoreTitle.textContent = "Luar Biasa! Skor Sempurna!";
        scoreMessage.textContent = "Selamat! Kamu telah menguasai seluruh konsep sistem saraf, sistem gerak, dan gerak refleks manusia dengan sangat baik.";
      } else if (userScore >= 3) {
        scoreTitle.textContent = "Kerja Sangat Bagus!";
        scoreMessage.textContent = "Pemahamanmu sudah baik. Silakan tinjau kembali bagian materi yang belum tepat agar pemahamanmu semakin mendalam.";
      } else {
        scoreTitle.textContent = "Tetap Semangat, Ayo Coba Lagi!";
        scoreMessage.textContent = "Pelajari kembali materi sistem saraf dan sistem gerak di atas, lalu ulangi kuis untuk meningkatkan pemahamanmu.";
      }
    }

    animateFade(quizResult);
  }

  if (quizNext) {
    quizNext.addEventListener("click", function () {
      if (currentQuestionIndex < quizData.length - 1) {
        currentQuestionIndex++;
        displayQuestion();
        const firstBtn = quizOptions ? quizOptions.querySelector(".quiz-option") : null;
        if (firstBtn) firstBtn.focus({ preventScroll: true });
      } else {
        showFinalResult();
        if (quizRestart) quizRestart.focus({ preventScroll: true });
      }
    });
  }

  if (quizRestart) {
    quizRestart.addEventListener("click", function () {
      currentQuestionIndex = 0;
      userScore = 0;
      questionResults = [];
      if (quizResult) quizResult.hidden = true;
      if (quizBody) quizBody.hidden = false;
      displayQuestion();
    });
  }

  // Inisialisasi Kuis Pertama Kali
  displayQuestion();

})();