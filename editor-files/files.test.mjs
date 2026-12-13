import test from 'node:test';
import assert from 'node:assert/strict';
import { explorerLocation, gesture, loadText, saveText } from './files.mjs';

test('editor and reader tabs retain the last terminal folder in their space', () => {
  const last = new Map(), main = { id: 'main', folder: '/workspace' };
  const editor = { pane: 'editor', terminal: null, cwd: '/workspace/docs' };
  const terminal = { pane: 'shell', terminal: 't1', cwd: '/workspace/nested' };
  assert.deepEqual(explorerLocation(last, main, editor), { cwd: '/workspace', on: null, space: 'main' });
  assert.equal(explorerLocation(last, main, terminal).cwd, '/workspace/nested');
  assert.equal(explorerLocation(last, main, editor).cwd, '/workspace/nested');
  assert.equal(explorerLocation(last, main, { ...terminal, cwd: '/workspace/other' }).cwd, '/workspace/other');
  const remote = { id: 'remote', folder: '/remote/home', machine: 'server' };
  assert.deepEqual(explorerLocation(last, remote, editor), { cwd: '/remote/home', on: 'server', space: 'remote' });
  assert.equal(explorerLocation(last, main, editor).cwd, '/workspace/other');
});

test('a remote terminal block retains its folder and machine when a mod takes focus', () => {
  const last = new Map(), local = { id: 'local', folder: '/home' };
  const terminal = { pane: null, terminal: 'server/t1', cwd: '/project/docs' };
  assert.deepEqual(explorerLocation(last, local, terminal), { cwd: '/project/docs', on: 'server', space: 'local' });
  assert.deepEqual(explorerLocation(last, local, { pane: 'reader', terminal: null }), { cwd: '/project/docs', on: 'server', space: 'local' });
});

const alt = { alt: true }, cmd = { platform: true }, both = { ...alt, ...cmd };

test('directory, notebook, Markdown, and source gestures give Command precedence', () => {
  for (const [path, dir, modifiers, expected] of [
    ['folder.ipynb', true, both, 'directory'],
    ['work.IPYNB', false, {}, 'notebook'],
    ['work.ipynb', false, alt, 'reader'],
    ['work.ipynb', false, cmd, 'notebook'],
    ['work.ipynb', false, both, 'notebook'],
    ['notes.MD', false, {}, 'markdown'],
    ['notes.MarkDown', false, alt, 'preview'],
    ['notes.md', false, both, 'source'],
    ['notes.txt', false, alt, 'text'],
    ['notes.txt', false, cmd, 'source'],
    ['notes.txt', false, { control: true }, 'text'],
  ]) assert.equal(gesture(path, dir, modifiers, 'macos'), expected);
  assert.equal(gesture('notes.txt', false, { control: true }, 'linux'), 'source');
});

test('only an explicit dirty save writes, using the exact original contents', async () => {
  const path = '/notes.txt', original = '\ufefffirst\r\nsecond\r\n';
  const calls = [];
  const read = async (...args) => { calls.push(['read', ...args]); return original; };
  const write = async (...args) => { calls.push(['write', ...args]); };
  const loaded = await loadText(read, path);
  let value = loaded.text;
  const draft = { path, ...loaded, state: { value: () => value } };
  await saveText(write, draft);
  assert.deepEqual(calls, [['read', path, { on: undefined }]]);
  value += 'third\r\n';
  await saveText(write, draft);
  assert.deepEqual(calls.at(-1), ['write', path, value, original]);
  assert.equal(draft.base, value);
});

test('remote, truncated, binary, and failed reads cannot be saved', async () => {
  const path = '/notes.txt';
  const noWrite = async () => assert.fail('read-only file was written');
  for (const [text, on] of [['remote text', 'host'], ['x'.repeat(400001)], ['broken\ufffd']]) {
    const draft = { path, ...await loadText(async () => text, path, on), state: { value: () => 'edited' } };
    assert.ok(draft.readonly);
    await saveText(noWrite, draft);
    assert.equal(draft.error, undefined);
  }
  await assert.rejects(loadText(async () => 'a\0b', path), /Binary file/);
  await assert.rejects(loadText(async () => null, path), /no longer available/);
  await assert.rejects(loadText(async () => { throw new Error('unreadable'); }, path), /unreadable/);
});

test('a refused save keeps the original expectation and the edit', async () => {
  const draft = { path: '/notes.txt', base: 'original', state: { value: () => 'edited' } };
  await saveText(async () => { throw new Error('changed on disk'); }, draft);
  assert.equal(draft.base, 'original');
  assert.equal(draft.state.value(), 'edited');
  assert.match(draft.error, /changed on disk/);
  assert.equal(draft.saving, false);
});
