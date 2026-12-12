// A small orthographic 3D model. The same projected points drive drawing and hit testing.
const TAU = Math.PI * 2;
export const ports = [
  { angle: 0, latitude: 0.89, color: "#ffc382" },
  { angle: -1.08, latitude: 0.14, color: "#99f9ce" },
  { angle: 1.08, latitude: 0.22, color: "#e2c6ff" },
];

function unit(longitude, latitude, radius = 1) {
  const ring = Math.cos(latitude) * radius;
  return [Math.sin(longitude) * ring, Math.sin(latitude) * radius, Math.cos(longitude) * ring];
}

function ground(longitude, latitude) {
  const [x, y, z] = unit(longitude, latitude);
  const noise = Math.sin(x * 5 + y + z * 4) * 0.40 + Math.sin(y * 9 - z * 3 + x) * 0.28
    + Math.cos(x * 7 - y * 5) * 0.24 + Math.sin(x * 16 + y * 9 + z * 6) * 0.14;
  const distance = Math.min(...ports.map(port => {
    const [a, b, c] = unit(port.angle, port.latitude);
    return Math.hypot(x - a, y - b, z - c);
  }));
  const level = Math.max(noise, 0.72 - distance * 1.9);
  return { distance, level, height: 1 + Math.max(0, level) * 0.095 };
}

function buildPlanet() {
  const triangles = [];
  const objects = [];
  let seed = 319;
  function random() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  }
  const columns = 42, rows = 24;
  const surface = [];
  for (let row = 0; row <= rows; row++) {
    const ring = [];
    for (let col = 0; col < columns; col++) {
      const longitude = (col + (row % 2) * 0.5 + random() * 0.28) * TAU / columns;
      const latitude = (row === 0 || row === rows ? row : row + random() * 0.3) * Math.PI / rows - Math.PI / 2;
      const { height, level } = ground(longitude, latitude);
      ring.push({ point: unit(longitude, latitude, height), level });
    }
    surface.push(ring);
  }

  function face(a, b, c) {
    const level = (a.level + b.level + c.level) / 3;
    const colors = level < -0.32 ? [32, 105, 138] : level < -0.025 ? [41, 146, 159] :
      level < 0.105 ? [227, 184, 125] : level < 0.47 ? [116, 171, 115] : [72, 141, 104];
    triangles.push({ points: [a.point, b.point, c.point], colors, shade: 0.87 + random() * 0.19 });
  }
  for (let row = 0; row < rows; row++) {
    for (let i = 0; i < columns; i++) {
      const j = (i + 1) % columns;
      const a = surface[row][i], b = surface[row][j];
      const c = surface[row + 1][i], d = surface[row + 1][j];
      if (row % 2) { face(a, b, d); face(a, d, c); }
      else { face(a, b, c); face(b, d, c); }
    }
  }
  for (let i = 0; i < 650; i++) {
    const longitude = random() * TAU, latitude = Math.asin(random() * 2 - 1);
    const { distance, level, height } = ground(longitude, latitude);
    if (distance < 0.31 || level < 0.16) continue;
    const kind = random() > 0.25 ? "tree" : "rock";
    objects.push({ kind, at: unit(longitude, latitude, height), size: 0.045 + random() * 0.095, variation: random() });
  }
  const stars = Array.from({ length: 120 }, () => [random(), random(), random()]);
  return { triangles, objects, stars };
}

const planet = buildPlanet();
function paintPolygon(ctx, points, color, seam = false) {
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i++) ctx.lineTo(points[i][0], points[i][1]);
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
  if (seam) {
    ctx.lineWidth = 0.95;
    ctx.strokeStyle = color;
    ctx.stroke();
  }
}

function ellipse(ctx, x, y, rx, ry, color) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, TAU);
  ctx.fillStyle = color;
  ctx.fill();
}

function pine(ctx, variation) {
  ctx.fillStyle = "#503f36";
  ctx.fillRect(-0.07, -0.62, 0.14, 0.62);
  for (const y of [-0.22, -0.5]) {
    paintPolygon(ctx, [[-0.34,y],[0,y-0.62],[0.08,y+0.08]], variation > 0.4 ? "#234c43" : "#31594c");
    paintPolygon(ctx, [[0,y-0.62],[0.32,y],[0.08,y+0.08]], variation > 0.4 ? "#508d60" : "#86af73");
    paintPolygon(ctx, [[-0.34,y],[0.08,y+0.08],[0.32,y]], "#1c4238");
  }
}

