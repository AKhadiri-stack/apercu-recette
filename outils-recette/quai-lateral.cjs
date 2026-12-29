// Déchargement latéral, côté 1 puis côté 2 : node quai-lateral.cjs CEL|NOR [conforme|manquant|avarie|reference] [dossier]
// L'exercice fait maintenant partie des cas du quai : cas-quai.cjs le joue de bout en bout.
const [, , site = 'CEL', cas = 'conforme', dossier = require('os').tmpdir()] = process.argv;
process.argv = [process.argv[0], process.argv[1], site, 'side', cas, dossier, site === 'CEL' ? '8126' : '8127'];
require('./cas-quai.cjs');
