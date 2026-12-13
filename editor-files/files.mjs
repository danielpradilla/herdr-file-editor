export const markdown = path => /\.(?:md|markdown)$/i.test(path);

export function explorerLocation(last, space, focus, pane) {
  const id = space?.id;
  const remembered = last.get(id);
  const cwd = focus?.terminal && (pane?.cwd || focus.cwd);
  if (!cwd) return remembered ?? { cwd: space?.folder, on: space?.machine ?? null, space: id };

  const on = focus.pane === null
    ? (focus.terminal.includes("/") ? focus.terminal.split("/")[0] : null)
    : space?.machine ?? null;
  if (remembered?.cwd === cwd && remembered.on === on) return remembered;
  const location = { cwd, on, space: id };
  if (id) last.set(id, location);
  return location;
}

export function gesture(path, dir, modifiers, platform) {
  if (dir) return "directory";
  const command = modifiers?.platform || (platform !== "macos" && modifiers?.control);
  if (/\.ipynb$/i.test(path)) return !command && modifiers?.alt ? "reader" : "notebook";
  if (command) return "source";
  if (markdown(path)) return modifiers?.alt ? "preview" : "markdown";
  return "text";
}

export async function loadText(read, path, on) {
  const text = await read(path, { on });
  if (text === null) throw new Error("This file is no longer available");
  if (text.includes("\0")) throw new Error("Binary file · no text preview");
  const truncated = text.length > 400000;
  return {
    text: truncated ? text.slice(0, 400000) + "\n… (file truncated)" : text,
    base: text,
    readonly: on ? "Remote file · read-only" : truncated ? "File truncated · read-only" : text.includes("\ufffd") ? "File is not safely editable UTF-8 · read-only" : null,
  };
}

export async function saveText(write, draft) {
  if (draft.readonly || draft.saving || !draft.state) return;
  const text = draft.state.value();
  if (text === draft.base) return;
  draft.saving = true;
  try {
    await write(draft.path, text, draft.base);
    draft.base = text;
    draft.error = null;
  } catch (error) {
    draft.error = `Cannot save (file may have changed): ${String(error?.message ?? error)}`;
  } finally {
    draft.saving = false;
  }
}
