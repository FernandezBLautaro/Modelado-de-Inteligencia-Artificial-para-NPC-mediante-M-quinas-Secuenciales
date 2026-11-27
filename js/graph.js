/* Grafo SVG del autómata */
const pos = { [P]: [70, 60], [A]: [290, 60], [C]: [70, 220], [T]: [290, 220], [H]: [180, 370] };
const R = 32;
const NS = 'http://www.w3.org/2000/svg';
const curve = { [P + '>' + H]: 40, [A + '>' + H]: -40 };
const graph = document.getElementById('graph');
const edgeEls = {};
const nodeEls = {};

function buildGraph() {
  graph.innerHTML = '<defs><marker id="ar" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="#5b6a92"/></marker>' +
    '<marker id="arh" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="#39ff88"/></marker></defs>';

  Object.keys(f).forEach((a) => Object.entries(f[a]).forEach(([s, [b, o]]) => {
    if (a === b) return;
    const [x1, y1] = pos[a];
    const [x2, y2] = pos[b];
    const dx = x2 - x1;
    const dy = y2 - y1;
    const L = Math.hypot(dx, dy);
    const ux = dx / L;
    const uy = dy / L;
    const nx = -uy;
    const ny = ux;
    const hasRev = Object.values(f[b]).some(([n]) => n === a);
    const c = curve[a + '>' + b] ?? (hasRev ? 26 : 0);
    const sx = x1 + ux * R;
    const sy = y1 + uy * R;
    const ex = x2 - ux * (R + 5);
    const ey = y2 - uy * (R + 5);
    const cx = (x1 + x2) / 2 + nx * c * 2;
    const cy = (y1 + y2) / 2 + ny * c * 2;
    const p = document.createElementNS(NS, 'path');
    p.setAttribute('d', `M${sx} ${sy}Q${cx} ${cy} ${ex} ${ey}`);
    p.setAttribute('class', 'edge');
    p.setAttribute('marker-end', 'url(#ar)');
    graph.appendChild(p);
    const lx = 0.25 * sx + 0.5 * cx + 0.25 * ex;
    const ly = 0.25 * sy + 0.5 * cy + 0.25 * ey;
    const t = document.createElementNS(NS, 'text');
    t.setAttribute('x', lx);
    t.setAttribute('y', ly + 3);
    t.setAttribute('class', 'elab');
    t.textContent = `${s}/${o}`;
    graph.appendChild(t);
    edgeEls[a + '|' + s] = [p, t];
  }));

  Object.keys(pos).forEach((q) => {
    const [x, y] = pos[q];
    const n = document.createElementNS(NS, 'g');
    n.setAttribute('class', 'node' + (q === P ? ' ini' : ''));
    n.innerHTML = `<circle cx="${x}" cy="${y}" r="${R}"/>` +
      `<text x="${x}" y="${y + 3}">${q}</text>`;
    if (q === P) {
      n.innerHTML += `<path d="M${x - R - 22} ${y - 14}L${x - R - 3} ${y - 4}" stroke="#5b6a92" stroke-width="1.6" fill="none" marker-end="url(#ar)"/>`;
    }
    graph.appendChild(n);
    nodeEls[q] = n;
  });
}

function render() {
  Object.entries(nodeEls).forEach(([q, n]) => n.classList.toggle('act', q === state));
  Object.entries(edgeEls).forEach(([k, [p, t]]) => {
    const h = k === lastEdge;
    p.classList.toggle('hot', h);
    t.classList.toggle('hot', h);
    p.setAttribute('marker-end', h ? 'url(#arh)' : 'url(#ar)');
  });
  document.getElementById('badge').textContent = state;
  document.getElementById('cfg').textContent = cfg();
  const tb = document.getElementById('trans');
  tb.innerHTML = `<tr><th>f(${state}, e)</th><th>Estado</th><th>Salida g</th></tr>` +
    Object.entries(f[state]).map(([s, [n, o]]) => `<tr class="go" data-s="${s}" title="${NAMES[s]}"><td><code>${s}</code></td><td>${n}</td><td>${o}</td></tr>`).join('');
  tb.querySelectorAll('tr.go').forEach((r) => { r.onclick = () => manual(r.dataset.s); });
}
