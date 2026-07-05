/* ==========================================================
   COMO SER UMA PESSOA INTELIGENTE
   JAVASCRIPT PROFISSIONAL
   Arquivo: script.js
========================================================== */

"use strict";

/* ==========================================================
   CONFIGURAÇÕES GLOBAIS
========================================================== */

const CONFIG = {
    animationDuration: 800,
    progressStorageKey: "intelligenceBookProgress",
    themeStorageKey: "intelligenceBookTheme",
    readingStorageKey: "intelligenceReadingStats"
};

/* ==========================================================
   UTILITÁRIOS
========================================================== */

const Utils = {

    qs(selector, scope = document) {
        return scope.querySelector(selector);
    },

    qsa(selector, scope = document) {
        return [...scope.querySelectorAll(selector)];
    },

    save(key, value) {
        localStorage.setItem(key, JSON.stringify(value));
    },

    load(key, defaultValue = null) {

        try {

            const item = localStorage.getItem(key);

            return item
                ? JSON.parse(item)
                : defaultValue;

        } catch (error) {

            console.error("Erro LocalStorage:", error);
            return defaultValue;
        }
    },

    debounce(func, delay = 300) {

        let timeout;

        return (...args) => {

            clearTimeout(timeout);

            timeout = setTimeout(() => {
                func(...args);
            }, delay);

        };
    }

};

/* ==========================================================
   MENU MOBILE
========================================================== */

class MobileMenu {

    constructor() {

        this.menuButton = Utils.qs(".menu-toggle");
        this.sidebar = Utils.qs(".sidebar");

        this.init();
    }

    init() {

        if (!this.menuButton || !this.sidebar) return;

        this.menuButton.addEventListener("click", () => {

            this.sidebar.classList.toggle("active");

            const expanded =
                this.sidebar.classList.contains("active");

            this.menuButton.setAttribute(
                "aria-expanded",
                expanded
            );
        });

        document.addEventListener("click", (event) => {

            const clickedOutside =
                !this.sidebar.contains(event.target) &&
                !this.menuButton.contains(event.target);

            if (
                clickedOutside &&
                window.innerWidth <= 768
            ) {

                this.sidebar.classList.remove("active");
            }
        });

    }

}

/* ==========================================================
   SCROLL SUAVE + LINKS ATIVOS
========================================================== */

class Navigation {

    constructor() {

        this.links =
            Utils.qsa('.sidebar a[href^="#"]');

        this.sections =
            Utils.qsa("section");

        this.init();
    }

    init() {

        this.links.forEach(link => {

            link.addEventListener("click", e => {

                e.preventDefault();

                const id =
                    link.getAttribute("href");

                const target =
                    Utils.qs(id);

                if (!target) return;

                window.scrollTo({

                    top:
                        target.offsetTop - 40,

                    behavior: "smooth"
                });

            });

        });

        window.addEventListener(
            "scroll",
            Utils.debounce(() => {

                this.highlightLink();

            }, 50)
        );

    }

    highlightLink() {

        let current = "";

        this.sections.forEach(section => {

            const top =
                section.offsetTop - 200;

            if (scrollY >= top) {

                current = section.id;
            }

        });

        this.links.forEach(link => {

            link.classList.remove("active");

            if (
                link.getAttribute("href") ===
                `#${current}`
            ) {

                link.classList.add("active");
            }

        });

    }

}

/* ==========================================================
   ANIMAÇÕES AO ENTRAR NA TELA
========================================================== */

class ScrollAnimations {

    constructor() {

        this.elements =
            Utils.qsa(
                ".card, .chapter, .fade-in"
            );

        this.init();
    }

    init() {

        const observer = new IntersectionObserver(

            entries => {

                entries.forEach(entry => {

                    if (entry.isIntersecting) {

                        entry.target.style.opacity = 1;

                        entry.target.style.transform =
                            "translateY(0)";

                    }

                });

            },

            {
                threshold: .1
            }
        );

        this.elements.forEach(el => {

            el.style.opacity = 0;

            el.style.transform =
                "translateY(50px)";

            el.style.transition =
                "all .8s ease";

            observer.observe(el);

        });

    }

}

/* ==========================================================
   BARRA DE PROGRESSO DE LEITURA
========================================================== */

class ReadingProgress {

    constructor() {

        this.createBar();

        window.addEventListener(
            "scroll",
            () => this.update()
        );
    }

    createBar() {

        this.bar =
            document.createElement("div");

        this.bar.id = "reading-progress";

        Object.assign(this.bar.style, {

            position: "fixed",
            top: "0",
            left: "0",
            width: "0%",
            height: "5px",
            background:
                "linear-gradient(to right,#ffd700,#ff7a00)",
            zIndex: "9999",
            transition: "width .2s linear"
        });

        document.body.appendChild(this.bar);
    }

    update() {

        const totalHeight =
            document.documentElement.scrollHeight -
            window.innerHeight;

        const progress =
            (window.scrollY / totalHeight) * 100;

        this.bar.style.width =
            `${progress}%`;

        Utils.save(
            CONFIG.progressStorageKey,
            progress
        );

    }

}

/* ==========================================================
   MODO ESCURO/CLARO
========================================================== */

class ThemeManager {

