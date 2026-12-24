if (!window.snapshot) {
  document.body.removeAttribute("inert");
  document.body.textContent =
    "扫描失败 / Scan failed. Check directories and refresh.";
  throw Error("Missing snapshot");
}
const en =
  location.hash === "#en" ||
  (!location.hash && !navigator.language.startsWith("zh"));
const T = (a, b) => (en ? b : a);
function language() {
  location.hash = en ? "zh" : "en";
  location.reload();
}
const [N, E, F, date, skipped, demo] = window.snapshot,
  $ = (id) => document.getElementById(id),
  C = ["#ab8cff", "#47ddd2", "#ffb865", "#64abff", "#fb85b4", "#a1b1c7"],
  G = [
    "Nature 科研",
    "中国知网",
    "Google Scholar",
    "GSAP 动效",
    "开发工作流",
    "通用工具",
  ];
const paths = {
  net: "M9 5a3 3 0 1 1-6 0 3 3 0 1 1 6 0M21 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0M12 19a3 3 0 1 1-6 0 3 3 0 1 1 6 0M9 6l6 3M7 8l1 8M11 17l5-5",
  grid: "M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z",
  pulse: "M2 12h5l3-9 4 18 3-9h5",
  share: "M12 16V3m-5 5 5-5 5 5M4 14v6h16v-6",
  search: "M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0m-2 5 6 6",
  minus: "M5 12h14",
  plus: "M5 12h14M12 5v14",
  fit: "M8 4H4v4m12-4h4v4M4 16v4h4m8 0h4v-4M15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0",
  expand: "M3 9V3h6M15 3h6v6M3 15v6h6M15 21h6v-6",
  x: "M5 5l14 14M5 19 19 5",
  down: "M6 9l6 6 6-6",
  save: "M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5",
};
const icon = (i) =>
    '<svg viewBox="0 0 24 24"><path d="' + paths[i] + '"/></svg>',
  esc = (s) =>
    s.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;"),
  dot = (g) => '<i style="--c:' + C[g] + '"></i>';
document
  .querySelectorAll("[data-i]")
  .forEach((b) => b.insertAdjacentHTML("afterbegin", icon(b.dataset.i)));
const cv = $("sky"),
  ctx = cv.getContext("2d"),
  side = $("side"),
  pop = $("pop"),
  q = $("query"),
  stage = $("stage");
let group = -1,
  marked = 0,
  sel = -1,
  hover = -1,
  z = 1,
  dx = 0,
  dy = 0,
  w,
  h,
  drag = null,
  stars = [],
  seed = 174;
const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
if (demo)
  G.splice(0, 6, "Paper", "Journal", "Scholar", "Motion", "Dev", "Tools");
else if (en)
  G.splice(
    0,
    6,
    "Nature",
    "CNKI",
    "Google Scholar",
    "GSAP",
    "Development",
    "Utilities",
  );
// General libraries use the five most common name prefixes instead of empty domain groups.
if (!demo && N.filter((n) => n.g < 5).length < N.length * 0.4) {
  const counts = new Map(),
    prefix = (n) => n.n.split("-")[0];
  for (const n of N)
    if (n.n.includes("-"))
      counts.set(prefix(n), (counts.get(prefix(n)) || 0) + 1);
  const keys = [...counts]
    .filter((x) => x[1] > 1)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map((x) => x[0]);
  for (let i = 0; i < 5; i++) G[i] = keys[i] || "";
  G[5] = T("其他", "Other");
  for (let n of N) {
    let idx = keys.indexOf(prefix(n));
    n.g = idx < 0 ? 5 : idx;
  }
}
const incoming = new Array(N.length).fill(0);
for (const [, b] of E) incoming[b]++;
N.forEach((n, i) => {
  n.i = i;
  n.count = incoming[i];
});
const clusters = [
  [0.464, 0.45, 0.184, 0.245],
  [0.185, 0.315, 0.119, 0.15],
  [0.275, 0.768, 0.102, 0.125],
  [0.797, 0.346, 0.126, 0.167],
  [0.685, 0.737, 0.166, 0.173],
  [0.5, 0.5, 0.458, 0.447],
];
if (demo) clusters[5] = [0.53, 0.124, 0.105, 0.095];
const by = (g) => N.filter((n) => n.g === g).sort((a, b) => b.count - a.count);
clusters.forEach(([x, y, rx, ry], g) =>
  by(g).forEach((n, k) => {
    let a = k * 2.399 + g * 0.71,
      r = Math.sqrt(k / by(g).length);
    if (g === 5 && !demo) {
      let total = by(g).length;
      if (total > 16) {
        rx = 0.43;
        ry = 0.43;
        r = Math.sqrt((k + 0.2) / total);
      } else {
        a = (k * 6.283) / total + 0.16;
        r = 1;
      }
    }

    n.x = x + Math.cos(a) * r * rx;
    n.y = y + Math.sin(a) * r * ry;
    n.lead = k === 0 && (demo || g !== 5);
  }),
);
for (let k = 0; k < (N.length > 240 ? 2 : 14); k++)
  for (let a of N)
    for (let b of N)
      if (a.i < b.i) {
        let u = (a.x - b.x) * 1.45,
          v = a.y - b.y,
          r = Math.hypot(u, v),
          gap =
            (a.lead || b.lead ? 0.086 : 0.055) *
            Math.min(1, Math.sqrt(80 / N.length));
        if (r < gap && r) {
          let push = ((gap - r) / r) * 0.5;
          a.x += (u * push) / 1.45;
          b.x -= (u * push) / 1.45;
          a.y += v * push;
          b.y -= v * push;
        }
      }
