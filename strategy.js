// Stratégie de base : 4 à 8 jeux, croupier reste sur 17 souple (S17),
// double après séparation autorisé (DAS), pas d'abandon.
// Colonnes = carte du croupier : 2 3 4 5 6 7 8 9 10 As
// H = tirer, S = rester, D = doubler, P = séparer
(function (root) {
  const UP = ['2', '3', '4', '5', '6', '7', '8', '9', '10', 'A'];

  const HARD = {
    5: 'HHHHHHHHHH', 6: 'HHHHHHHHHH', 7: 'HHHHHHHHHH', 8: 'HHHHHHHHHH',
    9: 'HDDDDHHHHH',
    10: 'DDDDDDDDHH',
    11: 'DDDDDDDDDH',
    12: 'HHSSSHHHHH',
    13: 'SSSSSHHHHH', 14: 'SSSSSHHHHH', 15: 'SSSSSHHHHH', 16: 'SSSSSHHHHH',
    17: 'SSSSSSSSSS', 18: 'SSSSSSSSSS', 19: 'SSSSSSSSSS',
  };

  // As + x
  const SOFT = {
    2: 'HHHDDHHHHH', 3: 'HHHDDHHHHH',
    4: 'HHDDDHHHHH', 5: 'HHDDDHHHHH',
    6: 'HDDDDHHHHH',
    7: 'SDDDDSSHHH',
    8: 'SSSSSSSSSS', 9: 'SSSSSSSSSS',
  };

  // Paire de x (10 = toute paire de cartes valant 10, 11 = As)
  const PAIR = {
    2: 'PPPPPPHHHH', 3: 'PPPPPPHHHH',
    4: 'HHHPPHHHHH',
    5: 'DDDDDDDDHH',
    6: 'PPPPPHHHHH',
    7: 'PPPPPPHHHH',
    8: 'PPPPPPPPPP',
    9: 'PPPPPSPPSS',
    10: 'SSSSSSSSSS',
    11: 'PPPPPPPPPP',
  };

  const TABLES = { hard: HARD, soft: SOFT, pair: PAIR };

  // up = index 0..9 dans UP
  function action(kind, row, up) {
    return TABLES[kind][row][up];
  }

  function upName(up) {
    return UP[up] === 'A' ? 'As' : UP[up];
  }

  // Le "pourquoi" de chaque case, en une ou deux phrases.
  function explain(kind, row, up) {
    const a = action(kind, row, up);
    const u = upName(up);
    const weak = up <= 4; // croupier 2 à 6

    if (kind === 'hard') {
      const t = row;
      if (t <= 8) return `${t} : aucune carte ne peut te faire sauter. On tire toujours.`;
      if (t === 9) return a === 'D'
        ? `9 contre ${u} : le croupier est faible. Une grosse carte te donne 19 ou 20 pendant qu'il risque de sauter. On double.`
        : `9 contre ${u} : le croupier n'est pas assez faible pour miser double. On tire.`;
      if (t === 10) return a === 'D'
        ? `10 : une figure te donne 20. Contre ${u}, tu es mieux placé que le croupier. On double.`
        : `10 contre ${u} : le croupier est trop fort pour miser double. On tire.`;
      if (t === 11) return a === 'D'
        ? `11 : la meilleure main pour doubler, une figure donne 21. On double.`
        : `11 contre As : le croupier a trop de chances de faire une grosse main. On tire seulement.`;
      if (t === 12) {
        if (up <= 1) return `12 contre ${u} : exception à retenir. Le croupier saute moins souvent qu'avec 4, 5 ou 6. On tire.`;
        if (weak) return `12 contre ${u} : le croupier est faible et saute souvent. On reste et on le laisse prendre le risque.`;
        return `12 contre ${u} : le croupier fort finira souvent à 17 ou plus. En restant tu perds presque à coup sûr. On tire.`;
      }
      if (t <= 16) return weak
        ? `${t} contre ${u} : le croupier est faible, il doit tirer et risque de sauter. On reste et on le laisse prendre le risque.`
        : `${t} contre ${u} : le croupier fort finira souvent à 17 ou plus. En restant tu perds presque à coup sûr. On tire.`;
      return `${t} : trop de risques de sauter en tirant. On reste toujours.`;
    }

    if (kind === 'soft') {
      const s = 11 + row;
      if (row >= 8) return `As-${row} = ${s} souple : main déjà forte. On reste toujours.`;
      if (row === 7) {
        if (a === 'S') return `As-7 = 18 souple contre ${u} : 18 bat ou égalise la main probable du croupier. On reste.`;
        if (a === 'D') return `As-7 contre ${u} : le croupier est faible et une carte ne peut pas te faire sauter. On double.`;
        return `As-7 contre ${u} : 18 perd souvent contre un croupier fort. Tirer ne peut pas te faire sauter, on tire pour améliorer.`;
      }
      return a === 'D'
        ? `As-${row} contre ${u} : le croupier est faible et une carte ne peut pas te faire sauter. On double.`
        : `As-${row} = ${s} souple : main trop faible pour rester, et tirer ne peut pas te faire sauter. On tire.`;
    }

    // paires
    const x = row;
    if (x === 11) return `Paire d'As : toujours séparer. Chaque As est un excellent départ, une figure donne 21.`;
    if (x === 8) return `Paire de 8 = 16, la pire main. Séparer donne deux départs à 8, bien meilleurs. Toujours séparer.`;
    if (x === 10) return `Paire de 10 = 20, une main presque gagnante. On ne casse jamais un 20 : on reste.`;
    if (x === 5) return a === 'D'
      ? `Paire de 5 = 10 : ne jamais séparer, on la joue comme un 10. Contre ${u}, on double.`
      : `Paire de 5 = 10 : ne jamais séparer, on la joue comme un 10. Contre ${u}, on tire.`;
    if (x === 9) {
      if (a === 'P') return `Paire de 9 contre ${u} : 18 n'est pas assez fort ici, deux départs à 9 rapportent plus. On sépare.`;
      if (up === 5) return `Paire de 9 contre 7 : 18 bat déjà le 17 probable du croupier. On reste.`;
      return `Paire de 9 contre ${u} : le croupier est trop fort pour miser deux fois. 18 reste le moins mauvais. On reste.`;
    }
    if (x === 4) return a === 'P'
      ? `Paire de 4 contre ${u} : croupier très faible, on sépare pour en profiter sur deux mains.`
      : `Paire de 4 = 8 : on tire. On ne sépare que contre 5 ou 6, quand le croupier est très faible.`;
    if (a === 'P' && !weak) return `Paire de ${x} contre ${u} : ${2 * x} perd souvent contre le 17 probable du croupier. Deux mains qui démarrent à ${x} font mieux. On sépare.`;
    return a === 'P'
      ? `Paire de ${x} contre ${u} : le croupier est faible, séparer crée deux mains qui profitent de sa faiblesse. On sépare.`
      : `Paire de ${x} contre ${u} : le croupier est trop fort, séparer créerait deux mains perdantes. On tire.`;
  }

  // Toutes les cases du tableau
  function allCells() {
    const cells = [];
    for (const kind of ['hard', 'soft', 'pair']) {
      for (const row of Object.keys(TABLES[kind]).map(Number)) {
        for (let up = 0; up < 10; up++) cells.push({ kind, row, up });
      }
    }
    return cells;
  }

  const api = { UP, HARD, SOFT, PAIR, TABLES, action, explain, allCells, upName };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.Strategy = api;
})(this);