// The three ports are made from different silhouettes, so they work at phone size.
function drawPort(ctx, index, active) {
  ellipse(ctx, 2, 7, 29, 11, "#10253480");
  ellipse(ctx, 0, 2, 26, 10, "#424054");
  ellipse(ctx, 0, -2, 26, 10, "#e3c99c");
  ellipse(ctx, 0, -2, 22, 8, "#524d5b");
  if (index === 0) {
    paintPolygon(ctx,[[-16,-19],[-11,-32],[-5,-42],[3,-46],[12,-37],[18,-19],[15,-10],[7,-4],[-8,-5],[-15,-10]],"#ffdfae");
    paintPolygon(ctx,[[3,-46],[12,-37],[18,-19],[15,-10],[7,-4],[-3,-6],[7,-22]],"#f68860");
    paintPolygon(ctx,[[-16,-20],[-6,-16],[1,-21],[9,-16],[18,-22],[17,-15],[9,-10],[1,-15],[-6,-10],[-15,-14]],"#a14456");
    paintPolygon(ctx,[[-8,-32],[-3,-38],[-1,-33],[-5,-28]],"#fff8d6");
  } else if (index === 1) {
    paintPolygon(ctx,[[-17,-41],[10,-41],[15,-25],[10,-6],[-16,-8],[-12,-24]],"#202137");
    paintPolygon(ctx,[[10,-41],[19,-36],[22,-25],[18,-2],[10,-6],[15,-25]],"#545880");
    paintPolygon(ctx,[[-17,-41],[-8,-46],[19,-36],[10,-39]],"#b3bbfc");
    ctx.fillStyle="#8cfbd7";ctx.fillRect(-15,-39,23,5);
    ctx.fillStyle="#669eac";ctx.fillRect(-11,-30,19,12);
    ctx.fillStyle="#0e2535";ctx.fillRect(-9,-29,15,9);
    ctx.fillStyle="#abf3d2";ctx.fillRect(-5,-26,5,3);
    ctx.fillStyle="#ff8e70";ctx.fillRect(-13,-16,23,3);
  } else {
    paintPolygon(ctx,[[-17,-3],[-14,-23],[14,-21],[17,-3],[0,0]],"#e6d5ad");
    paintPolygon(ctx,[[1,0],[1,-21],[14,-21],[17,-3]],"#918199");
    ellipse(ctx,0,-22,16,6,"#373552");
    ctx.fillStyle="#f0c79d";ctx.fillRect(-2,-43,4,20);
    paintPolygon(ctx,[[-19,-43],[10,-31],[-4,-27]],"#6a627d");
    ctx.save();
    ctx.translate(-4,-39);ctx.rotate(0.5);
    ellipse(ctx,0,0,19,8,"#dfd3ff");ellipse(ctx,0,0,14,5,"#806bb3");
    ctx.fillStyle="#f3ddbd";ctx.fillRect(-1,-13,2,14);ellipse(ctx,0,-13,3,3,"#ff845f");ctx.restore();
  }
  const color = ports[index].color;
  ellipse(ctx, 0,-64, active ? 9 : 7, active ? 9 : 7, "#10141d");
  ellipse(ctx, 0,-64, active ? 6 : 4, active ? 6 : 4, color);
  if (active) {
    ctx.beginPath();ctx.arc(0,-64,13,0,TAU);ctx.strokeStyle = color;ctx.lineWidth = 1.5;ctx.stroke();
  }
}

function ship(ctx, x, y, size, tilt) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(tilt); ctx.scale(size, size);
  paintPolygon(ctx, [[-7,4],[0,20],[6,5]], "#ff8c5b");
  paintPolygon(ctx, [[-17,10],[0,-17],[17,10],[0,5]], "#f1e5cd");
  paintPolygon(ctx, [[0,-17],[17,10],[0,5]], "#ac9ab4");
  paintPolygon(ctx, [[0,-9],[5,2],[-5,2]], "#274a59");
  paintPolygon(ctx, [[0,-9],[1,0],[-5,2]], "#97eddb");
  ctx.restore();
}

