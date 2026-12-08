/* ================================================================
   VIIT – Vishal Institute of Information & Technology
   Interactive Logic, Three.js Neural Mesh & GSAP Scroll Animations
   ================================================================ */

(function () {
  "use strict";

  /* 1. Scroll Progress & Sticky Navbar */
  const scrollProgress = document.getElementById("scroll-progress");
  const navbar = document.getElementById("navbar");
  const backTop = document.getElementById("back-top");

  window.addEventListener("scroll", () => {
    const sy = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    if (scrollProgress && docHeight > 0) {
      scrollProgress.style.width = `${Math.min(100, (sy / docHeight) * 100)}%`;
    }
    if (navbar) {
      navbar.classList.toggle("scrolled", sy > 60);
    }
    if (backTop) {
      backTop.classList.toggle("visible", sy > 420);
    }
  });

  if (backTop) {
    backTop.addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  /* 2. Mobile Navigation Toggle */
  const hamburger = document.getElementById("hamburger");
  const navMenu = document.getElementById("nav-menu");

  if (hamburger && navMenu) {
    hamburger.addEventListener("click", () => {
      const open = navMenu.classList.toggle("open");
      hamburger.setAttribute("aria-expanded", String(open));
    });

    navMenu.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        navMenu.classList.remove("open");
        hamburger.setAttribute("aria-expanded", "false");
      });
    });
  }

  /* 3. Active Nav Link on Scroll */
  const navLinks = document.querySelectorAll(".nav-link");
  const sections = document.querySelectorAll("section[id]");

  const navObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const id = entry.target.getAttribute("id");
          navLinks.forEach((link) => {
            link.classList.toggle("active", link.getAttribute("href") === `#${id}`);
          });
        }
      });
    },
    { rootMargin: "-35% 0px -55% 0px" }
  );

  sections.forEach((sec) => navObserver.observe(sec));

  /* 4. Interactive Hero Lab Console Tabs */
  const consoleTabs = document.querySelectorAll(".ctab");
  const labPanels = document.querySelectorAll(".lab-panel");

  function activateLab(labKey) {
    consoleTabs.forEach((tab) => {
      const active = tab.dataset.lab === labKey;
      tab.classList.toggle("active", active);
      tab.setAttribute("aria-selected", String(active));
    });
    labPanels.forEach((panel) => {
      panel.classList.toggle("active", panel.id === `panel-${labKey}`);
    });
  }

  consoleTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      activateLab(tab.dataset.lab);
    });
  });

  /* 5. Program Filter & Track Jump */
  const filterBtns = document.querySelectorAll(".filter-btn");
  const programCards = document.querySelectorAll(".program-card");

  function filterPrograms(category) {
    filterBtns.forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.filter === category);
    });
    programCards.forEach((card) => {
      const cats = (card.dataset.category || "").split(" ");
      const match = category === "all" || cats.includes(category);
      card.classList.toggle("hidden", !match);
    });
  }

  filterBtns.forEach((btn) => {
    btn.addEventListener("click", () => filterPrograms(btn.dataset.filter));
  });

  document.querySelectorAll(".track-cta[data-filter]").forEach((link) => {
    link.addEventListener("click", () => {
      filterPrograms(link.dataset.filter);
    });
  });

  /* 6. Enquire Now -> Pre-select Course & Scroll */
  const courseSelect = document.getElementById("stu-course");
  document.querySelectorAll(".enroll-trigger").forEach((btn) => {
    btn.addEventListener("click", () => {
      const courseName = btn.dataset.course;
      if (courseSelect && courseName) {
        courseSelect.value = courseName;
      }
      const target = document.getElementById("admissions");
      if (target) {
        target.scrollIntoView({ behavior: "smooth", block: "start" });
        const nameInput = document.getElementById("stu-name");
        if (nameInput) setTimeout(() => nameInput.focus(), 550);
      }
    });
  });

  /* 7. Admissions Form Validation & Feedback */
  const admissionForm = document.getElementById("admission-form");
  const formFeedback = document.getElementById("form-feedback");

  if (admissionForm && formFeedback) {
    admissionForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const name = document.getElementById("stu-name").value.trim();
      const phone = document.getElementById("stu-phone").value.trim();
      const course = document.getElementById("stu-course").value;

      if (!name || phone.replace(/\D/g, "").length < 10 || !course) {
        formFeedback.className = "form-note error";
        formFeedback.innerHTML =
          '<i class="fas fa-exclamation-circle"></i> Please enter your full name, a valid 10-digit mobile number, and select a program.';
        return;
      }

      formFeedback.className = "form-note success";
      formFeedback.innerHTML =
        `<i class="fas fa-check-circle"></i> Thank you, ${name}! Your demo &amp; syllabus request for <strong>${course}</strong> has been registered. Our counselor will reach out shortly.`;
      admissionForm.reset();
    });
  }

  /* 8. Animated Metric Counters */
  function animateCounter(el) {
    const target = parseInt(el.dataset.target, 10);
    if (Number.isNaN(target)) return;
    const duration = 1400;
    const start = performance.now();

    function step(now) {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = Math.floor(eased * target).toLocaleString("en-IN");
      if (progress < 1) {
        requestAnimationFrame(step);
      } else {
        el.textContent = target.toLocaleString("en-IN");
      }
    }
    requestAnimationFrame(step);
  }

  const counterEls = document.querySelectorAll(".counter");
  let countersStarted = false;
  const heroSection = document.getElementById("home");

  if (heroSection && counterEls.length) {
    const cObserver = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && !countersStarted) {
          countersStarted = true;
          counterEls.forEach(animateCounter);
        }
      },
      { threshold: 0.2 }
    );
    cObserver.observe(heroSection);
  }

  /* 9. Subtle Three.js Hero Neural-Mesh Particle Field */
  function initHeroCanvas() {
    const canvas = document.getElementById("hero-canvas");
    if (!canvas || typeof THREE === "undefined") return;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    } catch (_) {
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(canvas.clientWidth, canvas.clientHeight, false);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      55,
      canvas.clientWidth / Math.max(1, canvas.clientHeight),
      0.1,
      100
    );
    camera.position.z = 7;

    const count = 240;
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const cTeal = new THREE.Color(0x18d2b4);
    const cIndigo = new THREE.Color(0x5b52f5);

    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 16;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 9;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 6;

      const mix = cIndigo.clone().lerp(cTeal, Math.random());
      colors[i * 3] = mix.r;
      colors[i * 3 + 1] = mix.g;
      colors[i * 3 + 2] = mix.b;
    }

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute("color", new THREE.BufferAttribute(colors, 3));

    const material = new THREE.PointsMaterial({
      size: 0.065,
      vertexColors: true,
      transparent: true,
      opacity: 0.75,
    });

    const points = new THREE.Points(geometry, material);
    scene.add(points);

    let mouseX = 0;
    let mouseY = 0;
    window.addEventListener("mousemove", (e) => {
      mouseX = (e.clientX / window.innerWidth - 0.5) * 0.5;
      mouseY = (e.clientY / window.innerHeight - 0.5) * 0.35;
    });

    window.addEventListener("resize", () => {
      const w = canvas.clientWidth;
      const h = Math.max(1, canvas.clientHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
    });

    const clock = new THREE.Clock();
    function render() {
      requestAnimationFrame(render);
      const t = clock.getElapsedTime();
      points.rotation.y = t * 0.03 + mouseX * 0.35;
      points.rotation.x = t * 0.015 - mouseY * 0.25;
      renderer.render(scene, camera);
    }
    render();
  }

  initHeroCanvas();

  /* 10. GSAP Motion & Scroll Reveals */
  if (typeof gsap !== "undefined") {
    gsap.from(".gs-hero", {
      y: 22,
      opacity: 0,
      duration: 0.75,
      stagger: 0.1,
      ease: "power3.out",
      clearProps: "transform",
    });

    if (typeof ScrollTrigger !== "undefined") {
      gsap.registerPlugin(ScrollTrigger);
      gsap.utils.toArray(".reveal").forEach((el) => {
        gsap.from(el, {
          y: 24,
          opacity: 0,
          duration: 0.65,
          ease: "power2.out",
          clearProps: "transform",
          scrollTrigger: {
            trigger: el,
            start: "top 86%",
            once: true,
          },
        });
      });
    }
  }
})();
