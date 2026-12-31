// For editorial changes, use the separate text editor or edit content.js.
function copyText(group,field) {
  const raw = siteText[group][field];
  return raw.replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;").replaceAll("'","&#39;");
}
function preprintLink() {
  try {
    const url = new URL(siteText.Publication["Preprint URL"]);
    if (url.protocol === "https:") return url.href;
  } catch {}
  return "https://doi.org/10.26434/chemrxiv.15003660/v2";
}
const mix = (a, b, t) => a + (b - a) * t;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const soft = (n) => {
  const a = clamp(n);
  return a * a * (3 - 2 * a);
};
const length3 = (p, q) => Math.hypot(...p.map((v, i) => v - q[i]));
const colors = { C: ["#eeefef", "#89898c", "#49494d", "#262629", "#141416"], N: ["#eeecff", "#9889cf", "#7158b1", "#432c7b", "#2d214c"], O: ["#fff0ea", "#ff7c62", "#db3b26", "#a81a0f", "#761804"], F: ["#ffefcb", "#ffba59", "#f68d20", "#d25a04", "#923b00"], Cl: ["#f5ffcf", "#c6da76", "#88aa37", "#577d19", "#384c20"], ghost: ["#ffffff", "#f4f3f1", "#dfdedc", "#cac9c4", "#aaa9a5"], ash: ["#e5e5e6", "#a9a9ab", "#7b7b7d", "#606064", "#3d3e43"] };
function draw(view, dt) {
  const w = view.clientWidth, h = view.clientHeight;
  if (!w || !h) return;
  const dpr = Math.min(2, Math.max(1.4, devicePixelRatio));
  if (view.width !== Math.round(w * dpr) || view.height !== Math.round(h * dpr)) {
    view.width = w * dpr + 0.5;
    view.height = h * dpr + 0.5;
  }
  const c = view.getContext("2d");
  c.setTransform(dpr, 0, 0, dpr, 0, 0);
  c.clearRect(0, 0, w, h);
  const dark = document.documentElement.dataset.theme === "dark", ink = dark ? "#e9e8e5" : "#44413d", flare = dark ? "#ff966b" : "#d4491d";
  const pocket = page === "pipeline" && step === 4, isMD = pocket && usePilot, enumView = page === "pipeline" && step === 1;
  const chosen = page === "overview" || step === 0 && page === "pipeline" ? ref : candidate;
  const m = study.mols[chosen].model, src = isMD ? pilot : dock;
  const f = src.frames[isMD ? Math.round(frame) : 0];
  const phase = clock * 47e-5;
  const ax = pitch + (pocket ? isMD ? 0.52 : -0.21 : 0.27) + 0.17 * Math.sin(phase * 0.83);
  const ay = yaw + (pocket ? isMD ? -0.785 : -0.38 : -0.1) + 0.35 * Math.sin(phase + 0.8);
  const az = (pocket ? -0.14 : -0.17) + 0.08 * Math.cos(phase * 0.61);
  const [sx, sy, sz] = [ax, ay, az].map(Math.sin), [cx, cy, cz] = [ax, ay, az].map(Math.cos);
  let unit = 1, ox = 0, oy = 0;
  function project(v) {
    let [x, y, z] = v;
    const u = x * cy + z * sy, j = z * cy - x * sy, k = y * cx - j * sx;
    return { x: ox + (u * cz - k * sz) * unit, y: oy - (u * sz + k * cz) * unit, z: j * cx + y * sx };
  }
  function size(arr, col) {
    return [Math.min(...arr.map((p) => p[col])), Math.max(...arr.map((p) => p[col]))];
  }
  const bounds = (pocket ? whole ? f.ca : f.lig : m.xyz).map(project);
  const [x1, x2] = size(bounds, "x"), [y1, y2] = size(bounds, "y");
  const mobile = w < 500, common = !!study.mols[chosen].handles;
  const scaleW = pocket ? whole ? x2 - x1 + 5 : isMD ? 27 : 22 : common ? enumView ? 16.7 : 15.9 : Math.max(14, x2 - x1 + 3);
  const scaleH = pocket ? whole ? y2 - y1 + 6 : isMD ? 23 : 19 : common ? enumView ? 13 : 11.1 : Math.max(11, y2 - y1 + 2.3);
  const frameW = pocket ? scaleW : Math.max(scaleW, x2 - x1 + 2.9);
  const frameH = pocket ? scaleH : Math.max(scaleH, y2 - y1 + 2.3);
  unit = Math.min(w / frameW, h / frameH) * zoom;
  ox = w * 0.5 - unit * (pocket && !whole ? isMD ? -1.5 : 0 : (x1 + x2) * 0.5);
  oy = h * 0.505 - unit * (pocket && !whole ? isMD ? 1 : 0 : (y1 + y2) * 0.5);
  const approach = pocket && !whole && !isMD ? 1 - soft((animMs - 670) / 1480) : 0;
  if (approach > 0) {
    const sourcePoints = f.ca.map(project);
    const [a, b] = size(sourcePoints, "x"), [u, v] = size(sourcePoints, "y");
    const scale = Math.min(w / (b - a + 5 * unit), h / (v - u + 6 * unit));
    unit = mix(unit, scale * unit, approach);
    ox = mix(ox, w * 0.5 - scale * ((a + b) * 0.5 - ox), approach);
    oy = mix(oy, h * 0.5 - scale * ((u + v) * 0.5 - oy), approach);
  }
  const jobs = [];
  const queue = (z, run) => jobs.push({ z, run });
  const line = (a, b, width, color) => {
    c.strokeStyle = color;
    c.lineWidth = width;
    c.lineCap = "round";
    c.beginPath();
    c.moveTo(a.x, a.y);
    c.lineTo(b.x, b.y);
    c.stroke();
  };
  const sphere = (a, s, el, alpha = 1) => {
    if (s < 0.02) return;
    const palette = colors[el] || colors.C;
    const g = c.createRadialGradient(a.x - 0.37 * s, a.y - 0.42 * s, 0, a.x - 0.09 * s, a.y - 0.11 * s, s * 1.12);
    [0, 0.22, 0.54, 0.87, 1].forEach((v, j) => g.addColorStop(v, palette[j]));
    c.globalAlpha = alpha;
    c.fillStyle = g;
    c.beginPath();
    c.arc(a.x, a.y, s, 0, Math.PI * 2);
    c.fill();
    c.strokeStyle = dark ? "#ffffff26" : "#00000019";
    c.lineWidth = 0.65;
    c.stroke();
    c.globalAlpha = 1;
  };
  function rod(a, b, r, pale = false) {
    const dx = b.x - a.x, dy = b.y - a.y, l = Math.hypot(dx, dy);
    if (l < 0.05 || r < 0.02) return;
    const nx = dy / l * r * 0.5, ny = -dx / l * r * 0.5;
    const g = c.createLinearGradient(a.x - nx, a.y - ny, a.x + nx, a.y + ny);
    const col = pale ? dark ? ["#575759", "#979799", "#47474a"] : ["#aeaeae", "#f5f5f5", "#b1b1b2"] : dark ? ["#656467", "#dddce0", "#77767b"] : ["#4e4d50", "#c0bfc1", "#55555a"];
    g.addColorStop(0, col[0]);
    g.addColorStop(0.38, col[1]);
    g.addColorStop(1, col[2]);
    line(a, b, r, g);
  }
  function molecule(points, el, bonds, size2, ghost = false, addon = []) {
    const pos = points.map(project);
    const radius = pos.map(() => size2 * unit);
    if (enumView) {
      addon.forEach((id, j) => {
        const k = soft((animMs - 120 - j * 155) / 650);
        const bond = bonds.find((pair) => pair[1] === id || pair[0] === id);
        const parent = pos[bond[1] === id ? bond[0] : bond[1]], b = pos[id];
        b.x = mix(parent.x, b.x, k);
        b.y = mix(parent.y, b.y, k);
        b.z = mix(parent.z, b.z, k);
        radius[id] *= k;
      });
    }
    for (const [i, j] of bonds) {
      const a = pos[i], b = pos[j], r = Math.min(radius[i], radius[j]) * (ghost ? 0.78 : 0.74);
      if (r < 0.1) continue;
      queue((a.z + b.z) / 2 - 0.3, () => rod(a, b, r, ghost));
    }
    pos.forEach((p, i) => queue(p.z + 0.51, () => sphere(p, radius[i], ghost ? dark ? "ash" : "ghost" : el[i] === "C" && dark ? "ash" : el[i])));
    return pos;
  }
  const flush = () => {
    jobs.sort((a, b) => a.z - b.z).forEach((o) => o.run());
    jobs.length = 0;
  };
  function backbone(trace) {
    const pts = trace.map(project);
    if (whole || approach > 0.01) {
      const curve = (p, q2, r, s, t) => {
        const axis = (v) => q2[v] + 0.5 * t * (r[v] - p[v] + t * (2 * p[v] - 5 * q2[v] + 4 * r[v] - s[v] + t * (-p[v] + 3 * q2[v] - 3 * r[v] + s[v])));
        return { x: axis("x"), y: axis("y"), z: axis("z") };
      };
      const edges = [-1, 1].map((sign) => trace.map((a, i) => {
        const from = trace[clamp(i - 1, 0, trace.length - 1)], to = trace[clamp(i + 1, 0, trace.length - 1)];
        const bend = a.map((v, j) => v - (from[j] + to[j]) / 2);
        const mag = Math.hypot(...bend) || 1;
        const helix = i > 1 && i < trace.length - 2 && length3(trace[i - 2], trace[i + 2]) < 7.8;
        return project(a.map((v, j) => v + sign * (helix ? 1.25 : 0.5) * bend[j] / mag));
      }));
      let prev2 = edges.map((side) => side[0]);
      for (let i = 0; i < trace.length - 1; i++) for (let n = 1; n <= 8; n++) {
        const next = edges.map((side) => curve(side[Math.max(i - 1, 0)], side[i], side[i + 1], side[Math.min(i + 2, trace.length - 1)], n / 8));
        const [a, b] = prev2, [d, e] = next;
        prev2 = next;
        const u = [b.x - a.x, b.y - a.y, (b.z - a.z) * unit], v = [d.x - a.x, d.y - a.y, (d.z - a.z) * unit];
        const norm = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
        const z = (a.z + b.z + e.z + d.z) / 4;
        const L = clamp(Math.abs((-0.31 * norm[0] - 0.49 * norm[1] + 0.81 * norm[2]) / (Math.hypot(...norm) || 1)));
        const val = Math.round((dark ? 48 : 115) + 94 * L + 32 * clamp((z + 17) / 24));
        queue(z, () => {
          c.fillStyle = c.strokeStyle = "rgb(" + val + "," + val + "," + (val + 2) + ")";
          c.lineWidth = 1;
          c.beginPath();
          c.moveTo(a.x, a.y);
          for (let p of [b, e, d]) c.lineTo(p.x, p.y);
          c.closePath();
          c.stroke();
          c.fill();
        });
      }
      c.save();
      c.globalAlpha = whole ? 1 : Math.max(0.08, approach);
      flush();
      c.restore();
      return;
    }
    const q = (n) => pts[clamp(n, 0, pts.length - 1)];
    let prev = q(0);
    const width = unit * (whole ? 1.25 : 0.75);
    for (let i = 0; i < pts.length - 1; i++) {
      const a = q(i - 1), b = q(i), d = q(i + 1), e = q(i + 2);
      for (let j = 1; j <= 6; j++) {
        const t = j / 6;
        const coord = (k) => b[k] + 0.5 * t * (d[k] - a[k] + t * (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k] + t * (-a[k] + 3 * b[k] - 3 * d[k] + e[k])));
        const p = { x: coord("x"), y: coord("y"), z: coord("z") }, start = prev;
        queue(p.z, () => {
          const shadow = clamp((p.z + 28) / 47), v = dark ? Math.round(64 + 75 * shadow) : Math.round(222 - 70 * shadow);
          line(start, p, width, "rgb(" + v + "," + v + "," + (v + 1) + ")");
        });
        prev = p;
      }
    }
    c.save();
    c.globalAlpha = whole ? 0.94 : 0.18;
    flush();
    c.restore();
  }
  function leader(a, text, x, y, align = "left") {
    c.save();
    c.lineWidth = 1;
    c.strokeStyle = dark ? "#a1a19a" : "#888780";
    c.fillStyle = ink;
    c.font = "500 " + (mobile ? 12 : 14) + "px Arial";
    c.textAlign = align;
    const end = { x, y: y + 8, z: 0 };
    c.beginPath();
    c.moveTo(a.x, a.y);
    c.lineTo(x + (align === "left" ? 1 : -1) * (c.measureText(text).width + 6), end.y);
    c.lineTo(x, end.y);
    c.stroke();
    c.beginPath();
    c.arc(a.x, a.y, 3.5, 0, Math.PI * 2);
    c.fillStyle = flare;
    c.fill();
    c.strokeStyle = dark ? "#302f2e" : "white";
    c.stroke();
    c.lineWidth = 3;
    c.strokeStyle = dark ? "#151514" : "#fdfdfc";
    c.strokeText(text, x, y);
    c.fillStyle = ink;
    c.fillText(text, x, y);
    c.restore();
  }
  if (!pocket) {
    const shadow = c.createRadialGradient(0, 0, 0, 0, 0, 1);
    shadow.addColorStop(0, dark ? "#0007" : "#19100a22");
    shadow.addColorStop(1, "#0000");
    c.save();
    c.translate(w * 0.49, h * 0.91);
    c.scale(unit * 6.5, unit * 0.64);
    c.fillStyle = shadow;
    c.fillRect(-1, -1, 2, 2);
    c.restore();
    const pos = molecule(m.xyz, m.el, m.b, enumView ? 0.51 : 0.545, false, m.extra);
    flush();
    if (common && showLabels && zoom < 1.15 && Math.abs(yaw) < 0.9 && Math.abs(pitch) < 0.9) {
      const [benz, n7] = study.mols[chosen].handles;
      const left = chosen === "A8" ? "Cl × 2" : chosen === "A7" ? "F × 2" : chosen === "A15" ? "F and CF₃" : "Benzyl ring";
      const right = chosen === "A3" ? "N–CH₂CF₃" : chosen === "A7" ? "N–CHF₂" : "N–CH₃";
      leader(pos[study.mols[chosen].model.extra.length && chosen !== "A3" ? study.mols[chosen].model.extra[0] : benz + 1], left, w * 0.045, h * 0.18);
      leader(pos[n7 + 1], right, w * 0.91, Math.max(63, h * 0.19), "right");
    }
  } else {
    backbone(f.ca);
    const atomP = f.poc.map((p, i) => molecule(p, src.pocket[i].atoms, src.pocket[i].bonds, 0.255, true));
    flush();
    const lp = f.lig.map(project);
    const close = f.nearest.map(([i, j, dist], s) =>
      ({ a: atomP[s][i], b: lp[j], dist, name: src.pocket[s].name })
    ).filter((a) => a.dist <= 4).sort((a,b) => a.dist - b.dist);
    if (!whole && showLabels && approach < 0.1) {
      c.setLineDash([4, 5]);
      for (const v of close) line(v.a, v.b, 1.5, flare);
      c.setLineDash([]);
    }
    molecule(f.lig, src.ligand, src.bonds, whole ? 0.58 : 0.42);
    flush();
    if (showLabels && !whole && approach < 0.1 && zoom < 1.18 && Math.abs(yaw) < 0.8) {
      const used = /* @__PURE__ */ new Set();
      for (const v of close) {
        const right = v.a.x > w / 2, low = v.a.y > h * 0.52;
        const loc = Number(low) * 2 + Number(right);
        if (used.has(loc) || used.size >= 3) continue;
        used.add(loc);
        leader(v.a, v.name + (mobile ? "" : " · " + v.dist.toFixed(1) + " Å"), right ? w * 0.96 : w * 0.04, low ? h * 0.9 : Math.max(60, h * 0.15), right ? "right" : "left");
      }
    }
  }
}
const $ = (s) => document.querySelector(s);
const icons = {
  screen: '<path d="M3 5h18M3 12h18M3 19h18"/><circle cx="8" cy="5" r="2.25" fill="var(--bg)"/><circle cx="16" cy="12" r="2.25" fill="var(--bg)"/><circle cx="10" cy="19" r="2.25" fill="var(--bg)"/>',
  exposure: '<path d="M12 2c-1 2-7 8-7 12a7 7 0 1 0 14 0c0-4-6-10-7-12z"/><path d="M8 14a4 4 0 0 0 4 4"/>',
  github: '<path fill="currentColor" stroke="none" d="M12 .8a11.4 11.4 0 0 0-3.6 22.2c.56.1.77-.24.77-.54v-2.1c-3.14.69-3.81-1.33-3.81-1.33-.52-1.32-1.27-1.67-1.27-1.67-1.04-.71.08-.7.08-.7 1.14.08 1.75 1.18 1.75 1.18 1.02 1.75 2.68 1.24 3.33.95.1-.75.4-1.25.72-1.54-2.52-.28-5.17-1.26-5.17-5.62 0-1.24.45-2.26 1.18-3.05-.12-.29-.51-1.44.11-3.01 0 0 .96-.31 3.14 1.16a11 11 0 0 1 5.72 0c2.18-1.47 3.13-1.16 3.13-1.16.63 1.57.24 2.72.12 3.01a4.4 4.4 0 0 1 1.17 3.05c0 4.37-2.65 5.34-5.18 5.62.4.36.77 1.06.77 2.14v3.07c0 .31.21.65.78.54A11.4 11.4 0 0 0 12 .8Z"/>',
  moon: '<path d="M20.5 14.2A9 9 0 0 1 9.8 3.5a8.9 8.9 0 1 0 10.7 10.7Z"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/>',
  menu: '<path d="M3 6h18M3 12h18M3 18h18"/>',
  x: '<path d="M5 5l14 14M19 5 5 19"/>',
  expand: '<path d="M4 9V4h5m6 0h5v5m0 6v5h-5M9 20H4v-5"/>',
  play: '<path stroke="none" fill="currentColor" d="M5 4a1.3 1.3 0 0 1 2-1.1l14 8a1.25 1.25 0 0 1 0 2.2l-14 8A1.3 1.3 0 0 1 5 20Z"/>',
  pause: '<path fill="currentColor" d="M6 4h3v16H6zM15 4h3v16h-3z"/>',
  file: '<path d="M5 2.5h9l5 5v14H5z M14 3v5h5M9 12h6m-6 4h5"/>',
  down: '<path d="m6 9 6 6 6-6"/>',
  label: '<path d="M2.5 4v6l10.2 10.2 7.5-7.5L10 2.5H4a1.5 1.5 0 0 0-1.5 1.5Z"/><circle cx="7.5" cy="7.5" r="1.4"/>',
  rotation: '<path d="M3 11a9 9 0 1 1 2 7m-2-7V5m0 6h6"/><circle cx="12" cy="12" r="2"/>',
  orbit: '<ellipse cx="12" cy="12" rx="10" ry="4.6"/><path d="M9 5q3-6 6 0M9 19q3 6 6 0"/><circle cx="12" cy="12" r="1.6"/>',
  next: '<path fill="currentColor" d="M5 6v12l9-6zM17 6h1v12h-1z"/>',
  prev: '<path fill="currentColor" d="M19 6v12l-9-6zM6 6h1v12H6z"/>',
  arrow: '<path d="M1 12h21m-5-5 5 5-5 5"/>',
  ref: '<path d="m3 8 6-3.5L15 8v7l-6 3.5L3 15Z M6.1 9.6v3.8M11 8.7l1.2.7m.1 4-3.2 1.9M15 8l4-2.5M15 15l4 2.5"/><circle cx="20" cy="4.6" r="1.5"/><circle cx="20" cy="18.4" r="1.5"/>',
  enum: '<path d="m7 9.5 5-3 5 3v5l-5 3-5-3zM12 6.5V4m5 10.5 3 1.7M7 14.5l-3 1.7"/><circle cx="12" cy="2.8" r="1.5"/><circle cx="3" cy="17" r="1.6"/><circle cx="21" cy="17" r="1.6"/><path d="M3 6h3M4.5 4.5v3m14 12h-3m1.5-1.5v3"/>',
  md: '<path d="M2 15C6 3 11 1 10 11S-1 23 9 12 19 2 15 15s-8 4 0-2 10-1 5 4" /><path d="M3 19c3-6 5-10 11-9s5 7 7 10"/>',
  route: '<rect x="9" y="2" width="6" height="5" rx="1"/><path d="M12 7v5m-8 4v-4h16v4m-8-4v4"/><rect x="1.5" y="16.5" width="5" height="5" rx="1"/><rect x="9.5" y="16.5" width="5" height="5" rx="1"/><rect x="17.5" y="16.5" width="5" height="5" rx="1"/>',
  folder: '<path d="M2 19V5h8l2 2h10v12Z M2 10h20"/>',
  book: '<path d="M12 5Q7 2 2 5v15q5-3 10 0 5-3 10 0V5q-5-3-10 0v15"/>',
  table: '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="M2 10h20m-13 0v10M2 15h20"/>',
  download: '<path d="M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5"/>',
  link: '<path d="M9 15l6-6M10 6l1.5-1.5a5.65 5.65 0 0 1 8 8L18 14M6 10l-1.5 1.5a5.65 5.65 0 0 0 8 8L14 18"/>',
  minus: '<path d="M5 12h14"/>',
  plus: '<path d="M5 12h14M12 5v14"/>'
};
const icon = (key, size = 20, sw = 1.7) => '<svg viewBox="0 0 24 24" aria-hidden="true" width="' + size + '" height="' + size + '" fill="none" stroke="currentColor" stroke-width="' + sw + '" stroke-linejoin="round" stroke-linecap="round">' + icons[key] + "</svg>";
const ib = (action, shape, title) => '<button class="icon" data-do="' + action + '" aria-label="' + title + '" title="' + title + '">' + icon(shape, 18) + "</button>";
const btn = (action, txt, shape = "", kind = "solid") => '<button class="btn ' + kind + '" data-do="' + action + '">' + (shape ? icon(shape, 16) : "") + txt + "</button>";
const ext = (url, text, cls = "") => '<a href="' + url + '" target="_blank" rel="noopener" class="' + cls + '">' + text + "</a>";
const internal = (link, title, kind = "text") => '<a href="#' + link + '" class="btn ' + kind + '">' + title + "</a>";
const dropdown = (name, list, sel, title) => '<label class="select"><select data-select="' + name + '" aria-label="' + title + '">' + list.map((s, i) => '<option value="' + s + '" ' + (s === sel ? "selected" : "") + ">" + (s === ac && name === "ref" ? "AC-5216 · Emapunil" : s) + "</option>").join("") + "</select>" + icon("down", 15, 2) + "</label>";
const formula = (s) => s.replace(/([0-9]+)/g, "<sub>$1</sub>");
const paper = preprintLink(), repo = "https://github.com/dhruvss/TBI", file = repo + "/blob/main/", dir = repo + "/tree/main/";
const ac = "AC-5216", ids = [ac, "A3", "A7", "A8", "A15"], refs = Object.keys(study.mols).filter((id) => study.mols[id].source);
const info = {
  "AC-5216": [copyText("Candidates", "AC-5216 headline"), copyText("Candidates", "AC-5216 description"), 18.49, 2.186, 6.565, 0.86, 87.98, 9.15, copyText("Retrosynthesis", "AC-5216 route note")],
  A3: [copyText("Candidates", "A3 headline"), copyText("Candidates", "A3 description"), 11.575, 6.202, 8.865, 1.695, 54.08, 28.75, copyText("Retrosynthesis", "A3 route note")],
  A7: [copyText("Candidates", "A7 headline"), copyText("Candidates", "A7 description"), 28.255, 5.944, 6.647, 1.08, 97.96, 2.04, copyText("Retrosynthesis", "A7 route note")],
  A8: [copyText("Candidates", "A8 headline"), copyText("Candidates", "A8 description"), 16.635, 3.044, 6.982, 0.959, 85.76, 8.26, copyText("Retrosynthesis", "A8 route note")],
  A15: [copyText("Candidates", "A15 headline"), copyText("Candidates", "A15 description"), 17.042, 3.306, 8.303, 0.831, 82.14, 9.51, copyText("Retrosynthesis", "A15 route note")]
};
const stages = ["Reference tracers", "Enumeration", "Screening", "PBPK", "Molecular dynamics", "Retrosynthesis"];
const urls = ["references", "enumeration", "screening", "pbpk", "dynamics", "routes"];
const tabs = ["Overview", "Pipeline", "Candidates", "Methods", "Results", "Data", "Docs"];
const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
let page = "overview", candidate = "A7", ref = ac, step = 0, branch = 0, playing = false, finished = false, stepMs = 0;
let clock = 0, animMs = 2e3, yaw = 0, pitch = 0, zoom = 1, showLabels = true, spin = !reduced, whole = false, usePilot = false, frame = 0, runMD = false, manual = false;
let flow = !reduced, flowMs = reduced ? 9800 : 0, minute = 60;
let cnv = null, dirty = true, last = 0, drag = null;
const times = [11500, 13e3, 16000, 14000, 16500, 9800];
const cover = () => ext(paper, icon("file", 18) + copyText("Overview", "Preprint button"), "btn text");
const eyebrow = (s) => '<div class="eyebrow">' + s + "</div>";
const chips = (n, items, cur) => '<div class="chips">' + items.map((s) => '<button class="chip" data-do="' + n + ":" + s + '" aria-pressed="' + (s === cur) + '">' + s + "</button>").join("") + "</div>";
function applyTheme(dark) {
  document.documentElement.dataset.theme = dark ? "dark" : "light";
  $("#theme").innerHTML = icon(dark ? "sun" : "moon", 19);
  const t = dark ? "Switch to light mode" : "Switch to dark mode";
  $("#theme").title = t;
  $("#theme").setAttribute("aria-label", t);
  dirty = true;
}
function setup() {
  $("#tabs").innerHTML = tabs.map((n) => '<a href="#' + n.toLowerCase() + '">' + n + "</a>").join("");
  $("#repo").innerHTML = icon("github", 21);
  $("#menu").innerHTML = icon("menu", 22);
  $("#close").innerHTML = icon("x");
  let mode = "";
  try {
    mode = localStorage.getItem("tspo-theme") || "";
  } catch {
  }
  applyTheme(mode ? mode === "dark" : matchMedia("(prefers-color-scheme:dark)").matches);
  $("#theme").onclick = () => {
    applyTheme(document.documentElement.dataset.theme !== "dark");
    try {
      localStorage.setItem("tspo-theme", document.documentElement.dataset.theme);
    } catch {
    }
  };
  $("#menu").onclick = () => menu(!$("#tabs").classList.contains("open"));
  $("#close").onclick = () => $("#modal").close();
  $("#modal").onclick = (e) => {
    if (e.target === $("#modal")) $("#modal").close();
  };
}
function menu(open) {
  $("#tabs").classList.toggle("open", open);
  $("#menu").setAttribute("aria-expanded", "" + open);
  $("#menu").innerHTML = icon(open ? "x" : "menu", 22);
}
function rail() {
  const labels = ["Reference tracers", "Enumeration", "HTS", "PBPK model", "Molecular dynamics", "Retrosynthesis"];
  return '<div class="rail" role="group" aria-label="Pipeline stages">' + labels.map((label, i) => '<button class="step ' + (i === step ? "active" : "") + '" data-do="step:' + i + '" ' + (i === step ? 'aria-current="step"' : "") + ">" + icon(["ref", "enum", "screen", "exposure", "md", "route"][i], 37, 1.36) + '<span><b class="wide">' + label + '</b><b class="short">' + label + "</b><small>" + ["8 starting structures", "1,922 analogs", "15 unique leads", "Brain & plasma", "25 trajectories", "5 route searches"][i] + "</small></span>" + (i === step ? '<span class="progress"></span>' : "") + "</button>").join('<span class="join">' + icon("arrow", 26, 1.15) + "</span>") + "</div>";
}
function residuePanel() {
  return '<details class="distances"><summary>Inspect residue distances</summary><div id="residue-values"></div><p class="support">' +
    (usePilot ? 'Seven selected residues from the pilot. Other residues can also approach the ligand.' : 'All six residues within 4 Å of docked A7.') +
    ' Distances use the nearest heavy atoms. The 4 Å cutoff is applied before rounding.</p><a download href="./' +
    (usePilot ? 'pilot' : 'a7') + '-distances.csv">Download distances</a></details>';
}
function updateDistances() {
  const src = usePilot ? pilot : dock;
  const fr = usePilot ? Math.round(frame) : 0;
  const root = $("#residue-values");
  if (root.dataset.frame === String(fr)) return;
  root.dataset.frame = String(fr);
  root.innerHTML = '<div class="minirows">' + src.frames[fr].nearest.map((v,j) =>
    '<div class="' + (v[2] <= 4 ? "inside" : "") + '"><span>' + src.pocket[j].name + '</span> ' + v[2].toFixed(3) + ' Å</div>'
  ).join("") + "</div>";
}
function controls(nextLabel = "Next stage") {
  return '<div class="actions">' + btn("play", playing ? "Pause tour" : finished ? "Replay tour" : stepMs ? "Resume tour" : "Play tour", playing ? "pause" : "play") + (step < stages.length - 1 ? btn("step:" + (step + 1), nextLabel, "next", "text") : internal("results", "See results")) + "</div>";
}
function viewer() {
  const home = page === "overview" || page === "pipeline" && step === 0, md = page === "pipeline" && step === 4;
  const id = home ? ref : candidate;
  const title = md ? usePilot ? "AC-5216 pilot trajectory" : "A7 docking pose" : id + " molecular model";
  let field = home ? dropdown("ref", refs, ref, "Reference tracer") : page === "pipeline" ? dropdown("analog", ids.slice(1), candidate, "Analog structure") : "<strong>" + candidate + "</strong>";
  let caption = '<div class="group">' + field + '<span class="chem">' + formula(study.structures[study.mols[id].s][1]) + '</span></div><span class="hint">' + icon("orbit", 20, 1.5) + "Drag to rotate</span>";
  if (md) caption = usePilot ? '<div class="scrub">' + ib("backframe", "prev", "Previous frame") + ib("runmd", runMD ? "pause" : "play", runMD ? "Pause trajectory" : "Play trajectory") + ib("nextframe", "next", "Next frame") + '<input type="range" min="0" max="' + (pilot.frames.length - 1) + '" value="' + Math.round(frame) + '" aria-label="Pilot trajectory frame"><span class="time"></span></div>' : '<strong>A7 · Docked pose</strong><span class="hint">Heavy-atom distances ≤4 Å</span>';
  return '<div class="viewer"><div class="viewport"><canvas tabindex="0" aria-label="' + title + '. Drag or use arrow keys to rotate. Use plus and minus to zoom."></canvas><div class="vtools">' + (md ? btn("whole", whole ? "Pocket" : "Full TSPO", "", "small") : "") + ib("spin", spin ? "pause" : "play", spin ? "Pause rotation" : "Rotate model") + (md ? ib("labels", "label", "Toggle distance labels") : "") + ib("reset", "rotation", "Reset view") + ib("expand", "expand", "Expand view") + '</div></div><div class="cap">' + caption + "</div></div>";
}
function outcome() {
  return '<section class="story"><div>' + eyebrow(copyText("Overview", "Finding label")) + '<h2>' + copyText("Overview", "Finding headline") + '</h2><p>' + copyText("Overview", "Finding") + '</p><div class="actions">' + internal("candidates/A7", "Compare candidates", "solid") + internal("results", "See results") + '</div></div><div><div class="fact"><b>5.4×</b><p>' + copyText("Overview", "Partitioning note") + '</p></div><div class="fact"><b>28.3</b><p>' + copyText("Overview", "Contacts note") + '</p></div><div class="fact"><b>0</b><p>' + copyText("Overview", "Route note") + '</p></div></div></section>';
}
function overview() {
  return '<div class="wrap"><section class="hero"><div class="intro">' + eyebrow(copyText("Overview", "Section label")) + '<h1>' + copyText("Overview", "Title") + '<br><em>' + copyText("Overview", "Italic line") + '</em></h1><p>' + copyText("Overview", "Introduction") + '</p><div class="actions">' + btn("start", copyText("Overview", "Walkthrough button"), "play") + cover() + "</div></div>" + viewer() + "</section>" + rail() + outcome() + "</div>";
}
function pipeline() {
  if (step === 2) return screeningPage();
  let text = "";
  if (step === 0) text = '<h1>' + copyText("Reference tracers", "Title") + '</h1><p>' + copyText("Reference tracers", "Explanation") + '</p><p class="support">' + copyText("Reference tracers", "Viewer note") + '</p>';
  if (step === 1) text = '<h1>' + copyText("Enumeration", "Title") + '</h1><p>' + copyText("Enumeration", "Explanation") + '</p><p class="support">' + { A3: copyText("Enumeration", "A3"), A7: copyText("Enumeration", "A7"), A8: copyText("Enumeration", "A8"), A15: copyText("Enumeration", "A15") }[candidate] + "</p>" + btn("rebuild", "Replay substitution", "rotation", "text");
  if (step === 3) text = exposureIntro();
  if (step === 4) text = "<h1>" + copyText("Molecular dynamics", "Title") + "</h1><p>" + (usePilot ? copyText("Molecular dynamics", "Pilot description") : copyText("Molecular dynamics", "A7 description")) + "</p>" + chips("pose", ["A7 docking", "AC-5216 pilot"], usePilot ? "AC-5216 pilot" : "A7 docking") + '<p class="support">' + (usePilot ? copyText("Molecular dynamics", "Pilot note") : copyText("Molecular dynamics", "Docking note")) + "</p>" + residuePanel();
  const extra = step === 3 ? exposureNote() : step === 1 ? copyText("Enumeration", "Below the animation") : step === 4 ? copyText("Molecular dynamics", "Below the animation") : copyText("Reference tracers", "Below the animation");
  return '<div class="wrap">' + (step === 5 ? routes() : '<section class="hero tour"><div class="intro">' + eyebrow(stages[step]) + text + controls() + "</div>" + (step === 3 ? exposureView() : viewer()) + "</section>") + rail() + '<section class="story"><h2>' + (step === 5 ? "What counts as complete?" : "How to read this stage") + "</h2><div><p>" + (step === 5 ? copyText("Retrosynthesis", "Completeness") : extra) + "</p>" + internal("methods", "Read the methods") + "</div></section></div>";
}
function routes() {
  const partial = candidate === "A7", rx = study.trees[candidate], rows2 = partial ? [rx[branch]] : rx, root = rows2[0][1];
  function node(k, depth = 0) {
    const row = rows2.find((a) => a[1] === k);
    const gap = !row && partial && rows2[0][3] === k;
    const name = depth === 0 ? candidate : gap ? "Unresolved core" : row ? row[0] : partial ? "Amine fragment" : "Terminal";
    const button = '<button class="chemnode ' + (depth === 0 ? "root" : gap ? "gap" : "") + '" style="--depth:' + depth + '" data-do="node:' + k + '" aria-label="Inspect ' + name + '">' + study.structures[k][2] + "<b>" + name + "</b></button>";
    if (!row) return button;
    return button + (depth ? '<div class="fork"></div>' : '<div class="branchLabel"><span>' + row[0] + "</span></div>") + '<div class="twigs">' + row.slice(2).map((j) => '<div class="twig">' + node(j, depth + 1) + "</div>").join("") + "</div>";
  }
  return '<section class="routes"><div class="sectionTop"><div>' + eyebrow("Retrosynthesis") + '<h1>' + copyText("Retrosynthesis", "Title") + '</h1><p class="support">' + copyText("Retrosynthesis", "Explanation") + '</p></div>' + chips("tree", ids, candidate) + '</div><div class="treearea"><div class="treehead"><div class="group"><strong>' + (partial ? "0 complete routes" : "200 complete routes") + "</strong>" + (partial ? dropdown("branch", rx.map((r) => r[0]), rx[branch][0], "Partial branch") : '<span class="muted">Route 1 · ' + rx.length + " reactions</span>") + '</div><div class="group">' + ib("zoomout", "minus", "Zoom out") + ib("zoomin", "plus", "Zoom in") + ib("expand", "expand", "Expand tree") + '</div></div><div class="treescroll"><div class="treemap ' + (partial ? "partial" : "") + '">' + node(root) + '</div></div><div class="treefoot"><p>' + info[candidate][8] + "</p>" + ext(file + "synthesis/askcos/" + candidate + "/routes_summary.md", "ASKCOS record") + "</div></div>" + controls() + "</section>";
}
function inspect(k) {
  let [smiles, form, svg] = study.structures[k];
  const rs = study.trees[candidate].filter((r) => r[1] === k);
  const title = rs.length ? rs.length > 1 ? "A7 · Three partial branches" : rs[0][0] : candidate === "A7" ? "Partial branch precursor" : "Terminal precursor";
  $("#modalTitle").textContent = title;
  $("#modalBody").innerHTML = svg + "<strong>" + formula(form) + "</strong><code>" + smiles + "</code><p>" + (candidate === "A7" ? "The three alternatives are separate one-step predictions. None explains how to install the N–CHF₂ group." : rs.length ? "This step separates into " + (rs[0].length - 2) + " precursor" + (rs[0].length === 3 ? "" : "s") + " in the displayed route." : "ASKCOS marked this leaf as terminal with a positive purchase price in the saved search.") + "</p><p>" + ext(file + "synthesis/askcos/" + candidate + "/routes_summary.md", "View saved route summary") + "</p>";
  $("#modal").showModal();
}
function heading(label, name, lead, right = "") {
  return '<div class="sectionTop"><div>' + eyebrow(label) + "<h1>" + name + '</h1><p class="lead">' + lead + "</p></div>" + right + "</div>";
}
function tbl(cols, rows2) {
  return '<div class="tablescroll" tabindex="0"><table><thead><tr>' + cols.map((x) => '<th scope="col">' + x + "</th>").join("") + "</tr></thead><tbody>" + rows2.map((row) => '<tr><th scope="row">' + row[0] + "</th>" + row.slice(1).map((x) => "<td>" + x + "</td>").join("") + "</tr>").join("") + "</tbody></table></div>";
}
const kv = (id) => [study.mols[id].kp.toFixed(4), info[id][2].toFixed(2), info[id][4].toFixed(2) + " Å", info[id][6].toFixed(1) + "%", id === "A7" ? "0" : "200"];
function candidates() {
  const id = candidate, names = ["Brain partition ratio", "Pocket contacts", "Pocket distance", "Frames ≥10 contacts", "Complete routes"];
  const other = id === ac ? "A7" : ac;
  return '<div class="wrap page">' + heading(copyText("Candidates", "Section label"), copyText("Candidates", "Title"), copyText("Candidates", "Introduction"), chips("candidate", ids, id)) + '<section class="cand">' + viewer() + "<div><h2>" + info[id][0] + "</h2><p>" + info[id][1] + "</p>" + tbl(["Measure", id, other], names.map((s, i) => [s, kv(id)[i], kv(other)[i]])) + '<small>MD values are averages of five 10 ns simulations per compound.</small><div class="actions">' + internal("pipeline/routes/" + id, "Explore route tree", "solid") + internal("results", "All results") + "</div></div></section></div>";
}
const methods = [
  [copyText("Methods", "Question 1"), copyText("Methods", "Answer 1"), "Reference analysis", dir + "data_analysis"],
  [copyText("Methods", "Question 2"), copyText("Methods", "Answer 2"), "Compound identity audit", dir + "audit"],
  [copyText("Methods", "Question 3"), copyText("Methods", "Answer 3"), "Weight sensitivity analysis", dir + "PKSim/sensitivity_analysis"],
  [copyText("Methods", "Question 4"), copyText("Methods", "Answer 4"), "ADMET records", dir + "ADMET"],
  [copyText("Methods", "Question 5"), copyText("Methods", "Answer 5"), "MD protocol", file + "md/README.md"],
  [copyText("Methods", "Question 6"), copyText("Methods", "Answer 6"), "Replicate statistics", dir + "md/results_summary/replicated_v2"],
  [copyText("Methods", "Question 7"), copyText("Methods", "Answer 7"), "Audited route summaries", file + "synthesis/askcos/askcos_master_summary.md"],
  [copyText("Methods", "Question 8"), copyText("Methods", "Answer 8"), "Integrated analysis", dir + "integrated_analysis"]
];
function methodPage() {
  return '<div class="wrap page">' + heading(copyText("Methods", "Section label"), copyText("Methods", "Title"), copyText("Methods", "Introduction")) + '<section class="pair"><div><h2>' + copyText("Methods", "Study heading") + '</h2><p style="margin-top:18px">' + copyText("Methods", "Scope") + '</p></div><div>' + methods.map((s, i) => "<details " + (i === 0 ? "open" : "") + "><summary>" + s[0] + "</summary><p>" + s[1] + "</p><p>" + ext(s[3], s[2]) + "</p></details>").join("") + '</div></section><section class="pair"><h2>' + copyText("Methods", "Visuals heading") + '</h2><div><p>' + copyText("Methods", "Structures") + '</p><p style="margin-top:14px">' + copyText("Methods", "PBPK animation") + '</p><p style="margin-top:14px">' + copyText("Methods", "Pocket animation") + '</p><p style="margin-top:14px">' + copyText("Methods", "Trees") + '</p></div></section></div>';
}
function results() {
  const pm = (x, i) => x.toFixed(i);
  return '<div class="wrap page">' + heading(copyText("Results", "Section label"), copyText("Results", "Title"), copyText("Results", "Introduction"), internal("candidates/A7", "Compare A7", "solid")) + '<section class="block"><h2>' + copyText("Results", "Exposure heading") + '</h2><p>' + copyText("Results", "Partitioning") + '</p>' + tbl(["Compound", "Weighted score", "Brain Kₚ", "Brain / plasma at 60 min", "Brain AUC vs. reference", "Plasma AUC vs. reference"], ids.map((id) => {
    let m = study.mols[id], base = study.mols[ac];
    return [id, m.pb.toFixed(3), m.kp.toFixed(4), m.bp.toFixed(5), (m.auc / base.auc).toFixed(2) + "×", (m.plasma / base.plasma).toFixed(2) + "×"];
  })) + '<small>' + copyText("Results", "Exposure note") + '</small></section><section class="block"><h2>' + copyText("Results", "MD heading") + '</h2><p>' + copyText("Results", "Contacts") + '</p>' + tbl(["Compound", "Mean contacts", "Pocket distance (Å)", "Frames with ≥10 contacts"], ids.map((id) => {
    let d = info[id];
    return [id, ...[2, 4, 6].map((i) => pm(d[i], i === 6 ? 2 : 3) + " ± " + pm(d[i + 1], i === 6 ? 2 : 3) + (i === 6 ? "%" : ""))];
  })) + '<small>' + copyText("Results", "MD note") + '</small><details><summary>See all individual trajectory values</summary><a href="./md-endpoints.png" target="_blank" rel="noopener"><img src="./md-endpoints.png" alt="Five replicate values per compound and their means and standard deviations across the three MD endpoints."></a></details></section><section class="block"><h2>' + copyText("Results", "Pareto heading") + '</h2><p>' + copyText("Results", "Tradeoff") + '</p><p>' + copyText("Results", "Synthesis") + '</p><div class="actions">' + internal("pipeline/routes/A7", "View A7 branches", "solid") + internal("data", "Study data") + "</div></section></div>";
}
const rows = (items) => '<div class="linklist">' + items.map(([name, detail, url, shape]) => '<a class="rowlink" ' + (url.startsWith("./") ? "download" : 'target="_blank" rel="noopener"') + ' href="' + url + '">' + icon(shape || "file", 22) + "<div><h3>" + name + "</h3><p>" + detail + "</p></div>" + icon(url.startsWith("./") ? "download" : "link", 18) + "</a>").join("") + "</div>";
function resources(docs) {
  const groups = docs ? [
    ["Project record", [
      ["Research journal", copyText("Docs", "Research journal note"), file + "documentation/full_documentation.md", "book"],
      ["AI use log", copyText("Docs", "AI use log note"), file + "documentation/AI_USE_LOG.md", "file"],
      [copyText("Publication", "Preprint label"), "Read the manuscript behind these results.", paper, "file"],
      ["Source repository", copyText("Docs", "Source repository note"), repo, "github"]
    ]],
    ["Protocols", [
      ["Enumeration", copyText("Docs", "Enumeration note"), file + "documentation/full_documentation.md#entry-10---enumeration-protocols", "enum"],
      ["CNS screening", copyText("Docs", "CNS screening note"), file + "documentation/full_documentation.md#entry-11---cns-window-and-multi-parametric-optimization", "ref"],
      ["Brain capillaries", copyText("Docs", "Brain capillaries note"), "https://doi.org/10.1101/cshperspect.a020412", "book"],
      ["Brain exposure and permeability", copyText("Docs", "Brain exposure and permeability note"), "https://doi.org/10.1007/s11095-007-9502-2", "book"],
      ["Molecular dynamics", copyText("Docs", "Molecular dynamics note"), file + "md/README.md", "md"],
      ["Retrosynthesis audit", copyText("Docs", "Retrosynthesis audit note"), file + "synthesis/askcos/askcos_master_summary.md", "route"],
      ["Analysis environment", copyText("Docs", "Analysis environment note"), file + "documentation/environment.yml", "file"]
    ]]
  ] : [
    ["Downloads", [
      ["Candidate comparison · CSV", copyText("Data", "Candidate comparison · CSV note"), "./candidates.csv", "table"],
      ["Molecular descriptors and ADMET · CSV", copyText("Data", "Screening note"), "./screening.csv", "table"],
      ["Brain and plasma · CSV", copyText("Data", "Brain and plasma · CSV note"), "./brain-plasma.csv", "table"],
      ["A7 docking distances · CSV", copyText("Data", "A7 docking distances · CSV note"), "./a7-distances.csv", "table"],
      ["AC-5216 pilot distances · CSV", copyText("Data", "AC-5216 pilot distances · CSV note"), "./pilot-distances.csv", "table"],
      ["Route verification · TXT", copyText("Data", "Route verification · TXT note"), "./route-checks.txt", "file"],
      ["Replicate results · PNG", copyText("Data", "Replicate results · PNG note"), "./md-endpoints.png", "file"],
      ["Supplementary tables", copyText("Data", "Supplementary tables note"), dir + "processed_data_supplements", "folder"],
      ["Research release · v2", copyText("Data", "Research release · v2 note"), repo + "/releases/tag/TBIv2.0.0", "github"]
    ]],
    ["Source data", [
      ["Exposure and sensitivity", copyText("Data", "Exposure and sensitivity note"), dir + "PKSim/sensitivity_analysis", "table"],
      ["Replicated MD", copyText("Data", "Replicated MD note"), dir + "md/results_summary/replicated_v2", "md"],
      ["ASKCOS records", copyText("Data", "ASKCOS records note"), dir + "synthesis/askcos", "route"],
      ["Pareto comparison", copyText("Data", "Pareto comparison note"), dir + "integrated_analysis", "table"],
      ["A7 pose", copyText("Data", "A7 pose note"), file + "md/inputs/A7/ligand_pose_v2.pdb", "ref"],
      ["TSPO receptor", copyText("Data", "TSPO receptor note"), file + "docking/TSPO/TSPO_receptor.pdbqt", "md"]
    ]]
  ];
  return '<div class="wrap page">' + (docs ? heading(copyText("Docs", "Section label"), copyText("Docs", "Title"), copyText("Docs", "Introduction")) : heading(copyText("Data", "Section label"), copyText("Data", "Title"), copyText("Data", "Introduction"))) + groups.map(([title, links]) => '<section class="pair"><h2>' + title + "</h2>" + rows(links) + "</section>").join("") + (docs ? "" : '<section class="pair"><h2>Reference structures</h2><div><p>PubChem records for the parent molecules in the walkthrough. The 3D conformations are illustrative.</p><div class="chips">' + refs.map((id) => ext(study.mols[id].source, id, "chip")).join("") + "</div></div></section>") + "</div>";
}
function setFrame() {
  if ($("#residue-values")) updateDistances();
  const input = $(".scrub input");
  if (input) {
    input.value = "" + Math.round(frame);
    $(".time").textContent = pilot.times[Math.round(frame)] + " ps";
    input.setAttribute("aria-valuetext", $(".time").textContent);
  }
}
function zeroView() {
  yaw = 0;
  pitch = 0;
  zoom = 1;
  clock = 0;
  animMs = reduced ? 3e3 : 0;
  dirty = true;
  drag = null;
}
function normal() {
  flowMs = reduced ? 9800 : 0;
  flow = !reduced; minute = 60;
  zeroView();
  usePilot = false;
  whole = false;
  frame = 0;
  runMD = false;
  manual = false;
  spin = !reduced;
  stepMs = 0;
  finished = false;
  showLabels = true;
  branch = 0;
}
function render(scroll = false) {
  const wasLarge = $(".expand") != null;
  const out = $("#main");
  out.innerHTML = page === "overview" ? overview() : page === "pipeline" ? pipeline() : page === "candidates" ? candidates() : page === "methods" ? methodPage() : page === "results" ? results() : resources(page === "docs");
  document.querySelectorAll("nav a").forEach((a) => {
    if (a.getAttribute("href") === "#" + page) a.setAttribute("aria-current", "page");
    else a.removeAttribute("aria-current");
  });
  cnv = $("canvas");
  dirty = true;
  if (cnv) attachCanvas(cnv);
  if ($("#flow-stage")) paintFlow();
  if (wasLarge && !scroll) toggleExpanded();
  setFrame();
  if (scroll) {
    window.scrollTo(0, 0);
    out.focus({ preventScroll: true });
  }
}
function toggleExpanded() {
  const el = $(".viewer") || $(".treearea");
  if (!el) return;
  const val = el.classList.toggle("expand");
  const button = el.querySelector("button[data-do=expand]");
  button.innerHTML = icon(val ? "x" : "expand", 18);
  button.setAttribute("aria-label", val ? "Close expanded view" : "Expand view");
  button.setAttribute("title", button.getAttribute("aria-label"));
  if (val) {
    stop();
    button.focus({ preventScroll: true });
  }
  dirty = true;
}
function route() {
  const [p, s, k] = location.hash.slice(1).split("/");
  menu(false);
  if (p === "main") return;
  page = tabs.some((t) => t.toLowerCase() === p) ? p : "overview";
  normal();
  playing = false;
  ref = ac;
  step = 0;
  if (page === "pipeline") {
    step = Math.max(0, urls.indexOf(s));
    candidate = ids.includes(k) ? k : "A7";
    if (step === 2) screenLead = leadIds.includes(k) ? k : "A7";
    if (step === 1 && candidate === ac) candidate = "A7";
    if (s === "dynamics" && k === ac) {
      usePilot = true;
      spin = false;
    }
  } else if (page === "candidates") candidate = ids.includes(s) ? s : "A7";
  render(true);
}
function replaceHash(s) {
  try {
    history.replaceState(null, "", "#" + s);
  } catch {
  }
}
function stage(i, auto = false) {
  if (page !== "pipeline") {
    try {
      history.pushState(null, "", "#pipeline/" + urls[i]);
    } catch {
    }
  }
  page = "pipeline";
  step = i;
  normal();
  playing = auto;
  if (i === 0) { ref = auto ? "PK11195" : ac; candidate = "A7"; }
  if (i === 1) candidate = auto ? "A3" : "A7";
  if (i >= 2 && auto) candidate = "A7";
  if (i === 2) screenLead = candidate;
  replaceHash("pipeline/" + urls[i] + ([1,2,3,5].includes(i) ? "/" + candidate : ""));
  render(true);
}
function stop() {
  if (!playing) return;
  playing = false;
  const pb = $('[data-do="play"]');
  if (pb) pb.innerHTML = icon("play", 16) + (finished ? "Replay tour" : "Resume tour");
}
function controlsOnly() {
  const pb = $('[data-do="play"]');
  if (pb) pb.innerHTML = icon(playing ? "pause" : "play", 16) + (playing ? "Pause tour" : finished ? "Replay tour" : stepMs ? "Resume tour" : "Play tour");
  const sp = $('[data-do="spin"]');
  if (sp) {
    sp.innerHTML = icon(spin ? "pause" : "play", 18);
    sp.setAttribute("aria-label", spin ? "Pause rotation" : "Rotate model");
    sp.title = sp.getAttribute("aria-label");
  }
  const md = $('[data-do="runmd"]');
  if (md) {
    md.innerHTML = icon(runMD ? "pause" : "play", 18);
    md.setAttribute("aria-label", runMD ? "Pause trajectory" : "Play trajectory");
    md.title = md.getAttribute("aria-label");
  }
  setFrame();
  dirty = true;
}
function freeze() {
  stop();
  spin = false;
  runMD = false;
  controlsOnly();
}
function swap(id) {
  stop();
  zeroView();
  if (step === 0 && page !== "candidates") ref = id;
  else candidate = id;
  if (page === "pipeline" && step === 1) replaceHash("pipeline/enumeration/" + candidate);
  render();
}
function attachCanvas(c) {
  c.onpointerdown = (e) => {
    freeze();
    c.setPointerCapture(e.pointerId);
    drag = [e.clientX, e.clientY, yaw, pitch];
  };
  c.onpointermove = (e) => {
    if (drag) {
      yaw = drag[2] + (e.clientX - drag[0]) * 0.011;
      pitch = drag[3] + (e.clientY - drag[1]) * 0.011;
      dirty = true;
    }
  };
  c.onpointerup = c.onpointercancel = c.onlostpointercapture = () => {
    drag = null;
  };
  c.ondblclick = () => {
    zeroView();
    dirty = true;
  };
  c.onkeydown = (e) => {
    if (!["ArrowRight", "ArrowLeft", "ArrowUp", "ArrowDown", "+", "=", "-", "0", " "].includes(e.key)) return;
    e.preventDefault();
    freeze();
    if (e.key === "ArrowLeft") yaw -= 0.15;
    if (e.key === "ArrowRight") yaw += 0.15;
    if (e.key === "ArrowDown") pitch += 0.15;
    if (e.key === "ArrowUp") pitch -= 0.15;
    if (e.key === "+" || e.key === "=") zoom = clamp(zoom * 1.12, 0.55, 2.7);
    if (e.key === "-") zoom = clamp(zoom / 1.12, 0.55, 2.7);
    if (e.key === "0") zeroView();
    if (e.key === " ") {
      showLabels = !showLabels;
    }
  };
}
document.addEventListener("click", (e) => {
  const target = e.target;
  const anchor = target.closest("a");
  if (anchor) {
    if (anchor.hash === location.hash && anchor.getAttribute("href")?.startsWith("#")) route();
    else if (anchor.target === "_blank") stop();
    menu(false);
    return;
  }
  const trigger = target.closest("[data-do]");
  if (!trigger) return;
  const [cmd, arg] = trigger.dataset.do.split(":");
  if (cmd === "start") {
    candidate = "A7";
    stage(0, true);
    return;
  }
  if (cmd === "step") {
    stage(+arg);
    return;
  }
  if (cmd === "play") {
    if (finished) {
      stage(0, true);
      return;
    }
    playing = !playing;
    if (step === 4 && usePilot) runMD = playing;
    if (step === 3) { flow = playing; if (playing && !stepMs) flowMs = 0; flowControl(); }
    if (playing && !reduced && !usePilot) spin = true;
    if (!playing) spin = false;
    controlsOnly();
    return;
  }
  stop();
  switch (cmd) {
    case "leadprev":
    case "leadnext":
      return setScreenLead(leadIds[(leadIds.indexOf(screenLead) + (cmd === "leadprev" ? -1 : 1) + leadIds.length) % leadIds.length]);
    case "compareLeads":
      $("#comparisonTitle").focus({preventScroll:true});
      $("#leadComparison").scrollIntoView();
      return;
    case "inspectLead":
      setScreenLead(arg);
      $('[data-select="screenLead"]').focus({preventScroll:true});
      $(".screen").scrollIntoView();
      return;
    case "flow":
      flow = !flow;
      flowControl();
      return;
    case "rewind":
      flowMs = 0;
      flow = true;
      flowControl();
      paintFlow();
      return;
    case "minute":
      minute = Number(arg);
      refreshExposure();
      return;
    case "expand":
      toggleExpanded();
      return;
    case "candidate":
    case "tree":
      candidate = arg;
      branch = 0;
      zeroView();
      replaceHash((page === "pipeline" ? "pipeline/routes/" : "candidates/") + arg);
      render();
      break;
    case "node":
      inspect(+arg);
      break;
    case "zoomout":
    case "zoomin": {
      const map = $(".treemap");
      const v = Number(map.style.zoom || 1);
      map.style.zoom = "" + clamp(v * (cmd === "zoomin" ? 1.22 : 0.82), 0.45, 2);
      break;
    }
    case "pose":
      usePilot = arg === "AC-5216 pilot";
      spin = !reduced && !usePilot;
      frame = 0;
      runMD = usePilot && !reduced;
      whole = false;
      zeroView();
      replaceHash("pipeline/dynamics/" + (usePilot ? ac : "A7"));
      render();
      break;
    case "labels":
      showLabels = !showLabels;
      trigger.setAttribute("aria-pressed", "" + showLabels);
      trigger.title = showLabels ? "Hide labels" : "Show labels";
      dirty = true;
      break;
    case "whole":
      whole = !whole;
      zeroView();
      animMs = 3e3;
      trigger.textContent = whole ? "Pocket" : "Full TSPO";
      break;
    case "reset":
      zeroView();
      showLabels = true;
      break;
    case "spin":
      spin = !spin;
      break;
    case "runmd":
      runMD = !runMD;
      if (frame >= pilot.frames.length - 1) frame = 0;
      break;
    case "nextframe":
    case "backframe":
      runMD = false;
      frame = clamp(Math.round(frame) + (cmd === "nextframe" ? 1 : -1), 0, pilot.frames.length - 1);
      break;
    case "rebuild":
      animMs = 0;
      break;
  }
  controlsOnly();
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && !$("#modal").hasAttribute("open")) {
    if ($(".expand")) toggleExpanded();
    else menu(false);
  }
});
document.addEventListener("change", (e) => {
  const el = e.target;
  if (el.dataset.select === "screenLead") return setScreenLead(el.value);
  if (el.dataset.select === "exposure") {
    stop();
    candidate = el.value;
    replaceHash("pipeline/pbpk/" + candidate);
    refreshExposure();
  } else if (el.dataset.select === "branch") {
    stop();
    branch = el.selectedIndex;
    render();
  } else if (el.dataset.select) swap(el.value);
});
document.addEventListener("input", (e) => {
  const el = e.target;
  if (el.type === "range") {
    frame = Number(el.value);
    freeze();
  }
});
document.addEventListener("pointerdown", (e) => {
  if (e.target.closest("select")) stop();
});
function animate(now) {
  requestAnimationFrame(animate);
  if (document.hidden) return;
  const dt = last ? Math.max(0, now - last) : 32;
  if (dt < 25) return;
  last = now;
  if (playing) {
    const old = stepMs;
    stepMs += dt;
    const crossed = (ms) => old < ms && stepMs >= ms;
    if (step === 0 && (crossed(2850) || crossed(5650) || crossed(8400))) {
      ref = stepMs < 5600 ? "DPA-713" : stepMs < 8350 ? "PBR28" : ac;
      zeroView();
      render();
    }
    if (step === 1 && (crossed(3250) || crossed(6500) || crossed(9750))) {
      candidate = stepMs < 6490 ? "A8" : stepMs < 9700 ? "A15" : "A7";
      zeroView();
      render();
    }
    if (step === 4 && !usePilot && crossed(6600)) {
      usePilot = true;
      runMD = true;
      spin = false;
      whole = false;
      zeroView();
      render();
    }
    if (step === 5 && crossed(4700)) {
      candidate = "A15";
      render();
    }
    if (stepMs >= times[step]) {
      if (step < stages.length - 1) {
        stage(step + 1, true);
      } else {
        candidate = "A7";
        finished = true;
        playing = false;
        render();
      }
    }
  }
  const progress = $(".progress");
  if (progress && page === "pipeline") progress.style.transform = "scaleX(" + clamp(stepMs / times[step]) + ")";
  if (page === "pipeline" && step === 3 && flow) {
    flowMs = (flowMs + Math.min(dt,120)) % 14000;
    paintFlow();
  }
  if (!cnv) return;
  if (runMD && usePilot) {
    frame += dt * 71e-4;
    if (frame >= pilot.frames.length - 1) {
      runMD = false;
      frame = pilot.frames.length - 1;
      controlsOnly();
    }
    setFrame();
    dirty = true;
  }
  if (spin) {
    clock += dt;
    dirty = true;
  }
  if (animMs < 2200) {
    animMs += dt;
    dirty = true;
  }
  if (dirty) {
    draw(cnv, dt);
    dirty = false;
  }
}
window.addEventListener("hashchange", route);
window.addEventListener("resize", () => dirty = true);
document.addEventListener("visibilitychange", () => {
  last = performance.now();
});
setup();
route();
requestAnimationFrame(animate);