for (const n of N) {
  n.x = Math.max(0.015, Math.min(0.985, n.x));
  n.y = Math.max(0.02, Math.min(0.98, n.y));
}
for (let i = 0; i < 1600; i++)
  stars.push([rand(), rand(), rand() ** 4, rand()]);
let sourceFilter = "",
  hide = false;
const visible = (n) =>
  (!hide || linked.has(n.i)) &&
  (!sourceFilter ||
    n.s.startsWith(sourceFilter + "/") ||
    n.s === sourceFilter) &&
  (group < 0 || n.g === group) &&
  n.n.toLowerCase().includes(q.value.trim().toLowerCase());
const linked = new Set(E.flatMap((e) => e.slice(0, 2)));
const links = () =>
  E.filter(([a, b, t]) => t >= marked && visible(N[a]) && visible(N[b]));
function size() {
  w = cv.clientWidth;
  h = cv.clientHeight;
  let d = Math.min(devicePixelRatio, 2);
  cv.width = w * d;
  cv.height = h * d;
  ctx.setTransform(d, 0, 0, d, 0, 0);
  draw();
}
function glow(x, y, r, c) {
  let g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, c);
  g.addColorStop(1, c.slice(0, 7) + "00");
  ctx.fillStyle = g;
  ctx.fillRect(x - r, y - r, 2 * r, 2 * r);
}
function circle(x, y, r, c, line = 0) {
  let t = ctx;
  t.beginPath();
  t.arc(x, y, r, 0, Math.PI * 2);
  if (line) {
    t.strokeStyle = c;
    t.lineWidth = line;
    t.stroke();
  } else {
    t.fillStyle = c;
    t.fill();
  }
}
function draw() {
  if (w <= 42 || h <= 124) return;
  let t = ctx,
    focus = hover >= 0 ? hover : sel,
    L = links(),
    neighbors = new Set([focus]),
    H = h - 124,
    W = w - 42;
  t.fillStyle = "#080a14";
  t.fillRect(0, 0, w, h);
  for (let [a, b] of L)
    if (a === focus || b === focus) {
      neighbors.add(a);
      neighbors.add(b);
    }
  for (let n of N) {
    n.X = w / 2 + (n.x - 0.5) * W * z + dx;
    n.Y = h / 2 + 10 + (n.y - 0.5) * H * z + dy;
    n.r =
      (3 + Math.sqrt(n.count) * 1.6 + (n.lead ? 3 : 0)) *
      Math.min(1.4, Math.sqrt(z)) *
      Math.min(1, w / 740 + 0.19);
  }
  for (let [g] of G.entries()) {
    if (g === 5 && !demo) continue;
    let n = by(g)[0];
    if (!n || !visible(n)) continue;
    glow(n.X, n.Y, Math.min(W, H) * 0.44, C[g] + "24");
  }
  for (let [x, y, a, b] of stars)
    circle(
      w * x,
      h * y,
      0.25 + a * 0.75,
      "rgba(197,208,255," + (0.13 + b * 0.48) + ")",
    );
  t.save();
  t.translate(w * 0.49, h * 0.51);
  t.rotate(-0.27);
  for (let i of [0.22, 0.33, 0.45, 0.58]) {
    t.beginPath();
    t.ellipse(0, 0, w * i, h * i * 0.67, 0, 0, 7);
    t.lineWidth = 0.7;
    t.strokeStyle = "#b1bfff1c";
    t.stroke();
  }
  t.restore();
  for (let [a, b, m] of L) {
    let A = N[a],
      B = N[b],
      hi = a === focus || b === focus;
    t.globalAlpha = focus >= 0 ? (hi ? 0.96 : 0.075) : m ? 0.62 : 0.39;
    t.strokeStyle = C[A.g];
    t.lineWidth = hi ? 1.8 : m ? 1.1 : 0.95;
    t.setLineDash(m ? [] : [4, 4]);
    t.beginPath();
    t.moveTo(A.X, A.Y);
    const bend = hi ? 0 : 0.047;
    t.quadraticCurveTo(
      (A.X + B.X) / 2 + (A.Y - B.Y) * bend,
      (A.Y + B.Y) / 2 + (B.X - A.X) * bend,
      B.X,
      B.Y,
    );
    t.stroke();
    if (hi) {
      let ang = Math.atan2(B.Y - A.Y, B.X - A.X),
        r = B.r + 4;
      t.save();
      t.translate(B.X - Math.cos(ang) * r, B.Y - Math.sin(ang) * r);
      t.rotate(ang);
      t.fillStyle = C[A.g];
      t.beginPath();
      t.moveTo(0, 0);
      t.lineTo(-7, 3);
      t.lineTo(-7, -3);
      t.fill();
      t.restore();
    }
  }
  t.setLineDash([]);
  let taken = [];
  for (let n of N.filter(visible)) {
    let { X: x, Y: y, r, g, i } = n,
      c = C[g];
    t.globalAlpha = focus < 0 || neighbors.has(i) ? 1 : 0.22;
    if (n.lead) {
      glow(x, y, r * 6, c + "50");
      circle(x, y, r + 10, c + "42", 1);
    }
    glow(x, y, r * 3, c + "78");
    circle(x, y, r, c);
    glow(x - r * 0.25, y - r * 0.32, r * 1.12, "#ffffffbb");
    circle(x, y, r, c + "aa", 1);
    if (n.lead || i === focus) circle(x, y, r + 5, c + "90", 1);
    if (i === focus) circle(x, y, r + 9, "#ffffffbb", 1);
  }
  t.globalAlpha = 1;
  for (let n of N.filter(visible).sort(
    (a, b) =>
      (b.i === focus) - (a.i === focus) || b.lead - a.lead || b.count - a.count,
  )) {
    if (focus >= 0 && !neighbors.has(n.i)) continue;
    if (
      !n.lead &&
      n.i !== focus &&
      focus < 0 &&
      !q.value &&
      group < 0 &&
      z < 1.3 &&
      (n.count < 5 || w < 680)
    )
      continue;
    let a = n.lead || n.i === focus;
    t.font = (a ? "600 13" : "12") + "px Segoe UI, sans-serif";
    let l = t.measureText(n.n).width + 12,
      x = Math.min(w - l - 4, Math.max(4, n.X - l / 2)),
      y = n.Y + n.r + 8;
    if (
      !a &&
      N.some(
        (b) =>
          visible(b) &&
          b.X > x - b.r &&
          b.X < x + l + b.r &&
          b.Y > y - b.r &&
          b.Y < y + 21 + b.r,
      )
    )
      continue;
    if (
      y > h - 62 ||
      y < 66 ||
      taken.some(([u, v, d]) => x < u + d && u < x + l && Math.abs(y - v) < 24)
    )
      continue;
    taken.push([x, y, l]);
    t.fillStyle = "#090b16ee";
    t.beginPath();
    t.roundRect(x, y, l, 21, 5);
    t.fill();
    if (a) {
      t.strokeStyle = C[n.g] + "77";
      t.lineWidth = 1;
      t.stroke();
    }
    t.fillStyle = a ? "#f2f3ff" : "#b7bdd4";
    t.fillText(n.n, x + 6, y + 15);
  }
  $("scale").textContent = Math.round(z * 100) + "%";
  $("sub").textContent =
    N.filter(visible).length +
    T(" 个技能   ·   ", " skills · ") +
    L.length +
    T(" 条关系", " links");
}
const original = N.map((n) => [n.x, n.y]);
function fit() {
  N.forEach((n, i) => {
    [n.x, n.y] = original[i];
  });
  z = 1;
  dx = dy = 0;
  draw();
}
function zoom(f, x = w / 2, y = h / 2) {
  let v = Math.max(0.5, Math.min(5, z * f));
  dx = ((dx + w / 2 - x) * v) / z + x - w / 2;
  dy = ((dy + h / 2 + 10 - y) * v) / z + y - h / 2 - 10;
  z = v;
  draw();
}
function full() {
  stage.classList.toggle("full");
  $("expand").innerHTML = icon(
    stage.classList.contains("full") ? "x" : "expand",
  );
  size();
}
function mode(m) {
  marked = m;
  [...$("modes").children].forEach((b, i) => b.classList.toggle("on", i === m));
  render();
}
function resetAll() {
  q.value = "";
  sourceFilter = "";
  hide = false;
  group = sel = hover = -1;
  mode(0);
  fit();
}
function setGroup(g) {
  pop.close();
  sel = -1;
  group = g;
  fit();
  render();
}
function item(n, end = "") {
  return (
    '<button class="item" onclick="pick(' +
    n.i +
    ')">' +
    dot(n.g) +
    "<span>" +
    esc(n.n) +
    "</span>" +
    end +
    "</button>"
  );
}
function render() {
  $("filter").innerHTML =
    (group < 0 ? T("全部分组", "Filters") : esc(G[group])) + icon("down");
  let L = links(),
    V = N.filter(visible),
    M = L.filter((e) => e[2]).length;
  draw();
  if (sel >= 0) {
    return details(sel);
  }
  let counts = G.map((_, g) => V.filter((n) => n.g === g).length),
    rank = V.map((n) => [n, L.filter((e) => e[1] === n.i).length])
      .filter((x) => x[1])
      .sort((a, b) => b[1] - a[1]);
  side.innerHTML =
    '<section><div class="between"><h2>' +
    T("分析摘要", "Overview") +
    '</h2><small class="row"><i class="dot"></i>' +
    (demo ? "Demo" : T("本地扫描", "Local")) +
    '</small></div><div class="stats">' +
    [
      [V.length, T("技能总数", "Skills")],
      [L.length, T("关联总数", "Links")],
      [M, T("带标记引用", "Marked")],
    ]
      .map(([a, b]) => "<div><b>" + a + "</b><p>" + b + "</p></div>")
      .join("") +
    "</div><p>" +
    T("正文估算", "Estimated size") +
    " ≈ " +
    V.reduce((a, n) => a + n.tokens, 0).toLocaleString() +
    ' tokens</p></section><section><div class="between"><h3>' +
    T("技能分布", "Distribution") +
    "</h3><small>" +
    (group < 0
      ? T("按功能分组", "By group")
      : '<button onclick="setGroup(-1)">' + T("重置", "Reset") + "</button>") +
    '</small></div><div class="bar">' +
    counts
      .map((c, i) =>
        c ? '<div style="flex:' + c + ";background:" + C[i] + '"></div>' : "",
      )
      .join("") +
    "</div>" +
    G.map((s, i) =>
      !s
        ? ""
        : '<button class="item ' +
          (group === i ? "on" : "") +
          '" onclick="setGroup(' +
          (group === i ? -1 : i) +
          ')">' +
          dot(i) +
          "<span>" +
          esc(s) +
          "</span><em>" +
          (V.length ? Math.round((counts[i] * 100) / V.length) : 0) +
          "%</em><b>" +
          counts[i] +
          "</b></button>",
    ).join("") +
    '</section><section><div class="between"><h3>' +
    T("被提及最多", "Most referenced") +
    "</h3><small>" +
    T("来源技能数", "Referrers") +
    '</small></div><div class="rank">' +
    (rank
      .slice(0, 5)
      .map(([n, c]) => item(n, '<b class="number">' + c + "</b>"))
      .join("") || "<p>" + T("当前范围无提及记录", "No references") + "</p>") +
    "</div></section><footer>" +
    icon("pulse") +
    " " +
    T("扫描日期", "Scanned") +
    " " +
    date +
    '<button class="link" style="margin-left:auto" onclick="diag()">' +
    T("查看诊断", "Diagnostics") +
    " · " +
    F.length +
    " ↗</button></footer>";
}
function pick(i) {
  pop.close();
  if (!visible(N[i])) {
    q.value = "";
    sourceFilter = "";
    hide = false;
    group = -1;
  }
  sel = i;
  hover = -1;
  $("tip").hidden = true;
  if (
    Math.abs(N[i].X - w / 2) > w / 2 - 20 ||
    Math.abs(N[i].Y - h / 2) > h / 2 - 60
  )
    fit();
  render();
  if (stage.classList.contains("full")) full();
  if (innerWidth <= 850) side.scrollIntoView({ behavior: "smooth" });
}
function modal(title, html) {
  pop.innerHTML =
    '<section><div class="between"><h2>' +
    title +
    '</h2><button onclick="pop.close()" aria-label="' +
    T("关闭", "Close") +
    '">' +
    icon("x") +
    "</button></div></section><section>" +
    html +
    "</section>";
  pop.showModal();
  pop.scrollTop = 0;
}
pop.onclick = (e) => {
  if (e.target === pop) pop.close();
};
function catalog() {
  modal(
    T("技能清单", "Inventory") + " · " + N.length,
    "<label>" +
      icon("search") +
      '<input placeholder="' +
      T("按名称筛选", "Filter by name") +
      '" id="find"></label><br><div id="list"></div>',
  );
  let f = $("find");
  f.oninput = () =>
    ($("list").innerHTML =
      N.filter((n) => n.n.toLowerCase().includes(f.value.toLowerCase()))
        .map((n) =>
          item(n, "<small>" + esc(n.s) + " / " + esc(G[n.g]) + "</small>"),
        )
        .join("") || T("没有匹配项", "No results"));
  f.oninput();
  f.focus();
}
function report() {
  modal(
    T("星图报告", "Galaxy report"),
    '<canvas id="poster" width="1200" height="1200"></canvas><p>' +
      T(
        "报告基于全库快照，仅导出分组统计和匿名星图，不含技能名、路径或正文。",
        "Full library. Names, paths and source text are excluded.",
      ) +
      '</p><br><button class="primary" onclick="save()">' +
      icon("save") +
      " " +
      T("保存 PNG", "Save PNG") +
      "</button>",
  );
  let t = $("poster").getContext("2d");
  t.fillStyle = "#090b16";
  t.fillRect(0, 0, 1200, 1200);
  for (let [x, y, r] of stars) {
    t.fillStyle = "#ffffff50";
    t.fillRect(x * 1200, y * 1200, 1 + 2 * r, 1 + 2 * r);
  }
  t.textAlign = "center";
  function txt(s, y, f, c = "#fff") {
    t.font = f + "px Segoe UI,Microsoft YaHei";
    t.fillStyle = c;
    t.fillText(s, 600, y);
  }
  txt("S K I L L L E N S     /     " + date, 85, 23, "#b09bef");
  txt(T("我的技能星图", "My skill galaxy"), 182, 66);
  for (let [a, b] of E) {
    t.beginPath();
    t.moveTo(40 + N[a].x * 1120, 200 + N[a].y * 720);
    t.lineTo(40 + N[b].x * 1120, 200 + N[b].y * 720);
    t.strokeStyle = C[N[a].g] + "88";
    t.stroke();
  }
  for (let n of N) {
    t.beginPath();
    t.arc(40 + n.x * 1120, 200 + n.y * 720, 6 + n.count * 0.8, 0, 7);
    t.shadowColor = t.fillStyle = C[n.g];
    t.shadowBlur = 25;
    t.fill();
  }
  t.shadowBlur = 0;
  txt(
    N.length +
      T(" 个技能     /     ", " skills     /     ") +
      E.length +
      T(" 条关系     /     ", " links     /     ") +
      new Set(N.map((n) => n.g)).size +
      T(" 个分组", " groups"),
    1000,
    39,
  );
  txt(
    G.map((s, g) =>
      by(g).length ? T("组 ", "Group ") + (g + 1) + " · " + by(g).length : "",
    )
      .filter(Boolean)
      .join("     "),
    1100,
    21,
    "#c9ccde",
  );
}
function save() {
  let a = document.createElement("a");
  a.download = "SkillLens-" + date + ".png";
  a.href = $("poster").toDataURL();
  a.click();
}
const hit = (e) =>
  N.filter(visible).find(
    (n) => Math.hypot(n.X - e.offsetX, n.Y - e.offsetY) < n.r + 7,
  )?.i ?? -1;
