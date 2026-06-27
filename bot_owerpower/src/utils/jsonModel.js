const { readJSON, writeJSON } = require('./jsonStore');

function generateId() {
  return `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;
}

function matches(doc, query) {
  return Object.entries(query).every(([key, value]) => doc[key] === value);
}

/** Query "chainable" minimaliste, supporte .sort() / .limit() puis se résout comme un tableau via await. */
class JsonQuery {
  constructor(docs) {
    this.docs = docs;
  }

  sort(sortObj) {
    const [key, dir] = Object.entries(sortObj)[0];
    this.docs = [...this.docs].sort((a, b) => {
      if (a[key] < b[key]) return dir === -1 ? 1 : -1;
      if (a[key] > b[key]) return dir === -1 ? -1 : 1;
      return 0;
    });
    return this;
  }

  limit(n) {
    this.docs = this.docs.slice(0, n);
    return this;
  }

  // Permet `await Model.find(...)` directement (thenable)
  then(resolve, reject) {
    return Promise.resolve(this.docs).then(resolve, reject);
  }
}

/**
 * Crée un "modèle" imitant l'API Mongoose minimale utilisée dans ce projet,
 * mais persisté dans un fichier JSON local via jsonStore.
 *
 * @param {string} filename - nom du fichier JSON (ex: 'infractions.json')
 * @param {() => object} defaultsFn - fonction retournant les valeurs par défaut d'un nouveau document
 */
function createJsonModel(filename, defaultsFn = () => ({})) {
  function getAll() {
    return readJSON(filename, []);
  }
  function saveAll(docs) {
    writeJSON(filename, docs);
  }
  function hydrate(plain) {
    return Object.assign(Object.create(Model.prototype), plain);
  }

  function Model(data = {}) {
    Object.assign(this, defaultsFn(), data);
    if (this._id === undefined) this._id = generateId();
  }

  Model.prototype.save = async function () {
    const docs = getAll();
    const idx = docs.findIndex((d) => d._id === this._id);
    const plain = { ...this };
    if (idx === -1) docs.push(plain);
    else docs[idx] = plain;
    saveAll(docs);
    return this;
  };

  Model.findOne = async function (query = {}) {
    const found = getAll().find((d) => matches(d, query));
    return found ? hydrate(found) : null;
  };

  Model.find = function (query = {}) {
    const docs = getAll().filter((d) => matches(d, query)).map(hydrate);
    return new JsonQuery(docs);
  };

  Model.create = async function (data = {}) {
    const docs = getAll();
    const doc = { ...defaultsFn(), ...data, _id: generateId() };
    docs.push(doc);
    saveAll(docs);
    return hydrate(doc);
  };

  Model.deleteOne = async function (query = {}) {
    const docs = getAll();
    const idx = docs.findIndex((d) => matches(d, query));
    if (idx === -1) return { deletedCount: 0 };
    docs.splice(idx, 1);
    saveAll(docs);
    return { deletedCount: 1 };
  };

  Model.countDocuments = async function (query = {}) {
    return getAll().filter((d) => matches(d, query)).length;
  };

  return Model;
}

module.exports = { createJsonModel };
