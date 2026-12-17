import { Mongoose } from 'mongoose';

export const mongoose = new Mongoose();
const { Schema } = mongoose;
const id = Schema.Types.ObjectId;
const texteRequis = { type: String, trim: true, required: true };

const user = new Schema({
  nom: texteRequis,
  email: { ...texteRequis, lowercase: true, unique: true },
  motDePasseHash: { type: String, required: true, select: false },
  role: { type: String, required: true, enum: ['client', 'technicien'] },
  disponible: { type: Boolean, default: false },
});

const secteur = new Schema({
  code: { ...texteRequis, lowercase: true, unique: true },
  libelle: texteRequis,
  actif: { type: Boolean, default: true },
});

const site = new Schema({
  nom: texteRequis,
  adresse: texteRequis,
  clientId: { type: id, ref: 'User', required: true },
  secteurId: { type: id, ref: 'Secteur', required: true },
});
site.index({ clientId: 1, nom: 1, _id: 1 });

export const statutsActifs = ['affectee', 'en_cours'];
const statuts = ['a_affecter', ...statutsActifs, 'terminee'];

const note = new Schema({
  texte: { ...texteRequis, maxlength: 1000 },
  auteurId: { type: id, ref: 'User', required: true },
  creeeLe: { type: Date, required: true },
});

const transition = new Schema({
  ancienStatut: { type: String, enum: statuts },
  nouveauStatut: { type: String, enum: statuts, required: true },
  acteurId: { type: id, ref: 'User', required: true },
  effectueeLe: { type: Date, required: true },
}, { _id: false });

const intervention = new Schema({
  titre: texteRequis,
  description: texteRequis,
  siteId: { type: id, ref: 'Site', required: true },
  statut: { type: String, enum: statuts, required: true },
  signaleeLe: { type: Date, required: true },
  termineeLe: Date,
  creeePar: { type: id, ref: 'User', required: true },
  technicienId: { type: id, ref: 'User' },
  notes: [note],
  historiqueStatuts: {
    type: [transition],
    validate: (entries) => entries.length > 0,
  },
});
intervention.index({ siteId: 1, statut: 1 });
intervention.index({ technicienId: 1 }, {
  unique: true,
  partialFilterExpression: { statut: { $in: statutsActifs } },
});

export const User = mongoose.model('User', user, 'users');
export const Secteur = mongoose.model('Secteur', secteur, 'secteurs');
export const Site = mongoose.model('Site', site, 'sites');
export const Intervention = mongoose.model('Intervention', intervention, 'interventions');
