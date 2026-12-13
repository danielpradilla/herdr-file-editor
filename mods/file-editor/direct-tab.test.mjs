import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";

const source = readFileSync(new URL("./main.js", import.meta.url), "utf8")
  .replace(/^import .*\n/gm, "").replace("export default class", "class");

test("a standalone tab loads the requested file in source or preview without taking pane requests", async () => {
  const path = "/project/notes.md", text = "# Notes\n\nSecond line";
  for (const preview of [false, true]) {
    const reads = [], rendered = [], jobs = [];
    const FileEditor = runInNewContext(`${source}\nFileEditor`, {
      View: class {}, props: () => ({ file: { path, on: "remote" }, preview }),
      checking: () => true, shared: key => {
        assert.notEqual(key, "file-editor.open");
        return null;
      },
      localStorage: { getItem: () => null }, fieldKeys: { bind() {} },
      InputState: { new: () => ({ on() {} }) }, ScrollHandle: { new: () => ({}) },
      previews: { format: () => "markdown", binary: () => false },
      EditorState: { new: ({ value }) => ({ on() {}, value: () => value }) },
      edit: { indent: () => ({ size: 2, hard: false }) }, theme: () => ({}), settings: () => ({}),
      readTextFile: async (path, { on }) => { reads.push([path, on]); return text; },
    });
    const editor = new FileEditor();
    const cx = { focus_handle: () => ({}), notify() {}, spawn: fn => jobs.push(fn(cx)) };
    Object.assign(editor, { measure() {}, textStats() {}, head() {}, refreshMarkdown: d => rendered.push(d.text) });
    editor.init(undefined, cx);
    assert.equal(editor.doc()?.path, path);
    editor.requests(cx);
    await Promise.all(jobs);
    assert.deepEqual(reads, [[path, "remote"]]);
    assert.equal(editor.doc().state.value(), text);
    assert.equal(editor.editable()?.state.value(), preview ? undefined : text);
    assert.deepEqual(rendered, preview ? [text] : []);
  }
});