export function renderWorld(canvas, yaw, selected, progress, flight) {
  const width = canvas.clientWidth, height = canvas.clientHeight;
  if (!width || !height) return [];
  const pixelRatio = Math.min(2, window.devicePixelRatio || 1);
  const w = Math.round(width * pixelRatio), h = Math.round(height * pixelRatio);
  if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
  const ctx = canvas.getContext("2d");
  ctx.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
  ctx.clearRect(0, 0, width, height);
  const radius = Math.min(width * 0.35, height * 0.362) * (0.76 + progress * 0.24);
  const cx = width / 2, cy = height * 0.54;
  const pitch = 0.25, cosPitch = Math.cos(pitch), sinPitch = Math.sin(pitch);
  const cos = Math.cos(yaw), sin = Math.sin(yaw);
  function project([x,y,z]) {
    const front = z * cos - x * sin;
    return [cx + radius * (x * cos + z * sin), cy - radius * (y * cosPitch - front * sinPitch),
      y * sinPitch + front * cosPitch];
  }
  for (const [x, y, size] of planet.stars) {
    ellipse(ctx, x * width, y * height, 0.4 + size, 0.4 + size, size > 0.9 ? "#ffc899" : "#ccc8fb70");
  }
  const halo = ctx.createRadialGradient(cx, cy, radius * 0.67, cx, cy, radius * 1.45);
  halo.addColorStop(0, "#ee735356"); halo.addColorStop(0.55, "#be52352b"); halo.addColorStop(1, "#ff8e6400");
  ctx.fillStyle = halo;ctx.fillRect(0, 0, width, height);
  ctx.beginPath();
  ctx.ellipse(cx, cy, radius * 1.36, radius * 0.43, -0.32, 0, TAU);
  ctx.lineWidth = 1;ctx.strokeStyle = "#fa986269";ctx.stroke();

  const visible = [];
  for (const triangle of planet.triangles) {
    const points = triangle.points.map(project);
    const depth = (points[0][2] + points[1][2] + points[2][2]) / 3;
    if (depth < -0.12) continue;
    const dx = (points[0][0] - cx) / radius, dy = (points[0][1] - cy) / radius;
    const light = Math.max(0.36, 0.63 + 0.37 * depth - 0.24 * dx - 0.31 * dy) * triangle.shade;
    const rgb = triangle.colors.map(value => Math.min(255, Math.round(value * light)));
    visible.push({ depth, points, color: "rgb(" + rgb.join(",") + ")" });
  }
  visible.sort((a,b) => a.depth - b.depth);
  for (const triangle of visible) paintPolygon(ctx, triangle.points, triangle.color, true);

  const trees = planet.objects.map(item => ({ ...item, pos: project(item.at) }))
    .filter(item => item.pos[2] > -0.015).sort((a,b) => a.pos[1] - b.pos[1]);
  for (const {kind, pos, size, variation} of trees) {
    const [x, y] = pos;
    ctx.save();ctx.translate(x, y);
    const r = size * radius;
    ctx.scale(r, r);
    if (kind === "tree") {
      ellipse(ctx, 0.16, 0.04, 0.49, 0.16, "#112f355e");
      ctx.rotate(Math.atan2(x - cx, cy - y) * (1 - Math.min(1, pos[2] * 1.9)));
      pine(ctx, variation);
    } else {
      paintPolygon(ctx, [[-0.3,0],[-0.1,-0.33],[0.18,-0.24],[0.36,0.05],[0.01,0.15]], "#a3aa94");
      paintPolygon(ctx, [[0.18,-0.24],[0.36,0.05],[0.01,0.15]], "#526972");
    }
    ctx.restore();
  }
  const hitAreas = [];
  for (const [index, port] of ports.entries()) {
    const [x,y,z] = project(unit(port.angle, port.latitude, 1.058));
    if (z < -0.02) continue;
    const size = Math.max(0.52, Math.min(1.3, radius / 144)) * (index === selected ? 1.12 : 0.92);
    ctx.save();ctx.translate(x,y);ctx.scale(size,size);
    drawPort(ctx, index, index === selected);
    ctx.restore();
    hitAreas.push({ index, x, y: y - 31 * size, r: Math.max(25, 38 * size) });
  }
  const active = hitAreas.find(point => point.index === selected);
  if (active) {
    const lift = Math.sin(flight * Math.PI);
    const x = active.x + radius * (0.26 + lift * 0.39);
    const y = active.y + radius * (0.23 - lift * 0.33);
    ship(ctx, x, y, Math.max(0.57, radius / 170), -0.64 - lift * 0.45);
  }
  return hitAreas;
}