cv.onwheel = (e) => {
  e.preventDefault();
  zoom(e.deltaY > 0 ? 0.9 : 1.11, e.offsetX, e.offsetY);
};
cv.onpointerdown = (e) => {
  cv.setPointerCapture(e.pointerId);
  drag = { i: hit(e), x: e.offsetX, y: e.offsetY, m: false };
  $("tip").hidden = true;
};
cv.onpointermove = (e) => {
  let x = e.offsetX,
    y = e.offsetY;
  if (drag) {
    let a = x - drag.x,
      b = y - drag.y;
    if (!drag.m && Math.hypot(a, b) < 3) return;
    drag.m = true;
    if (drag.i < 0) {
      dx += a;
      dy += b;
    } else {
      N[drag.i].x += a / (w - 42) / z;
      N[drag.i].y += b / (h - 124) / z;
    }
    drag.x = x;
    drag.y = y;
    draw();
    return;
  }
  let i = hit(e),
    tip = $("tip");
  cv.style.cursor = i < 0 ? "grab" : "pointer";
  tip.hidden = i < 0;
  if (i >= 0) {
    tip.textContent = N[i].n + " · " + G[N[i].g];
    tip.style.left =
      Math.max(0, Math.min(w - tip.offsetWidth - 8, x + 15)) + "px";
    tip.style.top = Math.max(0, y - 49) + "px";
  }
  if (i !== hover) {
    hover = i;
    draw();
  }
};
cv.onpointerup = () => {
  if (drag && !drag.m) {
    if (drag.i >= 0) pick(drag.i);
    else {
      sel = -1;
      render();
    }
  }
  drag = null;
};
cv.onpointercancel = () => (drag = null);
cv.onpointerleave = () => {
  hover = -1;
  $("tip").hidden = true;
  draw();
};
q.oninput = () => {
  sel = -1;
  fit();
  render();
  if (!N.some(visible))
    $("sub").textContent = T(
      "未找到匹配技能，请调整关键词或分组",
      "No results. Try another filter.",
    );
};
document.onkeydown = (e) => {
  if (pop.open) return;
  if (e.key === "Escape") {
    if (stage.classList.contains("full")) full();
    else resetAll();
  }
  if (e.key === "/" && document.activeElement !== q) {
    e.preventDefault();
    q.focus();
  }
  if (e.key === "Enter" && document.activeElement === q && N.some(visible))
    pick(N.find(visible).i);
};

