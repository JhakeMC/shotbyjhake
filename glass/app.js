/* Builds every page from content.js. You normally never need to edit this file. */
(() => {
  const S = SITE, page = document.body.dataset.page;
  const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const imgPath = src => /^images\//i.test(src || "") ? "../" + src : (src || "");
  const norm = i => typeof i === "string" ? { src: imgPath(i), alt: "" } : (i ? { ...i, src: imgPath(i.src) } : i);
  const fmt = d => { const t = new Date(d + "T00:00:00"); return isNaN(t) ? esc(d || "") : t.toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" }); };
  const newest = a => [...(a || [])].sort((x, y) => String(y.date).localeCompare(String(x.date)));
  const slug = s => String(s).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  const paras = t => [].concat(t || []).map(p => `<p>${esc(p)}</p>`).join("");
  const href = u => /^(https?:|mailto:|tel:|#)/.test(u) || u.includes(".html") ? u : u;
  /* Photos are shown from the web copies make_web_photos.py writes (images/web/…):
     900px or 1600px wide instead of the 7MB original. The browser downloads the
     lightest one that still looks sharp here, and clicking still opens the original. */
  const WEB_WIDTHS = [900, 1600];
  const SIZES = {
    wall: "(max-width:560px) 46vw, (max-width:1100px) 32vw, 24vw",
    gallery: "(max-width:560px) 46vw, (max-width:900px) 46vw, 31vw",
    feat: "(max-width:700px) 90vw, 45vw",
    hero: "(max-width:700px) 60vw, 32vw"
  };
  const webCopy = (src, w) => {
    if (!/^(\.\.\/)?images\//i.test(src)) return "";
    if (/^(\.\.\/)?images\/web\//i.test(src)) return "";
    const prefix = (src.match(/^(\.\.\/)?/) || [""])[0];
    return src.replace(/^(\.\.\/)?images\//i, prefix + "images/web/").replace(/(\.[a-z0-9]+)$/i, (dot, ext) => "-" + w + ext.toLowerCase());
  };
  const srcsetOf = src => { const small = webCopy(src, 900); return small ? `${small} 900w, ${webCopy(src, 1600)} 1600w` : ""; };
  const imgAttrs = (src, sizes) => { const set = srcsetOf(src); return set ? ` srcset="${esc(set)}" sizes="${esc(sizes)}"` : ""; };
  const pic = (i, g, fallback, sizes = SIZES.gallery, meta = null) => { const { src, alt } = norm(i); const metaAttr = meta ? ` data-meta="${esc(JSON.stringify(meta))}"` : ""; return `<button class="ph" data-g="${g}" data-src="${esc(src)}"${metaAttr} aria-label="View photo larger"><img src="${esc(src)}"${imgAttrs(src, sizes)} alt="${esc(alt || fallback || S.brand + " photo")}" loading="lazy" decoding="async" onerror="if(this.srcset){this.removeAttribute('srcset');this.removeAttribute('sizes')}else{this.closest('.ph').hidden=true}"></button>`; };
  const gallery = (a, g, f, meta) => (a && a.length) ? `<div class="masonry">${a.map(i => pic(i, g, f, meta)).join("")}</div>` : "";
  const cover = it => norm((it.images && it.images[0]) || (it.sections && (it.sections.find(s => s.images && s.images[0]) || {}).images?.[0]) || "");
  const tel = String(S.phone || "").replace(/^0/, "+63");
  const ext = u => /^https?:/.test(u) ? ' target="_blank" rel="noopener"' : "";
  const btn = b => `<a class="btn ${{ mint: "alt", light: "ghost" }[b.style] || ""}" href="${esc(href(b.url))}"${ext(b.url)}>${esc(b.label)}</a>`;
  const params = new URLSearchParams(location.search), cslug = params.get("p");
  const custom = (S.pages || []).filter(p => p.nav !== false);

  const pages = [["home", "Home", "index.html"], ["about", "About", "about.html"], ["projects", "Projects", "projects.html"], ["events", "Events", "events.html"], ["booking", "Booking", "booking.html"]];
  const nav = () => `<header class="nav"><div class="wrap"><a class="brand" href="index.html">${S.logo ? `<img class="logo" src="${esc(imgPath(S.logo))}" alt="${esc(S.brand)}">` : esc(S.brand)}</a><button class="themeBtn" type="button" aria-label="Switch to dark mode" aria-pressed="false"><svg class="sun" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4.2"/><path d="M12 2.6v2.3M12 19.1v2.3M2.6 12h2.3M19.1 12h2.3M5.4 5.4l1.6 1.6M17 17l1.6 1.6M18.6 5.4 17 7M7 17l-1.6 1.6"/></svg><svg class="moon" viewBox="0 0 24 24" aria-hidden="true"><path d="M20.5 14.8A8.6 8.6 0 1 1 9.2 3.5a6.8 6.8 0 0 0 11.3 11.3Z"/></svg></button><nav aria-label="Main"><ul id="mainNav">${
    pages.map(([k, l, h]) => `<li><a href="${h}"${k === page ? ' aria-current="page"' : ""}>${l}</a></li>`).join("") +
    custom.map(p => `<li><a href="page.html?p=${esc(p.slug)}"${page === "page" && cslug === p.slug ? ' aria-current="page"' : ""}>${esc(p.title)}</a></li>`).join("")}</ul></nav><button class="menuBtn" type="button" aria-label="Menu" aria-expanded="false" aria-controls="mainNav"><svg class="grid" viewBox="0 0 24 24" aria-hidden="true">
      <rect x="3.1" y="3.1" width="7.8" height="7.8" rx="2.4"/><rect x="13.1" y="3.1" width="7.8" height="7.8" rx="2.4"/>
      <rect x="3.1" y="13.1" width="7.8" height="7.8" rx="2.4"/><rect x="13.1" y="13.1" width="7.8" height="7.8" rx="2.4"/></svg><svg class="x" viewBox="0 0 24 24" aria-hidden="true"><path d="M6.6 6.6l10.8 10.8M17.4 6.6 6.6 17.4"/></svg></button></div></header>`;

  const footer = () => `<footer class="foot"><div class="wrap">
    <h2>Need a photographer?</h2>
    <a class="mail" href="mailto:${esc(S.email)}">${esc(S.email)}</a>
    <p class="meta"><a href="tel:${esc(tel)}">${esc(S.phone)}</a></p>
    <div class="btns"><a class="btn" href="${esc(S.instagram.url)}" target="_blank" rel="noopener"><img src="../images/icon-instagram.png" alt="" width="22" height="22">Instagram @${esc(S.instagram.handle)}</a><a class="btn alt" href="${esc(S.facebook)}" target="_blank" rel="noopener"><img src="../images/icon-facebook.png" alt="" width="22" height="22">Facebook</a></div>
    <small>© ${new Date().getFullYear()} ${esc(S.brand)}. ${esc(S.tagline)}</small><div style="margin-top:1rem"><a class="glass-pill" href="../index.html" style="display:inline-block;padding:.4rem 1rem;border-radius:999px;font-size:.85rem;text-decoration:none;background:rgba(255,255,255,.12);border:1px solid rgba(255,255,255,.25);backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);color:inherit;opacity:.85">Classic version</a></div></div></footer>`;

  const home = () => {
    const lp = newest(S.projects)[0], le = newest(S.events)[0];
    const feat = (it, kind, h, cls) => it ? `<a class="feat ${cls}" href="${h}#${slug(it.title)}">${cover(it).src ? `<img src="${esc(cover(it).src)}"${imgAttrs(cover(it).src, SIZES.feat)} alt="" loading="lazy" decoding="async" onerror="if(this.srcset){this.removeAttribute('srcset');this.removeAttribute('sizes')}else{this.remove()}">` : ""}<div><small>Latest ${kind}, ${fmt(it.date)}</small><h3>${esc(it.title)}</h3><p>${esc(it.subtitle || "")}</p></div></a>` : "";
    const run = [...S.roles, ...S.roles].map(r => `<span>${esc(r)}</span>`).join("");
    const hero = (S.hero && S.hero.length ? S.hero : S.highlights || []).slice(0, 3);
    const heroBg = hero.length ? esc(norm(hero[0]).src) : "";
    return `<section class="hero"${heroBg ? ` style="--hero-img:url('${heroBg}')"` : ""}>
      <div class="wrap">
      <div><h1>${esc(S.name)}</h1><p class="lede">${esc(S.tagline)}</p>
      <div class="roles">${S.roles.map(r => `<span>${esc(r)}</span>`).join("")}</div>
      <div class="btns">${(S.heroButtons || []).map(btn).join("")}</div></div>
      </div></section>
    <div class="marquee" aria-hidden="true"><div>${run}${run}</div></div>
    <section class="sec"><div class="wrap"><h2>Highlights</h2><div class="wall" id="hlWall">${(S.highlights || []).map(i => pic(i, "hl", "", SIZES.wall)).join("")}</div></div></section>
    ${lp || le ? `<section class="sec latest"><div class="wrap"><h2>Latest work</h2><div class="feats">${feat(lp, "project", "projects.html", "p")}${feat(le, "event", "events.html", "e")}</div></div></section>` : ""}`;
  };

  const about = () => {
    const A = S.about, tl = (a, k, t, s) => (a || []).map(e => `<li><time>${k(e)}</time><strong>${esc(e[t])}</strong><span>${esc(e[s] || "")}</span></li>`).join("");
    return `<section class="aboutTop"><div class="wrap about"><div>${A.photo ? `<img class="avatar" src="${esc(imgPath(A.photo))}" alt="${esc(S.name)}">` : ""}</div><div><h1>About me</h1><h2 class="h-sm">${esc(A.heading || "")}</h2>${paras(A.bio)}</div></div></section>
    <section class="wrap two"><div><h2>Experience</h2><ol class="tl">${tl(newest(A.experience), e => fmt(e.date), "title", "role")}</ol></div>
    <div><h2>Education</h2><ol class="tl">${tl(A.education, e => esc(e.years), "school", "note")}</ol></div></section>`;
  };

  const cycles = { projects: ["violet", "rose", "lilac", "red"], events: ["rose", "violet", "red", "lilac"] };
  const stories = kind => {
    const list = newest(S[kind]), c = cycles[kind];
    return `<section class="phead"><div class="wrap"><h1>${kind === "projects" ? "Projects" : "Events"}</h1><p>${esc((S.intro || {})[kind] || "")}</p></div></section>` +
      list.map((it, i) => { const g = kind + i;
        return `<section class="story b-${c[i % c.length]}" id="${slug(it.title)}"><div class="wrap">
        <time>${fmt(it.date)}</time><h2>${esc(it.title)}</h2>${it.subtitle ? `<p class="sub">${esc(it.subtitle)}</p>` : ""}
        <div class="body">${paras(it.text)}</div>${gallery(it.images, g, it.title, it.title ? { title: it.title, date: it.date || "" } : null)}
        ${(it.sections || []).map(s => `<div class="part"><h3>${esc(s.title)}</h3><div class="body">${paras(s.text)}</div>${gallery(s.images, g, s.title, s.title ? { title: s.title, date: s.date || "" } : null)}</div>`).join("")}
        ${it.link ? `<div class="btns"><a class="btn ghost" href="${esc(href(it.link))}"${ext(it.link)}>${esc(it.linkLabel || "View more")}</a></div>` : ""}
        </div></section>`; }).join("");
  };

  const custompage = () => {
    const P = (S.pages || []).find(p => p.slug === cslug);
    if (!P) return `<section class="phead"><div class="wrap"><h1>Page not found</h1><p><a href="index.html">Back to home</a></p></div></section>`;
    document.title = P.title + " – " + S.brand;
    const block = (b, i) => ({ heading: () => `<h2>${esc(b.text)}</h2>`, text: () => `<div class="body">${paras(b.text)}</div>`, photos: () => gallery(b.images, "pg" + i, P.title), button: () => `<div class="btns">${btn({ label: b.label || "Open", url: b.url || "#" })}</div>` }[b.type] || (() => ""))();
    return `<section class="phead"><div class="wrap"><h1>${esc(P.title)}</h1>${P.intro ? `<p>${esc(P.intro)}</p>` : ""}</div></section><section class="sec"><div class="wrap blocks">${(P.blocks || []).map(block).join("")}</div></section>`;
  };

  const messenger = String(S.facebook || "").replace(/^https?:\/\/(www\.)?facebook\.com\//, "https://m.me/").replace(/\/$/, "");
  const booking = () => `<section class="phead"><div class="wrap"><h1>Book a shoot</h1><p>Pick an open date and tell me what you have in mind. I reply by email to confirm.</p></div></section>
  <section class="sec"><div class="wrap"><form class="form glass" id="bookingForm" data-endpoint="" novalidate>
    <div class="full"><label for="bk-name">Your name <span aria-hidden="true">*</span></label><input id="bk-name" name="name" type="text" autocomplete="name" required><p class="err" id="bk-name-err"></p></div>
    <div><label for="bk-email">Email <span aria-hidden="true">*</span></label><input id="bk-email" name="email" type="email" autocomplete="email" required><p class="err" id="bk-email-err"></p></div>
    <div><label for="bk-phone">Phone (optional)</label><input id="bk-phone" name="phone" type="tel" autocomplete="tel"></div>
    <div><label for="bk-date">Date <span aria-hidden="true">*</span></label><input id="bk-date" name="date" type="date" required><p class="err" id="bk-date-err"></p></div>
    <div><label for="bk-type">Shoot type</label><select id="bk-type" name="type"><option>Portrait</option><option>Event</option><option>Wedding</option><option>Street / other</option></select></div>
    <div class="full"><label for="bk-location">Location</label><input id="bk-location" name="location" type="text" autocomplete="address-level2"></div>
    <div class="full"><label for="bk-notes">Details</label><textarea id="bk-notes" name="notes" rows="4" placeholder="Hours, number of people, mood, pegs..."></textarea></div>
    <div class="full btns"><button class="btn" type="submit">Request this date</button></div>
    <p class="err full" id="bk-form-err" aria-live="polite"></p>
    <div class="full" id="bk-done" hidden></div>
  </form></div></section>
  <section class="sec"><div class="wrap"><div class="talk glass">
    <h2>Prefer to talk?</h2>
    <p>Skip the form and reach me directly. Tell me the date and what you have in mind, and I will answer with what is open.</p>
    <div class="btns"><a class="btn" href="tel:${esc(tel)}">Call or text ${esc(S.phone)}</a><a class="btn alt" href="${esc(S.instagram.url)}" target="_blank" rel="noopener"><img src="../images/icon-instagram.png" alt="" width="22" height="22">DM on Instagram</a>${messenger ? `<a class="btn ghost" href="${esc(messenger)}" target="_blank" rel="noopener"><img src="../images/icon-facebook.png" alt="" width="22" height="22">Message the page</a>` : ""}</div>
  </div></div></section>
  <section class="sec"><div class="wrap"><div class="calbox glass">
    <div class="calhead"><div><h2>Availability</h2><p class="calmonth" id="calMonth"></p></div><div class="calnav"><button type="button" id="calPrev" aria-label="Previous month">‹</button><button type="button" id="calNext" aria-label="Next month">›</button></div></div>
    <div class="cal" id="cal" role="grid" aria-label="Availability calendar"></div>
    <div class="legend"><span><i class="fr"></i>Open</span><span><i class="bk"></i>Booked</span><span><i class="td"></i>Today</span></div>
    <p class="hint">Busy days are blocked out. Tap an open day and it fills the date in the form above.</p>
  </div></div></section>`;

  document.getElementById("root").innerHTML = nav() + `<main>${{ home, about, projects: () => stories("projects"), events: () => stories("events"), booking, page: custompage }[page]()}</main>` + footer();

  /* Photos fade in as they arrive instead of popping in */
  const fadeIn = img => {
    if (img.complete && img.naturalWidth) { img.classList.add("ready"); return; }
    img.addEventListener("load", () => img.classList.add("ready"), { once: true });
  };
  const fadePhotos = scope => (scope || document).querySelectorAll(".ph img").forEach(fadeIn);
  fadePhotos();

  /* Phone menu: the logo stays left and the tabs drop down from the right */
  const bar = document.querySelector(".nav"), menuBtn = document.querySelector(".menuBtn");
  if (bar && menuBtn) {
    const openMenu = open => { bar.classList.toggle("open", open); menuBtn.setAttribute("aria-expanded", String(open)); };
    menuBtn.addEventListener("click", e => { e.stopPropagation(); openMenu(!bar.classList.contains("open")); });
    document.addEventListener("click", e => { if (bar.classList.contains("open") && !e.target.closest(".nav")) openMenu(false); });
    document.addEventListener("keydown", e => { if (e.key === "Escape") openMenu(false); });
    bar.querySelectorAll("#mainNav a").forEach(a => a.addEventListener("click", () => openMenu(false)));
  }

  /* Light and dark: the device picks the first one, the button overrides it for good */
  const themeBtn = document.querySelector(".themeBtn");
  if (themeBtn) {
    const root = document.documentElement, STORE = "shotbyjhake:theme";
    const sync = () => {
      const dark = root.dataset.theme === "dark";
      themeBtn.setAttribute("aria-pressed", String(dark));
      themeBtn.setAttribute("aria-label", dark ? "Switch to light mode" : "Switch to dark mode");
      const meta = document.querySelector('meta[name="theme-color"]');
      if (meta) meta.setAttribute("content", dark ? "#0d0718" : "#ed2024");
    };
    themeBtn.addEventListener("click", () => {
      root.dataset.theme = root.dataset.theme === "dark" ? "light" : "dark";
      try { localStorage.setItem(STORE, root.dataset.theme); } catch { /* private mode: just this visit */ }
      sync();
    });
    try {
      matchMedia("(prefers-color-scheme: dark)").addEventListener("change", e => {
        let chosen = null;
        try { chosen = localStorage.getItem(STORE); } catch { /* ignore */ }
        if (chosen === "light" || chosen === "dark") return;
        root.dataset.theme = e.matches ? "dark" : "light";
        sync();
      });
    } catch { /* older browsers keep the starting theme */ }
    sync();
  }

  /* Highlights: photos from images/highlights/, newest first, in Pinterest-style columns.
     Highlights.json records each photo's size, so the wall can be placed before images load. */
  if (page === "home") {
    const wall = document.getElementById("hlWall");
    const layoutWall = () => {
      const items = wall ? [...wall.children] : [];
      if (!items.length || !items[0].dataset.ratio || !wall.clientWidth) return;
      const gap = wall.clientWidth < 520 ? 8 : 14, minCol = 230;
      const width = wall.clientWidth;
      const cols = width < 520 ? 2 : Math.max(1, Math.min(4, Math.floor((width + gap) / (minCol + gap))));
      const colW = (width - gap * (cols - 1)) / cols;
      const heights = new Array(cols).fill(0);
      items.forEach(el => {
        const ratio = Number(el.dataset.ratio) || 1;
        const h = colW / ratio;
        let target = 0;
        for (let k = 1; k < cols; k++) if (heights[k] < heights[target] - 0.5) target = k;
        el.style.width = colW + "px";
        el.style.height = h + "px";
        /* The spot in the column is kept, so the scroll motion can build on top of it */
        el._bx = target * (colW + gap); el._by = heights[target];
        el.style.transform = `translate3d(${el._bx}px, ${el._by}px, 0)`;
        heights[target] += h + gap;
      });
      wall.style.height = (Math.max(...heights) - gap) + "px";
      wall.classList.add("pins");
    };
    if (wall) {
      fetch("../images/highlights/highlights.json", { cache: "no-store" })
        .then(r => r.ok ? r.json() : null)
        .then(list => {
          if (!Array.isArray(list) || !list.length) return;
          const items = list.map(e => typeof e === "string" ? { file: e } : (e || {}));
          wall.innerHTML = items.filter(it => it.file).map(it => pic("images/highlights/" + it.file, "hl", "", SIZES.wall, it.date ? { date: it.date, title: it.title || "" } : (it.title ? { title: it.title } : null))).join("");
          [...wall.children].forEach((el, i) => {
            const it = items[i] || {};
            if (it.w > 0 && it.h > 0) el.dataset.ratio = (it.w / it.h).toFixed(4);
          });
          fadePhotos(wall);
          layoutWall();
        })
        .catch(() => { /* keep the plain list from content.js */ });
      let resizeTimer = 0;
      addEventListener("resize", () => { clearTimeout(resizeTimer); resizeTimer = setTimeout(layoutWall, 150); });
    }
  }

  /* Photo viewer: click or tap a photo; arrows, keys or swipe to move */
  const lb = document.createElement("div");
  lb.className = "lb"; lb.setAttribute("role", "dialog"); lb.setAttribute("aria-label", "Photo viewer");
  lb.innerHTML = '<button class="x" aria-label="Close">✕</button><button class="p" aria-label="Previous photo">‹</button><img alt=""><button class="n" aria-label="Next photo">›</button><span class="lb-counter" aria-live="polite"></span><div class="lb-info" hidden></div>';
  // Loupe lens: circular magnifier following pointer (desktop only)
  const loupe = document.createElement("div");
  loupe.className = "loupe";
  lb.style.position = "relative";
  lb.append(loupe);
  document.body.append(lb);
  let set = [], cur = 0, x0 = null;
  const show = n => {
    cur = (n + set.length) % set.length;
    const btn = set[cur];
    const img = lb.querySelector("img");
    img.src = btn.dataset.src;
    const c = lb.querySelector(".lb-counter");
    if (c) c.textContent = (cur + 1) + " / " + set.length;
    // Info card: show date + title + optional meta when available
    const info = lb.querySelector(".lb-info");
    if (info) {
      const meta = btn.dataset.meta ? JSON.parse(btn.dataset.meta) : {};
      const lines = [];
      if (meta.date) lines.push(`<span class="lb-info-date">${esc(fmt(meta.date))}</span>`);
      if (meta.title) lines.push(`<span class="lb-info-title">${esc(meta.title)}</span>`);
      if (meta.cam) lines.push(`<span>${esc(meta.cam)}${meta.lens ? " · " + esc(meta.lens) : ""}</span>`);
      if (meta.f) lines.push(`<span>f/${esc(meta.f)}</span>`);
      if (meta.shutter) lines.push(`<span>${esc(meta.shutter)}</span>`);
      if (meta.iso) lines.push(`<span>ISO ${esc(meta.iso)}</span>`);
      if (meta.place) lines.push(`<span>${esc(meta.place)}</span>`);
      if (lines.length) { info.innerHTML = lines.join(""); info.hidden = false; }
      else { info.innerHTML = ""; info.hidden = true; }
    }
  };
  const close = () => { lb.classList.remove("on"); document.body.classList.remove("noscroll"); };
  document.addEventListener("click", e => {
    const b = e.target.closest(".ph");
    if (b) { set = [...document.querySelectorAll(`.ph[data-g="${b.dataset.g}"]:not([hidden])`)]; show(set.indexOf(b)); lb.classList.add("on"); document.body.classList.add("noscroll"); lb.querySelector(".x").focus(); return; }
    if (e.target.closest(".lb .x") || e.target === lb) close();
    if (e.target.closest(".lb .p")) show(cur - 1);
    if (e.target.closest(".lb .n")) show(cur + 1);
  });

  // Loupe lens interaction (desktop only, pointer:fine)
  const quiet = matchMedia("(prefers-reduced-motion: reduce)");
  const isDesktop = matchMedia("(pointer:fine)").matches;
  if (!quiet.matches && isDesktop && lb) {
    const hero = document.querySelector(".hero");
    if (hero) {
      const loupe = lb.querySelector(".loupe");
      if (loupe) {
        let lerp = 0;
        let lx = 0, ly = 0;
        hero.addEventListener("mousemove", e => {
          const rect = hero.getBoundingClientRect();
          const x = e.clientX - rect.left;
          const y = e.clientY - rect.top;
          const w = hero.clientWidth;
          const h = hero.clientHeight;
          const mx = x / w;
          const my = y / h;
          // Background position: -(1-magnification * ratio) * 100%
          const scale = 1.2;
          const tx = -(mx * (scale - 1) * 100).toFixed(4);
          const ty = -(my * (scale - 1) * 100).toFixed(4);
          lerp += (lerpVal - lerp) * 0.15; // smooth lerp
          loupe.style.backgroundPosition = "${tx}% ${ty}%";
        });
        // Initial lerp value
        lerpVal = 0;
        // Loupe CSS: absolutely positioned, circular, with background from img
        loupe.style.cssText = \`position:absolute;width:120px;height:120px;border-radius:50%;background:var(--hero-img, center / cover);pointer-events:none;transform:translate(${e.clientX}px,${e.clientY}px);transition:transform .1s;z-index:100;\`;
      }
    }
  }
  // Adaptive tint: sample dominant color of current photo and set --tint
  const sampleTint = imgSrc => {
    try {
      const img = new Image();
      img.crossOrigin = "anonymous";
      img.onload = () => {
        const canvas = document.createElement("canvas");
        canvas.width = 16; canvas.height = 16;
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0, 16, 16);
        const data = ctx.getImageData(0, 0, 16, 16).data;
        let r = 0, g = 0, b = 0, n = 0;
        for (let i = 0; i < data.length; i += 4) {
          r += data[i]; g += data[i+1]; b += data[i+2]; n++;
        }
        const rr = Math.round(r/n);
        const gg = Math.round(g/n);
        const bb = Math.round(b/n);
        document.documentElement.style.setProperty("--tint", `rgba(${rr},${gg},${bb},.18)`);
      };
      img.onerror = () => { /* fall back to default */ };
      img.src = imgSrc;
    } catch (e) { /* fall back to default */ }
  };
  // Sample tint from hero image on load
  const heroBg = document.querySelector(".hero");
  if (heroBg) {
    const heroStyle = getComputedStyle(heroBg).getPropertyValue("--hero-img");
    const m = heroStyle.match(/url\(["']?([^"')]+)["']?\)/);
    if (m && m[1]) sampleTint(m[1]);
  }
  // Sample tint from lightbox image on change
  const lbImg = lb.querySelector("img");
  if (lbImg) {
    const observer = new MutationObserver(() => {
      if (lbImg.src) sampleTint(lbImg.src);
    });
    observer.observe(lbImg, { attributes: true, attributeFilter: ["src"] });
  }
  lb.addEventListener("touchstart", e => { x0 = e.touches[0].clientX; }, { passive: true });
  lb.addEventListener("touchend", e => { if (x0 === null) return; const dx = e.changedTouches[0].clientX - x0; x0 = null; if (Math.abs(dx) > 50) show(cur + (dx < 0 ? 1 : -1)); });
  document.addEventListener("keydown", e => {
    if (!lb.classList.contains("on")) return;
    if (e.key === "Escape") close();
    if (e.key === "ArrowLeft") show(cur - 1);
    if (e.key === "ArrowRight") show(cur + 1);
  });
  /* First visit: ask for a follow */
  const followKey = "shotbyjhake:followed";
  let alreadySeen = true;
  try { alreadySeen = localStorage.getItem(followKey) === "1"; } catch { alreadySeen = false; }
  if (!alreadySeen) {
    const p = document.createElement("div");
    p.className = "promo";
    p.setAttribute("role", "dialog"); p.setAttribute("aria-modal", "true"); p.setAttribute("aria-labelledby", "promoTitle");
    p.innerHTML = `<div class="promoBox">
      <button class="promoX" type="button" aria-label="Close">✕</button>
      <h2 id="promoTitle">Have you followed me yet?</h2>
      <p>New shoots, behind-the-scenes and open dates go up on Instagram and Facebook first.</p>
      <div class="btns"><a class="btn" href="${esc(S.instagram.url)}" target="_blank" rel="noopener"><img src="../images/icon-instagram.png" alt="" width="22" height="22">Instagram</a><a class="btn alt" href="${esc(S.facebook)}" target="_blank" rel="noopener"><img src="../images/icon-facebook.png" alt="" width="22" height="22">Facebook</a></div>
      </div>`;
    const closePrompt = () => {
      try { localStorage.setItem(followKey, "1"); } catch { /* private mode: it just shows again next time */ }
      p.classList.remove("on");
      document.body.classList.remove("noscroll");
      setTimeout(() => p.remove(), 320);
    };
    p.addEventListener("click", e => { if (e.target === p || e.target.closest(".promoX")) closePrompt(); });
    document.addEventListener("keydown", e => { if (e.key === "Escape" && p.isConnected) closePrompt(); });
    document.body.append(p);
    requestAnimationFrame(() => { p.classList.add("on"); document.body.classList.add("noscroll"); p.querySelector(".promoX").focus(); });
  }

  /* Scroll motion: photos tip through a little depth as they arrive, panels ease
     in once, and the hero collage drifts at its own pace. Every change is a
     transform, so the browser hands the work to the compositor; one rAF loop
     drives the photos and stops the moment the page settles. Nothing is
     downloaded for it, nothing is measured before paint, and it is skipped for
     reduced motion. */
  const quiet = matchMedia("(prefers-reduced-motion: reduce)");
  if (!quiet.matches && "IntersectionObserver" in window && "requestAnimationFrame" in window) {
    const doc = document.documentElement;
    doc.classList.add("motion");
    const clamp01 = v => v < 0 ? 0 : v > 1 ? 1 : v;
    const easeOut = t => 1 - (1 - t) * (1 - t) * (1 - t);
    const phone = matchMedia("(max-width:560px)").matches;
    const hero = document.querySelector(".hero");
    const heroText = hero && hero.querySelector(".wrap > div");
    const collage = hero && hero.querySelector(".collage");

    /* Panels and headings rise once through CSS, so the glass panes never
       re-sample the page behind them frame after frame. */
    const PANELS = ".story .wrap, .feat, .aboutTop .wrap, .two>div, .form, .talk, .calbox, .foot .wrap, .part, .blocks>*, .sec>.wrap>h2";
    const comes = new IntersectionObserver(rows => rows.forEach(r => {
      if (!r.isIntersecting) return;
      r.target.classList.add("in");
      comes.unobserve(r.target);
    }), { rootMargin: "0px 0px -6% 0px" });
    const armPanels = () => document.querySelectorAll(PANELS).forEach(el => {
      if (el.hasAttribute("data-rv") || el.classList.contains("in")) return;
      /* Anything already on screen when the page opens must not move */
      if (el.getBoundingClientRect().top < innerHeight * .92) { el.classList.add("in"); return; }
      el.setAttribute("data-rv", "");
      comes.observe(el);
    });

    /* Photos keep a live 3D drift: they are plain images, so moving them costs
       the compositor only. */
    const parts = new Map();
    const all = [];
    let raf = 0, sy = scrollY;

    const io = new IntersectionObserver(rows => {
      rows.forEach(r => {
        const m = parts.get(r.target);
        if (!m) return;
        m.on = r.isIntersecting;
        r.target.style.willChange = r.isIntersecting ? "transform" : "";
      });
      kick();
    }, { rootMargin: "25% 0px 25% 0px" });

    const watch = el => {
      if (!el || parts.has(el)) return;
      const m = { el, p: null, l: null, op: 1, on: true, dir: all.length % 2 ? 1 : -1 };
      parts.set(el, m); all.push(m); io.observe(el);
    };
    const scanPhotos = () => document.querySelectorAll(".wall.pins .ph, .masonry .ph").forEach(watch);

    const kick = () => { if (!raf && !document.hidden) raf = requestAnimationFrame(frame); };

    const frame = () => {
      raf = 0;
      const h = innerHeight;
      sy += (scrollY - sy) * .22;
      let moving = Math.abs(scrollY - sy) > .4;

      /* Read every box first, then write, so the page lays out once per frame */
      const seen = [];
      all.forEach(m => { if (m.on) seen.push([m, m.el.getBoundingClientRect()]); });
      for (let i = 0; i < seen.length; i++) {
        const m = seen[i][0], r = seen[i][1], el = m.el;
        const e = easeOut(clamp01((h - r.top) / (h * .42)));
        const l = easeOut(clamp01((r.bottom - h * .08) / (h * .6)));
        if (m.p === null) { m.p = e; m.l = l; }
        else { m.p += (e - m.p) * .2; m.l += (l - m.l) * .2; }
        if (Math.abs(e - m.p) > .002 || Math.abs(l - m.l) > .002) moving = true;
        const p = m.p, out = m.l;
        /* How far the tile is from the middle of the screen: photos above tip
           away, photos below lean towards you, so the wall reads as a shallow
           curved surface rather than a flat sheet. */
        const lean = ((r.top + r.height / 2 - h / 2) / h) * 5.2;
        const y = (1 - p) * 48 - (1 - out) * 22;
        const cap = (v, max) => v < -max ? -max : v > max ? max : v;
        const rx = cap((lean + (1 - p) * 8 - (1 - out) * 6) * (phone ? .82 : 1), 8);
        const ry = cap(m.dir * ((1 - p) * 3.4 - (1 - out) * 2.2 + Math.abs(lean) * .45) * (phone ? .6 : 1), 5);
        const sc = 1 - (1 - p) * .03 - (1 - out) * .015 - Math.abs(lean) * .004;
        el.style.transform = `translate3d(${(el._bx || 0).toFixed(2)}px, ${((el._by || 0) + y).toFixed(2)}px, 0) perspective(1200px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) scale(${sc.toFixed(3)})`;
        const op = .35 + .65 * p;
        if (Math.abs(op - m.op) > .004) { m.op = op; el.style.opacity = op > .999 ? "" : op.toFixed(3); }
      }

      /* The hero: the collage recedes and its cards separate, the name slides under it */
      if (collage && hero) {
        const s = Math.min(sy, hero.offsetHeight || 0);
        collage.style.setProperty("--py", (-s * .05).toFixed(2) + "px");
        collage.style.setProperty("--pz", Math.max(-140, -s * .08).toFixed(2) + "px");
        collage.style.setProperty("--prx", (-s / 95).toFixed(3) + "deg");
        if (heroText) heroText.style.transform = s > 1 ? `translate3d(0, ${(s * .06).toFixed(2)}px, 0)` : "";
      }

      if (moving) kick();
    };

    armPanels(); scanPhotos(); frame();

    addEventListener("scroll", kick, { passive: true });
    addEventListener("resize", () => { armPanels(); scanPhotos(); kick(); }, { passive: true });
    new MutationObserver(() => { armPanels(); scanPhotos(); kick(); }).observe(document.body, { childList: true, subtree: true });

    /* The glass bar settles a little tighter once the page is moving */
    const navBar = document.querySelector(".nav");
    const navState = () => navBar && navBar.classList.toggle("scrolled", scrollY > 24);
    addEventListener("scroll", navState, { passive: true }); navState();
  }

  if (location.hash) { const t = document.getElementById(decodeURIComponent(location.hash.slice(1))); if (t) setTimeout(() => t.scrollIntoView(), 50); }
})();
