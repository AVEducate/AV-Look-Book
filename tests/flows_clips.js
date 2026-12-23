// How the older checks hand the app a clip, on today's doors (build 16ma-sealed).
// Until then a clip's bytes lay in memory and in the store under its bare NAME, and the checks put a small test clip there themselves:
// _fsAttachBlob(name, bytes), _fsMediaURL[name], _fsMediaBlob[name], _mdbPut(name, bytes). Since then every file entry has a key of its own
// and src/engine/clips.js holds the bytes by key. The checks still mean "the clip of this name", so here each old name asks the entry for its
// key. Loaded into the page by run_smoke.mjs before the checks; the app knows nothing of it.
(() => {
  if (typeof _filePut !== 'function' || typeof _fsAttachBlob === 'function') return 'not needed';
  const early = {};   /* bytes handed over before the library has the entry */
  const key = n => { const it = _fsMediaItem(n); if (!it) return ''; if (!_fileKey(it)) _srcPut(it, { media: Object.assign(it.media || {}, { key: it.l + '|' + ((it.media && it.media.size) || 0) }) }); return _fileKey(it); };
  const by = what => new Proxy({}, {
    get: (t, n) => { if (typeof n !== 'string') return undefined; const k = key(n); return (k && _files[what][k]) || undefined; },
    has: (t, n) => typeof n === 'string' && !!(key(n) && _files[what][key(n)]),
    deleteProperty: (t, n) => { const k = typeof n === 'string' && key(n); if (k) _fileDrop(_files, k); return true; },
    ownKeys: () => _srcFiles().filter(c => _files[what][_fileKey(c)]).map(c => c.l),
    getOwnPropertyDescriptor: (t, n) => { const k = typeof n === 'string' && key(n); return k && _files[what][k] ? { configurable: true, enumerable: true, value: _files[what][k] } : undefined; },
  });
  window._fsMediaURL = by('url'); window._fsMediaBlob = by('blob');
  const put = (k, blob) => { _filePut(_files, k, blob); _mdbAdd(k, blob); };   /* as an import leaves it: in memory and kept */
  window._fsAttachBlob = (n, blob) => { const k = key(n); if (k) put(k, blob); else early[n] = blob; };
  window._mdbPut = (n, blob) => _mdbAdd(key(n) || n, blob);
  setInterval(() => { for (const n of Object.keys(early)) if (key(n)) { const b = early[n]; delete early[n]; if (!window._fsMediaURL[n]) put(key(n), b); } }, 15);
  const get = _mdbGet; window._mdbGet = n => get(n).then(b => { const it = b ? null : _fsMediaItem(n); return it && _fileKey(it) ? get(_fileKey(it)) : b; });   /* "stored under its name" */
  const gone = _fsMediaGone; window._fsMediaGone = n => { const it = _fsMediaItem(n); return gone(n) || (!!it && !_fileKey(it)); };   /* an entry a check makes by hand, with no file: missing (in the app every entry was looked for when its show opened) */
  return 'ready';
})()