const rules = [
  [
    "SKILL.md 内容重复",
    "Identical SKILL.md",
    "核对附属资源后再判断是否重复。",
    "Compare resources before consolidating.",
  ],
  [
    "同名异文",
    "Name collision",
    "检查来源与作用域。",
    "Compare origins and scopes.",
  ],
  [
    "本地链接未找到",
    "Missing local link",
    "检查文件路径和大小写。",
    "Check spelling and case.",
  ],
  [
    "YAML 解析失败",
    "Invalid YAML",
    "检查头部格式、缩进与引号。",
    "Review indentation and quotes.",
  ],
  [
    "缺少元数据",
    "Missing metadata",
    "补全名称与描述。",
    "Provide name and description.",
  ],
  [
    "未解析的技能标记",
    "Unknown skill marker",
    "可能位于未扫描的目录。",
    "Check additional roots.",
  ],
  [
    "标记引用成环",
    "Reference cycle",
    "引用成环不一定是调用循环。",
    "A reference cycle need not run recursively.",
  ],
  [
    "长文档",
    "Long document",
    "可考虑拆分参考材料。",
    "Consider separate references.",
  ],
  [
    "描述相似",
    "Similar descriptions",
    "核对两者的触发范围。",
    "Review trigger overlap.",
  ],
  ["无效符号链接", "Broken symlink", "核对链接目标。", "Check link targets."],
];
function diag() {
  modal(
    T("全库诊断", "Diagnostics") + " · " + F.length,
    "<p>" +
      T(
        "静态检查结果，点击条目查看证据。",
        "Static findings. Select a row for evidence.",
      ) +
      '</p><br><select id="rule"><option value="">' +
      T("全部规则", "All rules") +
      "</option>" +
      rules
        .map(
          ([a, b], k) =>
            '<option value="' + (k + 1) + '">' + T(a, b) + "</option>",
        )
        .join("") +
      '</select><div id="findings"></div><p>' +
      T("跳过的目录或文件", "Skipped") +
      " · " +
      skipped.length +
      " " +
      esc(skipped.join(", ")) +
      "</p>",
  );
  let select = $("rule");
  select.onchange = () =>
    ($("findings").innerHTML =
      F.map(([i, c, msg, l, j]) => {
        let k = Number(c.slice(2)),
          [a, b, x, y] = rules[k - 1];
        if (select.value && +select.value !== k) return "";
        return (
          '<button class="evidence" onclick="' +
          (i < 0 ? "pop.close()" : "source(" + i + "," + l + "," + j + ")") +
          '"><b class="warn">' +
          c +
          " · " +
          T(a, b) +
          "</b>　" +
          esc(N[i]?.n || "") +
          "<code>" +
          esc(msg) +
          (l ? " · L" + l : "") +
          "</code><small>" +
          T(x, y) +
          "</small></button>"
        );
      }).join("") ||
      "<p>" + T("没有匹配的提示", "No matching findings") + "</p>");
  select.onchange();
}
function source(i, line = 0, j = -1) {
  let n = N[i],
    lines = n.src.split(/\r?\n/);
  let html = '<p class="path">' + esc(n.s) + "/SKILL.md</p>";
  if (j >= 0)
    html +=
      '<button class="link" onclick="source(' +
      j +
      ",0," +
      i +
      ')">' +
      T("切换对比", "Compare with") +
      " · " +
      esc(N[j].s) +
      "</button>";
  modal(
    esc(n.n),
    html +
      "<pre>" +
      lines
        .map((s, k) => {
          let val = k + 1 + "  " + esc(s);
          return k + 1 === line ? "<mark>" + val + "</mark>" : val;
        })
        .join("\n") +
      '</pre><button class="link" onclick="pick(' +
      i +
      ')">' +
      T("打开详情", "Details") +
      " ↗</button>",
  );
  pop.querySelector("mark")?.scrollIntoView({ block: "center" });
}
function details(i) {
  const n = N[i],
    edges = E.filter(([a, b, t]) => (a === i || b === i) && t >= marked);
  side.innerHTML =
    '<section><div class="between"><h2>' +
    T("技能详情", "Skill details") +
    '</h2><button onclick="sel=-1;render()">' +
    T("摘要", "Overview") +
    icon("x") +
    '</button></div><h2 class="path" style="margin-top:18px">' +
    esc(n.n) +
    '</h2><p class="path">' +
    esc([n.s, ...n.aliases].join(" · ")) +
    '</p><div class="desc">' +
    esc(n.d) +
    "</div><small>" +
    n.l.toLocaleString() +
    T(" 字符 · 全文 / 元数据", " chars · text / metadata") +
    " ≈ " +
    n.tokens +
    " / " +
    n.metaTokens +
    " tokens</small><p>" +
    T(
      "按字符估算，不代表实际调用消耗。",
      "Character estimate, not runtime usage.",
    ) +
    '</p><button class="link" onclick="source(' +
    i +
    ')">SKILL.md ↗</button></section><section><h3>' +
    T("全库关联", "Library links") +
    " · " +
    edges.length +
    "</h3>" +
    edges
      .map(([a, b, m, l]) => {
        let j = a === i ? b : a;
        return (
          item(
            N[j],
            "<small>" +
              (a === i ? "↗" : "↙") +
              " " +
              T(m ? "带标记" : "文本", m ? "Marked" : "Mention") +
              "</small>",
          ) +
          '<button class="evidence" onclick="source(' +
          a +
          "," +
          l +
          ')"><small>' +
          esc(N[a].n) +
          " · L" +
          l +
          "</small><code>" +
          esc(N[a].src.split(/\r?\n/)[l - 1]?.slice(0, 130) || "") +
          "</code></button>"
        );
      })
      .join("") +
    "</section>";
  side.scrollTop = 0;
}
function filters() {
  const roots = [
    ...new Set(
      N.map((n) =>
        n.s
          .split("/")
          .slice(
            0,
            n.s.startsWith("user/") || n.s.startsWith("project/") ? 2 : 1,
          )
          .join("/"),
      ),
    ),
  ];
  modal(
    T("筛选星图", "Graph filters"),
    '<select id="root"><option value="">' +
      T("全部来源", "All sources") +
      "</option>" +
      roots
        .map((r, i) => '<option value="' + i + '">' + esc(r) + "</option>")
        .join("") +
      '</select><br><br><label><input id="isolated" style="width:auto" type="checkbox" ' +
      (hide ? "checked" : "") +
      ">" +
      T("隐藏全库中无关联的节点", "Hide isolated skills") +
      "</label><br>" +
      [T("全部分组", "All groups"), ...G]
        .map((s, i) =>
          !s
            ? ""
            : '<button class="item" onclick="setGroup(' +
              (i - 1) +
              ')">' +
              (i ? dot(i - 1) : "") +
              "<span>" +
              esc(s) +
              "</span>" +
              (i - 1 === group ? "✓" : "") +
              "</button>",
        )
        .join("") +
      '<button class="primary" onclick="pop.close()">' +
      T("完成", "Done") +
      '</button><button onclick="pop.close();resetAll()">' +
      T("重置", "Reset") +
      "</button>",
  );
  let r = $("root");
  r.value = sourceFilter ? String(roots.indexOf(sourceFilter)) : "";
  r.onchange = () => {
    sourceFilter = roots[r.value] || "";
    sel = -1;
    render();
  };
  $("isolated").onchange = (e) => {
    hide = e.target.checked;
    sel = -1;
    render();
  };
}
function exportGraph() {
  modal(
    T("导出图谱", "Export graph"),
    "<p>" +
      T(
        "当前视图可能包含技能名。匿名分享请使用「生成报告」。",
        "View may include names. Use Report for anonymous sharing.",
      ) +
      '</p><br><button class="primary" onclick="downloadGraph(false)">PNG</button> <button class="box" onclick="downloadGraph(true)">SVG</button>',
  );
}
function downloadGraph(vector) {
  let a = document.createElement("a");
  a.download = "SkillLens." + (vector ? "svg" : "png");
  if (!vector) a.href = cv.toDataURL();
  else {
    const nodes = N.filter(visible);
    const svg =
      '<svg xmlns="http://www.w3.org/2000/svg" width="' +
      w +
      '" height="' +
      h +
      '"><rect width="100%" height="100%" fill="#080a14"/>' +
      links()
        .map(
          ([i, j, m]) =>
            '<line x1="' +
            N[i].X +
            '" y1="' +
            N[i].Y +
            '" x2="' +
            N[j].X +
            '" y2="' +
            N[j].Y +
            '" stroke="' +
            C[N[i].g] +
            '" stroke-dasharray="' +
            (m ? "none" : "4 4") +
            '"/>',
        )
        .join("") +
      nodes
        .map(
          (n) =>
            '<circle cx="' +
            n.X +
            '" cy="' +
            n.Y +
            '" r="' +
            n.r +
            '" fill="' +
            C[n.g] +
            '"/><text x="' +
            n.X +
            '" y="' +
            (n.Y + 20) +
            '" text-anchor="middle" font-size="11" fill="white">' +
            esc(n.n) +
            "</text>",
        )
        .join("") +
      "</svg>";
    a.href = URL.createObjectURL(new Blob([svg], { type: "image/svg+xml" }));
  }
  a.click();
  if (vector) setTimeout(() => URL.revokeObjectURL(a.href), 3000);
}
if (en) {
  document.documentElement.lang = "en";
  document.title = "SkillLens · Galaxy";
  const dict = {
    技能星图: "Galaxy",
    技能清单: "Inventory",
    诊断: "Diagnostics",
    生成报告: "Report",
    "搜索技能…": "Search…",
    搜索技能: "Search",
    全部关系: "All links",
    仅带标记: "Marked",
    带标记引用: "Marked",
    文本提及: "Mentions",
    缩小: "Zoom out",
    放大: "Zoom in",
    还原视图: "Fit",
    切换全屏: "Full screen",
    导出图谱: "Export",
    重新扫描: "Rescan",
    EN: "中文",
  };
  for (let el of document.querySelectorAll("header *, article *")) {
    for (let n of el.childNodes)
      if (n.nodeType === 3 && Object.hasOwn(dict, n.data.trim()))
        n.data = dict[n.data.trim()];
    for (let a of ["title", "aria-label", "placeholder"])
      if (el.hasAttribute(a))
        el.setAttribute(a, dict[el.getAttribute(a)] || el.getAttribute(a));
  }
}
if (!N.length)
  $("sub").after(
    Object.assign(document.createElement("p"), {
      textContent: T(
        "未发现技能，请指定 --path 或使用 --demo",
        "No skills. Try --path or --demo",
      ),
    }),
  );
cv.ondblclick = (e) => {
  let i = hit(e);
  if (i >= 0) {
    z = 1.9;
    dx = -(N[i].x - 0.5) * (w - 42) * z;
    dy = -(N[i].y - 0.5) * (h - 124) * z;
    draw();
  }
};
document.body.removeAttribute("inert");
new ResizeObserver(size).observe(cv);
size();
render();
