const $ = (id) => document.getElementById(id);
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
const menuButton = document.querySelector(".menu-toggle"),
  primaryNav = $("primary-nav");
if (menuButton && primaryNav) {
  menuButton.onclick = () => {
    const open = primaryNav.classList.toggle("open");
    menuButton.setAttribute("aria-expanded", String(open));
    menuButton.setAttribute("aria-label", open ? "Cerrar menú" : "Abrir menú");
  };
  primaryNav.querySelectorAll("a").forEach((a) => {
    a.onclick = () => {
      primaryNav.classList.remove("open");
      menuButton.setAttribute("aria-expanded", "false");
      menuButton.setAttribute("aria-label", "Abrir menú");
    };
  });
}
function decorate(el, i) {
  if (i % 2) {
    el.className = "plain";
    return;
  }
  el.className =
    "foil " + ["red", "star", "curl", "blue", "star", "curl", "star"][i % 7];
}
function decorateRain(el, pair) {
  const kind = pair % 7;
  if (!kind) {
    el.className = "sweet";
    return;
  }
  if (kind % 2) {
    el.className = "plain";
    return;
  }
  el.className =
    "foil " + ["red", "star", "curl", "blue", "star", "curl", "star"][kind];
}
function rain() {
  const bits = $("bits");
  bits.replaceChildren();
  const pairs = 64,
    durations = Array.from(
      { length: pairs },
      () => 900 + Math.random() * 1550,
    ),
    rotations = Array.from({ length: pairs }, () => Math.random() * 360),
    colors = Array.from(
      { length: pairs },
      () =>
        ["#3759e8", "#ba9aed", "#d23347", "#efb41a", "#9975d9", "#9ba5b7"][
          Math.floor(Math.random() * 6)
        ],
    );
  function position(pair, right) {
      let x = right ? 55 + Math.random() * 45 : Math.random() * 45,
      y = Math.random() * 100;
    if (x > 5 && x < 95)
      y = pair % 4 ? 94 + Math.random() * 6 : Math.random() * 6;
    return { x, y };
  }
  for (let pair = 0; pair < pairs; pair++) {
    let positions;
    if (innerWidth <= 800 && pair % 3) {
      const left = -1 + Math.random() * 3,
        right = 95 + Math.random() * 3;
      positions = pair % 2
        ? [
            { x: left, y: Math.random() * 100 },
            { x: right, y: Math.random() * 100 },
          ]
        : [
            { x: right, y: Math.random() * 100 },
            { x: left, y: Math.random() * 100 },
          ];
    } else {
      positions = [position(pair, false), position(pair, true)];
    }
    for (const { x, y } of positions) {
      const b = document.createElement("i");
      b.style.cssText =
        "left:" +
        x +
        "%;top:" +
        y +
        "%;--c:" +
        colors[pair] +
        ";rotate:" +
        rotations[pair] +
        "deg";
      decorateRain(b, pair);
      bits.append(b);
      if (!reduced.matches)
        b.animate([{ translate: "0 -110svh", rotate: "550deg" }, {}], {
          duration: durations[pair],
          easing: "ease-out",
        });
    }
  }
}
function explode() {
  if (reduced.matches) return;
  const box = $("toy").getBoundingClientRect(),
    x = innerWidth / 2,
    y = box.top + box.height * 0.51;
  const layer = document.createElement("div");
  layer.id = "burst";
  layer.setAttribute("aria-hidden", "true");
  document.body.append(layer);
  const pairs = 88,
    radii = Array.from({ length: pairs }, () => 0.55 + Math.random() * 0.9),
    durations = Array.from(
      { length: pairs },
      () => 1050 + Math.random() * 950,
    ),
    colors = Array.from(
      { length: pairs },
      () => ["#334bd8", "#d32c44", "#c89aff", "#f5b620", "#afbacb"][Math.floor(Math.random() * 5)],
    );
  for (let j = 0; j < pairs * 2; j++) {
    const pair = Math.floor(j / 2),
      side = j % 2 ? -1 : 1,
      a = (2 * Math.PI * pair) / pairs + Math.PI / pairs,
      r = radii[pair];
    let e = document.createElement("i");
    e.style.cssText =
      "left:" +
      x +
      "px;top:" +
      y +
      "px;--c:" +
      colors[pair];
    decorate(e, pair);
    layer.append(e);
    let horizontal = Math.cos(a);
    if (Math.abs(horizontal) < 0.12)
      horizontal = horizontal < 0 ? -0.12 : 0.12;
    const dx = side * horizontal * innerWidth * r,
      dy = Math.sin(a) * innerHeight * r - 160;
    e.animate(
      Array.from({ length: 21 }, (_, n) => {
        const u = n / 20;
        return {
          transform:
            "translate(" +
            dx * u +
            "px," +
            (dy * u + innerHeight * u * u * 1.4) +
            "px) rotate(" +
            a * 200 * u +
            "deg) rotateX(" +
            u * 720 +
            "deg)",
          opacity: Math.min(1, (1 - u) * 4),
        };
      }),
      { duration: durations[pair], fill: "both" },
    );
  }
  setTimeout(() => layer.remove(), 2100);
}
document.querySelectorAll("nav a").forEach((a) => {
  if (a.pathname === location.pathname && a.hash === "")
    a.setAttribute("aria-current", "page");
});
if ($("home")) {
  document.body.dataset.scene = "home";
  let timer;
  let toy, waiting;
  function finish() {
    if (!$("party").hidden) {
      step(-k);
      show("gallery");
      cards[k].focus({ preventScroll: true });
    }
  }
  function burst() {
    if ($("party").classList.contains("hit")) return;
    $("party").classList.add("hit");
    toy?.stop();
    explode();
    timer = setTimeout(finish, reduced.matches ? 0 : 560);
  }
  function show(id) {
    document.body.dataset.scene = id;
    toy?.stop();
    if (id !== "gallery") history.replaceState(null, "", location.pathname);
    clearTimeout(timer);
    $("env").classList.remove("open");
    document
      .querySelectorAll("section")
      .forEach((s) => (s.hidden = s.id !== id));
    window.scrollTo(0, 0);
    if (id === "gallery") rain();
    if (id === "party") {
      $("party").classList.remove("hit");
      if (toy) toy.start();
      else if (!waiting) {
        $("toy").classList.add("loading");
        waiting = import("./pinata.js")
          .then((m) => {
            if ($("party").classList.contains("hit")) {
              waiting = null;
              return;
            }
            toy = m.mount($("toy"), finish);
            if (!$("party").hidden) toy.start();
          })
          .catch(() => {
            waiting = null;
            $("toy").classList.remove("loading");
          });
      }
    }
  }
  function openIt() {
    $("env").classList.add("open");
    clearTimeout(timer);
    timer = setTimeout(() => show("letter"), 520);
  }
  const projects = [
    ["Now Fully Connected", "VISA", "Campaña", null, "#192aa1"],
    [
      "Calentá que entrás",
      "Banco Macro × Junior Achievement",
      "Campaña",
      null,
      "#027558",
    ],
    ["Animate", "HSBC", "Campaña", null, "#b42021"],
  ];
  const pages = ["visa.html", "macro.html", "hsbc.html"];
  const covers = ["00.webp", "10.png", "20.webp"];
  let swiping = false,
    k = 0,
    last = 0,
    start;
  const cards = projects.map((p, j) => {
    let b = document.createElement("a");
    b.href = pages[j];
    b.className = "card print";
    b.style.setProperty("--bg", p[4]);
    b.setAttribute("aria-label", "Abrir campaña de " + p[1]);
    const label = document.createElement("span");
    label.className = "card-label";
    label.innerHTML =
      "<small>" + p[2] + "</small><strong>" + p[0] + "</strong>";
    b.append(label);
    let img = new Image();
    img.alt = "";
    img.referrerPolicy = "no-referrer";
    img.onload = () => b.append(img);
    img.src = covers[j];
    b.onclick = (e) => {
      if (swiping) e.preventDefault();
    };
    $("ring").append(b);
    return b;
  });
  function step(d) {
    const refocus = cards.includes(document.activeElement);
    k = (k + d + 3) % 3;
    cards.forEach((b, j) => {
      let pos = ((j - k + 4) % 3) - 1;
      b.style.setProperty("--dx", pos * 86 + "%");
      b.style.setProperty("--dy", pos ? "-8%" : "0%");
      b.style.setProperty("--s", pos ? 0.65 : 1);
      b.style.setProperty("--rot", pos * 6 + "deg");
      b.style.setProperty("--yaw", -pos * 24 + "deg");
      b.style.setProperty("--z", pos ? "-235px" : "12px");
      b.style.zIndex = pos ? 1 : 2;
      b.classList.toggle("side", !!pos);
      b.tabIndex = pos ? -1 : 0;
      b.setAttribute("aria-current", pos ? "false" : "true");
    });
    $("count").textContent = projects[k][1];
    if (refocus) cards[k].focus({ preventScroll: true });
  }
  window.onhashchange = () => {
    if (location.hash.startsWith("#trabajos")) {
      step(Number(location.hash.slice(-1)) - k || 0);
      show("gallery");
    } else show("home");
  };
  step(0);
  if (/^#trabajos[012]$/.test(location.hash)) {
    step(Number(location.hash.slice(-1)) || 0);
    show("gallery");
  }
  $("ring").onwheel = (e) => {
    const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
    if (!e.ctrlKey && Math.abs(delta) > 5 && innerWidth > 750) {
      e.preventDefault();
      if (Date.now() - last > 550) {
        step(Math.sign(delta));
        last = Date.now();
      }
    }
  };
  $("ring").ontouchstart = (e) => (start = e.touches[0]);
  $("ring").ontouchend = (e) => {
    let dx = start.clientX - e.changedTouches[0].clientX;
    if (
      Math.abs(dx) > 35 &&
      Math.abs(dx) > Math.abs(start.clientY - e.changedTouches[0].clientY)
    ) {
      swiping = true;
      step(Math.sign(dx));
      setTimeout(() => (swiping = false), 350);
    }
  };
  window.onkeydown = (e) => {
    if (e.key === "Escape") show("home");
    if (!$("gallery").hidden && ["ArrowLeft", "ArrowRight"].includes(e.key))
      step(e.key === "ArrowLeft" ? -1 : 1);
  };
  function taste(btn) {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    for (let n = 0; n < 18; n++) {
      const f = document.createElement("span");
      f.textContent = "★";
      f.style.cssText =
        "position:absolute;pointer-events:none;left:50%;top:42%;color:hsl(" +
        n * 51 +
        " 85% 50%)";
      btn.closest("article").append(f);
      f.animate(
        [
          { transform: "scale(.4)" },
          {
            opacity: 0,
            transform:
              "translate(" +
              Math.sin(n) * 150 +
              "px," +
              Math.cos(n) * 145 +
              "px) rotate(260deg)",
          },
        ],
        950,
      ).onfinish = () => f.remove();
    }
  }

  $("env").onclick = openIt;
  document.querySelector("#home .action").onclick = openIt;
  document.querySelector(".joke").onclick = (e) => taste(e.target);
  document.querySelector("#letter .action").onclick = () => show("party");
  document.querySelector("#letter>button").onclick = () => show("home");
  document
    .querySelectorAll("#party button")
    .forEach((b) => (b.onclick = burst));
  document.querySelector(".links button").onclick = () => show("party");
  document
    .querySelectorAll(".controls button")
    .forEach((b, i) => (b.onclick = () => step(i ? 1 : -1)));
  document.querySelector("nav a").onclick = (e) => {
    e.preventDefault();
    step(-k);
    show("gallery");
  };
}
function lateral(node, move) {
  let x, y;
  node.addEventListener(
    "touchstart",
    (e) => {
      x = e.touches[0].clientX;
      y = e.touches[0].clientY;
    },
    { passive: true },
  );
  node.addEventListener("touchend", (e) => {
    let dx = x - e.changedTouches[0].clientX;
    if (
      Math.abs(dx) > 42 &&
      Math.abs(dx) > Math.abs(y - e.changedTouches[0].clientY)
    )
      move(Math.sign(dx));
  });
  window.addEventListener("keydown", (e) => {
    if (e.key === "ArrowLeft" || e.key === "ArrowRight")
      move(e.key === "ArrowLeft" ? -1 : 1);
  });
}
if ($("track")) {
  let n = 0;
  const panels = [...$("track").children];
  function set(i) {
    panels[Math.max(0, Math.min(1, i))].scrollIntoView({
      behavior: reduced.matches ? "instant" : "smooth",
      block: "start",
    });
  }
  function read() {
    n = +(panels[1].getBoundingClientRect().top < innerHeight * 0.48);
    document.body.classList.toggle("second", !!n);
    ["r", "d"].forEach((id, j) => $(id).setAttribute("aria-pressed", j === n));
    $("prev").disabled = !n;
    $("next").disabled = !!n;
    panels.forEach((panel, i) => {
      const rect = panel.getBoundingClientRect();
      const t = reduced.matches
        ? 0
        : Math.max(
            -1,
            Math.min(
              1,
              (rect.top + rect.height / 2 - innerHeight / 2) / innerHeight,
            ),
          );
      panel.style.setProperty("--shift", String(t * (i ? -1 : 1)));
    });
  }
  $("prev").onclick = $("r").onclick = () => set(0);
  $("next").onclick = $("d").onclick = () => set(1);
  lateral($("track"), (d) => set(n + d));
  addEventListener("scroll", read, { passive: true });
  addEventListener("resize", read);
  read();
}
document.querySelectorAll(".print").forEach((el) => {
  el.onpointermove = (e) => {
    let b = el.getBoundingClientRect();
    el.style.setProperty(
      "--shine",
      ((e.clientX - b.left) / b.width) * 110 - 55 + "%",
    );
  };
  el.onpointerleave = () => el.style.removeProperty("--shine");
});
