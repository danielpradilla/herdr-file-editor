# Herdr App: File editor

Edit files in a split pane or a separate tab. Preview Markdown, HTML, CSV and images.

## Install

Use Herdr App 0.1.21 on macOS. Start the app once before installation.

```sh
git clone https://github.com/danielpradilla/herdr-file-editor.git
cd herdr-file-editor
sh install.sh
```

The installer uses `HERDR_APP_HOME` (default: `~/.config/herdr-app`). It applies `patch` to a copy of the stock Files panel. It reuses matching mods and stops if their files differ. It leaves existing layouts and shortcuts alone.

With Herdr App open, select the included layout:

```sh
herdr-app do layout.switch '{"name":"file-editor"}'
```

To keep your custom layout instead, find the block with `"id": "files"` and change only `content.mod` from `files` or `files-notebook` to `editor-files`. Merge `keys.json` into your app home's keys.json. Keep existing shortcuts.

## Open files

- Click local text files to edit inline. Press Command-S to save. Remote files are read-only in the panel.
- Click Markdown to preview inline. Option-click for a preview tab. Command-click for a source tab.
- Command-click a terminal path to open an editor pane. HTML preview uses Python 3.
- Click `.ipynb` to open JSON source. Install [File Editor Notebook](https://github.com/danielpradilla/herdr-file-editor-notebook) for Jupyter cells, Python environments and execution. With the extension installed, Option-click opens a read-only notebook.

Based on [Stefano Ginella’s Herdr Power Tools](https://github.com/stefanoginella/herdr-powertools/tree/fa24e0063a10eaad9db0af7bad263479c0edd4d4/packages/file-editor). See LICENSE and NOTICE. Run `node --test mods/file-editor/*.test.mjs editor-files/*.test.mjs` with Node 22.19 or newer.
