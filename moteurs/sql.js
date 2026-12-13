// SQL (SQLite) dans un fil à part.
importScripts('/INTERNATE/moteurs/sql/sql-wasm.js');
let SQL;
let db;
const pret = initSqlJs({ locateFile: (f) => `/INTERNATE/moteurs/sql/${f}` }).then((s) => { SQL = s; });
onmessage = async ({ data }) => {
  try {
    await pret;
    if (data.schema) { db?.close(); db = new SQL.Database(); db.run(data.schema); }
    const out = {};
    for (const [k, q] of Object.entries(data.requetes || {})) out[k] = db.exec(q).map((r) => ({ colonnes: r.columns, lignes: r.values.slice(0, 500) }));
    postMessage({ n: data.n, out });
  } catch (e) { postMessage({ n: data.n, erreur: e.message }); }
};
