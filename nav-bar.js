(() => {
  if (document.querySelector(".bottom-nav")) return;

  if (!document.querySelector('link[data-cinzel-font]')) {
    const fontLink = document.createElement("link");
    fontLink.rel = "stylesheet";
    fontLink.href = "https://fonts.googleapis.com/css2?family=Cinzel:wght@600;700&display=swap";
    fontLink.setAttribute("data-cinzel-font", "1");
    document.head.appendChild(fontLink);
  }

  const style = document.createElement("style");
  style.textContent = `
    body.has-bottom-nav {
      padding-bottom: calc(88px + env(safe-area-inset-bottom, 0px));
    }
    .bottom-nav {
      position: fixed;
      left: 0;
      right: 0;
      bottom: 0;
      z-index: 999;
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      justify-items: center;
      align-items: stretch;
      background: #090e17;
      border-top: 1px solid rgba(212, 175, 55, 0.35);
      padding: 8px 6px calc(8px + env(safe-area-inset-bottom, 0px));
      backdrop-filter: blur(8px);
      box-sizing: border-box;
    }
    .bottom-nav__item,
    .bottom-nav button.bottom-nav__item,
    .bottom-nav a.bottom-nav__item {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 4px;
      width: 100%;
      max-width: 120px;
      height: 100%;
      min-height: 52px;
      margin: 0;
      padding: 4px 2px;
      color: #d4af37;
      text-decoration: none;
      background: none;
      border: none;
      box-sizing: border-box;
      font-family: "Cinzel", "Palatino Linotype", Georgia, serif;
      font-size: 11px;
      font-weight: 700;
      line-height: 1.1;
      letter-spacing: 0.04em;
      cursor: pointer;
      opacity: 0.82;
      transition: opacity 0.2s ease, text-shadow 0.2s ease;
    }
    .bottom-nav__item span {
      display: block;
      margin: 0;
      line-height: 1.1;
    }
    .bottom-nav__item svg {
      width: 22px;
      height: 22px;
      flex-shrink: 0;
      stroke: currentColor;
      fill: none;
      stroke-width: 1.9;
      stroke-linecap: round;
      stroke-linejoin: round;
    }
    .bottom-nav__item:hover,
    .bottom-nav__item:active {
      opacity: 1;
    }
    .bottom-nav__item.is-active {
      color: #f3d789;
      opacity: 1;
      text-shadow: 0 0 10px rgba(212, 175, 55, 0.45);
    }
  `;
  document.head.appendChild(style);

  const nav = document.createElement("nav");
  nav.className = "bottom-nav";
  nav.setAttribute("aria-label", "Navigazione principale");
  nav.innerHTML = `
    <button type="button" class="bottom-nav__item" data-nav="back">
      <svg viewBox="0 0 24 24"><path d="M19 12H5M11 6l-6 6 6 6"/></svg>
      <span>Indietro</span>
    </button>
    <a class="bottom-nav__item" data-nav="home" href="index.html">
      <svg viewBox="0 0 24 24"><path d="M3 10.5L12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1v-9.5z"/></svg>
      <span>Home</span>
    </a>
    <a class="bottom-nav__item" data-nav="archive" href="archivio.html">
      <svg viewBox="0 0 24 24"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/></svg>
      <span>Archivio</span>
    </a>
  `;

  document.body.classList.add("has-bottom-nav");
  document.body.appendChild(nav);

  const page = (location.pathname.split("/").pop() || "").toLowerCase();
  const activeMap = {
    "index.html": "home",
    "archivio.html": "archive"
  };
  const activeKey = activeMap[page];
  if (activeKey) {
    nav.querySelector(`[data-nav="${activeKey}"]`)?.classList.add("is-active");
  }

  nav.querySelector('[data-nav="back"]')?.addEventListener("click", () => {
    if (typeof window.pitagoraGestisciIndietro === "function" && window.pitagoraGestisciIndietro()) {
      return;
    }
    if (history.length > 1) history.back();
    else location.href = "index.html";
  });
})();