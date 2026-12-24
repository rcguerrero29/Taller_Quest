#!/usr/bin/env node
/* THE CLEAN COPY — the public repository, made from the originals by an allowed list and a private map.
   The owner, 2026-09-24: a second, internal document maps what is said word for word, so the copy is
   a duplicate with the mapped terms replaced by program; other personal details are left out where
   they are not needed, or summarised. And 2026-09-25, after the first copy leaked and broke things: keep the
   diaries private, and he approved a split made from an allowed list.

   In order:
   1. ALLOWED LIST (scripts/public-manifest.txt, or the one --manifest names): a tracked file is copied only
      if its path matches a line there. Closed by default: a new file stays private until somebody adds a
      line and says why in the commit. There is no run without a list (2026-09-28: leaving the flag off
      used to copy every file, and only the read-back stopped it). The repository's own list, and any list inside the
      repository, is read from the last commit like every file below, never from the working folder; a list
      --manifest names outside the repository is the person's own file, read as it stands, like the map.
   2. MAP (--map, read from OUTSIDE every git checkout; one inside any is refused): each personal detail becomes
      its stand-in ("replace"), or its sentence is taken out and a bracketed note says why it mattered
      ("drop"). Prose is cleaned a PARAGRAPH at a time, so a sentence broken over lines is one sentence.
      In CODE only comments change, never a string and never code, so a game behaves exactly as before
      (scripts/clean-copy-diff.js proves that with a real JavaScript parser).
   3. OVERLAY (public-overlay/): files written for the public copy (its README, its security policy, the
      "why we built it this way" note) are copied in last at the same path, and cleaned like the rest.
      EVERY FILE COMES FROM THE LAST COMMIT, never from the working folder: each file on the list, and each written for
      the public copy, is read as git stores it in the last commit, byte for byte, and keeps the commit's mode
      (executable only where the commit says 100755). The working folder is never opened, looked at or followed for any
      of them, so what stands there in a file's place never reaches the copy: an edit not committed, or one git was told
      not to look at; a hard link to another file; a named pipe, which would be waited on without end; the same text
      written out in another encoding by a .gitattributes line; a folder, a link, or nothing at all. Before anything is
      written, the copy is refused while a merge is left in conflict, while changes are staged but not committed, and
      where there is no commit yet, so git ls-files lists the last commit's files, in its order (and a file git add -N
      named, which the commit does not hold and which stops the copy if it must write it). What git hands in is what
      the commit stores, never a stand-in git replace keeps beside it; and the copy is made only from the top of its
      repository, where git ls-files and the commit name each file by the same path.
      A file the copy must write that it cannot read from the last commit, listed or written for the public copy (one
      git lists that the commit does not hold, or whose stored bytes git does not have), stops the copy and is never
      skipped, so the copy never says OK with an original standing where the public version that replaces it should be.
      So does one the commit keeps as a link, listed or written for the public copy: a link is never followed, so a file
      from outside the repository, or one the list does not name, never enters the copy as an ordinary file, even where
      git wrote the link out as a plain file holding the path it points at. So does another repository kept inside this
      one (a submodule), and so does a file whose name says text but whose committed bytes read as a picture (UTF-32,
      for one), since its words could not be cleaned. The repository's own folder is only where git is asked, and may be
      reached through a link.
   4. READ-BACK: the whole copy is read again, code strings included, and every file name too. A mapped
      detail anywhere is a red, named by rule id and file:line and never by the term; in a name, so is a word of
      the list in any case and without its accents, whole or glued onto other letters or a digit (a file whose name
      holds one as a reader would read it
      is named by its place in git ls-files order and a fingerprint of its path, never by any part of its name, on
      every line this tool prints, the diff check's list included). A detail in a code STRING is red on purpose:
      whether to change what a player sees is a decision, not a find-and-replace.

   No real term is in this file; the self-test makes up its own.

   Run:  node scripts/clean-copy.js --map <file outside the repo> --out <a new folder outside the repo>
                                    [--manifest <another allowed list>]      (default: scripts/public-manifest.txt)
         The copy is made from the last commit, and so is the allowed list when it is the repository's own: a change
         not committed is not in it, so commit first, and its OK line names the commit. A merge left in conflict, or
         changes staged but not committed, are refused, and nothing is written.
         The copy makes the output folder itself and empties nothing: whatever already stands at its name is
         refused, and the folder it goes in must already exist.
         That folder, and the one the map really stands in (its own name may be a shortcut), must be outside every
         git checkout (a .git folder, file or shortcut at or above it, looked for by the real path, so a shortcut on
         the way is followed): this repository, another one, or a home folder kept as one. A .. in --out or --map
         steps back along the name as written, never from where a shortcut before it leads.
         node scripts/clean-copy.js --selftest

   The map is JSON, or markdown holding one ```json block as its only fenced block and its only rule text (beside an
   example above it, or with the list pasted outside the block, only the first ```json block would be read, so such a
   map is refused) — a list of rules:
     {"id":3, "kind":"partner", "rule":"replace", "find":["..."], "to":"[partner]", "ci":true, "suffix":["s"],
      "path":{"old-name":"new-name"}}
     {"id":4, "kind":"health", "rule":"drop", "find":["..."], "with":["..."], "note":"...", "files":"^docs/"}
     {"id":9, "kind":"schedule", "rule":"drop", "pattern":["<regex>"], "files":"^docs/.*\\.md$"}
     {"id":1, "kind":"pet-name", "rule":"keep", "find":["..."]}
   replace: whole words (any alphabet: a letter with an accent counts as part of the word, an underscore does not), case as
   written unless "ci"; "suffix" also catches the term followed by one of those endings, and keeps it.
   drop: anywhere, any case; the sentence around it goes. A sentence ends at . ! ? before a space or line
   break, at a table cell's |, or at a blank line. "with" limits a drop to sentences that also hold one of
   those words (any case). "files" limits a rule to paths matching that regex. keep: does nothing; it is
   listed so the map says what was decided.
   A rule carries no key but id kind rule find pattern to ci path files with suffix note, each once and holding its
   own kind of value (ruleFault below; "files" a regular expression, never a glob's star): a key in the wrong case or
   unknown ("CI" for "ci"), written twice, or holding the wrong kind would be ignored or read another way, so the map
   is refused instead, naming the rule by its number. So is a term holding a no-break space or an invisible
   character, and a pattern with its backslashes written twice, either of which matches no ordinary text; a kind
   holding a detail of the list, which is printed; a "path" new name that is not one plain name (empty, . or .., or
   holding / or \), which could write a file outside the copy's folder; and a "files" limit that matches none of the
   copy's text files, which cleans nothing. */
const fs = require('fs');
const path = require('path');
const { execFileSync, spawnSync } = require('child_process');
const crypto = require('crypto');
const ROOT = path.join(__dirname, '..');
const OVERLAY = 'public-overlay';

const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const words = f => esc(f).replace(/ +/g, '\\s+');   // a two-word term is still found across a line break
/* a word character in any alphabet: a letter or a digit. Never an underscore: it is Markdown's italics and bold, and it
   joins the words of a code name, so counted as a letter it hid a listed word it touched (_word_, word_count) */
const W = '\\p{L}\\p{N}';
/* a whole-word match; a term that starts or ends with a space or a mark is bounded by that, not by a letter */
const wordRe = (body, flags, open = true, shut = true) => new RegExp((open ? '(?<![' + W + '])' : '') + '(?:' + body + ')' + (shut ? '(?![' + W + '])' : ''), flags + 'u');
const isWordEdge = ch => /[\p{L}\p{N}_]/u.test(ch || '');   // a term that itself starts or ends with _ keeps an edge there: _box is not in mail_box
/* a name that starts with two dots (..foo) is a name inside, not a step out */
const inside = (p, root) => { const r = path.relative(root, path.resolve(p)); return r === '' || (r !== '..' && !r.startsWith('..' + path.sep) && !path.isAbsolute(r)); };
/* what stands at a name, looked at without following a shortcut: null only when nothing does (ENOENT); any other
   failure to look is thrown, so a name that cannot be read is never taken for a free one */
const standsAt = p => { try { return fs.lstatSync(p); } catch (e) { if (e.code === 'ENOENT') return null; throw e; } };
/* the folder holding a .git at or above `dir`, by its real path (a .git file, as a linked worktree has, counts), or
   null; a .git that cannot be looked at is thrown, never taken for none */
function checkoutAbove(dir) {
  for (let d = fs.realpathSync.native(dir); ; d = path.dirname(d)) {
    if (standsAt(path.join(d, '.git'))) return d;
    if (path.dirname(d) === d) return null;
  }
}
/* a folder's name as a sentence prints it: a control character (C0, DEL, and C1, which some terminals obey too), a line
   or paragraph separator, and a mark that turns or isolates the direction of text are shown escaped, never raw */
const shownPath = s => String(s).replace(/[\u0000-\u001f\u007f-\u009f\u2028-\u202e\u2066-\u2069]/g, c => c.charCodeAt(0) > 0xff ? '\\u' + c.charCodeAt(0).toString(16).padStart(4, '0') : '\\x' + c.charCodeAt(0).toString(16).padStart(2, '0'));
/* a name as a reader reads it: any case, no accents, and every run of anything but a letter or a digit one
   space ("docs/Brañoville_Trip2.md" reads "docs branoville trip2 md"); a letter Unicode does not take apart reads
   as its plain letters ("Ølstad" reads "olstad", "Großweil" reads "grossweil") */
const BARE = { ß: 'ss', æ: 'ae', œ: 'oe', ø: 'o', ł: 'l', đ: 'd', ð: 'd', ħ: 'h', ı: 'i', þ: 'th' };
const fold = s => String(s).normalize('NFKD').replace(/\p{M}/gu, '').toLowerCase().replace(/[ßæœøłđðħıþ]/g, c => BARE[c]).replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
const glue = s => fold(s).replace(/ /g, '');
/* a file's text, or null for a picture. UTF-16 text has a 0 in every other byte and is text all the same: when it starts
   with a UTF-16 mark (what Windows PowerShell 5.1's > writes), and when it has none (what Python's utf-16-le writes)
   but, in its first 8000 bytes, more than 90% of the bytes on one side are 0 and fewer than 5% on the other. wide()
   says which: 'le' or 'be' after a mark, 'le-' or 'be-' without one, '' for anything else. Anything else with a 0 in its
   first 8000 bytes is a picture (UTF-16 with no mark in a script whose letters are not one byte wide is one too: a
   limit of this reading; the private-term check reads what git stores, beside it) */
function wide(b) {
  if (b.length > 1 && b[0] === 0xff && b[1] === 0xfe) return 'le';
  if (b.length > 1 && b[0] === 0xfe && b[1] === 0xff) return 'be';
  const head = b.subarray(0, 8000), half = head.length >> 1;
  if (!half || !head.includes(0)) return '';
  let even = 0, odd = 0;
  for (let i = 0; i + 1 < head.length; i += 2) { if (head[i] === 0) even++; if (head[i + 1] === 0) odd++; }
  return odd > 0.9 * half && even < 0.05 * half ? 'le-' : even > 0.9 * half && odd < 0.05 * half ? 'be-' : '';
}
const utf16 = b => !!wide(b);
const textOf = b => {
  const w = wide(b);
  if (!w) return b.subarray(0, 8000).includes(0) ? null : b.toString('utf8');
  const body = b.subarray(w.endsWith('-') ? 0 : 2), even = body.subarray(0, body.length - (body.length % 2));
  return w.startsWith('le') ? even.toString('utf16le') : Buffer.from(even).swap16().toString('utf16le');
};
/* a file's fingerprint: the first 8 hex digits of the sha256 of its path. Its place in git ls-files order is
   right only on the tree that was read (a pull request is read as its merge, where another file can come
   before it); the fingerprint is the same on any tree. FIND_HINT says how to turn it back into a name, from any
   folder of the clone: "--full-name :/" lists every tracked file by its path from the top, wherever it is run
   (plain git ls-files lists only the folder it is run in, by paths relative to it, and finds nothing). */
const fingerprint = p => crypto.createHash('sha256').update(p, 'utf8').digest('hex').slice(0, 8);
const FIND = String.raw`git ls-files -z --full-name :/ | node -e "require('fs').readFileSync(0,'utf8').split('\0').filter(Boolean).forEach(f=>console.log(require('crypto').createHash('sha256').update(f).digest('hex').slice(0,8),f))" | grep '^<fingerprint> '`;
const FIND_HINT = 'A file named by its place and fingerprint: the place is its line in git ls-files on the tree this run read (a pull request is read as its merge, so on your own branch the place can be off); the fingerprint, the first 8 hex digits of the sha256 of its path, is the same on any tree. Run anywhere in your own clone, this prints its name (put the fingerprint in place of <fingerprint>):\n  '
  + FIND + '\nNever paste that name into an issue or a log.';
/* a file it cannot read is never skipped: a public version left unread would leave the private file it replaces in the
   copy, and the copy would still say OK. It names the file by place and fingerprint only, as every other sentence of
   this tool does, because a name can hold a private detail */
const unreadable = (rel, tracked, e) => 'a file the copy must write could not be read (' + (e && e.code || 'an error') + '), so the copy stops rather than leave it out or keep another version in its place: line ' + (tracked.indexOf(rel) + 1) + ' of git ls-files, fingerprint ' + fingerprint(rel) + '. ' + FIND_HINT;
/* a link is never followed: it could carry a file from outside the repository, or one the list does not name, into the
   copy as an ordinary file. It names the file by place and fingerprint only, as unreadable() does */
/* a file whose name says text but reads as a picture (UTF-32, or bytes no text holds) would be written as it is, never
   cleaned, with whatever words it holds: it stops the copy */
const TEXTNAME = /\.(md|markdown|js|mjs|cjs|json|html?|css|ya?ml|txt|sh|svg|xml|csv|tsv)$/i;
const textNamedPicture = (rel, tracked) => 'a file the copy must write has a name that says text but reads as a picture (UTF-32, or bytes no text holds), so its words cannot be cleaned and the copy stops: line ' + (tracked.indexOf(rel) + 1) + ' of git ls-files, fingerprint ' + fingerprint(rel) + '. ' + FIND_HINT;
const throughLink = (rel, tracked) => 'a file the copy must write is a link, or is reached through one, so the copy stops rather than copy what it points at: line ' + (tracked.indexOf(rel) + 1) + ' of git ls-files, fingerprint ' + fingerprint(rel) + '. ' + FIND_HINT;
/* another repository kept inside this one (a submodule, which git keeps as a commit, mode 160000) is never copied: its
   files are not this repository's, and the list cannot name them. Named by place and fingerprint only */
const submodule = (rel, tracked) => 'a file the copy must write is another repository kept inside this one (a submodule), so the copy stops: line ' + (tracked.indexOf(rel) + 1) + ' of git ls-files, fingerprint ' + fingerprint(rel) + '. ' + FIND_HINT;

/* git is asked about the copy's root and nothing else: a GIT_DIR, GIT_INDEX_FILE, GIT_OBJECT_DIRECTORY or other GIT_
   setting left in the environment (a git hook sets some) points it at another repository, index or store, and the copy
   would be made from that one's last commit, its OK line naming it. So every git call here runs without them */
const gitEnv = () => Object.fromEntries(Object.entries(process.env).filter(([k]) => !/^GIT_/.test(k)));
/* git hands in what the commit stores, never a stand-in kept beside it: git replace keeps one under refs/replace,
   which no commit holds and git status never shows, and git reads it in place of the commit, a tree or a file's bytes.
   So each git call that reads what git stores (the last commit's name, its tree, its files, and the index compared with
   it) starts with this. gitEnv() takes GIT_NO_REPLACE_OBJECTS away with every other GIT_ setting, so the flag is given
   on the command line */
const STORED = '--no-replace-objects';
/* THE LAST COMMIT, the only thing the copy reads its files from: its tree, every file by its path from the top, with
   its mode, its kind (blob, or commit for a submodule) and the id of what git stores for it. NUL-separated, so any name
   is safe; a name that is not UTF-8 is left out, so it reads as a file the commit does not hold and stops the copy,
   rather than be read under the name another one decodes to */
function readTree(root, commit) {
  const tree = new Map(), out = execFileSync('git', [STORED, 'ls-tree', '-r', '-z', '--full-tree', commit], { cwd: root, env: gitEnv(), maxBuffer: 64 * 1024 * 1024 });
  for (let a = 0, i = out.indexOf(0); i >= 0; a = i + 1, i = out.indexOf(0, a)) {
    const rec = out.subarray(a, i), tab = rec.indexOf(9), raw = rec.subarray(tab + 1), name = raw.toString('utf8');
    const [mode, type, oid] = rec.subarray(0, tab).toString('latin1').split(' ');
    if (Buffer.from(name, 'utf8').equals(raw)) tree.set(name, { mode, type, oid });
  }
  return tree;
}
/* what git stores under each id, byte for byte, in one git cat-file --batch call for the whole list: for each id, a line
   "<id> <type> <size>", then the bytes and a line break; "<id> missing" for one git does not have, which is left out */
function readBlobs(root, oids) {
  const want = [...new Set(oids)], got = new Map();
  if (!want.length) return got;
  const out = execFileSync('git', [STORED, 'cat-file', '--batch'], { cwd: root, env: gitEnv(), input: want.join('\n') + '\n', maxBuffer: 1024 * 1024 * 1024 });
  let at = 0;
  for (const oid of want) {
    const nl = out.indexOf(10, at);
    if (nl < 0) break;
    const head = out.toString('latin1', at, nl).split(' ');
    at = nl + 1;
    if (head.length !== 3 || !/^\d+$/.test(head[2])) continue;
    const size = Number(head[2]);
    if (head[0] === oid && head[1] === 'blob') got.set(oid, out.subarray(at, at + size));
    at += size + 1;
  }
  return got;
}

/* how a file is cleaned: prose a paragraph at a time; code in its comments only; anything else not at all
   (it is still read back, so a detail in it is a red, not a pass) */
const kindOf = f => /\.(md|markdown)$/i.test(f) ? 'prose'
  : /\.(js|mjs|cjs)$/i.test(f) ? 'js' : /\.css$/i.test(f) ? 'css' : /\.html?$/i.test(f) ? 'html'
  : /\.(ya?ml|sh)$/i.test(f) ? 'hash' : 'data';

/* THE KEYS a rule may carry, each with the kind of value it must hold. A key this tool does not know ("CI" for
   "ci") is ignored, and a known one holding the wrong kind is read another way (a "suffix" of "s" instead of ["s"]
   is skipped, a "files" of true limits the rule to paths holding "true"): either way the rule quietly checks less
   than it says. ruleFault names what is wrong by the key, never by what the key holds, and the private-term
   check reads every rule with it too. */
const isTerms = v => Array.isArray(v) && v.every(s => typeof s === 'string' && s.trim() !== '');
const isText = v => typeof v === 'string';
const RULE_KEYS = {
  id: Number.isInteger, kind: isText, rule: isText, find: isTerms, pattern: isTerms, to: isText, ci: v => typeof v === 'boolean',
  path: v => !!v && typeof v === 'object' && !Array.isArray(v) && Object.values(v).every(s => typeof s === 'string' && s.trim() !== ''),
  /* a regular expression, never a glob: "engine/*.js" read as one matches "engine" and a run of no slashes, and
     "engine/engine*.js" matches "engin", any number of e, any character and "js", so each looks in the one file that
     happens to match and passes the rest; a folder's star, and a star right after a letter, a digit, _ or - that is
     not escaped, is refused ("\\d*", ".*" and "[a-z]*" are a regular expression's, and still read) */
  files: v => { if (typeof v !== 'string' || v.trim() === '' || /\/\*/.test(v) || /(?:^|[^\\])[\p{L}\p{N}_-]\*/u.test(v)) return false; try { new RegExp(v); return true; } catch (e) { return false; } },
  with: isTerms, suffix: isTerms, note: isText,
};
const ruleName = (r, i) => r && Number.isInteger(r.id) ? 'rule #' + r.id : 'rule number ' + (i + 1) + ' in the list';
function ruleFault(r) {
  if (!r || typeof r !== 'object' || Array.isArray(r)) return 'is not a rule (a rule is an object of keys)';
  const keys = Object.keys(r);
  const unknown = keys.filter(k => !Object.prototype.hasOwnProperty.call(RULE_KEYS, k)).length;
  if (unknown) return 'has ' + unknown + ' key(s) this tool does not know, so they would be ignored (a name misspelt or in the wrong case; the keys are ' + Object.keys(RULE_KEYS).join(' ') + ')';
  const wrong = keys.filter(k => !RULE_KEYS[k](r[k]));
  if (wrong.length) return 'has ' + wrong.join(', ') + ' holding the wrong kind of value (id is a whole number; kind, rule, to and note are text; find, pattern, with and suffix are lists of words; ci is true or false; path is an object of new names; files is a regular expression, not a glob, so never /* or a star right after a letter)';
  /* a new name for a path segment is one plain name: never empty, . or .., and holding no / or \, so a copied file is
     never written outside the copy's folder */
  if (r.path && typeof r.path === 'object' && Object.values(r.path).some(v => v === '' || v === '.' || v === '..' || /[\/\\]/.test(v))) return 'has path holding a new name that is empty, . or .., or holds / or \\, which could write a file outside the copy\'s folder';
  /* a term holding a no-break space (pasted from a word processor), an invisible character (a zero-width space, a soft
     hyphen) or a control character (a tab) matches only text holding the same one: it would be counted as a rule that
     looks for something, and find nothing in ordinary text */
  const unseen = ['find', 'pattern', 'with', 'suffix'].filter(k => Array.isArray(r[k]) && r[k].some(t => /(?! )[\p{Zs}\p{Cf}\p{Cc}]/u.test(t)));
  if (unseen.length) return 'has ' + unseen.join(', ') + ' holding a no-break space, an invisible character or a tab, which matches only text holding the same one';
  /* a pattern copied out of a JavaScript string into JSON keeps its backslashes doubled: "\\\\d" is a backslash and a d,
     never a digit, so the rule looks for a backslash that ordinary text never holds */
  if (Array.isArray(r.pattern) && r.pattern.some(p => /\\\\[bBdDsSwW]/.test(p))) return 'has pattern holding a backslash written twice before a letter (as a JavaScript string writes it), which looks for a backslash in the text, never a word edge, a digit, a space or a letter';
  return '';
}

/* THE LIST a map holds: its ```json block, or the whole file when it is JSON (the check's secret). The list is the
   map's ONLY fenced block and its only rule text: beside another block (an example above it, or the list itself in
   ~~~json), or with a rule outside the block (the list pasted as plain lines, or indented four spaces, under a fenced
   example), the first ```json block would be read in the list's place, so null is returned and the map is refused */
