import {
  connecter, mongoose, ids, debut, fin,
  User, Secteur, Site, Intervention,
} from './fixtures.mjs';

try {
  await connecter();

  // Requête témoin. Remplacez-la par l’extrait de l’atelier.
  const secteurs = await Secteur.find({ actif: true })
    .select('code -_id')
    .sort({ code: 1 })
    .lean();
  console.log(secteurs);
} finally {
  await mongoose.disconnect();
}
