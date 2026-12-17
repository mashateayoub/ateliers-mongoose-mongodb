import { pathToFileURL } from 'node:url';
import {
  User, Secteur, Site, Intervention, mongoose,
} from './modeles.mjs';

export { User, Secteur, Site, Intervention, mongoose };
const oid = (n) => new mongoose.Types.ObjectId(n.toString(16).padStart(24, '0'));

export const ids = {
  C1: oid(1), C2: oid(2), T1: oid(3), T2: oid(4), T3: oid(5), T4: oid(6),
  ELEC: oid(11), MEC: oid(12), FROID: oid(13),
  A0: oid(20), A1: oid(21), A2: oid(22), A3: oid(23), B1: oid(24), B2: oid(25),
  E1: oid(31), E2: oid(32),
  O1: oid(41), O2: oid(42), O3: oid(43), O4: oid(44),
  O5: oid(45), O6: oid(46), O7: oid(47), O8: oid(48),
};

export const debut = new Date('2026-11-10T00:00:00Z');
export const fin = new Date('2026-11-11T00:00:00Z');

export async function connecter() {
  const dbName = process.env.GEOASSIST_ATELIER_DB ?? 'geoassist_atelier_pl01';
  if (!/^geoassist_atelier_[a-z0-9_]+$/.test(dbName) || dbName.length > 63) {
    throw new Error('Choisissez une base d’atelier nommée geoassist_atelier_…');
  }
  await mongoose.connect(
    process.env.GEOASSIST_ATELIER_URI ?? 'mongodb://127.0.0.1:27017',
    { dbName, serverSelectionTimeoutMS: 5000 },
  );
}

export async function preparer() {
  await Promise.all([User.init(), Secteur.init(), Site.init(), Intervention.init()]);
  const counts = await Promise.all(
    [User, Secteur, Site, Intervention].map((model) => model.estimatedDocumentCount()),
  );
  if (counts.some(Boolean)) {
    throw new Error('La base contient déjà des données. Choisissez un autre suffixe d’atelier.');
  }

  await User.insertMany([
    ['C1', 'client'], ['C2', 'client'], ['T1', 'technicien'],
    ['T2', 'technicien'], ['T3', 'technicien'], ['T4', 'technicien'],
  ].map(([nom, role]) => ({
    _id: ids[nom], nom, role, email: `${nom.toLowerCase()}@geoassist.test`,
    motDePasseHash: 'valeur-d-atelier-hors-authentification',
    disponible: ['T1', 'T2', 'T3'].includes(nom),
  })));
  await Secteur.insertMany([
    { _id: ids.ELEC, code: 'elec', libelle: 'Électricité', actif: true },
    { _id: ids.MEC, code: 'mec', libelle: 'Mécanique', actif: false },
    { _id: ids.FROID, code: 'froid', libelle: 'Froid', actif: true },
  ]);
  await Site.insertMany([
    ['A0', 'C1', 'ELEC'], ['A1', 'C1', 'ELEC'],
    ['A2', 'C1', 'MEC'], ['A3', 'C1', 'ELEC'],
    ['B1', 'C2', 'ELEC'], ['B2', 'C2', 'ELEC'],
  ].map(([nom, client, secteur]) => ({
    _id: ids[nom], nom, adresse: `Adresse atelier ${nom}`,
    clientId: ids[client], secteurId: ids[secteur],
  })));

  await Intervention.insertMany([
    ['E1', 'A0', 'C1', '2026-11-10T00:00:00Z', 30],
    ['E2', 'A1', 'C1', '2026-11-10T09:00:00Z', 90],
    ['O1', 'A1', 'C1', '2026-11-10T10:00:00Z'],
    ['O2', 'A1', 'C1', '2026-11-11T00:00:00Z'],
    ['O3', 'A1', 'C1', '2026-11-11T00:00:00Z'],
    ['O4', 'A2', 'C1', '2026-11-10T11:00:00Z'],
    ['O5', 'B1', 'C2', '2026-11-10T12:00:00Z'],
    ['O6', 'B1', 'C2', '2026-11-10T12:00:00Z'],
    ['O7', 'A3', 'C1', '2026-11-11T12:00:00Z'],
    ['O8', 'B2', 'C2', '2026-11-12T08:00:00Z'],
  ].map(([titre, site, client, date, duree]) => {
    const signaleeLe = new Date(date);
    const historiqueStatuts = [
      { nouveauStatut: 'a_affecter', acteurId: ids[client], effectueeLe: signaleeLe },
    ];
    const termineeLe = duree === undefined ? undefined :
      new Date(signaleeLe.getTime() + duree * 60_000);

    if (termineeLe) {
      for (const [ancienStatut, nouveauStatut, effectueeLe] of [
        ['a_affecter', 'affectee', signaleeLe],
        ['affectee', 'en_cours', signaleeLe],
        ['en_cours', 'terminee', termineeLe],
      ]) {
        historiqueStatuts.push({ ancienStatut, nouveauStatut, acteurId: ids.T1, effectueeLe });
      }
    }

    return {
      _id: ids[titre], titre, description: `Intervention atelier ${titre}`,
      siteId: ids[site], creeePar: ids[client], signaleeLe,
      statut: termineeLe ? 'terminee' : 'a_affecter',
      ...(termineeLe && { termineeLe, technicienId: ids.T1 }),
      historiqueStatuts,
    };
  }));
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  try {
    await connecter();
    await preparer();
    console.log(`GeoAssist · base ${mongoose.connection.name} · 10 interventions`);
  } finally {
    await mongoose.disconnect();
  }
}
