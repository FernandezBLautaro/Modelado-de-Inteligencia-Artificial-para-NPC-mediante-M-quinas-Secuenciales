/* Controlador: paso de la máquina, controles e inicialización */
function step(s) {
  const prev = state;
  const [next, out] = f[prev][s];
  stepN++;
  state = next;
  if (out !== 'λ') outs.push(out);
  lastEdge = prev + '|' + s;
  onEnter(prev, next);
  const cfgTxt = cfg();
  const tb = document.getElementById('log');
  const tr = document.createElement('tr');
  tr.innerHTML = `<td>${stepN}</td><td>${prev}</td><td>${s}</td><td>${out}</td><td>${next}</td><td><code>${cfgTxt}</code></td>`;
  tb.appendChild(tr);
  tb.parentElement.parentElement.scrollTop = 1e6;
  render();
}

function manual(s) {
  step(s);
}

document.querySelectorAll('button[data-s]').forEach((b) => {
  b.onclick = () => manual(b.dataset.s);
});

document.getElementById('seq').onclick = () => {
  if (seqTimer) return;
  queue = ['t', 'v', 'r', 'p', 'd'];
  render();
  const run = () => {
    if (!queue.length) {
      seqTimer = null;
      return;
    }
    const s = queue.shift();
    step(s);
    seqTimer = setTimeout(run, 1500);
  };
  seqTimer = setTimeout(run, 600);
};

document.getElementById('rst').onclick = () => {
  clearTimeout(seqTimer);
  seqTimer = null;
  queue = [];
  outs = [];
  stepN = 0;
  state = P;
  lastEdge = null;
  document.getElementById('log').innerHTML = '';
  resetSimulationState();
  render();
};

buildGraph();
render();
