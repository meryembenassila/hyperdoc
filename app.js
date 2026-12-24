{
  const $ = (id) => document.getElementById(id);
  const stage = $("stage");
  const core = $("core");
  const orbit = $("orbit");
  const panel = $("panel");
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;

  const icons = {
    letter: '<path d="M4 6h16v12H4z"/><path d="m4 7 8 6 8-6"/>',
    play: '<circle cx="12" cy="12" r="9"/><path d="M10 8.5v7l6-3.5z" fill="currentColor"/>',
    file: '<path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4M9 12h6M9 16h6"/>',
    grid: '<path d="M4 4h7v9H4zM13 4h7v5h-7zM13 11h7v9h-7zM4 15h7v5H4z"/>',
    code: '<path d="m8 7-5 5 5 5M16 7l5 5-5 5M14 5l-4 14"/>',
  };

  /* ---- The elements ---- */
  const nodes = ELEMENTS.map((element) => {
    const item = document.createElement("li");
    const link = document.createElement("a");
    link.id = `${element.id}-link`;
    link.href = element.type === "link" ? element.href : `#${element.id}`;
    if (element.type === "link") {
      link.target = "_blank";
      link.rel = "noreferrer";
    }
    link.draggable = false;
    link.innerHTML = `<span class="disc"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">${icons[element.icon]}</svg></span>`;
    link.append(element.title);
    const more = document.createElement("span");
    more.className = "sr-only";
    more.textContent = `. ${element.text}`;
    link.append(more);
    item.append(link);
    orbit.append(item);
    return { ...element, item, link, x: 0, y: 0 };
  });
  const byId = Object.fromEntries(nodes.map((node) => [node.id, node]));

  // A file that is not in the folder yet opens a "coming soon" panel instead of an error page.
  const checkFile = async (node) => {
    if (location.protocol === "file:") return;
    try {
      const response = await fetch(node.href, { method: "HEAD" });
      if (response.ok) return;
    } catch {
      // Treated as missing.
    }
    node.missing = true;
    node.link.href = `#${node.id}`;
    node.link.removeAttribute("target");
  };
  nodes.filter((node) => node.check).forEach(checkFile);

  /* ---- The movement ---- */
  const step = (Math.PI * 2) / nodes.length;
  let angle = Math.PI / 2; // The first element starts in front.
  let speed = 0;
  let spread = still ? 1 : 0; // From 0 to 1 when the elements leave the centre.
  let paused = false;
  let active = null;
  let target = null;
  let drag = null;
  let size = { width: 0, height: 0, rx: 0, ry: 0 };
  let last = 0;

  const describe = (node) => {
    active = node;
    core.classList.toggle("is-describing", Boolean(node));
    if (node) {
      $("core-title").textContent = node.title;
      $("core-text").textContent = node.text;
    }
  };

  nodes.forEach((node, index) => {
    node.link.addEventListener("pointerenter", (event) => event.pointerType === "mouse" && describe(node));
    node.link.addEventListener("pointerleave", () => describe(null));
    node.link.addEventListener("focus", () => {
      if (!node.link.matches(":focus-visible")) return;
      describe(node);
      // Keyboard users: bring the element to the front by the shortest way.
      const wanted = Math.PI / 2 - index * step;
      target = angle + Math.atan2(Math.sin(wanted - angle), Math.cos(wanted - angle));
      if (still) {
        angle = target;
        target = null;
        place();
      }
    });
    node.link.addEventListener("blur", () => {
      target = null;
      describe(null);
    });
  });

  function place() {
    nodes.forEach((node, index) => {
      const a = angle + index * step;
      const depth = (Math.sin(a) + 1) / 2;
      const reach = Math.min(1, Math.max(0, spread * 1.6 - index * 0.08));
      const eased = 1 - (1 - reach) ** 3;
      node.x = size.width / 2 + Math.cos(a) * size.rx * eased;
      node.y = size.height / 2 + Math.sin(a) * size.ry * eased;
      node.depth = depth;
      const scale = (0.76 + depth * 0.3) * (0.2 + eased * 0.8);
      node.item.style.transform = `translate(${node.x}px, ${node.y}px) scale(${scale})`;
      node.item.style.zIndex = depth > 0.5 ? 30 : 10;
      node.item.style.opacity = (node === active ? 1 : 0.72 + depth * 0.28) * eased;
    });
    drawSky();
  }

  /* ---- Background: stars, orbit, and light travelling from the centre ---- */
  const sky = $("sky");
  const ctx = sky.getContext("2d");
  const css = getComputedStyle(document.documentElement);
  const color = (name) => css.getPropertyValue(name).trim();
  const colors = { ink: color("--ink"), lilac: color("--lilac"), accent: color("--accent") };
  const stars = Array.from({ length: 110 }, () => ({
    x: Math.random(),
    y: Math.random(),
    r: 0.5 + Math.random() * 1.3,
    phase: Math.random() * 6.3,
  }));
  let clock = 0;

  function drawSky() {
    const { width, height, rx, ry } = size;
    const cx = width / 2;
    const cy = height / 2;
    ctx.clearRect(0, 0, width, height);

    ctx.fillStyle = colors.ink;
    stars.forEach((star) => {
      ctx.globalAlpha = 0.18 + 0.3 * (Math.sin(clock * 1.4 + star.phase) / 2 + 0.5);
      ctx.beginPath();
      ctx.arc(star.x * width, star.y * height, star.r, 0, Math.PI * 2);
      ctx.fill();
    });

    ctx.strokeStyle = colors.lilac;
    [0.72, 1, 1.26].forEach((ring, i) => {
      ctx.globalAlpha = i === 1 ? 0.5 : 0.16;
      ctx.lineWidth = i === 1 ? 1.6 : 1;
      ctx.beginPath();
      ctx.ellipse(cx, cy, rx * ring * spread, ry * ring * spread, 0, 0, Math.PI * 2);
      ctx.stroke();
    });

    nodes.forEach((node, index) => {
      const on = node === active;
      ctx.globalAlpha = on ? 1 : 0.14 + node.depth * 0.16;
      ctx.strokeStyle = on ? colors.accent : colors.lilac;
      ctx.lineWidth = on ? 3 : 1;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(node.x, node.y);
      ctx.stroke();

      const t = (clock * 0.32 + index * 0.37) % 1;
      ctx.globalAlpha = Math.sin(t * Math.PI) * (0.4 + node.depth * 0.6);
      ctx.fillStyle = index % 2 ? colors.lilac : colors.accent;
      ctx.beginPath();
      ctx.arc(cx + (node.x - cx) * t, cy + (node.y - cy) * t, 2.4 + node.depth * 1.8, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.globalAlpha = 1;
  }

  function tick(now) {
    const delta = Math.min(0.05, Math.max(0, (now - last) / 1000));
    last = now;
    if (!panel.open) {
      spread = Math.min(1, spread + delta * 0.75);
      if (!paused) clock += delta;
      if (target !== null) {
        angle += (target - angle) * Math.min(1, delta * 6);
        speed = 0;
      } else if (drag === null) {
        const wanted = paused || active ? 0 : 0.16;
        speed += (wanted - speed) * Math.min(1, delta * 4);
        angle += speed * delta;
      }
      place();
    }
    requestAnimationFrame(tick);
  }

  function resize() {
    const width = stage.clientWidth;
    const height = stage.clientHeight;
    const tall = height > width * 1.05;
    const disc = tall ? Math.min(80, width * 0.2) : Math.min(108, height * 0.17);
    const slot = tall ? Math.min(120, width * 0.31) : 170;
    size = {
      width,
      height,
      rx: tall ? Math.min(width / 2 - slot / 2 - 4, 300) : Math.min(width / 2 - 100, 520),
      ry: tall ? Math.min(height / 2 - disc * 0.95, 330) : height / 2 - disc * 0.94,
    };
    const coreSize = tall ? Math.min(width * 0.36, height * 0.3) : Math.min(height * 0.4, 280);
    document.body.style.setProperty("--disc", `${disc}px`);
    document.body.style.setProperty("--slot", `${slot}px`);
    document.body.style.setProperty("--core", `${coreSize}px`);
    const ratio = Math.min(2, devicePixelRatio || 1);
    sky.width = width * ratio;
    sky.height = height * ratio;
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    place();
  }

  const resizer = new ResizeObserver(resize);
  resizer.observe(stage);
  if (still) $("pause").hidden = true;
  else {
    last = performance.now();
    requestAnimationFrame(tick);
  }

  $("pause").addEventListener("click", () => {
    paused = !paused;
    $("pause").textContent = paused ? "Play" : "Pause";
    $("pause").setAttribute("aria-pressed", paused);
  });

  // Drag anywhere to turn the circle. A drag does not count as a click.
  let moved = 0;
  stage.addEventListener("pointerdown", (event) => {
    drag = event.clientX;
    moved = 0;
  });
  addEventListener("pointermove", (event) => {
    if (drag === null) return;
    const delta = event.clientX - drag;
    drag = event.clientX;
    moved += Math.abs(delta);
    // In front, elements follow the pointer.
    angle -= delta / Math.max(160, size.rx);
    speed = 0;
    if (still) place();
  });
  const release = () => (drag = null);
  addEventListener("pointerup", release);
  addEventListener("pointercancel", release);
  stage.addEventListener("click", (event) => moved > 8 && event.preventDefault(), true);

  /* ---- Panels ---- */
  const HOME = "#home";

  function videoPanel(node) {
    const box = document.createElement("div");
    box.className = "watch";
    box.classList.toggle("portrait", Boolean(node.portrait));
    box.innerHTML = '<div><h2 id="panel-title" tabindex="-1"></h2><p></p></div><div class="screen"></div>';
    box.querySelector("h2").textContent = node.title;
    box.querySelector("p").textContent = node.text;
    const screen = box.querySelector(".screen");
    const soon = (what) => {
      screen.innerHTML = '<div class="soon"><strong></strong><p>It will appear here.</p></div>';
      screen.querySelector("strong").textContent = `${what} is coming soon`;
    };

    if (node.type !== "video") {
      soon("This document");
      return box;
    }
    const youtube = node.src.match(/(?:youtu\.be\/|v=|embed\/|shorts\/)([\w-]{11})/);
    if (youtube) {
      const frame = document.createElement("iframe");
      frame.src = `https://www.youtube-nocookie.com/embed/${youtube[1]}`;
      frame.title = node.title;
      frame.allow = "fullscreen; picture-in-picture";
      screen.append(frame);
    } else {
      const video = document.createElement("video");
      video.controls = true;
      video.playsInline = true;
      video.preload = "metadata";
      video.addEventListener("error", () => soon("This video"));
      if (node.poster) video.poster = node.poster;
      video.src = node.src;
      screen.append(video);
    }
    return box;
  }

  let closing = 0;

  function openPanel(node) {
    clearTimeout(closing);
    const box = stage.getBoundingClientRect();
    panel.style.setProperty("--x", `${box.left + node.x}px`);
    panel.style.setProperty("--y", `${box.top + node.y}px`);
    $("panel-body").replaceChildren(
      node.type === "panel" ? document.querySelector(`template#${node.id}`).content.cloneNode(true) : videoPanel(node)
    );
    if (!panel.open) {
      panel.showModal();
      panel.classList.remove("is-closing");
      panel.getBoundingClientRect(); // Applies the closed state first, so that the opening is animated.
    }
    panel.classList.remove("is-closing");
    panel.classList.add("is-open");
    panel.scrollTop = 0;
    $("panel-body").querySelector("h2").focus({ preventScroll: true });
    document.title = `${node.title} | Meryem BEN ASSILA`;
  }

  function closePanel() {
    if (!panel.open) return;
    panel.classList.add("is-closing");
    panel.classList.remove("is-open");
    document.title = "Hyperdoc of Meryem BEN ASSILA";
    closing = setTimeout(
      () => {
        panel.close();
        panel.classList.remove("is-closing");
        $("panel-body").replaceChildren(); // Also stops a video that is playing.
        describe(null);
        target = null;
        last = performance.now();
      },
      still ? 0 : 400
    );
  }

  function route() {
    const node = byId[location.hash.slice(1)];
    if (node && (node.type !== "link" || node.missing)) openPanel(node);
    else closePanel();
  }

  $("close").addEventListener("click", () => (location.hash = HOME));
  panel.addEventListener("cancel", (event) => {
    event.preventDefault();
    location.hash = HOME;
  });
  panel.addEventListener("click", (event) => {
    if (event.target.closest("[data-print]")) print();
    // Links to pages and files open directly, the others open their panel.
    const link = event.target.closest("[data-open]");
    if (!link) return;
    const node = byId[link.dataset.open];
    if (node.type === "link" && !node.missing) {
      event.preventDefault();
      open(node.href, "_blank", "noopener");
    }
  });
  addEventListener("hashchange", route);
  resize();
  route();
}