    constructor() {

        this.button = null;

        this.init();
    }

    init() {

        this.createButton();

        const saved =
            Utils.load(
                CONFIG.themeStorageKey,
                "dark"
            );

        document.body.dataset.theme =
            saved;

        this.button.addEventListener(
            "click",
            () => this.toggle()
        );

    }

    createButton() {

        this.button =
            document.createElement("button");

        this.button.innerHTML = "🌙";

        this.button.className =
            "theme-button";

        Object.assign(
            this.button.style,
            {

                position: "fixed",
                bottom: "20px",
                right: "20px",
                width: "60px",
                height: "60px",
                borderRadius: "50%",
                border: "none",
                cursor: "pointer",
                fontSize: "1.5rem",
                zIndex: "999",
                background: "#ffd700"
            }
        );

        document.body.appendChild(
            this.button
        );
    }

    toggle() {

        const current =
            document.body.dataset.theme;

        const next =
            current === "dark"
                ? "light"
                : "dark";

        document.body.dataset.theme = next;

        Utils.save(
            CONFIG.themeStorageKey,
            next
        );
    }

}

/* ==========================================================
   ESTATÍSTICAS DE LEITURA
========================================================== */

class ReadingStatistics {

    constructor() {

        this.startTime = Date.now();

        this.init();
    }

    init() {

        window.addEventListener(
            "beforeunload",
            () => this.saveSession()
        );
    }

    saveSession() {

        const duration =
            Math.floor(
                (Date.now() - this.startTime)
                / 1000
            );

        let stats =
            Utils.load(
                CONFIG.readingStorageKey,
                []
            );

        stats.push({

            date:
                new Date().toLocaleString(),

            duration
        });

        Utils.save(
            CONFIG.readingStorageKey,
            stats
        );

    }

}

/* ==========================================================
   PESQUISA DE CAPÍTULOS
========================================================== */

class SearchEngine {

    constructor() {

        this.createSearch();
    }

    createSearch() {

        const input =
            document.createElement("input");

        input.placeholder =
            "Pesquisar capítulos...";

        input.style.width = "100%";
        input.style.marginBottom = "30px";

        const main =
            Utils.qs("main");

        if (main)
            main.prepend(input);

        input.addEventListener(

            "input",

            Utils.debounce(() => {

                const value =
                    input.value.toLowerCase();

                const chapters =
                    Utils.qsa(
                        ".chapter, .card"
                    );

                chapters.forEach(item => {

                    const text =
                        item.innerText
                        .toLowerCase();

                    item.style.display =
                        text.includes(value)
                        ? "block"
                        : "none";

                });

            })

        );

    }

}

/* ==========================================================
   BOTÃO VOLTAR AO TOPO
========================================================== */

class BackToTop {

    constructor() {

        this.createButton();

        window.addEventListener(
            "scroll",
            () => this.toggle()
        );
    }

    createButton() {

        this.button =
            document.createElement("button");

        this.button.innerHTML = "↑";

        Object.assign(
            this.button.style,
            {

                position: "fixed",
                bottom: "95px",
                right: "20px",

                width: "55px",
                height: "55px",

                borderRadius: "50%",

                border: "none",

                background:
                    "#ff7a00",

                color: "white",

                cursor: "pointer",

                display: "none",

                zIndex: "999"
            }
        );

        document.body.appendChild(
            this.button
        );

        this.button.addEventListener(
            "click",

            () => {

                window.scrollTo({

                    top: 0,

                    behavior: "smooth"

                });

            }
        );

    }

    toggle() {

        this.button.style.display =
            window.scrollY > 500
                ? "block"
                : "none";
    }

}

/* ==========================================================
   TECLAS DE ACESSIBILIDADE
========================================================== */

class Accessibility {

    constructor() {

        document.addEventListener(
            "keydown",

            e => {

                if (
                    e.ctrlKey &&
                    e.key === "ArrowUp"
                ) {

                    window.scrollTo({

                        top: 0,

                        behavior: "smooth"
                    });

                }

                if (
                    e.ctrlKey &&
                    e.key === "f"
                ) {

                    alert(
                        "Use a barra de pesquisa do site."
                    );
                }

            }
        );

    }

}

/* ==========================================================
   EFEITO PARALLAX
========================================================== */

class Parallax {

    constructor() {

        this.init();
    }

    init() {

        window.addEventListener(
            "scroll",

            Utils.debounce(() => {

                document.querySelectorAll(
                    ".float"
                )

                .forEach(el => {

                    const speed = .3;

                    el.style.transform =
                        `translateY(${
                            window.scrollY
                            * speed
                        }px)`;

                });

            }, 10)
        );

    }

}

/* ==========================================================
   INICIALIZAÇÃO GERAL
========================================================== */

document.addEventListener(

    "DOMContentLoaded",

    () => {

        try {

            new MobileMenu();

            new Navigation();

            new ScrollAnimations();

            new ReadingProgress();

            new ThemeManager();

            new ReadingStatistics();

            new SearchEngine();

            new BackToTop();

            new Accessibility();

            new Parallax();

            console.log(
                "Sistema inicializado com sucesso."
            );

        }

        catch(error){

            console.error(
                "Erro ao iniciar aplicação:",
                error
            );

        }

    }

);