function listText(src) {
  const s = String(src), m = s.match(/```json\s*\n([\s\S]*?)```/);
  if (m && ((s.match(/```|~~~/g) || []).length > 2 || /"rule"\s*:/.test(s.slice(0, m.index) + s.slice(m.index + m[0].length)))) return null;
  return m ? m[1] : s;
}
/* the place in the list of the first rule that writes a key twice in one object, or -1. JSON keeps the last and
   drops the first without a word ("ci":true, ... "ci":false reads false). Read only from text that has parsed. */
function dupKeyAt(json) {
  const s = String(json), open = [];
  let at = 0;
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (c === '"') {
      let j = i + 1; while (j < s.length && s[j] !== '"') j += s[j] === '\\' ? 2 : 1;
      let k = j + 1; while (/\s/.test(s[k] || '')) k++;
      const keys = open[open.length - 1];
      if (keys && s[k] === ':') { const key = JSON.parse(s.slice(i, j + 1)); if (keys.has(key)) return at; keys.add(key); }
      i = j;
    } else if (c === '{') open.push(new Set());
    else if (c === '[') open.push(null);
    else if (c === '}' || c === ']') open.pop();
    else if (c === ',' && open.length === 1) at++;
  }
  return -1;
}

function readMap(file) {
  const src = fs.readFileSync(file, 'utf8');
  const list = listText(src);
  if (list === null) throw new Error('the map holds a fenced block beside its ```json list (an example, or a second list), or rule text outside it, and only the first ```json block would be read: keep the list as its only block and its only rules');
  const rules = JSON.parse(list);
  if (!Array.isArray(rules) || !rules.length) throw new Error('the map holds no rules');
  const twice = dupKeyAt(list);
  if (twice >= 0) throw new Error(ruleName(rules[twice], twice) + ' has a key written twice, and only the last would be read');
  rules.forEach((r, i) => {
    const fault = ruleFault(r);
    if (fault) throw new Error(ruleName(r, i) + ' ' + fault);
    if (!['keep', 'replace', 'drop'].includes(r.rule)) throw new Error(ruleName(r, i) + ' has no known rule (keep, replace, drop)');
    if (r.rule === 'replace' && (!(Array.isArray(r.find) || Array.isArray(r.pattern)) || typeof r.to !== 'string')) throw new Error('replace ' + ruleName(r, i) + ' needs find[] or pattern[], and to');
    if (r.rule === 'drop' && !(Array.isArray(r.find) || Array.isArray(r.pattern))) throw new Error('drop ' + ruleName(r, i) + ' needs find[] or pattern[]');
  });
  return rules;
}

function readManifest(file) { return manifestLines(fs.readFileSync(file, 'utf8')); }
function manifestLines(src) {
  const lines = String(src).split('\n').map(l => l.trim()).filter(l => l && l[0] !== '#');
  if (!lines.length) throw new Error('the allowed list is empty: nothing would be published, which is a red, not a pass');
  return lines.map(l => new RegExp(l));
}

const filesRe = r => r.files ? new RegExp(r.files) : null;
const withRe = r => Array.isArray(r.with) && r.with.length ? wordRe(r.with.map(words).join('|'), 'i') : null;
const replaceRe = (r, f, flags) => {
  const suf = Array.isArray(r.suffix) && r.suffix.length ? '(' + r.suffix.map(esc).join('|') + ')?' : '()';
  return wordRe('(' + words(f) + ')' + suf, flags + (r.ci ? 'i' : ''), isWordEdge(f[0]), isWordEdge(f[f.length - 1]));
};
/* a replace rule may also carry "pattern": regular expressions whose every match becomes the stand-in, which
   may keep a group of the match as $1..$9 ("(\\d{4}-\\d{2}-\\d{2}),? night" to "$1" keeps the date, drops the hour) */
const patternRe = (r, p, flags) => new RegExp(p, flags + (r.ci ? 'i' : ''));
const dropRes = r => (r.find || []).map(f => new RegExp(words(f), 'i')).concat((r.pattern || []).map(p => new RegExp(p, 'i')));

/* an error this tool wrote, which names rules by number and quotes nothing: the check may print it as it is */
const plainError = m => Object.assign(new Error(m), { plain: true });

/* compile once: longest spelling first, so "for-x" is replaced before "x" */
function compile(rules) {
  const reps = [], drops = [];
  rules.forEach(r => {
    if (r.rule === 'replace') {
      (r.find || []).forEach(f => {
        /* a folder or file name the map renames gets its new name, not the stand-in; a possessive keeps its 's */
        const to = (r.path && r.path[f]) || (/'s$/.test(f) && !/'s$/.test(r.to) ? r.to + "'s" : r.to);
        reps.push({ r, f, to, files: filesRe(r), re: replaceRe(r, f, 'g'), keepSuffix: true });
      });
      (r.pattern || []).forEach(p => reps.push({ r, f: p, to: r.to, files: filesRe(r), re: patternRe(r, p, 'g') }));
    }
    if (r.rule === 'drop') dropRes(r).forEach(re => drops.push({ r, re, with: withRe(r), files: filesRe(r) }));
  });
  /* a note that holds its own drop term would be dropped again forever: refuse the map instead */
  rules.filter(r => r.note && r.rule === 'drop').forEach(r => drops.forEach(d => {
    if (d.re.test(r.note)) throw plainError('rule #' + r.id + '\'s note holds a term rule #' + d.r.id + ' drops');
  }));
  /* a rule's kind is printed on every line about its rule, by the check and by the copy: a kind that holds a detail
     of the list, read the way a name is read, would print it, so the map is refused instead */
  const sees = seenIn(rules, checksOf(rules));
  rules.forEach((r, i) => {
    if (typeof r.kind === 'string' && sees(r.kind)) throw plainError(ruleName(r, i) + '\'s kind holds a private detail of the list, as a reader reads it, and a kind is printed on every line about its rule');
  });
  reps.sort((a, b) => b.f.length - a.f.length);
  return { reps, drops };
}

/* the sentence around index i: bounded by . ! ? before whitespace, by a table cell's |, by a blank line,
   and by the text's own ends. Marks that close a sentence after its stop (bold, italics, a quote, a bracket,
   a backtick) belong to the sentence they close: "**Done.** Next" ends after the second *. */
const CLOSER = /[*_"'\u201d\u2019)\]`]/;
function sentenceSpan(text, i) {
  let a = i;
  while (a > 0) {
    const c = text[a - 1];
    if (c === '|' || (c === '\n' && text[a - 2] === '\n')) break;
    if (/\s/.test(text[a] || ' ')) { let j = a - 1; while (j > 0 && CLOSER.test(text[j])) j--; if (/[.!?]/.test(text[j])) break; }
    a--;
  }
  while (a < i && /\s/.test(text[a])) a++;
  let b = i;
  while (b < text.length) {
    const c = text[b];
    if (c === '|' || (c === '\n' && text[b + 1] === '\n')) break;
    if (/[.!?]/.test(c)) { let j = b + 1; while (j < text.length && CLOSER.test(text[j])) j++; if (j >= text.length || /\s/.test(text[j])) { b = j; break; } }
    b++;
  }
  return [a, b];
}

/* clean one unit of prose: a paragraph, a table row, the inside of a comment */
function cleanProse(text, C, tally) {
  for (let guard = 0; guard < 500; guard++) {
    let hit = null, a = 0, b = 0;
    for (const d of C.drops) {
      const re = new RegExp(d.re.source, 'gi');
      let m;
      while ((m = re.exec(text))) {
        const [x, y] = sentenceSpan(text, m.index);
        if (!d.with || d.with.test(text.slice(x, y))) { hit = d; a = x; b = y; break; }
        if (m[0] === '') re.lastIndex++;
      }
      if (hit) break;
    }
    if (!hit) break;
    const before = text.slice(0, a);
    let after = text.slice(b), mid = hit.r.note ? '[' + hit.r.note.replace(/[[\]]/g, '') + ']' : '';
    if (mid) { if (before && !/\s$/.test(before)) mid = ' ' + mid; if (after && !/^\s/.test(after)) mid += ' '; }
    else if (!before || /\s$/.test(before)) after = after.replace(/^[ \t]+/, '');
    text = before + mid + after;
    tally(hit.r, 'dropped');
  }
  C.reps.forEach(x => {
    text = text.replace(x.re, (...m) => {
      tally(x.r, 'replaced');
      if (x.keepSuffix) return x.to + (typeof m[2] === 'string' ? m[2] : '');
      /* a pattern's stand-in may keep a part of what it matched: "$1" is the first group */
      const groups = m.slice(1, m.findIndex(v => typeof v === 'number'));
      return x.to.replace(/\$(\d)/g, (s, n) => typeof groups[n - 1] === 'string' ? groups[n - 1] : '');
    });
    /* a stand-in read as a word: "a [partner]" becomes "a [partner]" when the word inside starts with a consonant */
    if (/^\[[b-df-hj-np-tv-z]/i.test(x.to)) text = text.replace(new RegExp('\\b([Aa])n(\\s+)' + esc(x.to), 'g'), '$1$2' + x.to);
  });
  return text;
}

/* a run of lines that each carry a prefix (a quote's >, a comment's #): cleaned as one unit, re-prefixed */
function cleanRun(lines, prefixRe, C, tally) {
  const pre = lines.map(l => (l.match(prefixRe) || [''])[0]);
  const out = cleanProse(lines.map((l, i) => l.slice(pre[i].length)).join('\n'), C, tally).split('\n');
  return out.map((l, j) => pre[Math.min(j, pre.length - 1)] + l);
}

/* PROSE (markdown): a paragraph runs to a blank line or to a line that starts a new block. A heading, a
   rule, a table row and a line inside a code fence are units of their own; a list item keeps its marker; a
   quote's lines are one unit; front matter at the top is cleaned a line at a time so its keys survive. */
const MARKER = /^\s*(?:[-*+]|\d+[.)]|#{1,6})\s+/;
function cleanMarkdown(text, C, tally) {
  const lines = text.split('\n'), out = [];
  let para = [], quote = [], fence = false, i = 0;
  const flushPara = () => {
    if (!para.length) return;
    const pre = (para[0].match(MARKER) || [''])[0];
    out.push(...(pre + cleanProse(para.join('\n').slice(pre.length), C, tally)).split('\n'));
    para = [];
  };
  const flushQuote = () => { if (quote.length) { out.push(...cleanRun(quote, /^\s*>\s?/, C, tally)); quote = []; } };
  if (lines[0] === '---') {
    const end = lines.indexOf('---', 1);
    if (end > 0) { for (; i <= end; i++) out.push(cleanProse(lines[i], C, tally)); }
  }
  for (; i < lines.length; i++) {
    const line = lines[i];
    if (/^\s*(```|~~~)/.test(line)) { flushPara(); flushQuote(); fence = !fence; out.push(line); continue; }
    if (fence) { out.push(cleanProse(line, C, tally)); continue; }
    if (/^\s*>/.test(line)) { flushPara(); quote.push(line); continue; }
    flushQuote();
    if (!line.trim()) { flushPara(); out.push(line); continue; }
    if (/^\s*#{1,6}\s/.test(line) || /^\s*\|/.test(line) || /^\s*([-*_]\s*){3,}$/.test(line)) {
      flushPara();
      const pre = (line.match(MARKER) || [''])[0];
      out.push(pre + cleanProse(line.slice(pre.length), C, tally));
      continue;
    }
    if (MARKER.test(line)) flushPara();
    para.push(line);
  }
  flushPara(); flushQuote();
  return out.join('\n');
}

/* CODE: split into comment and non-comment pieces. JavaScript strings, template literals and regular
   expressions are stepped over so a // or /* inside them is never taken for a comment. */
const KEYWORDS_BEFORE_REGEX = /(?:^|[^\w$])(?:return|typeof|case|do|else|in|of|new|delete|void|throw|instanceof|yield|await)$/;
function jsPieces(text) {
  const P = [];
  let i = 0, from = 0, last = '';
  const push = (a, b, comment) => { if (b > a) P.push({ t: text.slice(a, b), comment }); };
  const skipString = (j) => {
    const q = text[j]; j++;
    while (j < text.length) {
      const c = text[j];
      if (c === '\\') { j += 2; continue; }
      if (q === '`' && c === '$' && text[j + 1] === '{') {
        let depth = 1; j += 2;
        while (j < text.length && depth) {
          const d = text[j];
          if (d === '"' || d === "'" || d === '`') { j = skipString(j); continue; }
          if (d === '{') depth++; else if (d === '}') depth--;
          j++;
        }
        continue;
      }
      if (c === q) return j + 1;
      if (c === '\n' && q !== '`') return j;
      j++;
    }
    return j;
  };
  const regexHere = (j) => {
    if (last === '' || /[(,=:[!&|?{};+\-*%<>~^]/.test(last)) return true;
    if (/[\w$]/.test(last)) return KEYWORDS_BEFORE_REGEX.test(text.slice(Math.max(0, j - 12), j).replace(/\s+$/, ''));
    return false;
  };
  const skipRegex = (j) => {
    let k = j + 1, cls = false;
    while (k < text.length) {
      const c = text[k];
      if (c === '\n') return j + 1;           // not a regular expression after all: a division
      if (c === '\\') { k += 2; continue; }
      if (c === '[') cls = true; else if (c === ']') cls = false;
      else if (c === '/' && !cls) { k++; while (/[a-z]/i.test(text[k] || '')) k++; return k; }
      k++;
    }
    return j + 1;
  };
  while (i < text.length) {
    const c = text[i], n = text[i + 1];
    if (c === '/' && n === '/') { push(from, i, false); let j = text.indexOf('\n', i); if (j < 0) j = text.length; push(i, j, true); i = from = j; continue; }
    if (c === '/' && n === '*') { push(from, i, false); let j = text.indexOf('*/', i + 2); j = j < 0 ? text.length : j + 2; push(i, j, true); i = from = j; continue; }
    if (c === '"' || c === "'" || c === '`') { i = skipString(i); last = 'a'; continue; }
    if (c === '/' && regexHere(i)) { i = skipRegex(i); last = 'a'; continue; }
    if (!/\s/.test(c)) last = c;
    i++;
  }
  push(from, text.length, false);
  return P;
}
function blockPieces(text, open, close) {
  const P = []; let last = 0, i;
  while ((i = text.indexOf(open, last)) >= 0) {
    let j = text.indexOf(close, i + open.length); j = j < 0 ? text.length : j + close.length;
    if (i > last) P.push({ t: text.slice(last, i), comment: false });
    P.push({ t: text.slice(i, j), comment: true }); last = j;
  }
  if (last < text.length) P.push({ t: text.slice(last), comment: false });
  return P;
}
/* A page: its <!-- --> notes, and the CSS notes inside its <style> blocks (2026-09-28: a note there described a
   private tool, and the page's style block was read as code the copy never changes). A <script> block stays code. */
const STYLE = /(<style\b[^>]*>)([\s\S]*?)(<\/style>)/gi;
function htmlPieces(text) {
  const P = []; let last = 0, m;
  STYLE.lastIndex = 0;
  while ((m = STYLE.exec(text))) {
    const s = m.index + m[1].length, e = s + m[2].length;
    P.push(...blockPieces(text.slice(last, s), '<!--', '-->'), ...blockPieces(text.slice(s, e), '/*', '*/'));
    last = e;
  }
  P.push(...blockPieces(text.slice(last), '<!--', '-->'));
  return P;
}
const codePieces = (text, kind) => kind === 'js' ? jsPieces(text) : kind === 'css' ? blockPieces(text, '/*', '*/') : kind === 'html' ? htmlPieces(text) : blockPieces(text, '<!--', '-->');

function cleanComment(t, C, tally) {
  const open = t.startsWith('<!--') ? '<!--' : t.startsWith('/**') ? '/**' : '/*';
  const close = open === '<!--' ? '-->' : '*/';
  const shut = t.endsWith(close) && t.length >= open.length + close.length;
  return open + cleanProse(t.slice(open.length, shut ? t.length - close.length : t.length), C, tally) + (shut ? close : '');
}
function cleanCode(text, kind, C, tally) {
  if (kind === 'hash') {
    /* YAML and shell: only whole comment lines, each run of them as one unit; a trailing # is left alone */
    const lines = text.split('\n'), out = [];
    for (let i = 0; i < lines.length;) {
      if (/^\s*#(?!!)/.test(lines[i])) { const run = []; while (i < lines.length && /^\s*#(?!!)/.test(lines[i])) run.push(lines[i++]); out.push(...cleanRun(run, /^\s*#/, C, tally)); }
      else out.push(lines[i++]);
    }
    return out.join('\n');
  }
  const P = codePieces(text, kind), out = [];
  for (let k = 0; k < P.length; k++) {
    const p = P[k];
    if (!p.comment) { out.push(p.t); continue; }
    if (!p.t.startsWith('//')) { out.push(cleanComment(p.t, C, tally)); continue; }
    /* a run of // lines is one unit, so a sentence wrapped over them goes whole */
    const run = [p.t], seps = [];
    while (k + 2 < P.length && !P[k + 1].comment && /^\n[ \t]*$/.test(P[k + 1].t) && P[k + 2].comment && P[k + 2].t.startsWith('//')) { seps.push(P[k + 1].t); run.push(P[k + 2].t); k += 2; }
    const cleaned = cleanProse(run.map(t => t.slice(2)).join('\n'), C, tally).split('\n');
    out.push(cleaned.map((l, j) => (j ? seps[j - 1] : '') + '//' + l).join(''));
  }
  return out.join('');
}

function cleanText(text, file, C0, tally) {
  const C = { reps: C0.reps.filter(x => !x.files || x.files.test(file)), drops: C0.drops.filter(x => !x.files || x.files.test(file)) };
  if (!C.reps.length && !C.drops.length) return text;
  const kind = kindOf(file);
  return kind === 'prose' ? cleanMarkdown(text, C, tally) : kind === 'data' ? text : cleanCode(text, kind, C, tally);
}

function renamePath(rel, rules) {
  let out = rel;
  rules.filter(r => r.path).forEach(r => Object.entries(r.path).forEach(([from, to]) => {
    out = out.split('/').map(seg => seg === from ? to : seg).join('/');
  }));
  return out;
}
/* a destination inside the copy: relative, and every segment a plain name (not empty, . or ..), so path.join(outDir,
   dest) stays inside outDir on every system */
const plainDest = d => typeof d === 'string' && d !== '' && !path.isAbsolute(d) && !/^[A-Za-z]:/.test(d) && d.split(/[\/\\]/).every(s => s !== '' && s !== '.' && s !== '..');

/* every replace and drop term and pattern, and every folder name the map renames, as the check the read-back runs */
function checksOf(rules) {
  const checks = [];
  rules.forEach(r => {
    if (r.rule === 'replace') {
      (r.find || []).forEach(f => { if (!(r.path && r.path[f])) checks.push({ r, re: replaceRe(r, f, ''), files: filesRe(r), twice: / /.test(f) }); });
      (r.pattern || []).forEach(p => checks.push({ r, re: patternRe(r, p, ''), files: filesRe(r), twice: true }));
    }
    if (r.rule === 'drop') dropRes(r).forEach((re, i) => checks.push({ r, re, with: withRe(r), files: filesRe(r), twice: i >= (r.find || []).length || / /.test(r.find[i]) || (r.with || []).some(w => / /.test(w)) }));
    if (r.path) Object.keys(r.path).forEach(k => checks.push({ r, re: new RegExp('(?<![A-Za-z0-9])' + esc(k) + '(?![A-Za-z0-9])', r.ci ? 'i' : '') }));
  });
  return checks;
}

/* whether a name (or a rule's kind, which is printed too) holds a private detail the way a reader reads it, not
   only by a rule's own match: every replace and drop word and every folder name the map renames, folded and with
   every space and apostrophe taken out, anywhere in the name read the same way (so a digit or another word glued on
   still holds it, and so does a term of two words, or with an apostrophe, written as one), and so does anything
   else given (what the checks found in the text: a pattern's match, glued); and every check again in any case (a
   pattern too) in each folder and file name, read with - _ . as spaces and with a word broken where a capital or a
   digit starts ("OakHollow2" reads "Oak Hollow 2"). found: folded, as fold() leaves them.
   strict, where a name is a red for it (survivors): a word of the list glued onto other letters or a digit inside the
   name's words, its own spaces and apostrophes written or left out, or written as whole words of the name in a row
   ("oak-hollow" for "Oakhollow"); never one made by chance across a separator of the name, out of the end of one of
   its words and the start of the next, which gluing the whole name together finds: that hides the name (a harmless
   excess) but is no word a reader reads. Every check in any case is the same in both readings */
const nearRe = t => new RegExp(esc(t).replace(/ /g, ' ?'));
const wholeRun = (words, g) => words.some((w, i) => { let s = ''; for (let j = i; j < words.length && s.length < g.length; j++) { s += words[j]; if (s === g) return true; } return false; });
function seenIn(rules, checks) {
  const terms = rules.filter(r => r.rule === 'replace' || r.rule === 'drop').flatMap(r => Array.isArray(r.find) ? r.find : [])
    .concat(rules.flatMap(r => r.path && typeof r.path === 'object' ? Object.keys(r.path) : [])).filter(t => typeof t === 'string').map(fold).filter(Boolean);
  const plain = terms.map(t => t.replace(/ /g, '')), near = terms.map(nearRe), nearOf = new Map();
  const anyCase = checks.map(c => new RegExp(c.re.source, c.re.flags.replace(/[gi]/g, '') + 'i'));
  const views = seg => { const sp = seg.replace(/[-_.]+/g, ' '); return [seg, sp, sp.replace(/\p{Ll}(?=\p{Lu})|\p{L}(?=\p{N})|\p{N}(?=\p{L})/gu, '$& ')]; };
  return (name, found = [], strict = false) => {
    const segs = String(name).split('/');
    if (anyCase.some(re => segs.some(seg => views(seg).some(v => re.test(v))))) return true;
    if (!strict) { const flat = glue(name); return plain.some(t => flat.includes(t)) || found.some(t => flat.includes(t.replace(/ /g, ''))); }
    const folded = fold(name), words = folded.split(' '), re = t => { if (!nearOf.has(t)) nearOf.set(t, nearRe(t)); return nearOf.get(t); };
    return near.some(x => x.test(folded)) || found.some(t => re(t).test(folded)) || plain.concat(found.map(t => t.replace(/ /g, ''))).some(g => wholeRun(words, g));
  };
}

/* the read-back: every replace and drop term and pattern, anywhere in the copy (code strings included)
   and in every file name — reported as rule id + kind + file:line, never the term.
   bare (the private-term check, whose lines land on a public log): every file is named by its place and fingerprint
   and every rule by its number alone, so no line holds anything read from a name or a kind, however it is spelt.
   An entry may also carry: label, where it is when it is not a file of the tree read (a commit's message, which has no
   file and no name; a file as a commit left it), said in place of its place; lines, the only line numbers whose
   matches count (the lines a commit added: a line it kept was read where it was added); and nameRead: false, for a
   name that is not new there. The list returned carries masked: each file whose name is not printed, by the path
   its fingerprint is taken from, so no other line about the copy prints it either */
function survivors(files, rules, bare = false) {
  const checks = checksOf(rules);
  /* first every match in every file's text, so what a pattern found anywhere is known before any name is printed */
  const found = files.map(({ file, text, lines }) => {
    const H = [];
    if (text == null) return H;
    const spaced = text.replace(/_/g, ' ');
    checks.forEach(c => {
      /* a "files" limit names paths, and a commit's message is not one */
      if (c.files && (file == null || !c.files.test(file))) return;
      const g = new RegExp(c.re.source, c.re.flags.replace('g', '') + 'g');
      /* a pattern, and a term of two words, are read a second time with each underscore as a space, as a name is read
         below: a pattern brings its own word edges (\b counts an underscore as a letter), and an underscore may join the
         two words (two_words). A line the first reading named for this check is not named again. The copy's cleaning does
         not read so: what only this finds is a red to put right by hand, never rewritten */
      const seen = new Set();
      (spaced !== text && c.twice ? [text, spaced] : [text]).forEach((t, again) => {
        let m;
        g.lastIndex = 0;
        while ((m = g.exec(t))) {
          if (m[0] === '') { g.lastIndex++; continue; }
          if (c.with) { const [x, y] = sentenceSpan(t, m.index); if (!c.with.test(t.slice(x, y))) continue; }
          const line = t.slice(0, m.index).split('\n').length, last = line + m[0].split('\n').length - 1;
          if (lines) { let added = false; for (let k = line; k <= last && !added; k++) added = lines.has(k); if (!added) continue; }
          if (again && seen.has(line)) continue;
          seen.add(line);
          H.push({ c, m: m[0], line });
        }
      });
    });
    return H;
  });
  const sees = seenIn(rules, checks), matched = [...new Set(found.flat().map(h => fold(h.m)).filter(Boolean))];
  /* a name holds a word of the list the way a reader reads it: in any case, without its accents, with anything but a
     letter or a digit as a space, and the word whole (a place's name in lower case in "docs/<place>-moving-day.md").
     Whole words only, for the rule it names: a word glued onto other letters or a digit is found below, as a name the
     reading hides, and is a red there too */
  const readerWords = rules.filter(r => r && (r.rule === 'replace' || r.rule === 'drop')).flatMap(r => (Array.isArray(r.find) ? r.find : []).map(t => ({ r, t: fold(t) })))
    .filter(x => x.t).map(x => ({ r: x.r, re: new RegExp('(?:^| )' + esc(x.t) + '(?: |$)') }));
  const P = [];
  P.masked = new Map();
  files.forEach((e, i) => {
    const { file, n, from, label } = e;
    /* a file name: each folder and file name read with - _ . as spaces; a rule's "files" scope does not
       apply here, because a name is published whatever the rule was written for. A rule's own match is a red, and
       so, where no rule's own match is, is a word of the list whole as a reader reads it (readerWords). A name that
       holds ANY rule's detail as a reader would read it (seenIn), or anything a check found in any file's text, is
       never printed, not even in part and not on the lines about its text: every line about that file names it by
       its place in git ls-files order (n, or its place in the list given) and the fingerprint of its path (from:
       the original a copied file was made from), which FIND_HINT turns back into its name */
    const read = file != null && e.nameRead !== false, segs = read ? file.split('/') : [];
    let named = checks.filter(c => segs.some(seg => c.re.test(seg) || c.re.test(seg.replace(/[-_.]+/g, ' '))));
    if (read && !named.length) named = readerWords.filter(x => x.re.test(fold(file))).slice(0, 1);
    const hidden = file != null && (named.length > 0 || sees(file, matched));
    if (hidden && !label) P.masked.set(file, from || file);
    const place = label || 'file ' + (n || i + 1) + ' in git ls-files order, fingerprint ' + fingerprint(from || file);
    const where = bare ? place + (file != null ? ' (no name is printed on a public log)' : '') : label ? place : hidden ? place + ' (its name holds a private detail, so it is not printed)' : null;
    const rule = c => 'rule #' + c.r.id + (bare ? '' : ' (' + c.r.kind + ')');
    named.forEach(c => P.push(rule(c) + ': a file name carries it: ' + where));
    /* a name the reading above hides, where no rule's own match and no whole word named it and nothing in its text, is
       a red by seenIn's strict reading: a word of the list glued straight onto other letters or a digit inside one of
       the name's words ("<place>map.png", "<place>2.png"), what a check finds in it in any case, or what a check found
       in any text. Only a word made by chance across a separator of the name, out of the end of one word and the start
       of the next, is hidden and not a red. A short word of the list inside a longer one ("ab" in "tabs") is a red
       too: rename the file, or make the word in the list longer */
    if (read && hidden && !named.length && !found[i].length && sees(file, matched, true)) P.push('a file name holds a private detail: ' + where);
    found[i].forEach(({ c, line }) => P.push(rule(c) + ' survives at ' + (where ? 'line ' + line + ' of ' + where : file + ':' + line)
      + (bare || label || kindOf(file) === 'prose' ? '' : ' (' + (kindOf(file) === 'data' ? 'a data file, never rewritten' : 'in code: a string or code is never rewritten') + '; decide it)')));
  });
  return P;
}

/* a rule limited by "files" looks only in the text of the paths that limit matches: one that matches none of the
   files whose text was read (written wrong, or matching only pictures) cleans nothing and looks for its words
   nowhere. The check and the copy refuse it by this one reading, each in its own words; '' when no rule does */
function scopeFault(rules, files, where, so) {
  const texts = files.filter(f => f.text != null);
  const i = rules.findIndex(r => r.rule !== 'keep' && r.files !== undefined && !texts.some(f => new RegExp(r.files).test(f.file)));
  return i < 0 ? '' : ruleName(rules[i], i) + ' is limited by "files" to paths that match none of the ' + texts.length + ' ' + where + ', so ' + so;
}

/* root: the repository the copy is made from; only the self-test names another one, a repository it makes itself */
function run(mapFile, outDir, manifestFile, root = ROOT) {
  if (!mapFile || !outDir) throw new Error('usage: --map <file outside the repo> --out <folder outside the repo> [--manifest <file>]');
  /* the output folder is read once, as a person reads it: "<shortcut>/../<name>" is <name> beside the shortcut, which is
     where every write below puts the copy (path.join reads a name so), while the system would look and make where the
     shortcut leads. So the look, the make and every write use this one name, and a folder already standing beside the
     shortcut is refused, never written into */
  outDir = path.resolve(outDir);
  /* so is the map's name: the system reads a .. that follows a shortcut from where the shortcut leads, path.resolve from
     the name as written, so --map hop/../map.json was asked about in one folder and read from another, which could be
     another checkout's own */
  mapFile = path.resolve(mapFile);
  if (inside(mapFile, root)) throw new Error('the map is inside the repository: it must never be, not even untracked');
  if (inside(outDir, root)) throw new Error('the output folder is inside the repository: put it outside');
  /* the copy goes only into a new folder it makes itself, and empties none: whatever already stands at the name
     is refused, a folder, a file or a shortcut (even one that leads nowhere), and the folder it goes in must already be
     a folder, so the copy makes one folder and no more. The folder is made after every read that can fail, below */
  if (inside(root, outDir)) throw new Error('the output folder holds this repository: name a new folder outside it');
  let st;
  try { st = standsAt(outDir); } catch (e) { throw new Error('whether something stands at the output folder\'s name cannot be read (' + (e.code || e.name) + '), so nothing was written: name a new folder you can read'); }
  if (st) throw new Error('something already stands at the output folder\'s name (' + (st.isSymbolicLink() ? 'a shortcut' : st.isDirectory() ? 'a folder' : 'a file') + '), and the copy goes only into a new folder it makes itself, emptying none: name a new folder');
  let up = null;
  try { up = fs.statSync(path.dirname(path.resolve(outDir))); } catch (e) { /* refused just below */ }
  if (!up || !up.isDirectory()) throw new Error('the folder the output folder goes in does not exist or is not a folder: make it first, outside every repository, so the copy makes one folder and no more');
  /* the copy goes outside every git checkout, and the map is kept outside every one: the tests above ask only about
     this repository, by the names as written, and a plain --out into another checkout was taken. Each is asked of a
     folder by its real path, so a shortcut on the way is followed to where the folder really is: the output folder's
     parent (the folder itself is made below), and the folder the map really stands in (its own name may be a shortcut
     too; a map that is not there is asked by its folder, and refused below when it is read). What cannot be looked at
     is refused, never taken for no checkout */
  let outCheckout, mapCheckout;
  try { outCheckout = checkoutAbove(path.dirname(path.resolve(outDir))); } catch (e) { throw new Error('whether the output folder is inside a git checkout cannot be read (' + (e.code || e.name) + '), so nothing was written: name a folder you can read'); }
  if (outCheckout) throw new Error('the output folder would be inside a git checkout (' + shownPath(outCheckout) + ', by its real path) — the copy goes outside every repository: name a new folder outside every repository');
  try { mapCheckout = checkoutAbove(path.dirname(standsAt(mapFile) ? fs.realpathSync.native(mapFile) : mapFile)); } catch (e) { throw new Error('whether the map is inside a git checkout cannot be read (' + (e.code || e.name) + '), so nothing was written: name a map you can read'); }
  if (mapCheckout) throw new Error('the map is inside a git checkout (' + shownPath(mapCheckout) + ', by its real path) — it must never be inside any repository, not even untracked');
  const rules = readMap(mapFile);
  /* the allowed list: one --manifest names outside the repository is the person's own file, read as it stands, like the
     map. The repository's own (scripts/public-manifest.txt, read when --manifest is left off), and any list inside the
     repository, is read from the last commit below, like every file the copy writes: read from the working folder,
     a line added there and hidden by skip-worktree published a file the committed list does not name, under an OK line
     saying changes not committed are not in the copy, and a named pipe at its place made the copy wait without end */
  const listFile = path.resolve(manifestFile || path.join(root, 'scripts', 'public-manifest.txt'));
  const listAt = inside(listFile, root) ? path.relative(root, listFile).split(path.sep).join('/') : null;
  let allow = listAt === null ? readManifest(listFile) : null;
  const C = compile(rules);
  const counts = {};
  const tally = (r, what) => { const k = '#' + r.id + ' ' + r.kind + ' ' + what; counts[k] = (counts[k] || 0) + 1; };
  /* THE LAST COMMIT, never the working folder: what stood in the working folder in a file's place went into the
     copy (one .gitattributes line made a fresh clone write a listed file in UTF-32, which the copy took for a picture and
     never cleaned, and printed OK). So every file is read from the last commit, and before anything is written the copy
     refuses a repository with no commit, a merge left in conflict, and changes staged but not committed: with none of
     those, git ls-files lists exactly the last commit's files in its order, so every sentence's place stays true */
  const head = spawnSync('git', [STORED, 'rev-parse', '--verify', '-q', 'HEAD^{commit}'], { cwd: root, env: gitEnv(), encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });
  if (head.error) throw new Error('git could not be run (' + (head.error.code || head.error.name) + '), so nothing was written');
  const commit = String(head.stdout || '').trim();
  /* git rev-parse --verify -q exits 1 for a HEAD with no commit, and 128 where it reads no repository at all (not one, or
     one git will not read: another account's, without safe.directory), which committing would not mend */
  if (head.status === 1) throw new Error('the repository has no commit yet, and the copy is made only from the last commit, so nothing was written: commit, then copy');
  if (head.status !== 0 || !/^[0-9a-f]{40,64}$/.test(commit)) throw new Error('git could not read the repository the copy is made from (git exit ' + head.status + '): it is not a git repository, or git will not read it, so nothing was written');
  /* the folder the copy is made from is the top of its repository: git ls-files names a file from the folder it runs in,
     and the last commit names it from the top, so in a folder of a larger repository a listed docs/a.md was read as the
     larger repository's docs/a.md, a file the list does not name */
  const prefix = spawnSync('git', ['rev-parse', '--show-prefix'], { cwd: root, env: gitEnv(), encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });
  if (prefix.status !== 0 || String(prefix.stdout || '').trim() !== '') throw new Error('the folder the copy is made from is inside a repository, not at its top, where git ls-files and the last commit would name a file by different paths, so nothing was written: copy from the top of its own repository');
  if (execFileSync('git', ['ls-files', '-u', '-z'], { cwd: root, env: gitEnv(), maxBuffer: 64 * 1024 * 1024 }).length) throw new Error('a merge is left in conflict in the repository, so nothing was written: finish or abort it, then copy');
  const staged = spawnSync('git', [STORED, 'diff', '--cached', '--quiet', '--ignore-submodules=none', commit, '--'], { cwd: root, env: gitEnv(), stdio: 'ignore' });
  if (staged.status === 1) throw new Error('changes are staged but not committed, so nothing was written: commit them or unstage them, then copy');
  if (staged.status !== 0) throw new Error('whether changes are staged could not be read (' + (staged.error ? staged.error.code : 'git exit ' + staged.status) + '), so nothing was written');
  /* the last commit's tree, read before the folder is made. A link (mode 120000) is told by the commit, never by the
     working folder: where links are not made (Windows without the right to make them, or core.symlinks false) git writes
     one out as a plain file holding the path it points at */
  const tree = readTree(root, commit);
  if (allow === null) {
    const e = tree.get(listAt), named = 'the allowed list (' + shownPath(listAt) + ')';
    if (!e || e.type !== 'blob' || e.mode === '120000') throw new Error(named + ' is not a file in the last commit, and the copy reads it only from there, so nothing was written: commit it, then copy');
    const b = readBlobs(root, [e.oid]).get(e.oid);
    if (!b) throw new Error(named + ' could not be read from the last commit (MISSING), so nothing was written');
    allow = manifestLines(b.toString('utf8'));
  }
  const tracked = execFileSync('git', ['ls-files', '-z'], { cwd: root, env: gitEnv(), encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 }).split('\0').filter(Boolean);
  const overlay = tracked.filter(f => f.startsWith(OVERLAY + '/'));
  const list = tracked.filter(f => !f.startsWith(OVERLAY + '/') && allow.some(re => re.test(f)));
  const unused = allow.filter(re => !tracked.some(f => re.test(f))).map(re => re.source);
  /* where each file lands, worked out once before the folder is made: every destination must stay inside the copy's
     folder. ruleFault refuses a map whose new name could leave it, so this refusal is defense in depth; a tracked name
     holding \..\ (a plain name on Linux and on a Mac, a step out on Windows) still reaches it. A file is named by its
     original's place in git ls-files, because its name may hold a private detail */
  const at = new Map(tracked.map((f, i) => [f, i + 1]));   /* a masked name is reported by its original's place */
  const dests = list.map(rel => [rel, renamePath(rel, rules)]).concat(overlay.map(rel => [rel, rel.slice(OVERLAY.length + 1)]));
  const astray = dests.find(([, dest]) => !plainDest(dest));
  if (astray) throw new Error('a file would be written outside the copy\'s folder (file ' + at.get(astray[0]) + ' in git ls-files order), so nothing was written');
  /* the bytes git stores for every file the copy writes, read before the folder is made */
  const blobs = readBlobs(root, dests.map(([rel]) => tree.get(rel)).filter(e => e && e.type === 'blob' && e.mode !== '120000').map(e => e.oid));
  try { fs.mkdirSync(outDir); } catch (e) { throw new Error(e.code === 'EEXIST' ? 'something appeared at the output folder\'s name after it was looked at, so nothing was written: name a new folder' : 'the output folder could not be made (' + (e.code || e.name) + '), so nothing was written'); }
  const written = new Map();
  let binaries = 0, changed = 0;
  const put = (rel, dest) => {
    /* every file is what the last commit holds, read from git: the working folder is never opened, looked at or followed
       for it. A file the commit keeps as a link stops the copy, and so does a submodule; a file the commit does not hold
       (git add -N lists one), or whose stored bytes git does not have, stops it with unreadable()'s sentence, and is
       never skipped */
    const e = tree.get(rel);
    if (e && e.mode === '120000') throw new Error(throughLink(rel, tracked));
    if (e && e.type === 'commit') throw new Error(submodule(rel, tracked));
    if (!e || e.type !== 'blob') throw new Error(unreadable(rel, tracked, { code: 'NOTINCOMMIT' }));
    const buf = blobs.get(e.oid);
    if (!buf) throw new Error(unreadable(rel, tracked, { code: 'MISSING' }));
    fs.mkdirSync(path.dirname(path.join(outDir, dest)), { recursive: true });
    /* the mode is the commit's: executable where it says 100755, and not anywhere else */
    const mode = e.mode === '100755' ? 0o755 : 0o644;
    /* a picture, and text in UTF-16, are copied byte for byte and never rewritten; what the UTF-16 says is still read back */
    const src = textOf(buf);
    if (src === null && TEXTNAME.test(rel)) throw new Error(textNamedPicture(rel, tracked));
    if (src === null || utf16(buf)) {
      fs.writeFileSync(path.join(outDir, dest), buf); try { fs.chmodSync(path.join(outDir, dest), mode); } catch (err) {}
      if (src === null) binaries++; written.set(dest, { from: rel, text: src, orig: buf }); return;
    }
    const out = cleanText(src, dest, C, tally);
    if (out !== src || dest !== rel) changed++;
    fs.writeFileSync(path.join(outDir, dest), out);
    try { fs.chmodSync(path.join(outDir, dest), mode); } catch (err) {}
    written.set(dest, { from: rel, text: out, orig: buf });
  };
  /* from here on the new folder holds what was copied: an error below is marked, so the command line says the copy is
     left there, as it does before each FAIL of its own */
  try {
    dests.forEach(([rel, dest]) => put(rel, dest));
  } catch (e) { e.copyLeft = true; throw e; }
  const files = [...written].map(([file, w]) => ({ file, text: w.text, n: at.get(w.from), from: w.from }));
  const scope = scopeFault(rules, files, 'text files in the copy', 'it cleaned nothing and its words were looked for nowhere');
  if (scope) throw Object.assign(new Error(scope), { copyLeft: true });
  return { rules, counts, commit, tracked: tracked.length, copied: list.length, overlay: overlay.length, changed, binaries, unused,
    pairs: [...written].map(([file, w]) => ({ file, from: w.from, orig: w.orig })), left: survivors(files, rules) };
}

/* THE DIFF CHECK (--check-code <path to acorn>): proves the copy changed no code. It does not trust this
   file's own comment-finder: JavaScript is read by a real parser (acorn, installed OUTSIDE the repository,
   never a dependency of it) and every token outside comments must match the original, in order, and so must
   whether a line break stands before it (2026-10-16: a comment rewrapped after a return passed as comments only,
   and the function then returned nothing). CSS, HTML, YAML and shell must match once their comments are
   stripped; data and images must match byte for byte. Prose is reported by how many lines changed, never by
   what they said. The original is the bytes the copy read from the last commit, handed in with each pair; the working
   folder is never opened here. */
function checkCode(pairs, outDir, acornPath) {
  const acorn = require(path.resolve(acornPath));
  /* each token is its kind and value, led by a line break when a line terminator (\n, \r, U+2028, U+2029) stands
     between it and the token before, in whitespace or inside a comment: a line break can end a statement, so a
     comment that gains or loses one there is a change to the code, not to a comment */
  const toks = src => {
    for (const sourceType of ['script', 'module']) {
      try {
        let end = null;
        return [...acorn.tokenizer(src, { ecmaVersion: 'latest', sourceType, allowHashBang: true, allowReturnOutsideFunction: true })].map(t => {
          const br = end !== null && /[\n\r\u2028\u2029]/.test(src.slice(end, t.start));
          end = t.end;
          return (br ? '\n' : '') + t.type.label + ':' + JSON.stringify(t.value);
        });
      }
      catch (e) { /* try the other kind of file */ }
    }
    return null;
  };
  const HEREDOC = /(?<!<)<<(?!<)-?[ \t]*(?:'([^'\n]+)'|"([^"\n]+)"|\\?([\w-]+))/;   // its word: quoted, escaped or bare
  const strip = {
    css: t => t.replace(/\/\*[\s\S]*?\*\//g, ''),
    html: t => t.replace(STYLE, (x, a, b, c) => a + b.replace(/\/\*[\s\S]*?\*\//g, '') + c).replace(/<!--[\s\S]*?-->/g, ''),
    /* a # line is a comment only where YAML or the shell reads one, and every other line is kept, so a copy that
       rewrites it is code changed. In a YAML file the text of a block (key: | or key: >) is kept whole, unless the key
       is run:, whose text is a script (2026-10-16: a heading in an env: block was rewritten and called comments only).
       In a script, a line inside a heredoc is kept: from the line that opens it (<<WORD, <<-WORD, <<'WORD', <<"WORD";
       a <<< here-string opens none) to the line that is its word alone after any indent, and one that never closes
       keeps every line. So is a line inside a quoted string that runs over lines (the same day, a heading in an
       echo "…" over three lines) */
    hash: (t, file) => {
      const yml = /\.ya?ml$/i.test(file || '');
      let block = yml ? null : { col: -1, sh: true }, end = null, q = [];
      return t.split('\n').filter(l => {
        if (block && yml && l.trim() && l.search(/\S/) <= block.col) { block = null; end = null; q = []; }
        if (!block) {
          const b = l.match(/^(\s*(?:-\s+)?)(?:([\w.-]+)\s*:\s*)?[|>][-+0-9]*\s*(?:#.*)?$/);
          if (b && (b[2] || /-\s+$/.test(b[1]))) block = { col: b[2] ? b[1].length : b[1].indexOf('-'), sh: b[2] === 'run' };
          return !/^\s*#(?!!)/.test(l);
        }
        if (!block.sh) return true;
        if (end !== null) { if (l.replace(/^\s+/, '') === end) end = null; return true; }
        const top = () => q[q.length - 1], inside = q.length > 0 && top() !== '(';
        if (!inside && /^\s*#/.test(l)) return /^\s*#!/.test(l);
        for (let i = 0; i < l.length; i++) {      // the quotes still open, and $( … ) inside them, which quotes anew
          const c = l[i], o = top();
          if (o === "'") { if (c === "'") q.pop(); }
          else if (c === '\\') i++;
          else if (c === '$' && l[i + 1] === '(') { q.push('('); i++; }
          else if (o === '"') { if (c === '"') q.pop(); }
          else if (c === "'" || c === '"') q.push(c);
          else if (o === '(' && (c === '(' || c === ')')) { if (c === '(') q.push(c); else q.pop(); }
          else if (c === '#' && (i === 0 || /[\s;|&()]/.test(l[i - 1]))) break;
        }
        const h = !inside && l.match(HEREDOC); if (h) end = h[1] || h[2] || h[3];
        return true;
      }).join('\n');
    },
  };
  const R = { same: 0, codeOk: 0, unparsed: [], codeChanged: [], dataChanged: [], prose: [], added: 0 };
  pairs.forEach(({ file, from, orig }) => {
    /* the original is the bytes the copy read from the last commit, handed in with the pair: the working folder is never
       opened here, where a pipe would be waited on without end and an edit or a link compared in the commit's place */
    if (!Buffer.isBuffer(orig)) throw new Error('the diff check was handed no original for a file, and it never reads one from the working folder');
    const a = orig, b = fs.readFileSync(path.join(outDir, file));
    /* a file written for the public copy is checked like the rest: the copy rewrites its comments too */
    const added = from.startsWith(OVERLAY + '/');
    if (added) R.added++;
    if (a.equals(b)) { if (!added) R.same++; return; }
    const kind = kindOf(file), A = a.toString('utf8'), B = b.toString('utf8');
    if (kind === 'prose') {
      const seen = new Map(); A.split('\n').forEach(l => seen.set(l, (seen.get(l) || 0) + 1));
      const n = B.split('\n').filter(l => { const k = seen.get(l) || 0; if (k) { seen.set(l, k - 1); return false; } return true; }).length;
      R.prose.push({ file, lines: n }); return;
    }
    if (kind === 'js') {
      const ta = toks(A), tb = toks(B);
      if (!ta) { R.unparsed.push(file); return; }
      if (!tb || ta.length !== tb.length || ta.some((t, i) => t !== tb[i])) R.codeChanged.push(file); else R.codeOk++;
      return;
    }
    if (strip[kind]) { if (strip[kind](A, file) === strip[kind](B, file)) R.codeOk++; else R.codeChanged.push(file); return; }
    R.dataChanged.push(file);
  });
  return R;
}

function selftest() {
  const bad = [];
  let total = 0;
  const mark = (ok, what, why) => { total++; console.log((ok ? '  ok   ' : '  FAIL ') + what + (ok ? '' : '  (' + why + ')')); if (!ok) bad.push(what); };
  /* made-up terms, assembled here so no real one is ever in this file */
  const T = { who: 'Zo' + 'rblax', town: 'Qwerty' + 'ville', sick: 'glim' + 'pox', pet: 'Bis' + 'cuit', ini: 'Z' + 'Q' };
  const lo = T.who.toLowerCase();
  const rules = [
    { id: 1, kind: 'pet-name', rule: 'keep', find: [T.pet] },
    { id: 3, kind: 'partner', rule: 'replace', find: [T.who, 'for-' + lo], to: '[partner]', path: { ['for-' + lo]: 'for-partner' } },
    { id: 31, kind: 'partner', rule: 'replace', find: [T.ini], to: '[partner]', ci: true, suffix: ['s'] },
    { id: 4, kind: 'health', rule: 'drop', find: [T.sick], note: 'A household restriction was raised as an example.' },
    { id: 5, kind: 'place', rule: 'replace', find: [T.town, 'Two Words'], to: '[city]' },
  ];
  const C = compile(rules);
  const clean = (s, f) => cleanText(s, f || 'a.md', C, () => {});
  const NOTE = '[A household restriction was raised as an example.]';
  let o;
  o = clean('We met ' + T.who + ' in ' + T.town + '.');
  mark(o === 'We met [partner] in [city].', 'a name and a place become their stand-ins', o);
  o = clean(T.who + "'s idea");
  mark(o === "[partner]'s idea", 'a possessive keeps its shape', o);
  o = clean('Mega' + T.who + 'X stays');
  mark(o === 'Mega' + T.who + 'X stays', 'a replace matches whole words only', o);
  o = clean('ask ' + T.ini.toLowerCase() + ' and ' + T.ini[0] + T.ini[1].toLowerCase() + ' and ' + T.ini);
  mark(o === 'ask [partner] and [partner] and [partner]', 'a case-free rule catches every capitalisation', o);
  o = clean(T.ini + 's game');
  mark(o === '[partner]s game', 'a listed ending (a plural with no apostrophe) is caught, and kept', o);
  o = clean(T.ini.toLowerCase() + 'á stays');
  mark(o === T.ini.toLowerCase() + 'á stays', 'a letter with an accent is part of the word: a longer word is not cut into', o);
  o = clean('Good start. She has ' + T.sick + ' so avoid it. Then more.');
  mark(o === 'Good start. ' + NOTE + ' Then more.', 'a drop takes out only its sentence and leaves a bracketed note', o);
  o = clean('Good start. She has\n' + T.sick + ' so we\navoid it. Then more.\n\nNext paragraph.');
  mark(o === 'Good start. ' + NOTE + ' Then more.\n\nNext paragraph.', 'a sentence broken over lines is dropped whole, and the paragraph break stays', JSON.stringify(o));
  o = clean('- She has ' + T.sick + '\n  at home\n- Next item.');
  mark(o === '- ' + NOTE + '\n- Next item.', 'a list item keeps its marker, and the next item is untouched', JSON.stringify(o));
  o = clean('## Why ' + T.sick + '\nShe avoids it.');
  mark(o === '## ' + NOTE + '\nShe avoids it.', 'a heading is its own unit: a drop in it never eats the paragraph below', JSON.stringify(o));
  o = clean('---\nname: x\ndescription: when ' + T.who + ' asks\n---\nBody.');
  mark(o === '---\nname: x\ndescription: when [partner] asks\n---\nBody.', 'front matter keeps every key', JSON.stringify(o));
  o = clean('> She has\n> ' + T.sick + ' at home.\n> Fine.');
  mark(o === '> ' + NOTE + '\n> Fine.', 'a quote wrapped over lines is one unit and keeps its >', JSON.stringify(o));
  o = clean('| 2026 | she has ' + T.sick + ' | done |');
  mark(o === '| 2026 | ' + NOTE + ' | done |', 'a drop inside a table stays inside its cell', o);
  o = clean('const x = "' + T.who + '"; // asked by ' + T.who + '\n/* ' + T.town + ' */ f();', 'x.js');
  mark(o === 'const x = "' + T.who + '"; // asked by [partner]\n/* [city] */ f();', 'in code only comments change, a string never does', o);
  o = clean('x();\n  // She has\n  // ' + T.sick + ' at home.\n  // Fine.\ny();', 'x.js');
  mark(o === 'x();\n  // ' + NOTE + '\n  // Fine.\ny();', 'a sentence wrapped over // lines goes whole, and the code around it is untouched', JSON.stringify(o));
  o = clean('const r = /["\'/]/g; const s = "// ' + T.who + '"; // ' + T.who, 'x.js');
  mark(o === 'const r = /["\'/]/g; const s = "// ' + T.who + '"; // [partner]', 'a regular expression and a // inside a string are never taken for a comment', o);
  o = clean('const t = `a ${f("/*")} b`; /* ' + T.town + ' */', 'x.js');
  mark(o === 'const t = `a ${f("/*")} b`; /* [city] */', 'a template literal is stepped over whole', o);
  o = clean('url: "a"  # by ' + T.town + '\n# made in ' + T.town + '\n#!/bin/sh', 'w.yml');
  mark(o === 'url: "a"  # by ' + T.town + '\n# made in [city]\n#!/bin/sh', 'yaml: a whole comment line is cleaned; a trailing comment and a value are not', o);
  o = clean('<p>' + T.town + '</p><!-- ' + T.town + ' -->', 'p.html');
  mark(o === '<p>' + T.town + '</p><!-- [city] -->', 'html: only comments change', o);
  o = clean('<style>\n.a{color:red} /* made in ' + T.town + ' */\n.' + T.town + '{}\n</style><p>' + T.town + '</p>', 'p.html');
  mark(o === '<style>\n.a{color:red} /* made in [city] */\n.' + T.town + '{}\n</style><p>' + T.town + '</p>', 'html: a note inside a style block is cleaned; the style rules and the page text are not', o);
  const leftS = survivors([{ file: 'p.html', text: '<style>.' + T.town + '{}</style>' }], rules);
  mark(leftS.length === 1 && /p\.html:1 \(in code/.test(leftS[0]), 'html: a detail in a style RULE is red, not rewritten', JSON.stringify(leftS));
  o = clean('{"a":"' + T.town + '"}', 'd.json');
  mark(o === '{"a":"' + T.town + '"}', 'a data file is never rewritten', o);
  const left0 = survivors([{ file: 'x.js', text: 'const x = "' + T.who + '";' }, { file: 'd.json', text: '{"a":"' + T.town + '"}' }], rules);
  mark(left0.length === 2 && /x\.js:1 \(in code/.test(left0[0]) && /d\.json:1 \(a data file/.test(left0[1]) && left0.every(l => l.indexOf(T.who) < 0 && l.indexOf(T.town) < 0), 'a detail left in code or data is red, and named without the term', JSON.stringify(left0));
  o = clean('the pet ' + T.pet + ' stays');
  mark(o === 'the pet ' + T.pet + ' stays', 'a keep rule changes nothing', o);
  o = renamePath('docs/for-' + lo + '/A.md', rules);
  mark(o === 'docs/for-partner/A.md', 'a folder is renamed by the map', o);
  o = clean('see docs/for-' + lo + '/A.md');
  mark(o === 'see docs/for-partner/A.md', 'a link to the renamed folder follows it', o);
  const lp = survivors([{ file: 'docs/rooms/' + T.ini.toLowerCase() + '-office.md', text: 'fine' }], rules);
  mark(lp.length === 1 && lp[0].indexOf(T.ini.toLowerCase() + '-') < 0, 'a mapped name inside a file name is red, and the name is not printed whole', JSON.stringify(lp));
  const lb = survivors([{ file: 'a.md', text: 'fine' }, { file: 'docs/' + T.town + '/notes.md', text: 'about ' + T.sick, n: 7 }], rules);
  mark(lb.length === 2 && lb.every(l => l.indexOf(T.town) < 0 && l.indexOf(T.sick) < 0 && /file 7 in git ls-files order/.test(l)), 'a file whose name and text both hold a detail is named by its place in git ls-files order on every line, never by its name', JSON.stringify(lb));
  /* names a rule's own match misses and a reader does not: lower case, no accent, a digit glued on, a renamed folder in another case */
  const acc = 'Bra' + 'ñoville', den = 'plo' + 'vik-den';
  const RN = rules.concat([{ id: 6, kind: 'place', rule: 'replace', find: [acc], to: '[city]' }, { id: 8, kind: 'home', rule: 'replace', find: [den], to: '[home]', path: { [den]: 'den' } }]);
  const ln = survivors([{ file: 'docs/rooms/' + T.town.toLowerCase() + '-office.md', text: '# The ' + T.town + ' office' }, { file: 'docs/bra' + 'noville-trip.md', text: 'We drove to ' + acc + ' on Sunday.' },
    { file: 'docs/letters/' + lo + '2.md', text: 'Dear ' + T.who + ',' }, { file: 'docs/Plo' + 'vik_Den/notes.md', text: 'about ' + T.who }, { file: 'docs/b.md', text: 'about ' + T.who }], RN);
  const plainLow = s => s.normalize('NFKD').replace(/\p{M}/gu, '').toLowerCase();
  const carried = ln.filter(l => /: a file name carries it: /.test(l)).map(l => (l.match(/ file (\d+) in git ls-files order/) || [])[1]).join(',');
  mark(ln.length === 8 && carried === '1,2,4' && ln.slice(0, 7).every(l => / file [1-4] in git ls-files order/.test(l) && [T.town, 'bra' + 'noville', lo, 'plo' + 'vik'].every(t => plainLow(l).indexOf(plainLow(t)) < 0)) && /docs\/b\.md:1$/.test(ln[7]),
    'a name a reader would recognise is not printed, whatever its case, accents, separators or a digit glued on, and one holding a word of the list whole is red; a name with nothing in it still is printed', JSON.stringify(ln));
  /* a term of two words, or with an apostrophe in it, glued together in a name: a reader still reads it there */
  const two = 'Zib' + ' Marrow', apo = 'O\'Va' + 'rrix', glued = s => s.replace(/[ ']/g, '');
  const RG = [{ id: 11, kind: 'place', rule: 'replace', find: [two], to: '[city]' }, { id: 12, kind: 'partner', rule: 'replace', find: [apo], to: '[partner]', ci: true }];
  const lg = survivors([{ file: 'docs/' + glued(two) + '-notes.md', text: 'We sailed to ' + two + '.' }, { file: 'docs/letters/' + glued(apo).toLowerCase() + '.md', text: 'Dear ' + apo + ',' },
    { file: 'docs/b.md', text: 'about ' + two }], RG);
  mark(lg.length === 3 && lg.slice(0, 2).every((l, k) => l.indexOf('file ' + (k + 1) + ' in git ls-files order') > 0 && [two, apo].every(t => l.toLowerCase().indexOf(glued(t).toLowerCase()) < 0)) && /docs\/b\.md:1$/.test(lg[2]),
    'a term of two words or with an apostrophe, glued together in a name, still keeps the name from print; a clean name with the term only in its text is still printed', JSON.stringify(lg));
  /* the printed lookup turns a fingerprint back into a name from any folder of the clone, not only from its top */
  const clone = fs.mkdtempSync(path.join(require('os').tmpdir(), 'clean-copy-find-'));
  const noGitEnv = Object.fromEntries(Object.entries(process.env).filter(([k]) => !/^GIT_/.test(k)));
  /* a throwaway repository's git: no hooks, no signing, a made-up author, whatever the person's own git settings */
  const labGit = (cwd, ...a) => execFileSync('git', ['-c', 'user.name=lab', '-c', 'user.email=lab@example.com', '-c', 'commit.gpgsign=false', '-c', 'core.hooksPath=/dev/null', ...a], { cwd, env: noGitEnv, stdio: 'ignore' });
  const gitOut = (cwd, ...a) => execFileSync('git', a, { cwd, env: noGitEnv, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });
  /* the copy is made from the last commit, never the working folder, so every lab that runs it commits what it wrote:
     git init where it has no repository yet, then everything added and committed */
  const commitLab = cwd => { if (!fs.existsSync(path.join(cwd, '.git'))) labGit(cwd, 'init', '-q'); labGit(cwd, 'add', '-A'); labGit(cwd, 'commit', '-q', '--allow-empty', '-m', 'lab'); };
  let found = '';
  try {
    fs.mkdirSync(path.join(clone, 'a')); fs.mkdirSync(path.join(clone, 'b'));
    fs.writeFileSync(path.join(clone, 'a', 'x.md'), 'x'); fs.writeFileSync(path.join(clone, 'b', 'y.md'), 'y');
    execFileSync('git', ['init', '-q'], { cwd: clone, env: noGitEnv, stdio: 'ignore' });
    execFileSync('git', ['add', '.'], { cwd: clone, env: noGitEnv, stdio: 'ignore' });
    found = execFileSync('/bin/sh', ['-c', FIND.replace('<fingerprint>', fingerprint('b/y.md'))], { cwd: path.join(clone, 'a'), env: noGitEnv, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
  } catch (e) { /* the lookup found nothing (grep exits 1), or git is missing: either way nothing was found */ }
  finally { fs.rmSync(clone, { recursive: true, force: true }); }
  mark(found === fingerprint('b/y.md') + ' b/y.md', 'the printed lookup finds a name from any folder of the clone, by its full path', found || 'it found nothing');
  const left2 = survivors([{ file: 'b.md', text: 'x\nabout ' + T.sick + ' y' }], rules);
  mark(left2.length === 1 && left2[0].indexOf('b.md:2') > 0 && left2[0].indexOf(T.sick) < 0, 'a surviving detail is named by rule and line, never by the term', JSON.stringify(left2));
  const left3 = survivors([{ file: 'c.md', text: 'we met in Two\nWords' }], rules);
  mark(left3.length === 1 && /c\.md:1/.test(left3[0]), 'a two-word term broken over a line is still found by the read-back', JSON.stringify(left3));
  o = clean('- **Rule one.** *Added from ' + T.who + '.* She has ' + T.sick + ' at home. More.');
  mark(o === '- **Rule one.** *Added from [partner].* ' + NOTE + ' More.', 'a stop inside bold or italics still ends its sentence: a drop never eats the one before', o);
  o = clean('an ' + T.ini + ' pack and An ' + T.ini + ' pack');
  mark(o === 'a [partner] pack and A [partner] pack', 'an article before a stand-in is corrected: "an" becomes "a"', o);
  const R4 = [{ id: 7, kind: 'work', rule: 'replace', find: [' the owner wants ' + T.town], to: '' },
    { id: 9, kind: 'schedule', rule: 'replace', pattern: ['\\b\\d{1,2}:\\d{2} ?UTC\\b'], to: '[a time]' }];
  const C4 = compile(R4), c4 = s => cleanText(s, 'a.md', C4, () => {});
  o = c4('a practice pack for a role the owner wants ' + T.town + ' (the ledger lists them)');
  mark(o === 'a practice pack for a role (the ledger lists them)', 'a phrase that starts with a space is taken out whole, leaving the sentence around it', o);
  o = c4('at 20:52 UTC every frame is night; the harness gets noon.');
  mark(o === 'at [a time] every frame is night; the harness gets noon.', 'a pattern in a replace rule becomes its stand-in and nothing more', o);
  const R5 = [{ id: 93, kind: 'schedule', rule: 'replace', pattern: ['(\\d{4}-\\d{2}-\\d{2}),? (?:night|evening)\\b'], to: '$1' }];
  /* assembled at run time, like the made-up names above: a date and an hour written out here would match
     the owner's own schedule rule, and the private-term check would rightly stop this file */
  const hour = 'ni' + 'ght', day = '1999' + '-01-02';
  o = cleanText('(owner, ' + day + ', ' + hour + ': "go") and day and ' + hour + '.', 'a.md', compile(R5), () => {});
  mark(o === '(owner, ' + day + ': "go") and day and ' + hour + '.', 'a pattern stand-in keeps the group it names ($1) and nothing it does not', o);
  mark(survivors([{ file: 'a.md', text: 'seen 20:52 UTC' }], R4).length === 1 && survivors([{ file: 'a.md', text: 'a role the owner wants ' + T.town }], R4).length === 1, 'the read-back checks a replace rule\'s patterns and space-bounded phrases', 'it missed one');
  /* an underscore was read as a letter, so a listed word it touched (Markdown's italics and bold, a word of a code name)
     was neither replaced nor read back. One is found on either side, single or double; a longer word that only holds its
     letters is not it, with an underscore or without */
  const touched = w => ['_' + w, w + '_', '_' + w + '_', '__' + w, w + '__', '__' + w + '__'];
  const inLonger = [lo + 'es_count', 'max_' + lo + 'es', 'ba' + lo + '_n', '_' + lo + '2_'];
  o = clean('We met ' + touched(T.who).join(' and ') + '.');
  mark(o === 'We met ' + touched('[partner]').join(' and ') + '.', 'a listed word with an underscore before it, after it, or on both sides, single or double, becomes its stand-in', o);
  const RU = [{ id: 3, kind: 'partner', rule: 'replace', find: [T.who], to: '[partner]', ci: true }], CU = compile(RU), cu = (s, f) => cleanText(s, f, CU, () => {});
  o = cu('// ' + lo + '_count, then ' + inLonger.join(' ') + '\nlet ' + lo + '_count = 0;', 'x.js');
  mark(o === '// [partner]_count, then ' + inLonger.join(' ') + '\nlet ' + lo + '_count = 0;' && survivors([{ file: 'x.js', text: o }], RU).join() === 'rule #3 (partner) survives at x.js:2 (in code: a string or code is never rewritten; decide it)',
    'a code name with the word as one of its words is replaced in a comment, and in code is never rewritten but fails the read-back; a longer word holding its letters is left alone in both', o);
  const lines = (find, rs) => survivors([{ file: 'a.md', text: find.map(t => 'then ' + t + ' again').join('\n') }], rs).length;
  const own = { id: 9, kind: 'schedule', rule: 'replace', pattern: ['\\bPlo' + 'ndrel\\b'], to: '[x]' }, renamed = { id: 8, kind: 'home', rule: 'replace', find: [lo + '-den'], to: '[home]', path: { [lo + '-den']: 'den' } };
  const pair = { id: 5, kind: 'place', rule: 'replace', find: ['Two Words'], to: '[city]' }, half = { id: 41, kind: 'health', rule: 'drop', find: [T.sick], with: [T.who], note: 'N.' };
  const dropped = { id: 42, kind: 'health', rule: 'drop', find: ['Two Glims'], pattern: ['\\bplo' + 'nk\\b'], note: 'N.' }, both = { id: 43, kind: 'health', rule: 'drop', find: [T.sick], with: ['Uma Trell'], note: 'N.' };
  const seenBy = { 'a pattern with its own word edges': lines(touched('Plo' + 'ndrel'), [own]), 'a folder name the map renames': lines(touched(lo + '-den'), [renamed]), 'two words joined by one': lines(['Two_Words', '_Two_Words_', 'x_Two_Words_y'], [pair]),
    'a word a drop is limited by': lines([T.sick + ' and _' + T.who + '_'], [half]), 'a drop of two words': lines(['Two_Glims', '_Two_Glims_'], [dropped]), 'a drop\'s pattern with its own word edges': lines(touched('plo' + 'nk'), [dropped]),
    'a drop limited by two words': lines([T.sick + ' and Uma_Trell'], [both]), 'once a line': lines(['Two Words and Two_Words'], [pair]), 'longer words': lines(inLonger.concat('Plo' + 'ndrels_a', 'Two_Wordsy'), RU.concat(own, pair)) };
  mark(Object.values(seenBy).join() === '6,6,3,1,2,6,1,1,0', 'the read-back finds a word an underscore touches by every kind of rule: a pattern with its own word edges, a renamed folder, a term of two words, a drop\'s term of two words, its pattern and its "with", of one word or two; it names one place once, and no longer word', JSON.stringify(seenBy));
  /* conditional and scoped rules */
  const R2 = [{ id: 41, kind: 'health', rule: 'drop', find: [T.sick], with: [T.who, 'she'], note: 'N.' }];
  const C2 = compile(R2), c2 = s => cleanText(s, 'a.md', C2, () => {});
  o = c2('Packs list ' + T.sick + ' for players.');
  mark(o === 'Packs list ' + T.sick + ' for players.', 'a conditional drop leaves general design talk alone', o);
  o = c2('Intro. And She has ' + T.sick + ' at home. End.');
  mark(o === 'Intro. [N.] End.', 'a conditional drop takes the sentence about the person, in any case', o);
  mark(survivors([{ file: 'r.md', text: 'Packs list ' + T.sick + '.' }], R2).length === 0 && survivors([{ file: 'r.md', text: 'she has ' + T.sick }], R2).length === 1, 'the read-back applies the same condition', 'it disagreed with the drop');
  const R3 = [{ id: 9, kind: 'schedule', rule: 'drop', pattern: ['\\b\\d{1,2}:\\d{2} ?UTC\\b'], files: '^docs/.*\\.md$' }];
  const C3 = compile(R3), fx = "exp: '2026-09-16 15:26:57 UTC'";
  o = cleanText(fx, 'test/x.js', C3, () => {});
  mark(o === fx && survivors([{ file: 'test/x.js', text: fx }], R3).length === 0, 'a rule scoped to notes never touches a test fixture', o);
  o = cleanText('At 03:48 UTC we met. Ok.', 'docs/a.md', C3, () => {});
  mark(o === 'Ok.', 'and still cleans the notes it is scoped to, leaving no gap', JSON.stringify(o));
  let e0 = ''; try { compile([{ id: 7, kind: 'x', rule: 'drop', find: ['loop'], note: 'a loop' }]); } catch (e) { e0 = e.message; }
  mark(/holds a term/.test(e0), 'a note that holds its own drop term is refused, not looped on', e0);
  /* the code check reads a line break between tokens (2026-10-16): a comment rewrapped after a return passed as
     comments only, while the function then returned nothing, because a line break there ends the statement. The
     cases run on a stand-in for acorn written here, so they run where acorn is not installed (CI does not install
     it); --selftest --check-code <path to acorn> runs them on the real parser instead */
  const cc = fs.mkdtempSync(path.join(require('os').tmpdir(), 'clean-copy-code-'));
  /* names, numbers and single marks, with whitespace and comments stepped over; this note stays outside the
     function, because its source text is what the stand-in file is written from */
  function* standIn(s) {
    const re = /\s+|\/\*[\s\S]*?\*\/|\/\/.*|([\w$]+|\S)/g; let m;
    while ((m = re.exec(s))) if (m[1]) yield { type: { label: /^[\w$]+$/.test(m[1]) ? 'name' : m[1] }, value: m[1], start: m.index, end: re.lastIndex };
  }
  fs.writeFileSync(path.join(cc, 'stand-in.cjs'), 'exports.tokenizer = ' + standIn.toString() + ';\n');
  const parser = (i => i > 0 ? process.argv[i + 1] : path.join(cc, 'stand-in.cjs'))(process.argv.indexOf('--check-code'));
  const verdict = (a, b) => {
    fs.mkdirSync(path.join(cc, 'out'), { recursive: true });
    fs.writeFileSync(path.join(cc, 'a.js'), a); fs.writeFileSync(path.join(cc, 'out', 'a.js'), b);
    const D = checkCode([{ file: 'a.js', from: path.relative(ROOT, path.join(cc, 'a.js')), orig: Buffer.from(a) }], path.join(cc, 'out'), parser);
    return D.codeChanged.length ? 'code changed' : D.codeOk ? 'comments only' : JSON.stringify(D);
  };
  try {
    const plant = 'function f(x) {\n  return /* a */ x;\n}\n';
    const breaks = ['\n', '\r', '\u2028', '\u2029'].map(nl => verdict(plant, plant.replace('/* a */', '/* a,' + nl + ' b */')))
      .concat(verdict(plant, plant.replace('/* a */ x', '/* a */\n  x')));
    mark(breaks.every(v => v === 'code changed'), 'the code check reads a line break: a comment rewrapped after a return, which then returns nothing, is code changed', breaks.join(', '));
    const own = 'function f(x) {\n  /* a */\n  return x;\n}\n';
    o = verdict(own, own.replace('/* a */', '/* a, reworded\n     over two lines */'));
    mark(o === 'comments only', 'a comment reworded on its own line, over two lines now, is still comments only', o);
    /* a # line inside a heredoc is the text the heredoc writes, not a comment (2026-10-16: a step summary's heading
       was rewritten and the check said comments only); a # line outside one is still a comment */
    const sh = (name, a, b) => {
      fs.mkdirSync(path.join(cc, 'out'), { recursive: true });
      fs.writeFileSync(path.join(cc, name), a); fs.writeFileSync(path.join(cc, 'out', name), b);
      const D = checkCode([{ file: name, from: path.relative(ROOT, path.join(cc, name)), orig: Buffer.from(a) }], path.join(cc, 'out'), parser);
      return D.codeChanged.length ? 'code changed' : D.codeOk ? 'comments only' : JSON.stringify(D);
    };
    const here = "cat > notes.md <<'EOF'\n# a heading the file keeps\nEOF\n# a note\n";
    const step = 'steps:\n  - run: |\n      cat <<-"END-NOTE" > notes.md\n      # a heading the file keeps\n      END-NOTE\n      # a note\n';
    const bare = 'cat <<\\END-X > notes.md\n# a heading the file keeps\nEND-X\n# a note\n';
    const reword = (name, t, line) => sh(name, t, t.replace(line, line + ', reworded'));
    o = [reword('a.sh', here, '# a heading the file keeps'), reword('a.yml', step, '# a heading the file keeps'), reword('c.sh', bare, '# a heading the file keeps')].join(', ');
    mark(o === 'code changed, code changed, code changed', 'a # line inside a heredoc is the text it writes: rewording it is code changed (<<\'EOF\', <<-"END-NOTE" in a step, <<\\END-X)', o);
    o = [reword('a.sh', here, '# a note'), reword('a.yml', step, '# a note'), reword('c.sh', bare, '# a note'), reword('b.sh', 'tr a-z A-Z <<< word\n# a note\n', '# a note')].join(', ');
    mark(o === 'comments only, comments only, comments only, comments only', 'a # comment outside a heredoc, after its end or after a <<< here-string, is still comments only', o);
    /* a # line in a YAML block of text, or inside a quoted string over lines, is text too; and a file written for
       the public copy is read like the rest (2026-10-16, round 2: each was rewritten and called comments only) */
    const env = 'steps:\n  - env:\n      SUMMARY: |\n        # a heading the summary shows\n        more text\n    run: echo "$SUMMARY"\n# a note\n';
    const quoted = 'echo "\n# a heading the summary shows\nmore text" >> out.md\n# a note, it\'s a comment\n';
    const stepq = 'steps:\n  - run: |\n      echo "\n      # a heading the summary shows\n      more text" >> out.md\n      # a note\n';
    o = [reword('d.yml', env, '# a heading the summary shows'), reword('d.sh', quoted, '# a heading the summary shows'), reword('e.yml', stepq, '# a heading the summary shows')].join(', ');
    mark(o === 'code changed, code changed, code changed', 'a # line in a YAML block of text (env: | …), or in a quoted string over lines (in a script and in a run: step), is text: rewording it is code changed', o);
    const subst = 'v="$(sed -n \'s/^v="\\([^"]*\\)".*/\\1/p\' f)"\n# a note\n';
    o = [reword('d.yml', env, '# a note'), reword('d.sh', quoted, '# a note'), reword('e.yml', stepq, '# a note'), reword('f.sh', subst, '# a note')].join(', ');
    mark(o === 'comments only, comments only, comments only, comments only', 'a # comment after the block ends, after the string closes, or after a "$( … )" with quotes of its own, is still comments only', o);
    const over = (a, b) => {
      fs.writeFileSync(path.join(cc, 'o.yml'), a); fs.writeFileSync(path.join(cc, 'out', 'o.yml'), b);
      /* the path is read as a file written for the public copy, and resolves to the file just written */
      const D = checkCode([{ file: 'o.yml', from: OVERLAY + '/../' + path.relative(ROOT, path.join(cc, 'o.yml')), orig: Buffer.from(a) }], path.join(cc, 'out'), parser);
      return D.codeChanged.length ? 'code changed' : D.codeOk ? 'comments only' : JSON.stringify(D);
    };
    o = over(step, step.replace('# a heading the file keeps', '# a heading the file keeps, reworded'));
    mark(o === 'code changed', 'a file written for the public copy is checked like the rest: a heredoc line it rewrote is code changed', o);
    /* C8.b: the original of each pair is the bytes the copy read from the last commit, handed in, and the diff check
       never opens the file at the original's place: there a pipe would hold it without end, and an edit or a link would
       be compared in the commit's place. Here the file at that place is code another change made, and the copy is the
       original it was handed, so a check that opened the file finds code changed */
    fs.writeFileSync(path.join(cc, 'given.js'), 'other(1);\n'); fs.writeFileSync(path.join(cc, 'out', 'given.js'), 'given(2);\n');
    const given = checkCode([{ file: 'given.js', from: path.relative(ROOT, path.join(cc, 'given.js')), orig: Buffer.from('given(2);\n') }], path.join(cc, 'out'), parser);
    mark(given.same === 1 && !given.codeChanged.length, 'the diff check compares the copy with the original\'s bytes it is handed (as the last commit holds them), never with the file at the original\'s place', JSON.stringify(given));
  } finally { fs.rmSync(cc, { recursive: true, force: true }); }
  /* the refusals that keep the map and the copy out of the repository, and an empty list from publishing nothing */
  let e1 = ''; try { run(path.join(ROOT, 'map.json'), '/tmp/x'); } catch (e) { e1 = e.message; }
  mark(/inside the repository/.test(e1), 'a map inside the repository is refused', e1);
  let e2 = ''; try { run('/tmp/map.json', path.join(ROOT, 'out')); } catch (e) { e2 = e.message; }
  mark(/inside the repository/.test(e2), 'an output folder inside the repository is refused', e2);
  const empty = path.join(require('os').tmpdir(), 'clean-copy-empty-' + process.pid + '.txt');
  fs.writeFileSync(empty, '# only a comment\n\n');
  let e3 = ''; try { readManifest(empty); } catch (e) { e3 = e.message; } finally { fs.rmSync(empty, { force: true }); }
  mark(/empty/.test(e3), 'an allowed list with no lines is a red, not a copy of nothing', e3);
  const keep = fs.mkdtempSync(path.join(require('os').tmpdir(), 'clean-copy-keep-'));
  fs.writeFileSync(path.join(keep, 'notes.txt'), 'somebody else\'s file');
  let e4 = ''; try { run('/nonexistent/map.json', keep); } catch (e) { e4 = e.message; }
  const kept = fs.existsSync(path.join(keep, 'notes.txt')); fs.rmSync(keep, { recursive: true, force: true });
  mark(/^something already stands at the output folder's name \(a folder\), and the copy goes only into a new folder it makes itself, emptying none/.test(e4) && kept, 'a folder that already holds a file is refused, and nothing in it is deleted', e4 + (kept ? '' : ' (and the file was deleted)'));
  let e5 = ''; try { run('/nonexistent/map.json', path.dirname(ROOT)); } catch (e) { e5 = e.message; }
  mark(/holds this repository/.test(e5), 'a folder that holds the repository is refused', e5);
  /* the copy goes only into a new folder it makes itself, and empties none. Every case below passes its own lab
     root, a throwaway git repository made in the system's temporary folder, never this repository, so a fault planted
     by mistake in what they test cannot reach the real checkout */
  const lab = fs.mkdtempSync(path.join(require('os').tmpdir(), 'clean-copy-lab-'));
  const labRepo = path.join(lab, 'repo'), labBox = path.join(lab, 'box'), at = p => path.join(lab, p);
  const realMkdir = fs.mkdirSync, realLstat = fs.lstatSync, realWrite = fs.writeFileSync;
  const listOf = p => { try { return fs.readdirSync(p).join(','); } catch (e) { return null; } };
  const LEFT = 'The copy is left where --out named, and nothing deletes it: read it, then delete it yourself.';
  try {
    fs.mkdirSync(path.join(labRepo, 'docs'), { recursive: true }); fs.mkdirSync(path.join(labRepo, 'scripts')); fs.mkdirSync(labBox);
    fs.copyFileSync(__filename, path.join(labRepo, 'scripts', 'clean-copy.js'));
    fs.writeFileSync(path.join(labRepo, 'docs', 'a.md'), '# A\n\nDinner with ' + T.who + ' on Friday.\n');
    fs.writeFileSync(path.join(labRepo, 'docs', 'b.js'), 'const where = \'' + T.town + '\'; // asked by ' + T.who + '\n');
    commitLab(labRepo);
    const labMap = path.join(labBox, 'map.json'), labAllowed = path.join(labBox, 'allowed.txt');
    fs.writeFileSync(labMap, JSON.stringify([{ id: 3, kind: 'partner', rule: 'replace', find: [T.who], to: '[partner]' }]));
    fs.writeFileSync(labAllowed, '^docs/\n');
    const labRun = out => { try { run(labMap, out, labAllowed, labRepo); return ''; } catch (e) { return e.message; } };
    /* the command line, as a person runs it, from the lab's own copy of this file (so its repository is the lab) */
    const labCli = (map, out, allowed, ...more) => {
      try { return execFileSync(process.execPath, [path.join(labRepo, 'scripts', 'clean-copy.js'), '--map', map, '--out', out, '--manifest', allowed, ...more], { cwd: labRepo, env: noGitEnv, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }); }
      catch (e) { return String(e.stdout || '') + String(e.stderr || ''); }
    };
    const stands = /^something already stands at the output folder's name \((a folder|a file|a shortcut)\), and the copy goes only into a new folder it makes itself, emptying none: name a new folder$/;
    /* C1.1: what an earlier copy holds (the old rule emptied a folder holding these two, and both real checkouts do) */
    fs.mkdirSync(at('earlier/engine'), { recursive: true }); fs.mkdirSync(at('earlier/scripts'));
    fs.writeFileSync(at('earlier/engine/engine.js'), '// an earlier copy\n'); fs.writeFileSync(at('earlier/scripts/clean-copy.js'), '// an earlier copy\n');
    o = labRun(at('earlier'));
    mark((o.match(stands) || [])[1] === 'a folder' && listOf(at('earlier')) === 'engine,scripts' && fs.existsSync(at('earlier/engine/engine.js')) && fs.existsSync(at('earlier/scripts/clean-copy.js')),
      'an earlier clean copy outside every repository (it holds engine/engine.js and scripts/clean-copy.js) is refused, and the file in it kept', (o || 'it copied') + ' [' + listOf(at('earlier')) + ']');
    /* C1.2 */
    fs.mkdirSync(at('empty'));
    o = labRun(at('empty'));
    mark((o.match(stands) || [])[1] === 'a folder' && listOf(at('empty')) === '', 'an empty folder is refused and left', (o || 'it copied') + ' [' + listOf(at('empty')) + ']');
    /* C1.3: a shortcut is looked at, never followed; one that leads nowhere is not a free name */
    fs.symlinkSync(at('nowhere'), at('dangling'), 'junction');
    o = labRun(at('dangling'));
    mark((o.match(stands) || [])[1] === 'a shortcut' && !fs.existsSync(at('nowhere')) && realLstat(at('dangling')).isSymbolicLink(),
      'a shortcut that leads nowhere, at --out, is refused ("a shortcut"), and nothing is made where it points', (o || 'it copied') + (fs.existsSync(at('nowhere')) ? ' (and a folder was made where it points)' : ''));
    /* C1.4: the name is free when looked at, and a folder stands there by the time it is made */
    const racy = at('racy');
    let raced = false;
    fs.mkdirSync = function (p, ...a) { if (!raced && path.resolve(String(p)) === racy) { raced = true; realMkdir.call(fs, racy); } return realMkdir.call(fs, p, ...a); };
    try { o = labRun(racy); } finally { fs.mkdirSync = realMkdir; }
    mark(raced && /^something appeared at the output folder's name after it was looked at, so nothing was written: name a new folder$/.test(o) && listOf(racy) === '',
      'a folder that appears between the look and the make (the self-test wraps fs.mkdirSync for that one path to make it first) is refused with the "appeared" sentence, and nothing is written into it', (o || 'it copied') + ' [' + listOf(racy) + ']' + (raced ? '' : ' (the folder was never made)'));
    /* C1.5 */
    o = labRun(at('no-such/copy'));
    mark(/^the folder the output folder goes in does not exist or is not a folder: make it first, outside every repository, so the copy makes one folder and no more$/.test(o) && !fs.existsSync(at('no-such')),
      'a parent that does not exist is refused', (o || 'it copied') + (fs.existsSync(at('no-such')) ? ' (and the parent was made)' : ''));
    /* C1.8: a name that cannot be looked at is never taken for a free one */
    const locked = at('locked');
    fs.lstatSync = function (p, ...a) { if (path.resolve(String(p)) === locked) throw Object.assign(new Error('EACCES: permission denied, lstat'), { code: 'EACCES' }); return realLstat.call(fs, p, ...a); };
    try { o = labRun(locked); } finally { fs.lstatSync = realLstat; }
    mark(/^whether something stands at the output folder's name cannot be read \(EACCES\), so nothing was written: name a new folder you can read$/.test(o) && !fs.existsSync(locked),
      'a name that cannot be looked at (fs.lstatSync wrapped to throw EACCES for that one path) is refused with the "cannot be read (EACCES)" sentence', (o || 'it copied') + (fs.existsSync(locked) ? ' (and the folder was made)' : ''));
    /* C1.9: a check that fails after the copy is written leaves the copy, and says so; and run() deletes nothing */
    fs.writeFileSync(path.join(labBox, 'allowed-unused.txt'), '^docs/\n^nowhere/\n');
    const said = labCli(labMap, at('cli-copy'), path.join(labBox, 'allowed-unused.txt')).split('\n'), li = said.indexOf(LEFT);
    const deletes = (run.toString().match(/rmSync|rmdirSync|unlinkSync|\brm\(/g) || []).join(', ');
    mark(li > 0 && /^FAIL: 1 line\(s\) of the allowed list match no tracked file/.test(said[li + 1] || '') && fs.existsSync(at('cli-copy/docs/a.md')) && !deletes,
      'a command-line run whose check fails after the copy is written (an allowed-list line matching nothing) leaves its folder and prints the "left" line, and run()\'s source holds no rmSync, rmdirSync, unlinkSync or rm(',
      JSON.stringify(said.filter(l => /^(FAIL|The copy|Copied)/.test(l))) + ' [' + listOf(at('cli-copy')) + ']' + (deletes ? ' (run() calls ' + deletes + ')' : ''));
    /* C1.9b: so does a run refused after the copy is written, by a "files" limit that matches none of its text files */
    fs.writeFileSync(path.join(labBox, 'map-scope.json'), JSON.stringify([{ id: 7, kind: 'health', rule: 'drop', find: [T.sick], note: 'A health detail was raised.', files: '^nowhere/' }]));
    const saidScope = labCli(path.join(labBox, 'map-scope.json'), at('scope-copy'), labAllowed);
    mark(saidScope.startsWith(LEFT + '\nFAIL\n- rule #7 is limited by "files"') && fs.existsSync(at('scope-copy/docs/a.md')),
      'a command-line run refused after the copy is written (a "files" limit that matches none of its text files) leaves its folder and prints the "left" line too',
      JSON.stringify(saidScope.split('\n').slice(0, 3)) + ' [' + listOf(at('scope-copy')) + ']');
    /* C1.9c: so does a run whose read-back finds a detail that survived; and nothing on the command line deletes */
    const src = fs.readFileSync(__filename, 'utf8'), cliSrc = src.slice(src.lastIndexOf('\nif (require.main === module) {'), src.lastIndexOf('\nmodule.exports'));
    const cliDeletes = cliSrc.length > 100 ? (cliSrc.match(/rmSync|rmdirSync|unlinkSync|\brm\(/g) || []).join(', ') : 'its source was not found';
    fs.writeFileSync(path.join(labBox, 'map-town.json'), JSON.stringify([{ id: 5, kind: 'city', rule: 'replace', find: [T.town], to: '[city]' }]));
    const saidLeft = labCli(path.join(labBox, 'map-town.json'), at('left-copy'), labAllowed).split('\n'), ll = saidLeft.indexOf(LEFT);
    mark(ll > 0 && saidLeft[ll + 1] === 'FAIL: 1 mapped detail(s) survived:' && fs.existsSync(at('left-copy/docs/b.js')) && !cliDeletes,
      'a command-line run whose read-back finds a detail that survived (in a code string) leaves its folder and prints the "left" line before that FAIL, and the command line\'s source holds no rmSync, rmdirSync, unlinkSync or rm(',
      JSON.stringify(saidLeft.filter(l => /^(FAIL|The copy|Copied)/.test(l))) + ' [' + listOf(at('left-copy')) + ']' + (cliDeletes ? ' (the command line calls ' + cliDeletes + ')' : ''));
    /* C1.9d: so does a run whose diff check finds code changed */
    fs.writeFileSync(path.join(labBox, 'whole.js'), 'module.exports = { tokenizer: src => [{ type: { label: \'all\' }, value: src, start: 0, end: src.length }] };\n');
    const saidCode = labCli(labMap, at('code-copy'), labAllowed, '--check-code', path.join(labBox, 'whole.js')).split('\n'), lc = saidCode.indexOf(LEFT);
    mark(lc > 0 && saidCode[lc + 1] === 'FAIL: the copy changed code or data, which the clean copy must never do.' && fs.existsSync(at('code-copy/docs/b.js')),
      'a command-line run whose diff check finds code changed (a stand-in parser reads a whole file as one token, so a cleaned comment is a change) leaves its folder and prints the "left" line before that FAIL',
      JSON.stringify(saidCode.filter(l => /^(FAIL|The copy|Copied| {2}CODE)/.test(l))) + ' [' + listOf(at('code-copy')) + ']');
    /* C1.9e: a write that fails part way is marked, so the command line says the copy is left, and nothing is deleted */
    const halfway = at('half-copy'), failAt = path.join(halfway, 'docs', 'b.js');
    let half = null;
    fs.writeFileSync = function (p, ...a) { if (path.resolve(String(p)) === failAt) throw Object.assign(new Error('EIO: i/o error, write'), { code: 'EIO' }); return realWrite.call(fs, p, ...a); };
    try { run(labMap, halfway, labAllowed, labRepo); } catch (e) { half = e; } finally { fs.writeFileSync = realWrite; }
    mark(!!half && half.copyLeft === true && half.code === 'EIO' && fs.existsSync(path.join(halfway, 'docs', 'a.md')),
      'a run whose writing fails part way (fs.writeFileSync wrapped to throw EIO for one file) is marked as leaving its copy, and the folder and what was written stay',
      (half ? half.message + (half.copyLeft === true ? '' : ' (not marked)') : 'it copied') + ' [' + listOf(halfway) + ']');
    /* C1.10: "<shortcut>/../<name>" names <name> beside the shortcut, as a person reads it */
    fs.mkdirSync(at('elsewhere/sub'), { recursive: true }); fs.mkdirSync(at('standing')); fs.writeFileSync(at('standing/keep.txt'), 'kept');
    fs.symlinkSync(at('elsewhere/sub'), at('jump'), 'junction');
    o = labRun(at('jump') + '/../standing');
    mark((o.match(stands) || [])[1] === 'a folder' && listOf(at('standing')) === 'keep.txt' && !fs.existsSync(at('elsewhere/standing')),
      'an --out that steps back out of a shortcut ("<shortcut>/../<name>") names <name> beside the shortcut: a folder standing there is refused, nothing is written into it, and nothing is made where the shortcut leads',
      (o || 'it copied') + ' [' + listOf(at('standing')) + ']' + (fs.existsSync(at('elsewhere/standing')) ? ' (and a folder was made where the shortcut leads)' : ''));
    /* C1.11: the folder is made only after every read that can refuse the run */
    fs.writeFileSync(path.join(labBox, 'map-broken.json'), '[{');
    let broken = ''; try { run(path.join(labBox, 'map-broken.json'), at('broken-copy'), labAllowed, labRepo); } catch (e) { broken = e.name; }
    mark(broken === 'SyntaxError' && !fs.existsSync(at('broken-copy')), 'a run refused by its map (JSON that does not parse) makes nothing at --out',
      (broken || 'it copied') + (fs.existsSync(at('broken-copy')) ? ' (and the folder was made)' : ''));
    /* C1.7a: a map's new name for a folder that steps out of the copy; it wrote a file into another checkout and
       printed OK. Both a rename to ../x and one to a/../../x land at <lab>/x, beside the copy, not in it */
    const stepOut = ['../x', 'a/../../x'].map((to, k) => {
      const m = path.join(labBox, 'map-out-' + k + '.json'), out = at('out-copy-' + k);
      fs.writeFileSync(m, JSON.stringify([{ id: 3, kind: 'partner', rule: 'replace', find: [T.who], to: '[partner]', path: { docs: to } }]));
      let said = ''; try { run(m, out, labAllowed, labRepo); } catch (e) { said = e.message; }
      return { said, made: [out, at('x')].filter(p => fs.existsSync(p)).map(p => path.basename(p)) };
    });
    mark(stepOut.every(x => x.said === 'rule #3 has path holding a new name that is empty, . or .., or holds / or \\, which could write a file outside the copy\'s folder' && !x.made.length),
      'a map whose rule renames a folder to `../x` is refused by readMap naming the rule, and nothing is made', JSON.stringify(stepOut));
    /* C1.7b */
    const outward = ['../x', '/x', 'a//b', 'a/./b', 'C:x', 'a\\..\\b'].filter(d => plainDest(d)), inward = ['a/b', 'docs/x.md'].filter(d => !plainDest(d));
    mark(!outward.length && !inward.length, 'plainDest refuses `../x`, `/x`, `a//b`, `a/./b`, `C:x`, `a\\..\\b` and takes `a/b`, `docs/x.md`',
      (outward.length ? 'took ' + outward.join(' ') : '') + (inward.length ? ' refused ' + inward.join(' ') : ''));
    /* C1.7d: every part of ruleFault's refusal is its own, not left to run()'s: a new name that is .. or ., one holding \,
       a second new name in the same rule, and a new name on a keep rule, which renamePath applies all the same */
    const plainRule = { id: 3, kind: 'partner', rule: 'replace', find: [T.who], to: '[partner]' };
    const named = [[{ docs: '..' }], [{ docs: '.' }], [{ docs: '..\\x' }], [{ scripts: 'tools', docs: '../x' }], [{ docs: '../x' }, 'keep']].map(([p, keep], k) => {
      const m = path.join(labBox, 'map-name-' + k + '.json'), out = at('name-copy-' + k);
      fs.writeFileSync(m, JSON.stringify(keep ? [plainRule, { id: 4, kind: 'partner', rule: 'keep', find: [T.who], path: p }] : [Object.assign({}, plainRule, { path: p })]));
      let said = ''; try { run(m, out, labAllowed, labRepo); } catch (e) { said = e.message; }
      const ok = said === 'rule #' + (keep ? 4 : 3) + ' has path holding a new name that is empty, . or .., or holds / or \\, which could write a file outside the copy\'s folder';
      return { p, keep: !!keep, said: ok ? 'readMap' : said || 'it copied', made: [out, at('x'), at('a.md')].filter(q => fs.existsSync(q)).map(q => path.basename(q)) };
    });
    mark(named.every(x => x.said === 'readMap' && !x.made.length),
      'a map whose new name is `..`, `.` or `..\\x`, whose second new name steps out, or whose keep rule carries one, is refused by readMap naming the rule, and nothing is made',
      JSON.stringify(named.filter(x => x.said !== 'readMap' || x.made.length)));
    /* C2: a name that starts with two dots (..foo) is a name inside, not a step out. A map and a copy named so inside
       the repository were taken, and a folder holding a repository named so was not seen to hold it */
    const twoRun = (map, out, root) => { try { run(map, out, labAllowed, root); return ''; } catch (e) { return e.message; } };
    /* C2.1: a real map stands there, so a run that took it would copy */
    const twoMap = path.join(labRepo, '..map.json'), twoMapOut = at('two-dots-map-copy');
    fs.copyFileSync(labMap, twoMap);
    try { o = twoRun(twoMap, twoMapOut, labRepo); } finally { fs.rmSync(twoMap, { force: true }); }
    mark(o === 'the map is inside the repository: it must never be, not even untracked' && !fs.existsSync(twoMapOut),
      '--map <lab root>/..map.json is "inside the repository"', (o || 'it copied') + (fs.existsSync(twoMapOut) ? ' [' + listOf(twoMapOut) + ']' : ''));
    /* C2.2: what a run that took it would write there is cleared away, so it never reaches C1.7c's git add */
    const twoOut = path.join(labRepo, '..copy');
    o = twoRun(labMap, twoOut, labRepo);
    const twoOutMade = listOf(twoOut); fs.rmSync(twoOut, { recursive: true, force: true });
    mark(o === 'the output folder is inside the repository: put it outside' && twoOutMade === null,
      '--out <lab root>/..copy is "inside the repository"', (o || 'it copied') + (twoOutMade === null ? '' : ' [' + twoOutMade + ']'));
    /* C2.3: the repository's own folder is named ..repo, and --out is the folder that holds it */
    const V = at('V'), vRepo = path.join(V, '..repo');
    fs.mkdirSync(vRepo, { recursive: true }); fs.writeFileSync(path.join(vRepo, 'notes.txt'), 'a file of the repository\n');
    commitLab(vRepo);
    o = twoRun(labMap, V, vRepo);
    mark(o === 'the output folder holds this repository: name a new folder outside it' && listOf(V) === '..repo' && fs.existsSync(path.join(vRepo, 'notes.txt')),
      'with root at <tmp>/V/..repo (run\'s fourth argument), --out <tmp>/V "holds this repository"', (o || 'it copied') + ' [' + listOf(V) + ']');
    /* C2.4 */
    const missed = ['/a/..b', '/a'].filter(p => !inside(p, '/a')), took = ['/a/../b', '/ab'].filter(p => inside(p, '/a'));
    mark(!missed.length && !took.length, 'inside() itself: /a holds /a/..b and /a, and not /a/../b or /ab',
      (missed.length ? 'missed ' + missed.join(' ') : '') + (took.length ? ' took ' + took.join(' ') : ''));
    /* C2.5: three more names inside that a weaker test would read as a step out: b.. (a name ending in two dots, missed
       by a test for ../ anywhere), ... (dots only, missed by a test that takes a name of dots alone for a step out) and,
       where \ is part of a name (not on Windows), ..\b (missed by a test for either separator after the two dots) */
    const dotNames = ['/a/b../c', '/a/...'].concat(path.sep === '/' ? ['/a/..\\b'] : []).filter(p => !inside(p, '/a'));
    mark(!dotNames.length, 'inside() itself: /a holds /a/b../c and /a/..., and, where \\ is part of a name (not on Windows), /a/..\\b',
      'missed ' + dotNames.join(' '));
    /* C3: the copy goes outside every git checkout, and the map is kept outside every one, each asked by its folder's
       real path. A plain --out into another checkout was taken, and the copy was written into it. The other checkout
       is made here, in the lab, with one commit (no hooks, no signing, whatever the person's own git settings) so a
       linked worktree can be made from it */
    const other = at('other'), realOf = p => shownPath(fs.realpathSync.native(p));
    fs.mkdirSync(path.join(other, 'deep', 'sub'), { recursive: true }); fs.writeFileSync(path.join(other, 'deep', 'notes.txt'), 'a file of another checkout\n');
    commitLab(other);
    const outIn = d => 'the output folder would be inside a git checkout (' + realOf(d) + ', by its real path) — the copy goes outside every repository: name a new folder outside every repository';
    /* C3.1 */
    o = labRun(path.join(other, 'copy'));
    mark(o === outIn(other) && !fs.existsSync(path.join(other, 'copy')), 'a new --out inside another throwaway checkout',
      (o || 'it copied') + (fs.existsSync(path.join(other, 'copy')) ? ' [' + listOf(path.join(other, 'copy')) + ']' : ''));
    /* C3.2: a real map stands there, so a run that took it would copy */
    const otherMap = path.join(other, 'deep', 'map.json'), otherMapOut = at('map-in-checkout-copy');
    fs.copyFileSync(labMap, otherMap);
    o = twoRun(otherMap, otherMapOut, labRepo);
    mark(o === 'the map is inside a git checkout (' + realOf(other) + ', by its real path) — it must never be inside any repository, not even untracked' && !fs.existsSync(otherMapOut),
      'a map inside another checkout', (o || 'it copied') + (fs.existsSync(otherMapOut) ? ' [' + listOf(otherMapOut) + ']' : ''));
    /* C3.3: a linked worktree's .git is a file naming where its store is, not a folder */
    const wt = at('worktree');
    labGit(other, 'worktree', 'add', '--detach', wt);
    const wtGit = standsAt(path.join(wt, '.git'));
    o = labRun(path.join(wt, 'copy'));
    mark(!!wtGit && wtGit.isFile() && o === outIn(wt) && !fs.existsSync(path.join(wt, 'copy')), 'a linked worktree\'s folder (its .git is a file)',
      (o || 'it copied') + (wtGit && wtGit.isFile() ? '' : ' (git made no .git file there)') + (fs.existsSync(path.join(wt, 'copy')) ? ' [' + listOf(path.join(wt, 'copy')) + ']' : ''));
    /* C3.4: the shortcut leads below the checkout's top, so a walk up the path as written passes no .git on its way */
    const hop = at('hop'), hopOut = path.join(other, 'deep', 'sub', 'copy');
    fs.symlinkSync(path.join(other, 'deep', 'sub'), hop, 'junction');
    o = labRun(path.join(hop, 'copy'));
    mark(o === outIn(other) && !fs.existsSync(hopOut), '--out reached through a shortcut whose real path is inside a checkout',
      (o || 'it copied') + (fs.existsSync(hopOut) ? ' [' + listOf(hopOut) + ']' : ''));
    /* C3.5: a .git that cannot be looked at is never taken for none, for the output folder's parent and for the map's
       folder, each in a run of its own (fs.lstatSync wrapped to throw EACCES for that one <folder>/.git) */
    const lockedGit = (dir, out) => {
      const g = path.join(fs.realpathSync.native(dir), '.git');
      fs.lstatSync = function (p, ...a) { if (path.resolve(String(p)) === g) throw Object.assign(new Error('EACCES: permission denied, lstat'), { code: 'EACCES' }); return realLstat.call(fs, p, ...a); };
      try { return labRun(out); } finally { fs.lstatSync = realLstat; }
    };
    const lockedOut = at('locked-out-copy'), lockedMap = at('locked-map-copy');
    const unread = [lockedGit(lab, lockedOut), lockedGit(labBox, lockedMap)];
    mark(unread[0] === 'whether the output folder is inside a git checkout cannot be read (EACCES), so nothing was written: name a folder you can read'
      && unread[1] === 'whether the map is inside a git checkout cannot be read (EACCES), so nothing was written: name a map you can read' && !fs.existsSync(lockedOut) && !fs.existsSync(lockedMap),
      'lstat of `<d>/.git` throws EACCES (wrapped) → the "cannot be read" sentence', JSON.stringify(unread.map(x => x || 'it copied')) + [lockedOut, lockedMap].filter(p => fs.existsSync(p)).map(p => ' (' + path.basename(p) + ' was made)').join(''));
    /* C3.6 */
    const freeOut = at('free-copy');
    o = labRun(freeOut);
    let freeText = null; try { freeText = fs.readFileSync(path.join(freeOut, 'docs', 'a.md'), 'utf8'); } catch (e) { /* nothing was copied */ }
    mark(!o && freeText === '# A\n\nDinner with [partner] on Friday.\n', 'an --out and a map outside every checkout still copy (the existing passing runs stay green)', (o || 'it copied') + ' ' + JSON.stringify(freeText));
    /* C3.7: a .. after a shortcut. The system reads hop/.. from where hop leads (other/deep), path.resolve from the name
       as written (the lab), so <lab>/hop/../other was looked at and made as other/deep/other, and its files were written
       into the checkout other itself. It is the name as written: other, which stands */
    const dotOut = hop + path.sep + '..' + path.sep + 'other';
    o = labRun(dotOut);
    mark((o.match(stands) || [])[1] === 'a folder' && !fs.existsSync(path.join(other, 'docs')) && !fs.existsSync(path.join(other, 'deep', 'other')),
      '--out holding .. after a shortcut is the name as written: <lab>/hop/../other is the checkout other, refused, and nothing is written into it',
      (o || 'it copied') + ' [' + listOf(other) + '] [' + listOf(path.join(other, 'deep')) + ']');
    /* C3.8: the map's own name is a shortcut into a checkout: the folder its name is in is outside every checkout, the
       file it reads is not */
    const linkMap = path.join(labBox, 'link-map.json'), linkMapOut = at('link-map-copy');
    let linked = true;
    try { fs.symlinkSync(otherMap, linkMap, 'file'); } catch (e) { if (process.platform !== 'win32') throw e; linked = false; }
    if (!linked) console.log('  --   C3.8 not run: this Windows account may not make a shortcut to a file');
    else {
      o = twoRun(linkMap, linkMapOut, labRepo);
      mark(o === 'the map is inside a git checkout (' + realOf(other) + ', by its real path) — it must never be inside any repository, not even untracked' && !fs.existsSync(linkMapOut),
        'a map whose own name is a shortcut into a checkout', (o || 'it copied') + (fs.existsSync(linkMapOut) ? ' [' + listOf(linkMapOut) + ']' : ''));
    }
    /* C3.9: the map named with .. after a shortcut: the system reads <lab>/hop/../map.json as other/deep/map.json, inside
       the checkout; it is the name as written, <lab>/map.json, and no map stands there */
    const dotMapOut = at('dot-map-copy');
    o = twoRun(hop + path.sep + '..' + path.sep + 'map.json', dotMapOut, labRepo);
    mark(/^ENOENT\b/.test(o) && !fs.existsSync(dotMapOut), 'a map named with .. after a shortcut is the name as written: <lab>/hop/../map.json is <lab>/map.json, where none stands',
      (o || 'it copied') + (fs.existsSync(dotMapOut) ? ' [' + listOf(dotMapOut) + ']' : ''));
    /* C3.10: a checkout whose folder's name holds ESC, U+009B (a control character some terminals obey) and U+202E (a
       mark that turns the direction of text) is named with each escaped, never raw */
    if (process.platform === 'win32') console.log('  --   C3.10 not run: Windows keeps no control character in a folder\'s name');
    else {
      const odd = at('odd\u001b[31m\u009b31m\u202etxt');
      fs.mkdirSync(odd); labGit(odd, 'init', '-q');
      o = labRun(path.join(odd, 'copy'));
      mark(o === outIn(odd) && o.indexOf('odd\\x1b[31m\\x9b31m\\u202etxt, by its real path') > 0 && !/[\u0000-\u001f\u007f-\u009f\u2028-\u202e\u2066-\u2069]/.test(o) && !fs.existsSync(path.join(odd, 'copy')),
        'a checkout whose folder\'s name holds ESC, U+009B and U+202E is named with each escaped, never raw',
        JSON.stringify(o).replace(/[\u007f-\u009f\u2028-\u202e\u2066-\u2069]/g, c => '\\u' + c.charCodeAt(0).toString(16).padStart(4, '0')));
    }
    /* C4: a file the copy must write that it cannot read stops the copy. put() skipped it and the copy said OK, and a
       file written for the public copy left unread left the private original it replaces in the copy. Each case makes a
       throwaway repository of its own in the lab, committed, so what it takes out of the working folder touches no other
       case. Since the copy is made from the last commit, a file taken out of the working folder, or with a folder put in
       its place, is copied as committed: what it cannot read is a file git lists that the commit does not hold */
    const unreadRepo = (name, files) => {
      const r = at(name);
      Object.keys(files).forEach(f => { fs.mkdirSync(path.dirname(path.join(r, f)), { recursive: true }); fs.writeFileSync(path.join(r, f), files[f]); });
      commitLab(r);
      const tracked = execFileSync('git', ['ls-files', '-z'], { cwd: r, env: noGitEnv, encoding: 'utf8' }).split('\0').filter(Boolean);
      return { r, n: f => tracked.indexOf(f) + 1 };
    };
    const cannotRead = (n, rel, code) => 'a file the copy must write could not be read (' + code + '), so the copy stops rather than leave it out or keep another version in its place: line ' + n + ' of git ls-files, fingerprint ' + fingerprint(rel) + '. ' + FIND_HINT;
    const unreadRun = (root, out) => { let got, said = ''; try { got = run(labMap, out, labAllowed, root); } catch (e) { said = e.message; } return { got, said }; };
    const firstLine = s => String(s).split('\n')[0];
    /* what the copy wrote at a path, as text, or null where it wrote nothing */
    const copied = (out, f) => { try { return fs.readFileSync(path.join(out, f), 'utf8'); } catch (e) { return null; } };
    /* whether any file the copy wrote under a folder holds a text (false when the folder was never made) */
    const holds = (dir, text) => { const walk = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(x => x.isDirectory() ? walk(path.join(d, x.name)) : [path.join(d, x.name)]); return listOf(dir) !== null && walk(dir).some(f => fs.readFileSync(f, 'utf8').indexOf(text) >= 0); };
    const OK_LINE = 'OK: no mapped detail survives in the copy';
    /* C4.1, since the copy is made from the last commit: a file deleted from the working folder was a file it could not
       read (ENOENT) and stopped the copy; it is now copied as committed, and the working folder is not read for it */
    const gone = 'docs/' + lo + '-ledger.md', u1 = unreadRepo('unread-gone', { 'docs/kept.md': '# Kept\n', [gone]: '# Ledger\n\nA plain line.\n' });
    fs.rmSync(path.join(u1.r, gone));
    const c41 = unreadRun(u1.r, at('unread-gone-copy'));
    mark(u1.n(gone) > 0 && !c41.said && !!c41.got && copied(at('unread-gone-copy'), gone) === '# Ledger\n\nA plain line.\n',
      'a tracked file on the allowed list deleted from the working folder (still in git ls-files) is copied as the last commit holds it, and the copy goes on (it stopped the copy, ENOENT, while the copy read the working folder)',
      firstLine(c41.said).replace(new RegExp(lo, 'gi'), '<the made-up name>') || 'it copied ' + JSON.stringify(copied(at('unread-gone-copy'), gone)));
    /* C4.1b: what the copy still cannot read: a file git lists that the last commit does not hold (git add -N, which git
       diff --cached does not count as staged). Its name holds a made-up personal word, and the sentence holds no part
       of the name (each of its words of three letters or more): a name can hold a personal detail, so the file is named
       by its line and fingerprint only */
    const meant = 'docs/' + lo + '-plans.md', u1b = unreadRepo('unread-meant', { 'docs/kept.md': '# Kept\n' });
    fs.writeFileSync(path.join(u1b.r, meant), '# Plans\n\nA line never committed.\n'); labGit(u1b.r, 'add', '-N', meant);
    const n1b = gitOut(u1b.r, 'ls-files', '-z').split('\0').indexOf(meant) + 1;
    const c41b = unreadRun(u1b.r, at('unread-meant-copy')), meantWords = meant.split(/[\/._-]+/).filter(s => s.length > 2);
    mark(n1b > 0 && c41b.said === cannotRead(n1b, meant, 'NOTINCOMMIT') && c41b.got === undefined && meantWords.every(s => c41b.said.toLowerCase().indexOf(s.toLowerCase()) < 0) && !holds(at('unread-meant-copy'), 'never committed'),
      'a file on the allowed list that git lists and the last commit does not hold (git add -N) → the copy stops, the sentence names its line and fingerprint and (NOTINCOMMIT), and run() returns nothing',
      (c41b.got ? 'it copied ' + c41b.got.pairs.length + ' file(s) and returned' : firstLine(c41b.said).replace(new RegExp(lo, 'gi'), '<the made-up name>') || 'it said nothing')
      + (holds(at('unread-meant-copy'), 'never committed') ? ' (and the text never committed was written into the copy)' : ''));
    /* C4.2: the private original is on the allowed list, and the file written for the public copy that replaces it at the
       same path is gone from the working folder. Neither holds a mapped detail, so a copy that skipped the public version
       read back clean and said OK over the one it replaces. Since the copy is made from the last commit, the public
       version is copied as committed. The repository holds this file too, for C4.4 */
    const original = 'docs/plan.md', overlaid = OVERLAY + '/docs/plan.md';
    const u2 = unreadRepo('unread-overlay', { [original]: '# Plan\n\nThe private version, which the public one replaces.\n', [overlaid]: '# Plan\n\nThe public version.\n', 'scripts/clean-copy.js': fs.readFileSync(__filename) });
    fs.rmSync(path.join(u2.r, overlaid));
    const c42 = unreadRun(u2.r, at('unread-overlay-copy'));
    mark(u2.n(overlaid) > 0 && !c42.said && copied(at('unread-overlay-copy'), original) === '# Plan\n\nThe public version.\n' && !holds(at('unread-overlay-copy'), 'The private version'),
      'a public-overlay file deleted from the working folder while its private original is on the allowed list → the overlay\'s committed bytes are copied, and the private original is not in the copy (the copy stopped, ENOENT, while it read the working folder)',
      (firstLine(c42.said) || 'it copied ' + JSON.stringify(copied(at('unread-overlay-copy'), original))) + (holds(at('unread-overlay-copy'), 'The private version') ? ' (and the private original is in the copy)' : ''));
    /* C4.3, since the copy is made from the last commit: a folder in a file's place stopped the copy (EISDIR) */
    const dirAt = 'docs/c.md', u3 = unreadRepo('unread-folder', { 'docs/b.md': '# B\n', [dirAt]: '# C\n' });
    fs.rmSync(path.join(u3.r, dirAt)); fs.mkdirSync(path.join(u3.r, dirAt));
    const c43 = unreadRun(u3.r, at('unread-folder-copy'));
    mark(u3.n(dirAt) > 0 && !c43.said && copied(at('unread-folder-copy'), dirAt) === '# C\n',
      'a tracked file on the allowed list replaced by a folder of the same name is copied as the last commit holds it (it stopped the copy, EISDIR, while the copy read the working folder)',
      firstLine(c43.said) || 'it copied ' + JSON.stringify(copied(at('unread-folder-copy'), dirAt)));
    /* C4.4: run as a person runs it, from C4.2's repository's own copy of this file (so its repository is that one), into
       a new folder of its own */
    const cli44 = require('child_process').spawnSync(process.execPath, [path.join(u2.r, 'scripts', 'clean-copy.js'), '--map', labMap, '--out', at('unread-overlay-cli-copy'), '--manifest', labAllowed],
      { cwd: u2.r, env: noGitEnv, encoding: 'utf8' });
    const said44 = String(cli44.stdout || '').split('\n');
    mark(cli44.status === 0 && said44.some(l => l.startsWith(OK_LINE)) && copied(at('unread-overlay-cli-copy'), original) === '# Plan\n\nThe public version.\n',
      'through the command line: C4.2\'s repository gives OK, exit 0, and the copy holds the public version (it gave FAIL, exit 1, while the copy read the working folder)',
      'exit ' + cli44.status + ' ' + JSON.stringify(said44.filter(l => /^(FAIL|OK|The copy|Copied|- )/.test(l)).map(firstLine)) + ' ' + JSON.stringify(copied(at('unread-overlay-cli-copy'), original)));
    /* C4.4b: what C4.4 proved before the copy was made from the last commit, kept where it still applies: through the
       command line, a file the copy must write that it cannot read (here one git lists and the last commit does not hold,
       git add -N) gives FAIL, exit 1, its sentence on the line after FAIL, the "left" line, and no line starting "OK" */
    const u4b = unreadRepo('unread-meant-cli', { 'docs/kept.md': '# Kept\n', 'scripts/clean-copy.js': fs.readFileSync(__filename) });
    fs.writeFileSync(path.join(u4b.r, meant), '# Plans\n\nA line never committed.\n'); labGit(u4b.r, 'add', '-N', meant);
    const n4b = gitOut(u4b.r, 'ls-files', '-z').split('\0').indexOf(meant) + 1;
    const cli44b = require('child_process').spawnSync(process.execPath, [path.join(u4b.r, 'scripts', 'clean-copy.js'), '--map', labMap, '--out', at('unread-meant-cli-copy'), '--manifest', labAllowed],
      { cwd: u4b.r, env: noGitEnv, encoding: 'utf8', timeout: 30000 });
    const said44b = String(cli44b.stdout || '').split('\n'), f44b = said44b.indexOf('FAIL');
    mark(n4b > 0 && cli44b.status === 1 && f44b > 0 && said44b[f44b - 1] === LEFT && said44b[f44b + 1] === '- ' + firstLine(cannotRead(n4b, meant, 'NOTINCOMMIT')) && !said44b.some(l => l.startsWith('OK')),
      'through the command line, a file the copy must write that it cannot read (git add -N) gives FAIL, exit 1, its sentence after FAIL and the "left" line before it, and no line starting "OK"',
      'exit ' + cli44b.status + ' ' + JSON.stringify(said44b.filter(l => /^(FAIL|OK|The copy|- )/.test(l)).map(l => firstLine(l).replace(new RegExp(lo, 'gi'), '<the made-up name>'))));
    /* C5: a file the copy must write that is a link, or is reached through one, stops the copy. A tracked link on the
       list was followed, and what it points at was copied as an ordinary file, from outside the repository too. Each
       case makes a throwaway repository of its own in the lab, committed. A link to a file is made before git add, so
       git keeps it as a link (mode 120000, which the case checks); where this Windows account may not make one, the case
       says it was not run and is not counted. A link to a folder is a junction on Windows, which any account may make.
       Since the copy is made from the last commit, a link the commit keeps still stops it, and one that stands only in
       the working folder is never looked at: the file is copied as committed */
    const linkRepo = (name, files, links) => {
      const r = at(name);
      Object.keys(files).forEach(f => { fs.mkdirSync(path.dirname(path.join(r, f)), { recursive: true }); fs.writeFileSync(path.join(r, f), files[f]); });
      try { Object.keys(links).forEach(f => { fs.mkdirSync(path.dirname(path.join(r, f)), { recursive: true }); fs.symlinkSync(links[f], path.join(r, f), 'file'); }); }
      catch (e) { if (process.platform !== 'win32') throw e; return null; }
      commitLab(r);
      const staged = execFileSync('git', ['ls-files', '-s', '-z'], { cwd: r, env: noGitEnv, encoding: 'utf8' }).split('\0').filter(Boolean).map(l => [l.slice(l.indexOf('\t') + 1), l.split(' ')[0]]);
      const tracked = staged.map(x => x[0]), modes = new Map(staged);
      return { r, n: f => tracked.indexOf(f) + 1, link: f => modes.get(f) === '120000' };
    };
    const viaLink = (n, rel) => 'a file the copy must write is a link, or is reached through one, so the copy stops rather than copy what it points at: line ' + n + ' of git ls-files, fingerprint ' + fingerprint(rel) + '. ' + FIND_HINT;
    const notLinked = what => console.log('  --   ' + what + ' not run: this Windows account may not make a link to a file');
    /* C5.1: the link's name holds a made-up private word, and the sentence holds no part of it (each of its words of three
       letters or more); what it points at is a file outside the repository, whose text is in nothing run() returns and in
       no file the copy wrote */
    const outsideText = 'A line from a file outside the repository.', linkName = 'docs/' + lo + '-diary.md';
    fs.writeFileSync(at('outside-notes.md'), '# Outside\n\n' + outsideText + '\n');
    const k1 = linkRepo('link-outside', { 'docs/kept.md': '# Kept\n' }, { [linkName]: at('outside-notes.md') });
    if (!k1) notLinked('C5.1');
    else {
      const c51 = unreadRun(k1.r, at('link-outside-copy')), linkWords = linkName.split(/[\/._-]+/).filter(s => s.length > 2);
      mark(k1.link(linkName) && c51.said === viaLink(k1.n(linkName), linkName) && c51.got === undefined && c51.said.indexOf(outsideText) < 0 && !holds(at('link-outside-copy'), outsideText)
        && linkWords.every(s => c51.said.toLowerCase().indexOf(s.toLowerCase()) < 0),
        'a tracked link on the allowed list pointing at a file outside the repository → the copy stops with the sentence; the outside file\'s text is in nothing run() returns, and the sentence holds no part of the link\'s name',
        (k1.link(linkName) ? '' : '(git did not keep a link) ') + (c51.got ? 'it copied ' + c51.got.pairs.length + ' file(s) and returned' : firstLine(c51.said).replace(new RegExp(lo, 'gi'), '<the made-up name>') || 'it said nothing')
        + (holds(at('link-outside-copy'), outsideText) ? ' (and the outside text was written into the copy)' : ''));
    }
    /* C5.2: the link points at a tracked file inside the repository that the list does not name */
    const heldText = 'A line the allowed list does not publish.';
    const k2 = linkRepo('link-inside', { 'docs/kept.md': '# Kept\n', 'notes/held.md': '# Held\n\n' + heldText + '\n' }, { 'docs/held.md': '../notes/held.md' });
    if (!k2) notLinked('C5.2');
    else {
      const c52 = unreadRun(k2.r, at('link-inside-copy'));
      mark(k2.link('docs/held.md') && k2.n('notes/held.md') > 0 && c52.said === viaLink(k2.n('docs/held.md'), 'docs/held.md') && c52.got === undefined && !holds(at('link-inside-copy'), heldText),
        'a tracked link on the list pointing at a tracked file inside the repository that the list does not name → the copy stops',
        (k2.link('docs/held.md') ? '' : '(git did not keep a link) ') + (c52.got ? 'it copied ' + c52.got.pairs.length + ' file(s) and returned' : firstLine(c52.said) || 'it said nothing')
        + (holds(at('link-inside-copy'), heldText) ? ' (and the unlisted file\'s text was written into the copy)' : ''));
    }
    /* C5.3: the file written for the public copy is a link to the private original it replaces, which is on the list, so
       a copy that followed it wrote the private text at the public file's path, and read back clean */
    const linkedOver = OVERLAY + '/docs/plan.md';
    const k3 = linkRepo('link-overlay', { 'docs/plan.md': '# Plan\n\nThe private version, which the public one replaces.\n' }, { [linkedOver]: '../../docs/plan.md' });
    if (!k3) notLinked('C5.3');
    else {
      const c53 = unreadRun(k3.r, at('link-overlay-copy'));
      mark(k3.link(linkedOver) && c53.said === viaLink(k3.n(linkedOver), linkedOver) && c53.got === undefined,
        'a public-overlay file that is a tracked link → the copy stops',
        (k3.link(linkedOver) ? '' : '(git did not keep a link) ') + (c53.got ? 'it returned ' + JSON.stringify(c53.got.pairs) : firstLine(c53.said) || 'it said nothing'));
    }
    /* C5.4: the folder two listed files are in is replaced, in the working folder only, by a link to a folder outside the
       repository holding files of the same names. Neither file is a link, but neither stands at its own place. Since the
       copy is made from the last commit, the working folder is not looked at: both are copied as committed */
    const farText = 'A line from a folder outside the repository.';
    const k4 = linkRepo('link-folder', { 'docs/a.md': '# A\n', 'docs/b.md': '# B\n' }, {});
    fs.mkdirSync(at('far-docs')); fs.writeFileSync(at('far-docs/a.md'), '# A\n\n' + farText + '\n'); fs.writeFileSync(at('far-docs/b.md'), '# B\n\n' + farText + '\n');
    fs.rmSync(path.join(k4.r, 'docs'), { recursive: true }); fs.symlinkSync(at('far-docs'), path.join(k4.r, 'docs'), 'junction');
    const c54 = unreadRun(k4.r, at('link-folder-copy'));
    mark(k4.n('docs/a.md') === 1 && !c54.said && copied(at('link-folder-copy'), 'docs/a.md') === '# A\n' && copied(at('link-folder-copy'), 'docs/b.md') === '# B\n' && !holds(at('link-folder-copy'), farText),
      'a tracked file under a folder that was replaced, in the working folder only, by a link to a folder holding a file of the same name → both are copied as the last commit holds them, and the outside text is in no file the copy wrote (the copy stopped while it read the working folder)',
      (firstLine(c54.said) || 'it copied ' + JSON.stringify(copied(at('link-folder-copy'), 'docs/a.md'))) + (holds(at('link-folder-copy'), farText) ? ' (and the outside text was written into the copy)' : ''));
    /* C5.5: the repository itself is reached through a link: root is a link to the lab's repository, and it copies as it
       does from its own name */
    const byLink = at('repo-by-link'), byLinkOut = at('repo-by-link-copy');
    fs.symlinkSync(labRepo, byLink, 'junction');
    const c55 = unreadRun(byLink, byLinkOut);
    let byLinkText = null; try { byLinkText = fs.readFileSync(path.join(byLinkOut, 'docs', 'a.md'), 'utf8'); } catch (e) { /* nothing was copied */ }
    mark(!c55.said && !!c55.got && c55.got.copied === 2 && byLinkText === '# A\n\nDinner with [partner] on Friday.\n',
      'a repository whose own root is reached through a link (root given as a link to the lab) copies normally: only links below the root are refused',
      (firstLine(c55.said) || 'it copied ' + (c55.got ? c55.got.copied : '?') + ' file(s)') + ' ' + JSON.stringify(byLinkText));
    /* C5.6: a tracked link whose path steps back (..) after another tracked link, to a file outside the repository.
       realpath reads the .. as written and finds nothing there, while the system steps back from where the first link
       leads and reads the outside file, so a check that left to the read what realpath could not resolve copied it */
    const hopText = 'A line from beside a folder outside the repository.';
    fs.mkdirSync(at('hop-outside/deep'), { recursive: true }); fs.writeFileSync(at('hop-outside/secret.md'), '# Outside\n\n' + hopText + '\n');
    const k6 = linkRepo('link-hop', { 'docs/kept.md': '# Kept\n' }, { 'lib/hop': at('hop-outside/deep'), 'docs/a.md': '../lib/hop/../secret.md' });
    if (!k6) notLinked('C5.6');
    else {
      const c56 = unreadRun(k6.r, at('link-hop-copy'));
      mark(k6.link('docs/a.md') && k6.link('lib/hop') && c56.said === viaLink(k6.n('docs/a.md'), 'docs/a.md') && c56.got === undefined && !holds(at('link-hop-copy'), hopText),
        'a tracked link whose path steps back (..) after another tracked link, to a file outside the repository (realpath cannot resolve it; the system reads it) → the copy stops with the sentence, and the outside text is in nothing run() returns and in no file the copy wrote',
        (k6.link('docs/a.md') && k6.link('lib/hop') ? '' : '(git did not keep both links) ') + (c56.got ? 'it copied ' + c56.got.pairs.length + ' file(s) and returned' : firstLine(c56.said) || 'it said nothing')
        + (holds(at('link-hop-copy'), hopText) ? ' (and the outside text was written into the copy)' : ''));
    }
    /* C5.7: the folder two listed files are in is replaced, in the working folder only, by a link whose path, read as
       written, names that folder again (hop/../docs, hop a tracked link to a folder outside), while the system steps back
       from where hop leads to a folder outside holding files of the same names. realpath went round that without end, so
       this case runs the command line from the repository's own copy of this file, stopped after 30 s. On Windows a link
       to a folder is a junction, whose path is made whole when it is made, so the case is not run there. Since the copy is
       made from the last commit, the working folder is not looked at: the copy ends, OK, with both files as committed */
    if (process.platform === 'win32') console.log('  --   C5.7 not run: on Windows a junction\'s path is made whole when it is made');
    else {
      const loopText = 'A line from a folder outside the repository, reached round a loop.';
      fs.mkdirSync(at('loop-outside/deep'), { recursive: true }); fs.mkdirSync(at('loop-outside/docs'));
      fs.writeFileSync(at('loop-outside/docs/a.md'), '# A\n\n' + loopText + '\n'); fs.writeFileSync(at('loop-outside/docs/b.md'), '# B\n\n' + loopText + '\n');
      const k7 = linkRepo('link-loop', { 'docs/a.md': '# A\n', 'docs/b.md': '# B\n', 'scripts/clean-copy.js': fs.readFileSync(__filename) }, { hop: at('loop-outside/deep') });
      fs.rmSync(path.join(k7.r, 'docs'), { recursive: true }); fs.symlinkSync('hop/../docs', path.join(k7.r, 'docs'));
      const cli57 = require('child_process').spawnSync(process.execPath, [path.join(k7.r, 'scripts', 'clean-copy.js'), '--map', labMap, '--out', at('link-loop-copy'), '--manifest', labAllowed],
        { cwd: k7.r, env: noGitEnv, encoding: 'utf8', timeout: 30000 });
      const said57 = String(cli57.stdout || '').split('\n');
      mark(k7.link('hop') && cli57.status === 0 && said57.some(l => l.startsWith(OK_LINE)) && copied(at('link-loop-copy'), 'docs/a.md') === '# A\n' && copied(at('link-loop-copy'), 'docs/b.md') === '# B\n' && !holds(at('link-loop-copy'), loopText),
        'a listed folder replaced, in the working folder only, by a link whose path read as written names itself (hop/../docs, hop a tracked link to a folder outside) → through the command line the copy ends, OK, with both files as committed, and does not run without end (it stopped with the link sentence while it read the working folder)',
        (cli57.error && cli57.error.code === 'ETIMEDOUT' ? 'it ran without end, stopped after 30 s' : 'exit ' + cli57.status + ' ' + JSON.stringify(said57.filter(l => /^(FAIL|OK|- )/.test(l)).map(firstLine)))
        + (holds(at('link-loop-copy'), loopText) ? ' (and the outside text was written into the copy)' : ''));
    }
    /* C5.8: the folder a listed file is in is replaced, in the working folder only, by a link to another folder inside
       the repository, one the list does not name, holding a file of the same name: inside the repository is not enough.
       Since the copy is made from the last commit, the file is copied as committed */
    const innerText = 'A line from a folder the allowed list does not publish.';
    const k8 = linkRepo('link-inner', { 'docs/a.md': '# A\n', 'notes/a.md': '# A\n\n' + innerText + '\n' }, {});
    fs.rmSync(path.join(k8.r, 'docs'), { recursive: true }); fs.symlinkSync(path.join(k8.r, 'notes'), path.join(k8.r, 'docs'), 'junction');
    const c58 = unreadRun(k8.r, at('link-inner-copy'));
    mark(k8.n('docs/a.md') === 1 && !c58.said && copied(at('link-inner-copy'), 'docs/a.md') === '# A\n' && !holds(at('link-inner-copy'), innerText),
      'a listed folder replaced, in the working folder only, by a link to another folder inside the repository holding a file of the same name → the file is copied as committed, and the unlisted file\'s text is in no file the copy wrote (the copy stopped while it read the working folder)',
      (firstLine(c58.said) || 'it copied ' + JSON.stringify(copied(at('link-inner-copy'), 'docs/a.md'))) + (holds(at('link-inner-copy'), innerText) ? ' (and the unlisted file\'s text was written into the copy)' : ''));
    /* C5.9: where links are not made (Windows without the right to make them, or core.symlinks false), git writes a
       tracked link out as a plain file holding the path it points at: the working folder cannot tell it from a file, and
       git's own record can */
    const k9 = linkRepo('link-plain', { 'docs/kept.md': '# Kept\n', 'notes/held.md': '# Held\n\n' + heldText + '\n' }, { 'docs/held.md': '../notes/held.md' });
    if (!k9) notLinked('C5.9');
    else {
      execFileSync('git', ['config', 'core.symlinks', 'false'], { cwd: k9.r, env: noGitEnv, stdio: 'ignore' });
      fs.rmSync(path.join(k9.r, 'docs', 'held.md')); execFileSync('git', ['checkout', '--', 'docs/held.md'], { cwd: k9.r, env: noGitEnv, stdio: 'ignore' });
      const plain = !fs.lstatSync(path.join(k9.r, 'docs', 'held.md')).isSymbolicLink();
      const c59 = unreadRun(k9.r, at('link-plain-copy'));
      mark(k9.link('docs/held.md') && plain && c59.said === viaLink(k9.n('docs/held.md'), 'docs/held.md') && c59.got === undefined && !holds(at('link-plain-copy'), '../notes/held.md'),
        'a tracked link written out as a plain file holding the path it points at (core.symlinks false, as on Windows without the right to make links) → the copy stops with the sentence, and the path is in no file the copy wrote',
        (k9.link('docs/held.md') ? '' : '(git did not keep a link) ') + (plain ? '' : '(git wrote a link, not a plain file) ') + (c59.got ? 'it copied ' + c59.got.pairs.length + ' file(s) and returned' : firstLine(c59.said) || 'it said nothing')
        + (holds(at('link-plain-copy'), '../notes/held.md') ? ' (and the path it points at was written into the copy)' : ''));
    }
    /* C5.10: a listed file git keeps as a plain file, replaced in the working folder only by a link to a file outside
       the repository: git's record says file. Since the copy is made from the last commit, the file is copied as
       committed, and the link is never looked at */
    const swapText = 'A line from a file outside the repository, put where a listed file was.';
    fs.writeFileSync(at('swap-outside.md'), '# Outside\n\n' + swapText + '\n');
    const k10 = linkRepo('link-swapped', { 'docs/a.md': '# A\n', 'docs/kept.md': '# Kept\n' }, {});
    fs.rmSync(path.join(k10.r, 'docs', 'a.md'));
    let swapped = true; try { fs.symlinkSync(at('swap-outside.md'), path.join(k10.r, 'docs', 'a.md'), 'file'); } catch (e) { if (process.platform !== 'win32') throw e; swapped = false; }
    if (!swapped) notLinked('C5.10');
    else {
      const c510 = unreadRun(k10.r, at('link-swapped-copy'));
      mark(!k10.link('docs/a.md') && !c510.said && copied(at('link-swapped-copy'), 'docs/a.md') === '# A\n' && !holds(at('link-swapped-copy'), swapText),
        'a listed file git keeps as a file, replaced in the working folder only by a link to a file outside the repository → it is copied as committed, and the outside text is in no file the copy wrote (the copy stopped with the link sentence while it read the working folder)',
        (firstLine(c510.said) || 'it copied ' + JSON.stringify(copied(at('link-swapped-copy'), 'docs/a.md'))) + (holds(at('link-swapped-copy'), swapText) ? ' (and the outside text was written into the copy)' : ''));
    }
    /* C8: the copy is made from the last commit, never the working folder. It read each listed file from the working
       folder, so whatever stood there in the commit's place went into the copy: the same text written out in another
       encoding by one .gitattributes line (taken for a picture, never cleaned, and OK printed with the mapped word
       inside), a key added where git was told not to look, a hard link to a file outside, an edit not committed, a merge
       left in conflict (both sides); and a named pipe made it wait without end. Each case makes a throwaway repository of
       its own in the lab, committed. A case run as a person runs it is stopped after 30 s */
    const spawn = require('child_process').spawnSync;
    const cliIn = (r, out, ...more) => spawn(process.execPath, [path.join(r, 'scripts', 'clean-copy.js'), '--map', labMap, '--out', out, '--manifest', labAllowed, ...more], { cwd: r, env: noGitEnv, encoding: 'utf8', timeout: 30000 });
    const lastLine = c => String(c.stdout || '').trim().split('\n').pop() || '';
    const dinner = '# A\n\nDinner with ' + T.who + ' on Friday.\n', cleaned = '# A\n\nDinner with [partner] on Friday.\n', plainB = '# B\n\nA plain page.\n';
    /* C8.1: a commit adds one .gitattributes line marking an allowed .md working-tree-encoding=UTF-32LE; a fresh clone
       writes that file in UTF-32, with git status clean */
    const u32 = s => Buffer.concat([...s].map(c => { const b = Buffer.alloc(4); b.writeUInt32LE(c.codePointAt(0)); return b; }));
    const w1 = unreadRepo('s8-wide', { 'docs/a.md': dinner, 'docs/b.md': '# B\n' });
    fs.writeFileSync(path.join(w1.r, '.gitattributes'), 'docs/a.md working-tree-encoding=UTF-32LE\n');
    labGit(w1.r, 'add', '.gitattributes'); labGit(w1.r, 'commit', '-q', '-m', 'lab');
    const wideClone = at('s8-wide-clone'), wideOut = at('s8-wide-copy');
    let wideMade = false;
    try { labGit(lab, 'clone', '-q', w1.r, wideClone); wideMade = fs.readFileSync(path.join(wideClone, 'docs', 'a.md')).equals(u32(dinner)) && gitOut(wideClone, 'status', '--porcelain') === ''; } catch (e) { /* this git writes no UTF-32 */ }
    if (!wideMade) console.log('  --   C8.1 not run: this git did not write the file in UTF-32 in a clean clone');
    else {
      const c81 = unreadRun(wideClone, wideOut);
      let wideBytes = null; try { wideBytes = fs.readFileSync(path.join(wideOut, 'docs', 'a.md')); } catch (e) { /* nothing was copied */ }
      mark(!c81.said && copied(wideOut, 'docs/a.md') === cleaned,
        'a fresh clone after a commit adding a working-tree-encoding=UTF-32LE line for an allowed .md holding a mapped word: the word is replaced in the copy, which holds the committed text, cleaned',
        (firstLine(c81.said) || (c81.got ? 'it said OK' : 'it said nothing')) + (wideBytes && wideBytes.includes(u32(T.who)) ? ', and the copy\'s file holds the made-up name in UTF-32 (' + wideBytes.length + ' bytes, taken for a picture and never cleaned)' : ''));
    }
    /* C8.2: a made-up key appended to a tracked file, not committed, and hidden from git status by skip-worktree */
    const keyText = '-----BEGIN OPENSSH ' + 'PRIVATE KEY-----\nLAB-ONLY-FAKE-' + 'KEY-0123456789abcdef\n-----END OPENSSH ' + 'PRIVATE KEY-----\n';
    const w2 = unreadRepo('s8-hidden', { 'docs/a.md': '# A\n', 'docs/b.md': plainB });
    fs.appendFileSync(path.join(w2.r, 'docs', 'b.md'), keyText); labGit(w2.r, 'update-index', '--skip-worktree', 'docs/b.md');
    const hiddenClean = gitOut(w2.r, 'status', '--porcelain') === '', c82 = unreadRun(w2.r, at('s8-hidden-copy'));
    mark(hiddenClean && !c82.said && copied(at('s8-hidden-copy'), 'docs/b.md') === plainB && !holds(at('s8-hidden-copy'), 'LAB-ONLY-FAKE-'),
      'a key appended to a tracked file, not committed, and hidden from git status by skip-worktree: the copy holds the committed bytes, and the key is in no file it wrote',
      (hiddenClean ? '' : '(git status was not clean) ') + (firstLine(c82.said) || 'it copied') + (holds(at('s8-hidden-copy'), 'LAB-ONLY-FAKE-') ? ', and the key is in the copy' : ''));
    /* C8.3: a tracked file replaced by a hard link to a file outside the repository: looked at, it is an ordinary file */
    const hardText = 'A line from a file outside the repository, joined to a listed file by a hard link.';
    fs.writeFileSync(at('s8-hard-outside.md'), '# Outside\n\n' + hardText + '\n');
    const w3 = unreadRepo('s8-hard', { 'docs/a.md': '# A\n', 'docs/b.md': plainB });
    fs.rmSync(path.join(w3.r, 'docs', 'b.md'));
    let hard = true; try { fs.linkSync(at('s8-hard-outside.md'), path.join(w3.r, 'docs', 'b.md')); } catch (e) { hard = false; }
    if (!hard) console.log('  --   C8.3 not run: this system made no hard link in the temporary folder');
    else {
      const c83 = unreadRun(w3.r, at('s8-hard-copy'));
      mark(!c83.said && copied(at('s8-hard-copy'), 'docs/b.md') === plainB && !holds(at('s8-hard-copy'), hardText),
        'a tracked file replaced by a hard link to a file outside the repository: the copy holds the committed bytes, and the outside text is in no file it wrote',
        (firstLine(c83.said) || 'it copied') + (holds(at('s8-hard-copy'), hardText) ? ', and the outside text is in the copy' : ''));
    }
    /* C8.4: an edit not committed, run as a person runs it, from the repository's own copy of this file */
    const w4 = unreadRepo('s8-edit', { 'docs/a.md': dinner, 'scripts/clean-copy.js': fs.readFileSync(__filename) });
    fs.writeFileSync(path.join(w4.r, 'docs', 'a.md'), '# A\n\nAn edit not committed.\n');
    const head4 = gitOut(w4.r, 'rev-parse', 'HEAD').trim(), c84 = cliIn(w4.r, at('s8-edit-copy'));
    const okLine = OK_LINE + ', from the last commit ' + head4.slice(0, 12) + '; changes not committed are not in the copy.';
    mark(c84.status === 0 && lastLine(c84) === okLine && copied(at('s8-edit-copy'), 'docs/a.md') === cleaned,
      'an edit not committed: the copy holds the committed bytes, and the OK line names the commit by its first 12 hex digits and says changes not committed are not in the copy',
      'exit ' + c84.status + ' ' + JSON.stringify(lastLine(c84)) + ' ' + JSON.stringify(copied(at('s8-edit-copy'), 'docs/a.md')));
    /* C8.5: a named pipe at a tracked path, which nothing writes into: opened, it waits without end */
    if (process.platform === 'win32') console.log('  --   C8.5 not run: Windows makes no named pipe in a folder');
    else {
      const w5 = unreadRepo('s8-pipe', { 'docs/a.md': dinner, 'docs/b.md': plainB, 'scripts/clean-copy.js': fs.readFileSync(__filename) });
      fs.rmSync(path.join(w5.r, 'docs', 'b.md'));
      let piped = true; try { execFileSync('mkfifo', [path.join(w5.r, 'docs', 'b.md')], { stdio: 'ignore' }); } catch (e) { piped = false; }
      if (!piped) console.log('  --   C8.5 not run: mkfifo made no named pipe');
      else {
        fs.writeFileSync(path.join(labBox, 'no-tokens.js'), 'module.exports = { tokenizer: () => [] };\n');
        const pipeRuns = [[], ['--check-code', path.join(labBox, 'no-tokens.js')]].map((more, k) => {
          const out = at('s8-pipe-copy-' + k), c = cliIn(w5.r, out, ...more);
          return { run: k ? 'with --check-code' : 'without --check-code', exit: c.status, waited: !!(c.error && c.error.code === 'ETIMEDOUT'), last: lastLine(c), b: copied(out, 'docs/b.md') };
        });
        mark(pipeRuns.every(x => x.exit === 0 && x.last.startsWith(OK_LINE) && x.b === plainB),
          'a named pipe at a tracked path: the copy ends, OK, with the committed bytes, without --check-code and with it (each run stopped after 30 s)',
          JSON.stringify(pipeRuns.map(x => x.waited ? x.run + ': it waited without end, stopped after 30 s' : x)));
      }
    }
    /* C8.6: a change staged and not committed, and a merge left in conflict, are refused before the folder is made */
    const STAGED = 'changes are staged but not committed, so nothing was written: commit them or unstage them, then copy';
    const CONFLICT = 'a merge is left in conflict in the repository, so nothing was written: finish or abort it, then copy';
    const w6 = unreadRepo('s8-staged', { 'docs/a.md': '# A\n', 'docs/b.md': '# B\n' });
    fs.writeFileSync(path.join(w6.r, 'docs', 'b.md'), '# B\n\nA change staged and not committed.\n'); labGit(w6.r, 'add', 'docs/b.md');
    const c86 = unreadRun(w6.r, at('s8-staged-copy'));
    mark(c86.said === STAGED && !fs.existsSync(at('s8-staged-copy')),
      'a change staged and not committed is refused with its sentence, and no folder is made',
      (firstLine(c86.said) || 'it copied') + (fs.existsSync(at('s8-staged-copy')) ? ' [' + listOf(at('s8-staged-copy')) + ']' : ''));
    const w6c = unreadRepo('s8-conflict', { 'docs/a.md': '# A\n', 'docs/b.md': '# B\n\nThe first line.\n' });
    labGit(w6c.r, 'checkout', '-q', '-b', 'side'); fs.writeFileSync(path.join(w6c.r, 'docs', 'b.md'), '# B\n\nOne side.\n'); commitLab(w6c.r);
    labGit(w6c.r, 'checkout', '-q', '-'); fs.writeFileSync(path.join(w6c.r, 'docs', 'b.md'), '# B\n\nThe other side.\n'); commitLab(w6c.r);
    try { labGit(w6c.r, 'merge', '-q', 'side'); } catch (e) { /* the merge stops in conflict, as the case needs */ }
    const conflicted = gitOut(w6c.r, 'ls-files', '-u', '-z') !== '', c86c = unreadRun(w6c.r, at('s8-conflict-copy'));
    mark(conflicted && c86c.said === CONFLICT && !fs.existsSync(at('s8-conflict-copy')),
      'a merge left in conflict is refused with its sentence, and no folder is made',
      (conflicted ? '' : '(git left no conflict) ') + (firstLine(c86c.said) || 'it copied') + (holds(at('s8-conflict-copy'), 'One side') && holds(at('s8-conflict-copy'), 'The other side') ? ', and the copy holds both sides' : ''));
    /* C8.6c: a repository with no commit yet, its files only staged: there is no last commit to copy */
    const w6n = at('s8-unborn');
    fs.mkdirSync(path.join(w6n, 'docs'), { recursive: true }); fs.writeFileSync(path.join(w6n, 'docs', 'a.md'), '# A\n'); labGit(w6n, 'init', '-q'); labGit(w6n, 'add', '-A');
    const c86n = unreadRun(w6n, at('s8-unborn-copy'));
    mark(c86n.said === 'the repository has no commit yet, and the copy is made only from the last commit, so nothing was written: commit, then copy' && !fs.existsSync(at('s8-unborn-copy')),
      'a repository with no commit yet (its files only staged) is refused with its sentence, and no folder is made',
      (firstLine(c86n.said) || 'it copied') + (fs.existsSync(at('s8-unborn-copy')) ? ' [' + listOf(at('s8-unborn-copy')) + ']' : ''));
    /* C8.6e: a folder that is no repository at all is not one with no commit yet: committing would not mend it */
    const w6x = at('s8-no-repository'); fs.mkdirSync(path.join(w6x, 'docs'), { recursive: true }); fs.writeFileSync(path.join(w6x, 'docs', 'a.md'), '# A\n');
    const outside6x = (() => { try { gitOut(w6x, 'rev-parse', '--git-dir'); return false; } catch (e) { return true; } })(), c86x = unreadRun(w6x, at('s8-no-repository-copy'));
    if (!outside6x) console.log('  --   C8.6e not run: the temporary folder is inside a git repository');
    else mark(c86x.said === 'git could not read the repository the copy is made from (git exit 128): it is not a git repository, or git will not read it, so nothing was written' && !fs.existsSync(at('s8-no-repository-copy')),
      'a folder that is no git repository is refused with its own sentence (not "no commit yet"), and no folder is made',
      (firstLine(c86x.said) || 'it copied') + (fs.existsSync(at('s8-no-repository-copy')) ? ' [' + listOf(at('s8-no-repository-copy')) + ']' : ''));
    /* C8.6f: a GIT_DIR left in the environment (a git hook sets one) names another repository: the copy is made from the
       root's last commit all the same */
    const w6g = unreadRepo('s8-env-here', { 'docs/a.md': '# A\n\nThe root repository.\n' }), w6o = unreadRepo('s8-env-other', { 'docs/a.md': '# A\n\nAnother repository.\n' });
    const hadGitDir = process.env.GIT_DIR;
    process.env.GIT_DIR = path.join(w6o.r, '.git');
    let c86g; try { c86g = unreadRun(w6g.r, at('s8-env-copy')); } finally { if (hadGitDir === undefined) delete process.env.GIT_DIR; else process.env.GIT_DIR = hadGitDir; }
    mark(!c86g.said && copied(at('s8-env-copy'), 'docs/a.md') === '# A\n\nThe root repository.\n' && c86g.got.commit === gitOut(w6g.r, 'rev-parse', 'HEAD').trim(),
      'a GIT_DIR in the environment naming another repository: the copy holds the root\'s last commit, and run() names that commit',
      firstLine(c86g.said) || 'it copied ' + JSON.stringify(copied(at('s8-env-copy'), 'docs/a.md')));
    /* C8.6d: a submodule staged at a listed path, where git is set to leave submodules out of a diff (diff.ignoreSubmodules
       all): a staged change all the same, so it is refused, and git ls-files still lists only the last commit's files */
    const w6s = unreadRepo('s8-staged-sub', { 'docs/a.md': '# A\n' });
    fs.mkdirSync(path.join(w6s.r, 'docs', 'sub')); fs.writeFileSync(path.join(w6s.r, 'docs', 'sub', 'notes.md'), '# Notes\n');
    commitLab(path.join(w6s.r, 'docs', 'sub')); labGit(w6s.r, 'config', 'diff.ignoreSubmodules', 'all'); labGit(w6s.r, 'add', 'docs/sub');
    const c86s = unreadRun(w6s.r, at('s8-staged-sub-copy'));
    mark(c86s.said === STAGED && !fs.existsSync(at('s8-staged-sub-copy')),
      'a submodule staged at a listed path, with git set to leave submodules out of a diff (diff.ignoreSubmodules all), is refused as a staged change, and no folder is made',
      (firstLine(c86s.said) || 'it copied') + (fs.existsSync(at('s8-staged-sub-copy')) ? ' [' + listOf(at('s8-staged-sub-copy')) + ']' : ''));
    /* C8.7: a sparse checkout leaves public-overlay/ out of the working folder, git status clean */
    const w7 = unreadRepo('s8-sparse', { 'docs/plan.md': '# Plan\n\nThe private version, which the public one replaces.\n', [OVERLAY + '/docs/plan.md']: '# Plan\n\nThe public version.\n' });
    let sparse = false; try { labGit(w7.r, 'sparse-checkout', 'set', 'docs'); sparse = !fs.existsSync(path.join(w7.r, OVERLAY)) && gitOut(w7.r, 'status', '--porcelain') === ''; } catch (e) { /* this git has no sparse checkout */ }
    if (!sparse) console.log('  --   C8.7 not run: this git left public-overlay/ in the working folder');
    else {
      const c87 = unreadRun(w7.r, at('s8-sparse-copy'));
      mark(!c87.said && copied(at('s8-sparse-copy'), 'docs/plan.md') === '# Plan\n\nThe public version.\n' && !holds(at('s8-sparse-copy'), 'The private version'),
        'a working folder lacking public-overlay/ (a sparse checkout): OK, and the public version is copied',
        firstLine(c87.said) || 'it copied ' + JSON.stringify(copied(at('s8-sparse-copy'), 'docs/plan.md')));
    }
    /* C8.8: the mode comes from the commit, never from the working folder: a 100755 file is executable in the copy, and a
       100644 one is not, whatever the working folder says (Windows keeps no executable bit, so it is not run there) */
    if (process.platform === 'win32') console.log('  --   C8.8 (modes) not run: Windows keeps no executable bit on a file');
    else {
      const w8 = unreadRepo('s8-mode', { 'docs/a.md': '# A\n', 'docs/run.sh': '#!/bin/sh\necho one\n' });
      labGit(w8.r, 'update-index', '--chmod=+x', 'docs/run.sh'); labGit(w8.r, 'commit', '-q', '-m', 'lab');
      fs.chmodSync(path.join(w8.r, 'docs', 'run.sh'), 0o644); fs.chmodSync(path.join(w8.r, 'docs', 'a.md'), 0o755);
      const exec8 = /^100755 blob [0-9a-f]+\tdocs\/run\.sh$/m.test(gitOut(w8.r, 'ls-tree', '-r', 'HEAD')), c88 = unreadRun(w8.r, at('s8-mode-copy'));
      const modeOf = f => { try { return (fs.statSync(path.join(at('s8-mode-copy'), f)).mode & 0o777).toString(8); } catch (e) { return 'no file'; } };
      mark(exec8 && !c88.said && modeOf('docs/run.sh') === '755' && modeOf('docs/a.md') === '644',
        'a file committed 100755 is executable in the copy (755) and one committed 100644 is not (644), whatever their modes in the working folder (644 and 755)',
        (exec8 ? '' : '(git did not keep 100755) ') + (firstLine(c88.said) || 'docs/run.sh ' + modeOf('docs/run.sh') + ', docs/a.md ' + modeOf('docs/a.md')));
    }
    /* C8.8, a submodule: another repository kept inside this one, at a listed path */
    const subText = 'A line of another repository kept inside this one.';
    const w8s = unreadRepo('s8-sub', { 'docs/a.md': '# A\n' });
    fs.mkdirSync(path.join(w8s.r, 'docs', 'sub')); fs.writeFileSync(path.join(w8s.r, 'docs', 'sub', 'notes.md'), '# Notes\n\n' + subText + '\n');
    commitLab(path.join(w8s.r, 'docs', 'sub')); commitLab(w8s.r);
    const subN = gitOut(w8s.r, 'ls-files', '-z').split('\0').indexOf('docs/sub') + 1, subKept = /^160000 commit [0-9a-f]+\tdocs\/sub$/m.test(gitOut(w8s.r, 'ls-tree', '-r', 'HEAD'));
    const c88s = unreadRun(w8s.r, at('s8-sub-copy'));
    mark(subKept && subN > 0 && c88s.said === 'a file the copy must write is another repository kept inside this one (a submodule), so the copy stops: line ' + subN + ' of git ls-files, fingerprint ' + fingerprint('docs/sub') + '. ' + FIND_HINT && c88s.got === undefined && !holds(at('s8-sub-copy'), subText),
      'a submodule at a listed path is refused with its sentence, named by line and fingerprint, and its files are in nothing the copy wrote',
      (subKept ? '' : '(git kept no submodule) ') + (c88s.got ? 'it copied ' + c88s.got.pairs.length + ' file(s) and returned' : firstLine(c88s.said) || 'it said nothing') + (holds(at('s8-sub-copy'), subText) ? ', and its files are in the copy' : ''));
    /* C8.9: a listed file whose stored text is gone from the repository (its object deleted): the copy cannot read it from
       the commit, so it stops, and never reads the working folder in its place */
    const w9 = unreadRepo('s8-missing', { 'docs/a.md': '# A\n', 'docs/b.md': '# B\n\nA line whose stored text is gone.\n' });
    const oid9 = gitOut(w9.r, 'rev-parse', 'HEAD:docs/b.md').trim(), loose9 = path.join(w9.r, '.git', 'objects', oid9.slice(0, 2), oid9.slice(2));
    let lost = true; try { fs.chmodSync(loose9, 0o644); fs.rmSync(loose9); } catch (e) { lost = false; }
    const c89 = unreadRun(w9.r, at('s8-missing-copy'));
    mark(lost && c89.said === cannotRead(w9.n('docs/b.md'), 'docs/b.md', 'MISSING') && c89.got === undefined && !holds(at('s8-missing-copy'), 'stored text is gone'),
      'a listed file whose stored text is gone from the repository → the copy stops with the could-not-be-read sentence (MISSING), and the working folder\'s file is in nothing it wrote',
      (lost ? '' : '(the object was not deleted) ') + (c89.got ? 'it copied ' + c89.got.pairs.length + ' file(s) and returned' : firstLine(c89.said) || 'it said nothing') + (holds(at('s8-missing-copy'), 'stored text is gone') ? ', and the working folder\'s file is in the copy' : ''));
    /* C8.10: a listed file whose name git keeps in Latin-1, not UTF-8. Read as UTF-8 it is another name, one another file
       could share, so it is never read under it: it stops the copy as a file the commit does not hold, named by line and
       fingerprint (git keeps the name, and no file of that name stands in the working folder) */
    const w10 = unreadRepo('s8-latin', { 'docs/a.md': '# A\n' }), latinName = Buffer.from('docs/r\u00e9sum\u00e9.md', 'latin1');
    const latinOid = execFileSync('git', ['hash-object', '-w', '--stdin'], { cwd: w10.r, env: noGitEnv, input: '# R\n\nA page under a name that is not UTF-8.\n', encoding: 'utf8' }).trim();
    execFileSync('git', ['update-index', '--add', '-z', '--index-info'], { cwd: w10.r, env: noGitEnv, input: Buffer.concat([Buffer.from('100644 ' + latinOid + '\t'), latinName, Buffer.from([0])]), stdio: ['pipe', 'ignore', 'ignore'] });
    labGit(w10.r, 'commit', '-q', '-m', 'lab');
    const latinRel = latinName.toString('utf8'), nLatin = gitOut(w10.r, 'ls-files', '-z').split('\0').indexOf(latinRel) + 1, c810 = unreadRun(w10.r, at('s8-latin-copy'));
    mark(nLatin > 0 && c810.said === cannotRead(nLatin, latinRel, 'NOTINCOMMIT') && c810.got === undefined && !holds(at('s8-latin-copy'), 'not UTF-8'),
      'a listed file whose name git keeps in Latin-1, not UTF-8, is never read under the name it decodes to: the copy stops (NOTINCOMMIT), named by line and fingerprint',
      (nLatin > 0 ? '' : '(git did not keep the name) ') + (c810.got ? 'it copied ' + c810.got.pairs.length + ' file(s) and returned' : firstLine(c810.said) || 'it said nothing') + (holds(at('s8-latin-copy'), 'not UTF-8') ? ', and its text is in the copy' : ''));
    /* C8.11: with no --manifest the copy reads the repository's own allowed list, scripts/public-manifest.txt, and reads it
       from the last commit too. It read it from the working folder: a line added there and hidden from git status by
       skip-worktree published a file the committed list does not name, under an OK line saying changes not committed are
       not in the copy; a named pipe at its place made the copy wait without end; and a list never committed was read */
    const listed = (name, files) => unreadRepo(name, Object.assign({ 'docs/a.md': dinner, 'scripts/clean-copy.js': fs.readFileSync(__filename) }, files));
    const byList = (r, out) => spawn(process.execPath, [path.join(r, 'scripts', 'clean-copy.js'), '--map', labMap, '--out', out], { cwd: r, env: noGitEnv, encoding: 'utf8', timeout: 30000 });
    const ownList = path.join('scripts', 'public-manifest.txt'), unnamed = 'A page the committed list does not name.';
    const w11 = listed('s8-list', { [ownList]: '^docs/\n', 'notes/private.md': '# Notes\n\n' + unnamed + '\n' });
    fs.appendFileSync(path.join(w11.r, ownList), '^notes/\n'); labGit(w11.r, 'update-index', '--skip-worktree', 'scripts/public-manifest.txt');
    const listClean = gitOut(w11.r, 'status', '--porcelain') === '', c811 = byList(w11.r, at('s8-list-copy'));
    mark(listClean && c811.status === 0 && lastLine(c811).startsWith(OK_LINE) && copied(at('s8-list-copy'), 'docs/a.md') === cleaned && listOf(at('s8-list-copy')) === 'docs' && !holds(at('s8-list-copy'), unnamed),
      'with no --manifest, the repository\'s own allowed list is read from the last commit: a line added in the working folder and hidden by skip-worktree publishes nothing the committed list does not name',
      (listClean ? '' : '(git status was not clean) ') + 'exit ' + c811.status + ' ' + JSON.stringify(lastLine(c811)) + ' [' + listOf(at('s8-list-copy')) + ']' + (holds(at('s8-list-copy'), unnamed) ? ', and the file the committed list does not name is in the copy' : ''));
    const w11n = listed('s8-list-new', { 'notes/private.md': '# Notes\n\n' + unnamed + '\n' });
    fs.writeFileSync(path.join(w11n.r, ownList), '^docs/\n^notes/\n');
    const c811n = byList(w11n.r, at('s8-list-new-copy'));
    mark(c811n.status === 1 && lastLine(c811n) === '- the allowed list (scripts/public-manifest.txt) is not a file in the last commit, and the copy reads it only from there, so nothing was written: commit it, then copy' && !fs.existsSync(at('s8-list-new-copy')),
      'with no --manifest, an allowed list that stands in the working folder and was never committed is refused with its sentence, and no folder is made',
      'exit ' + c811n.status + ' ' + JSON.stringify(lastLine(c811n)) + (fs.existsSync(at('s8-list-new-copy')) ? ' [' + listOf(at('s8-list-new-copy')) + ']' : '') + (holds(at('s8-list-new-copy'), unnamed) ? ', and the file the committed list does not name is in the copy' : ''));
    if (process.platform === 'win32') console.log('  --   C8.11 (a pipe) not run: Windows makes no named pipe in a folder');
    else {
      const w11p = listed('s8-list-pipe', { [ownList]: '^docs/\n' });
      fs.rmSync(path.join(w11p.r, ownList));
      let listPiped = true; try { execFileSync('mkfifo', [path.join(w11p.r, ownList)], { stdio: 'ignore' }); } catch (e) { listPiped = false; }
      if (!listPiped) console.log('  --   C8.11 (a pipe) not run: mkfifo made no named pipe');
      else {
        const c811p = byList(w11p.r, at('s8-list-pipe-copy'));
        mark(c811p.status === 0 && lastLine(c811p).startsWith(OK_LINE) && copied(at('s8-list-pipe-copy'), 'docs/a.md') === cleaned,
          'with no --manifest, a named pipe at the allowed list\'s place in the working folder: the copy ends, OK, by the committed list (stopped after 30 s)',
          c811p.error && c811p.error.code === 'ETIMEDOUT' ? 'it waited without end, stopped after 30 s' : 'exit ' + c811p.status + ' ' + JSON.stringify(lastLine(c811p)));
      }
    }
    /* C8.12: what git stores under a file's id is kept only when it is a file's bytes (a blob). A tree can name a commit's
       id at a file's place, and a commit's text holds who made it, name and address: copied, it would be published under
       OK. The copy stops instead, and that text is in nothing it wrote */
    const w12 = unreadRepo('s8-not-blob', { 'docs/a.md': '# A\n', 'docs/b.md': '# B\n' });
    labGit(w12.r, 'update-index', '--cacheinfo', '100644,' + gitOut(w12.r, 'rev-parse', 'HEAD').trim() + ',docs/b.md'); labGit(w12.r, 'commit', '-q', '-m', 'lab');
    const madeBy = 'lab@example.com', named12 = gitOut(w12.r, 'cat-file', '-t', 'HEAD:docs/b.md').trim() === 'commit', c812 = unreadRun(w12.r, at('s8-not-blob-copy'));
    mark(named12 && c812.said === cannotRead(w12.n('docs/b.md'), 'docs/b.md', 'MISSING') && c812.got === undefined && !holds(at('s8-not-blob-copy'), madeBy),
      'a listed file whose id in the last commit names a commit, not a file\'s bytes → the copy stops with the could-not-be-read sentence (MISSING), and who made that commit is in nothing it wrote',
      (named12 ? '' : '(git kept no commit id at the file\'s place) ') + (c812.got ? 'it copied ' + c812.got.pairs.length + ' file(s) and returned' : firstLine(c812.said) || 'it said nothing') + (holds(at('s8-not-blob-copy'), madeBy) ? ', and the commit\'s author line is in the copy' : ''));
    /* C8.13: what git stores for a listed file stood in for, with git replace, by text never committed (a made-up key).
       git status is clean and nothing is staged, and git hands in the stand-in wherever it is not told to leave it out */
    const w13 = unreadRepo('s8-replaced', { 'docs/a.md': '# A\n', 'docs/b.md': plainB });
    const oid13 = gitOut(w13.r, 'rev-parse', 'HEAD:docs/b.md').trim();
    const stand13 = execFileSync('git', ['hash-object', '-w', '--stdin'], { cwd: w13.r, env: noGitEnv, input: plainB + keyText, encoding: 'utf8' }).trim();
    labGit(w13.r, 'replace', oid13, stand13);
    const replaced13 = gitOut(w13.r, 'status', '--porcelain') === '' && gitOut(w13.r, 'replace', '-l').trim() === oid13;
    const c813 = unreadRun(w13.r, at('s8-replaced-copy'));
    mark(replaced13 && !c813.said && copied(at('s8-replaced-copy'), 'docs/b.md') === plainB && !holds(at('s8-replaced-copy'), 'LAB-ONLY-FAKE-'),
      'a listed file\'s stored text stood in for by git replace with text never committed (a made-up key), git status clean: the copy holds the committed bytes, and the key is in no file it wrote',
      (replaced13 ? '' : '(git made no stand-in) ') + (firstLine(c813.said) || 'it copied') + (holds(at('s8-replaced-copy'), 'LAB-ONLY-FAKE-') ? ', and the key is in the copy' : ''));
    /* C8.13b: the last commit stood in for by another with git replace, the index left as the last commit has it. The OK
       line would name the last commit while the copy held the stand-in's files: it holds the last commit's */
    const w13b = unreadRepo('s8-replaced-commit', { 'docs/a.md': '# A\n', 'docs/b.md': plainB });
    const first13b = gitOut(w13b.r, 'rev-parse', 'HEAD').trim();
    labGit(w13b.r, 'checkout', '-q', '-b', 'side'); fs.writeFileSync(path.join(w13b.r, 'docs', 'b.md'), '# B\n\nA line of the stand-in commit.\n'); commitLab(w13b.r);
    const stand13b = gitOut(w13b.r, 'rev-parse', 'HEAD').trim();
    labGit(w13b.r, 'checkout', '-q', '-'); labGit(w13b.r, 'replace', '-f', first13b, stand13b);
    const c813l = unreadRun(w13b.r, at('s8-replaced-left-copy'));
    mark(!c813l.said && c813l.got && c813l.got.commit === first13b && copied(at('s8-replaced-left-copy'), 'docs/b.md') === plainB && !holds(at('s8-replaced-left-copy'), 'stand-in commit'),
      'the last commit stood in for by another with git replace, the index left as the last commit has it: the copy holds the last commit\'s files, under its name, and the stand-in\'s text is in no file it wrote',
      (firstLine(c813l.said) || 'it copied') + (holds(at('s8-replaced-left-copy'), 'stand-in commit') ? ', and the stand-in commit\'s text is in the copy' : ''));
    /* C8.13c: the same, and the index made to match the stand-in (git read-tree HEAD): read without the stand-in, the index
       differs from the last commit, so it is refused as a staged change */
    labGit(w13b.r, 'read-tree', 'HEAD');
    const c813b = unreadRun(w13b.r, at('s8-replaced-commit-copy'));
    mark(c813b.said === STAGED && !fs.existsSync(at('s8-replaced-commit-copy')),
      'the last commit stood in for by another with git replace, and the index made to match the stand-in: refused as a staged change, and no folder is made',
      (firstLine(c813b.said) || 'it copied') + (holds(at('s8-replaced-commit-copy'), 'stand-in commit') ? ', and the stand-in commit\'s text is in the copy' : ''));
    /* C8.13d: the last commit stood in for, with git replace -f, by a tag naming an earlier commit with the same files.
       Peeled through the stand-in, HEAD names the earlier commit, and the OK line would name a commit that is not the last
       one: it names the last commit */
    const w13d = unreadRepo('s8-replaced-head', { 'docs/a.md': '# A\n' });
    const first13d = gitOut(w13d.r, 'rev-parse', 'HEAD').trim();
    labGit(w13d.r, 'commit', '-q', '--allow-empty', '-m', 'lab'); labGit(w13d.r, 'tag', '-a', '-m', 'lab', 'lab-earlier', first13d);
    const last13d = gitOut(w13d.r, 'rev-parse', 'HEAD').trim();
    labGit(w13d.r, 'replace', '-f', last13d, gitOut(w13d.r, 'rev-parse', 'lab-earlier').trim());
    const c813d = unreadRun(w13d.r, at('s8-replaced-head-copy'));
    mark(!c813d.said && c813d.got && c813d.got.commit === last13d,
      'the last commit stood in for by a tag naming an earlier commit with the same files (git replace -f): run() names the last commit, not the earlier one',
      firstLine(c813d.said) || (c813d.got && c813d.got.commit === first13d ? 'it named the earlier commit' : 'it named ' + (c813d.got ? c813d.got.commit.slice(0, 12) : 'nothing')));
    /* C8.8b: the mode of a file the copy writes as it is, without cleaning (a picture), comes from the commit too */
    if (process.platform === 'win32') console.log('  --   C8.8b not run: Windows keeps no executable bit on a file');
    else {
      const w8b = unreadRepo('s8-mode-bytes', { 'docs/a.md': '# A\n', 'docs/tool.bin': Buffer.from([0x7f, 0x45, 0x4c, 0x46, 0, 1, 2, 0xff]) });
      labGit(w8b.r, 'update-index', '--chmod=+x', 'docs/tool.bin'); labGit(w8b.r, 'commit', '-q', '-m', 'lab');
      fs.chmodSync(path.join(w8b.r, 'docs', 'tool.bin'), 0o644);
      const c88b = unreadRun(w8b.r, at('s8-mode-bytes-copy'));
      let m88b = 'no file'; try { m88b = (fs.statSync(path.join(at('s8-mode-bytes-copy'), 'docs', 'tool.bin')).mode & 0o777).toString(8); } catch (e) { /* nothing was written */ }
      mark(!c88b.said && m88b === '755',
        'a file committed 100755 that the copy writes as it is (a picture) is executable in the copy (755), whatever its mode in the working folder (644)',
        firstLine(c88b.said) || 'docs/tool.bin ' + m88b);
    }
    /* C8.14: the folder the copy is made from is a folder of a larger repository, not its top. git ls-files names files from
       the folder it runs in and the last commit names them from the top, so a listed docs/a.md was read as the larger
       repository's docs/a.md, a file the list does not name: refused, and no folder is made */
    const w14 = at('s8-nested'), topText14 = 'A line of the larger repository, outside the folder the copy is made from.';
    fs.mkdirSync(path.join(w14, 'proj', 'docs'), { recursive: true }); fs.mkdirSync(path.join(w14, 'docs'));
    fs.writeFileSync(path.join(w14, 'docs', 'a.md'), '# Top\n\n' + topText14 + '\n'); fs.writeFileSync(path.join(w14, 'proj', 'docs', 'a.md'), dinner);
    commitLab(w14);
    const c814 = unreadRun(path.join(w14, 'proj'), at('s8-nested-copy'));
    mark(c814.said === 'the folder the copy is made from is inside a repository, not at its top, where git ls-files and the last commit would name a file by different paths, so nothing was written: copy from the top of its own repository' && !fs.existsSync(at('s8-nested-copy')),
      'the copy made from a folder of a larger repository, not its top: refused with its sentence, no folder made, and the larger repository\'s file of the same name is in nothing it wrote',
      (firstLine(c814.said) || 'it copied ' + JSON.stringify(copied(at('s8-nested-copy'), 'docs/a.md'))) + (holds(at('s8-nested-copy'), topText14) ? ' (the larger repository\'s file, under the listed name)' : ''));
    /* C8.15: a listed file whose name says text, committed in UTF-32 (no .gitattributes line: these are the commit's own
       bytes). It reads as a picture, so the copy wrote it as it was, never cleaned, and said OK with the mapped word inside */
    const w15 = unreadRepo('s8-wide-commit', { 'docs/a.md': u32(dinner), 'docs/b.md': plainB });
    const c815 = unreadRun(w15.r, at('s8-wide-commit-copy'));
    let wide15 = null; try { wide15 = fs.readFileSync(path.join(at('s8-wide-commit-copy'), 'docs', 'a.md')); } catch (e) { /* not written */ }
    mark(c815.said === textNamedPicture('docs/a.md', ['docs/a.md', 'docs/b.md']) && !(wide15 && wide15.includes(u32(T.who))),
      'an allowed .md committed in UTF-32 holding a mapped word: it reads as a picture, so the copy stops with its own sentence, named by place and fingerprint, and the word is in no file it wrote',
      (firstLine(c815.said) || (c815.got ? 'it said OK' : 'it said nothing')) + (wide15 && wide15.includes(u32(T.who)) ? ', and the copy holds the made-up name in UTF-32, never cleaned' : ''));
    /* C1.7c: run()'s own refusal is reached past ruleFault by a tracked name holding \..\, which git keeps on Linux and on
       a Mac as one plain name and Windows reads as a step out of its folder. Last, because it adds a file to the lab */
    if (process.platform === 'win32') console.log('  --   C1.7c and C1.7e not run: on Windows \\ is a step between folders, so git keeps no name holding it');
    else {
      const odd = 'docs/a\\..\\..\\x.md', out = at('odd-copy');
      fs.writeFileSync(path.join(labRepo, odd), 'a plain line\n');
      commitLab(labRepo);
      const n = execFileSync('git', ['ls-files', '-z'], { cwd: labRepo, env: noGitEnv, encoding: 'utf8' }).split('\0').indexOf(odd) + 1;
      o = labRun(out);
      mark(n > 0 && o === 'a file would be written outside the copy\'s folder (file ' + n + ' in git ls-files order), so nothing was written' && !fs.existsSync(out),
        'a tracked name holding \\..\\ (one plain name on Linux and on a Mac, a step out on Windows) reaches run()\'s own refusal past ruleFault, is named only by its place in git ls-files order, and nothing is made',
        (o || 'it copied') + (n > 0 ? '' : ' (git did not keep the name)') + (fs.existsSync(out) ? ' [' + listOf(out) + ']' : ''));
      /* C1.7e: a file written for the public copy is asked the same, and named by its place in git ls-files order, never
         by its place among the files written: here it is the fourth tracked and the second written */
      const oddOver = OVERLAY + '/b\\..\\..\\y.md', overOut = at('odd-over-copy'), onlyA = path.join(labBox, 'allowed-a.txt');
      fs.mkdirSync(path.join(labRepo, OVERLAY)); fs.writeFileSync(path.join(labRepo, oddOver), 'a plain line\n'); fs.writeFileSync(onlyA, '^docs/a\\.md$\n');
      commitLab(labRepo);
      const nOver = execFileSync('git', ['ls-files', '-z'], { cwd: labRepo, env: noGitEnv, encoding: 'utf8' }).split('\0').indexOf(oddOver) + 1;
      let saidOver = ''; try { run(labMap, overOut, onlyA, labRepo); } catch (e) { saidOver = e.message; }
      mark(nOver === 4 && saidOver === 'a file would be written outside the copy\'s folder (file 4 in git ls-files order), so nothing was written' && !fs.existsSync(overOut),
        'a file written for the public copy whose name holds \\..\\ is refused too, named by its place in git ls-files order (fourth), not among the files written (second), and nothing is made',
        (saidOver || 'it copied') + ' (tracked as file ' + nOver + ')' + (fs.existsSync(overOut) ? ' [' + listOf(overOut) + ']' : ''));
    }
  } finally { fs.mkdirSync = realMkdir; fs.lstatSync = realLstat; fs.writeFileSync = realWrite; fs.rmSync(lab, { recursive: true, force: true }); }
  /* a name a PATTERN finds, its two words glued or with a digit after its \b: the pattern misses the
     name, a reader does not. Nor does a reader miss it in lower case, glued, where another file's text holds it */
  const zib = 'Zib' + ' Marrow', zex = 'Zo' + 'rblex';
  const RP = [{ id: 5, kind: 'place', rule: 'replace', pattern: ['\\bZib[\\s-]+Marrow\\b'], to: '[city]', ci: true }, { id: 3, kind: 'partner', rule: 'replace', pattern: ['\\bZorbl[ae]x\\b'], to: '[partner]', ci: true },
    { id: 6, kind: 'place', rule: 'replace', find: [T.town], to: '[city]' }];
  const lpat = survivors([{ file: 'docs/' + glued(zib) + '-trip.md', text: 'x\n\nWe sailed to ' + zib + ' in May.' }, { file: 'docs/letters/' + zex.toLowerCase() + '2.md', text: 'Dear ' + zex + ',' },
    { file: 'docs/' + glued(zib).toLowerCase() + '.md', text: 'In ' + T.town + '.' }, { file: 'docs/b.md', text: 'Dear ' + zex + ',' }], RP);
  mark(lpat.length === 4 && lpat.slice(0, 3).every((l, k) => l.indexOf('line ' + [3, 1, 1][k] + ' of file ' + (k + 1) + ' in git ls-files order') > 0 && [glued(zib), zex].every(t => l.toLowerCase().indexOf(t.toLowerCase()) < 0)) && lpat[3] === 'rule #3 (partner) survives at docs/b.md:1',
    'a name holding what a pattern finds, glued, in any case or with a digit after it, is not printed; a clean name with the match only in its text still is', JSON.stringify(lpat));
  /* letters Unicode does not take apart (ø ł đ ß æ œ ı ħ þ): a name spelt with their plain letters reads the same */
  const bareNames = [['Ør' + 'blund', 'docs/orblund-summer.md'], ['Stra' + 'ßberg', 'docs/strassberg.md'], ['Æ' + 'lmsby', 'docs/Aelmsby.md'], ['Łu' + 'kowo', 'docs/lukowo-2.md'], ['Þ' + 'orvik', 'docs/thorvik.md']];
  const lbare = survivors(bareNames.map(([t, file]) => ({ file, text: 'Two weeks at ' + t + '.' })), bareNames.map(([t], k) => ({ id: 20 + k, kind: 'place', rule: 'replace', find: [t], to: '[city]', ci: true })));
  mark(lbare.length === 10 && bareNames.every((x, k) => /: a file name carries it: /.test(lbare[2 * k]) && lbare[2 * k].indexOf(' file ' + (k + 1) + ' in git ls-files order') > 0 && lbare[2 * k + 1].indexOf('line 1 of file ' + (k + 1) + ' in git ls-files order') > 0)
    && lbare.every(l => !/orblund|strassberg|aelmsby|lukowo|thorvik/i.test(l)),
    'a name spelt with the plain letters of ø ß æ ł þ and the rest is not printed, and is red', JSON.stringify(lbare));
  /* a name holding a word of the list glued straight onto other letters or a digit, with nothing between, was hidden by
     the read-back and not flagged, so the copy said OK and published the file under that name */
  const gn = ['docs/' + lo + 'notes.md', 'art/' + T.town.toLowerCase() + 'map.png'];
  const lglue = survivors([{ file: gn[0], text: '# Notes\n\nThe ferry leaves at noon.\n', n: 4, from: gn[0] }, { file: gn[1], text: null, n: 9, from: gn[1] }, { file: 'docs/b.md', text: 'fine' }], rules);
  mark(lglue.length === 2 && lglue.every((l, k) => l === 'a file name holds a private detail: file ' + [4, 9][k] + ' in git ls-files order, fingerprint ' + fingerprint(gn[k]) + ' (its name holds a private detail, so it is not printed)'),
    'the read-back fails a name holding a word of the list glued onto other letters or a digit, and does not print it; a clean name beside it still passes', JSON.stringify(lglue));
  /* a "files" limit that matches none of the copy's text files cleans nothing and is read back nowhere, so the copy
     printed OK over a detail it never looked for; the check refused the same list */
  /* in a throwaway repository of its own, committed, holding this file: the copy is made from a repository's last
     commit, so a run on this checkout would turn on whatever is committed or staged in it, and the copy is never run on
     a real one */
  const scopeRun = files => {
    const o = fs.mkdtempSync(path.join(require('os').tmpdir(), 'clean-copy-scope-')), r = path.join(o, 'repo');
    fs.mkdirSync(path.join(r, 'scripts'), { recursive: true }); fs.copyFileSync(__filename, path.join(r, 'scripts', 'clean-copy.js'));
    fs.writeFileSync(path.join(o, 'map.json'), JSON.stringify([{ id: 7, kind: 'health', rule: 'drop', find: [T.sick], note: 'A health detail was raised.', files }]));
    fs.writeFileSync(path.join(o, 'allowed.txt'), '^scripts/clean-copy\\.js$\n');
    try { commitLab(r); run(path.join(o, 'map.json'), path.join(o, 'copy'), path.join(o, 'allowed.txt'), r); return ''; } catch (e) { return e.message; } finally { fs.rmSync(o, { recursive: true, force: true }); }
  };
  const s0 = scopeRun('^nowhere/'), s1 = scopeRun('^scripts/');
  mark(/^rule #7 is limited by "files" to paths that match none of the \d+ text files in the copy, so it cleaned nothing/.test(s0) && s1 === '',
    'a "files" limit that matches none of the copy\'s text files is a red in the copy too; one that matches still copies', JSON.stringify([s0 || 'it did not fail', s1]));
  /* Node's own JSON and regular-expression errors quote what they could not read, which here is the map */
  const cli = text => {
    const o = fs.mkdtempSync(path.join(require('os').tmpdir(), 'clean-copy-cli-'));
    fs.writeFileSync(path.join(o, 'map.json'), text); fs.writeFileSync(path.join(o, 'allowed.txt'), '^scripts/clean-copy\\.js$\n');
    try { execFileSync(process.execPath, [__filename, '--map', path.join(o, 'map.json'), '--out', path.join(o, 'copy'), '--manifest', path.join(o, 'allowed.txt')], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }); return 'it did not fail'; }
    catch (e) { return String(e.stdout || '') + String(e.stderr || ''); } finally { fs.rmSync(o, { recursive: true, force: true }); }
  };
  const quoted = [cli('[{"id":3,"kind":"partner","rule":"replace","find":["' + T.who + '",],"to":"[partner]"}]'), cli('[{"id":3,"kind":"partner","rule":"replace","pattern":["(' + T.who + '|' + T.who.slice(0, 4) + 'i"],"to":"[partner]"}]')];
  mark(quoted.every(o => /^FAIL\n- the map or the allowed list holds JSON or a regular expression that does not parse/.test(o) && o.indexOf(T.who) < 0),
    'the copy\'s command line never passes on Node\'s own JSON or regular-expression error, which quotes the map', JSON.stringify(quoted.map(o => o.replace(new RegExp(T.who, 'g'), '<the made-up name>'))));
  /* the diff check's list (--check-code) printed every changed file by its name, though the read-back below it named
     the same file only by its fingerprint, because its name holds a private detail. Run as the command line runs it,
     from a repository made here with this file in it, and a stand-in for acorn (only prose is compared) */
  const CK = fs.mkdtempSync(path.join(require('os').tmpdir(), 'clean-copy-names-')), ckBox = fs.mkdtempSync(path.join(require('os').tmpdir(), 'clean-copy-names-box-'));
  const noted = 'docs/notes-for-' + lo + '.md';
  let listedOut = '';
  try {
    fs.mkdirSync(path.join(CK, 'scripts')); fs.mkdirSync(path.join(CK, 'docs'));
    fs.copyFileSync(__filename, path.join(CK, 'scripts', 'clean-copy.js'));
    fs.writeFileSync(path.join(CK, noted), '# Notes\n\nDinner with ' + T.who + ' on Friday.\n');
    fs.writeFileSync(path.join(CK, 'docs', 'dinner.md'), '# Dinner\n\nDinner with ' + T.who + ' on Friday.\n');
    commitLab(CK);
    fs.writeFileSync(path.join(ckBox, 'map.json'), JSON.stringify([{ id: 3, kind: 'partner', rule: 'replace', find: [T.who], to: '[partner]', ci: true }]));
    fs.writeFileSync(path.join(ckBox, 'allowed.txt'), '^docs/\n');
    fs.writeFileSync(path.join(ckBox, 'acorn.js'), 'module.exports = { tokenizer: () => [] };\n');
    try { listedOut = execFileSync(process.execPath, [path.join(CK, 'scripts', 'clean-copy.js'), '--map', path.join(ckBox, 'map.json'), '--out', path.join(ckBox, 'copy'), '--manifest', path.join(ckBox, 'allowed.txt'), '--check-code', path.join(ckBox, 'acorn.js')],
      { cwd: CK, env: noGitEnv, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }); }
    catch (e) { listedOut = String(e.stdout || ''); }
  } finally { fs.rmSync(CK, { recursive: true, force: true }); fs.rmSync(ckBox, { recursive: true, force: true }); }
  mark(listedOut.toLowerCase().indexOf(lo) < 0 && listedOut.split('\n').includes('  prose  a file whose name holds a private detail, fingerprint ' + fingerprint(noted) + ': 1 line(s) changed') && listedOut.split('\n').includes('  prose  docs/dinner.md: 1 line(s) changed'),
    'the diff check\'s list names a file whose name holds a private detail by its fingerprint, as the read-back does; a clean name is still listed', JSON.stringify(listedOut.replace(new RegExp(T.who, 'gi'), '<who>').split('\n').filter(l => /^ {2}prose|^FAIL|^OK|^- /.test(l))));
  if (bad.length) { console.log('FAIL: ' + bad.length + ' of ' + total); process.exit(1); }
  console.log('OK: ' + total + ' cases, made-up terms only, no map read.');
  process.exit(0);
}

if (require.main === module) {
  if (process.argv.includes('--selftest')) return void selftest();
  const arg = k => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : null; };
  /* a FAIL after the copy was written: the folder is left where it is, and the person is told so */
  const copyLeft = () => console.log('The copy is left where --out named, and nothing deletes it: read it, then delete it yourself.');
  let res;
  try { res = run(arg('--map'), arg('--out'), arg('--manifest')); }
  /* Node's own JSON and regular-expression errors quote what they could not read, which here is the map */
  catch (e) { if (e && e.copyLeft) copyLeft(); console.log('FAIL\n- ' + (e instanceof SyntaxError ? 'the map or the allowed list holds JSON or a regular expression that does not parse (Node\'s own message quotes it, so it is not printed)' : e.message)); process.exit(1); }
  console.log('Copied ' + res.copied + ' of ' + res.tracked + ' tracked files' + (res.overlay ? ', plus ' + res.overlay + ' written for the public copy' : '')
    + ' (' + res.binaries + ' binary, copied as they are; images are not read); ' + res.changed + ' changed.');
  Object.keys(res.counts).sort().forEach(k => console.log('  ' + k + ': ' + res.counts[k]));
  let codeRed = false;
  /* a file the read-back names by its fingerprint, because its name holds a private detail, is named the same way here */
  const masked = res.left.masked || new Map();
  const show = f => masked.has(f) ? 'a file whose name holds a private detail, fingerprint ' + fingerprint(masked.get(f)) : f;
  if (arg('--check-code')) {
    const D = checkCode(res.pairs, arg('--out'), arg('--check-code'));
    console.log('Diff check: ' + D.same + ' files identical to the original; ' + D.codeOk + ' code files changed in comments only (JavaScript read by a parser, token for token); '
      + D.prose.length + ' prose files changed (' + D.prose.reduce((s, p) => s + p.lines, 0) + ' lines); ' + D.added + ' written for the public copy.');
    D.prose.forEach(p => console.log('  prose  ' + show(p.file) + ': ' + p.lines + ' line(s) changed'));
    D.codeChanged.forEach(f => console.log('  CODE CHANGED  ' + show(f)));
    D.dataChanged.forEach(f => console.log('  DATA CHANGED  ' + show(f)));
    D.unparsed.forEach(f => console.log('  NOT READ  ' + show(f) + ': the original does not parse, so its code cannot be compared'));
    codeRed = D.codeChanged.length + D.dataChanged.length + D.unparsed.length > 0;
  } else console.log('Diff check NOT RUN: pass --check-code <path to acorn> to prove no code changed.');
  if (codeRed) { copyLeft(); console.log('FAIL: the copy changed code or data, which the clean copy must never do.'); process.exit(1); }
  if (res.unused.length) { copyLeft(); console.log('FAIL: ' + res.unused.length + ' line(s) of the allowed list match no tracked file (a typo publishes nothing, silently):'); res.unused.forEach(u => console.log('- ' + u)); process.exit(1); }
  if (res.left.length) {
    const shown = res.left.slice(0, 80);
    copyLeft(); console.log('FAIL: ' + res.left.length + ' mapped detail(s) survived:'); shown.forEach(p => console.log('- ' + p)); if (res.left.length > 80) console.log('- … and ' + (res.left.length - 80) + ' more');
    if (shown.some(p => /, fingerprint [0-9a-f]{8} /.test(p))) console.log(FIND_HINT);
    process.exit(1);
  }
  console.log('OK: no mapped detail survives in the copy, from the last commit ' + res.commit.slice(0, 12) + '; changes not committed are not in the copy.');
  process.exit(0);
}

module.exports = { readMap, readManifest, listText, dupKeyAt, textOf, scopeFault, ruleFault, ruleName, compile, cleanText, renamePath, plainDest, survivors, fingerprint, FIND_HINT, sentenceSpan, jsPieces, kindOf, run, checkCode };
