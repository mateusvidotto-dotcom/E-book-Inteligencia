(() => {
  const sidebar = document.getElementById("sidebar");
  const menuToggle = document.getElementById("menuToggle");
  const sidebarClose = document.getElementById("sidebarClose");
  const navBackdrop = document.getElementById("navBackdrop");
  const mobileBuyBar = document.getElementById("mobileBuyBar");
  const progress = document.getElementById("readingProgress");
  const sections = [...document.querySelectorAll("main section[id]")];
  const navLinks = [...document.querySelectorAll("[data-section-link]")];
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const setMenu = (open, restoreFocus = true) => {
    sidebar.classList.toggle("is-open", open);
    navBackdrop.hidden = !open;
    menuToggle.setAttribute("aria-expanded", String(open));
    menuToggle.setAttribute("aria-label", open ? "Fechar sumário" : "Abrir sumário");
    document.body.classList.toggle("nav-open", open);
    if (open) {
      const firstLink = sidebar.querySelector(".chapter-nav a");
      firstLink?.focus({ preventScroll: true });
    } else if (restoreFocus) {
      menuToggle.focus({ preventScroll: true });
    }
  };

  menuToggle.addEventListener("click", () => {
    setMenu(menuToggle.getAttribute("aria-expanded") !== "true");
  });
  sidebarClose.addEventListener("click", () => setMenu(false));
  navBackdrop.addEventListener("click", () => setMenu(false));

  sidebar.querySelectorAll(".chapter-nav a").forEach((link) => {
    link.addEventListener("click", () => {
      if (!window.matchMedia("(max-width: 980px)").matches) return;
      const targetId = link.getAttribute("href").slice(1) + "-title";
      const targetHeading = document.getElementById(targetId);
      if (targetHeading) targetHeading.setAttribute("tabindex", "-1");
      setMenu(false, false);
      window.requestAnimationFrame(() => targetHeading?.focus({ preventScroll: true }));
    });
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && menuToggle.getAttribute("aria-expanded") === "true") {
      setMenu(false);
    }
    if (event.key === "Tab" && menuToggle.getAttribute("aria-expanded") === "true") {
      const focusable = [...sidebar.querySelectorAll('a[href], button:not([disabled])')];
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }
  });

  const updateProgress = () => {
    const available = document.documentElement.scrollHeight - window.innerHeight;
    const value = available > 0 ? Math.min(100, Math.max(0, (window.scrollY / available) * 100)) : 0;
    progress.style.width = value + "%";
  };

  let scrollQueued = false;
  window.addEventListener("scroll", () => {
    if (!scrollQueued) {
      window.requestAnimationFrame(() => {
        updateProgress();
        scrollQueued = false;
      });
      scrollQueued = true;
    }
  }, { passive: true });
  window.addEventListener("resize", updateProgress, { passive: true });
  updateProgress();

  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        navLinks.forEach((link) => {
          if (link.dataset.sectionLink === entry.target.id) {
            link.setAttribute("aria-current", "location");
          } else {
            link.removeAttribute("aria-current");
          }
        });
      });
    }, { rootMargin: "-24% 0px -65% 0px", threshold: 0 });

    sections.forEach((section) => observer.observe(section));
  }

  const hero = document.querySelector(".hero");
  if (hero && mobileBuyBar && "IntersectionObserver" in window) {
    const heroObserver = new IntersectionObserver(([entry]) => {
      mobileBuyBar.classList.toggle("is-visible", !entry.isIntersecting);
    }, { threshold: 0.05 });
    heroObserver.observe(hero);
  } else if (hero && mobileBuyBar) {
    window.addEventListener("scroll", () => {
      mobileBuyBar.classList.toggle("is-visible", window.scrollY > hero.offsetHeight);
    }, { passive: true });
  }

  if (!reduceMotion && "IntersectionObserver" in window) {
    const revealItems = document.querySelectorAll(".chapter-section, .intro-section, .affiliate-section, .conclusion-section");
    revealItems.forEach((item) => item.classList.add("reveal-ready"));
    const revealObserver = new IntersectionObserver((entries, observerInstance) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-revealed");
        observerInstance.unobserve(entry.target);
      });
    }, { threshold: 0.08 });
    revealItems.forEach((item) => revealObserver.observe(item));
  }
})();
