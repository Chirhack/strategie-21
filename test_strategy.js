// node test_strategy.js
const S = require('./strategy.js');
const up = u => S.UP.indexOf(String(u));
let fail = 0;
const eq = (got, want, msg) => { if (got !== want) { fail++; console.log('ECHEC', msg, 'attendu', want, 'obtenu', got); } };

// Cases de référence (tableau 4-8 jeux, S17, DAS, sans abandon)
const refs = [
  ['hard', 8, 6, 'H'], ['hard', 9, 2, 'H'], ['hard', 9, 3, 'D'], ['hard', 9, 7, 'H'],
  ['hard', 10, 9, 'D'], ['hard', 10, 10, 'H'], ['hard', 10, 'A', 'H'],
  ['hard', 11, 10, 'D'], ['hard', 11, 'A', 'H'],
  ['hard', 12, 2, 'H'], ['hard', 12, 3, 'H'], ['hard', 12, 4, 'S'], ['hard', 12, 6, 'S'], ['hard', 12, 7, 'H'],
  ['hard', 13, 2, 'S'], ['hard', 16, 6, 'S'], ['hard', 16, 7, 'H'], ['hard', 16, 10, 'H'], ['hard', 15, 'A', 'H'],
  ['hard', 17, 'A', 'S'],
  ['soft', 2, 4, 'H'], ['soft', 2, 5, 'D'], ['soft', 3, 6, 'D'], ['soft', 4, 4, 'D'], ['soft', 5, 3, 'H'],
  ['soft', 6, 2, 'H'], ['soft', 6, 3, 'D'], ['soft', 7, 2, 'S'], ['soft', 7, 3, 'D'], ['soft', 7, 7, 'S'],
  ['soft', 7, 8, 'S'], ['soft', 7, 9, 'H'], ['soft', 7, 'A', 'H'], ['soft', 8, 6, 'S'],
  ['pair', 2, 2, 'P'], ['pair', 2, 7, 'P'], ['pair', 2, 8, 'H'], ['pair', 3, 7, 'P'],
  ['pair', 4, 4, 'H'], ['pair', 4, 5, 'P'], ['pair', 4, 6, 'P'], ['pair', 4, 7, 'H'],
  ['pair', 5, 9, 'D'], ['pair', 5, 10, 'H'], ['pair', 6, 2, 'P'], ['pair', 6, 7, 'H'],
  ['pair', 7, 7, 'P'], ['pair', 7, 8, 'H'], ['pair', 8, 'A', 'P'], ['pair', 8, 10, 'P'],
  ['pair', 9, 6, 'P'], ['pair', 9, 7, 'S'], ['pair', 9, 8, 'P'], ['pair', 9, 9, 'P'], ['pair', 9, 10, 'S'], ['pair', 9, 'A', 'S'],
  ['pair', 10, 6, 'S'], ['pair', 11, 'A', 'P'],
];
for (const [k, r, u, a] of refs) eq(S.action(k, r, up(u)), a, `${k} ${r} vs ${u}`);

// Chaque explication annonce bien la bonne action
const verb = { H: /on tire/i, S: /on reste|on ne casse jamais/i, D: /on double/i, P: /on sépare|toujours séparer/i };
const cells = S.allCells();
for (const c of cells) {
  const a = S.action(c.kind, c.row, c.up);
  const t = S.explain(c.kind, c.row, c.up);
  if (!verb[a].test(t)) { fail++; console.log('EXPLICATION INCOHERENTE', c, a, t); }
  if (!/^[HSDP]$/.test(a)) { fail++; console.log('ACTION INVALIDE', c, a); }
}

// Pas de "Séparer" hors paires, et toutes les lignes ont 10 colonnes
for (const k of ['hard', 'soft']) for (const r in S.TABLES[k]) if (S.TABLES[k][r].includes('P')) { fail++; console.log('P hors paire', k, r); }
for (const k in S.TABLES) for (const r in S.TABLES[k]) if (S.TABLES[k][r].length !== 10) { fail++; console.log('ligne', k, r); }

console.log(`${cells.length} cases, ${refs.length} cases de référence, ${fail} échec(s)`);
process.exit(fail ? 1 : 0);
