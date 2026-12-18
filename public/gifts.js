{
  const el = (id) => document.getElementById(id),
    wall = el("wall"),
    form = el("form"),
    items = new Map();
  let cursor = 0,
    busy = false,
    token = crypto.randomUUID();
  function layout() {
    const box = el("card").getBoundingClientRect(),
      w = document.documentElement.clientWidth;
    const width = 72,
      side = Math.floor((box.left - 10) / width),
      rows = Math.floor((box.height - 20) / width),
      cols = Math.max(1, Math.floor((w - 12) / width));
    let n = 0;
    const base = box.bottom + scrollY;
    for (const b of items.values()) {
      let x, y;
      if (n < rows * side * 2) {
        const slot = Math.floor(n / 2) % side;
        x = n % 2 ? w - 72 - slot * width : 8 + slot * width;
        y = base - 72 - width * Math.floor(n / (side * 2));
      } else {
        const a = n - rows * side * 2;
        x = (w - cols * width) / 2 + (a % cols) * width + 4;
        y = base + 12 + width * Math.floor(a / cols);
      }
      b.style.top = y + "px";
      b.style.left = x + "px";
      n++;
    }
    document.body.style.paddingBottom =
      Math.ceil(Math.max(0, n - rows * side * 2) / cols) * width + 15 + "px";
  }
  function add(g) {
    if (items.has(g.id)) return;
    const b = document.createElement("button");
    b.className = "gift";
    b.setAttribute("aria-label", "Abrir regalo de " + g.name);
    b.style.setProperty("--turn", ((g.id * 31) % 21) - 10 + "deg");
    b.style.setProperty(
      "--wrap",
      ["#ac1331", "#174db3", "#9460b6", "#e08553", "#38846f"][g.id % 5],
    );
    b.innerHTML = "<span><i></i></span>";
    b.onclick = () => {
      el("note").textContent = g.note;
      el("author").textContent = g.name;
      el("read").showModal();
    };
    items.set(g.id, b);
    wall.append(b);
  }
  function status() {
    el("status").textContent = items.size
      ? (items.size === 1 ? "1 regalo" : "Regalos: " + items.size) +
        " · Tocá un paquete para leerlo."
      : "";
  }
  async function sync() {
    if (busy) return;
    busy = true;
    try {
      let rows;
      do {
        const res = await fetch("/api/regalos?desde=" + cursor, {
          cache: "no-store",
        });
        if (!res.ok) throw Error();
        rows = await res.json();
        for (const g of rows) {
          add(g);
          cursor = g.id;
        }
      } while (rows.length === 100);
      status();
      layout();
    } catch {
      el("status").textContent =
        "No pudimos cargar los regalos. Vamos a reintentar.";
    } finally {
      busy = false;
    }
  }
  el("give").onclick = () => el("write").showModal();
  form.onsubmit = async (e) => {
    e.preventDefault();
    const send = form.querySelector("button"),
      data = Object.fromEntries(new FormData(form));
    if (!data.note.trim()) {
      el("error").textContent = "Escribí tu mensaje antes de enviarlo.";
      return;
    }
    send.disabled = true;
    el("error").textContent = "Enviando…";
    try {
      const res = await fetch("/api/regalos", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...data, nonce: token }),
      });
      if (!res.ok) throw Error();
      const gift = await res.json();
      token = crypto.randomUUID();
      form.reset();
      el("error").textContent = "";
      el("write").close();
      add(gift);
      status();
      layout();
      const b = items.get(gift.id);
      b.scrollIntoView({ block: "nearest" });
      b.focus({ preventScroll: true });
      if (!matchMedia("(prefers-reduced-motion: reduce)").matches)
        b.animate(
          [
            { transform: "translateY(-110vh) rotate(-100deg)" },
            { transform: "translateY(0)", offset: 0.8 },
            { transform: "translateY(-18px)", offset: 0.9 },
            { transform: "none" },
          ],
          { duration: 1150, easing: "ease-in" },
        );
    } catch {
      el("error").textContent =
        "No pudimos guardar tu regalo. Volvé a intentar.";
    } finally {
      send.disabled = false;
    }
  };
  new ResizeObserver(layout).observe(el("card"));
  window.addEventListener("resize", layout);
  sync();
  setInterval(() => {
    if (!document.hidden) sync();
  }, 15000);
}
