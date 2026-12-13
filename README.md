# Herdr App: File editor

Edit files in a split pane or a separate tab. Preview Markdown, HTML, CSV and images.

## Install

Use Herdr App 0.1.21 on macOS. Start the app once before installation.

```sh
git clone https://github.com/danielpradilla/herdr-file-editor.git
cd herdr-file-editor
sh install.sh
```

The installer uses `HERDR_APP_HOME` (default: `~/.config/herdr-app`). It stops if the destination exists. It does not change your layout or shortcuts.

Merge the sections in `keys.json` into your app home's keys.json. Keep your existing shortcuts. Command-click a file path in a terminal to open the editor beside it. Use the [Files panel](https://github.com/danielpradilla/herdr-files-notebook) for separate editor tabs. HTML preview uses Python 3.

Based on [Stefano Ginella’s Herdr Power Tools](https://github.com/stefanoginella/herdr-powertools/tree/fa24e0063a10eaad9db0af7bad263479c0edd4d4/packages/file-editor). Includes the companion editor-links handler, standalone tab support and adapted tests. See LICENSE and NOTICE. Run `node --test mods/file-editor/*.test.mjs` with Node 22.19 or newer.
