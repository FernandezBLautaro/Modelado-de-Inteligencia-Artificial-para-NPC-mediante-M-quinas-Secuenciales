/* Modelo: M = ⟨Q, ΣE, ΣS, f, g, q0⟩ */
const P = 'q_Patrulla';
const A = 'q_Alerta';
const C = 'q_Persecución';
const T = 'q_Ataque';
const H = 'q_Huida';

const f = {
  [P]: { v: [C, 'Perseguir'], p: [P, 'λ'], r: [P, 'λ'], d: [H, 'Huir'], t: [A, 'Investigar'] },
  [A]: { v: [C, 'Perseguir'], p: [A, 'λ'], r: [A, 'λ'], d: [H, 'Huir'], t: [P, 'Patrullar'] },
  [C]: { v: [C, 'λ'], p: [A, 'Investigar'], r: [T, 'Atacar'], d: [H, 'Huir'], t: [C, 'λ'] },
  [T]: { v: [T, 'λ'], p: [C, 'Perseguir'], r: [T, 'Atacar'], d: [H, 'Huir'], t: [T, 'λ'] },
  [H]: { v: [H, 'λ'], p: [H, 'λ'], r: [H, 'λ'], d: [H, 'λ'], t: [H, 'λ'] }
};

const COL = { [P]: '#39d98a', [A]: '#ffd23f', [C]: '#ff8a3d', [T]: '#ff4d5e', [H]: '#a36bff' };
const NAMES = { v: 'Jugador visto', p: 'Jugador perdido', r: 'En rango', d: 'Daño crítico', t: 'Timer agotado' };

let state = P;
let stepN = 0;
let outs = [];
let queue = [];
let seqTimer = null;
let lastEdge = null;

function cfg() {
  return `${outs.length ? outs.join('·') : 'ε'} ${state} ${queue.length ? queue.join('·') : 'ε'}`;
}
