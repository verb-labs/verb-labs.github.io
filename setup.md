# Set up Coase

You are an AI agent, and the person you work for asked you to set up Coase. Coase (a beta, for Macs with Apple chips) is an MCP server that gives you eyes, ears, hands and a voice in their Chrome: you read pages, click and type, and can make phone calls. Do the steps yourself, and tell the person only what step 3 asks of them.

## 1. Install the Coase program

It is one folder with its own runtime, so nothing else needs installing. Run:

```bash
curl -fsSL https://verb-labs.github.io/install.sh | sh
```

It checks the download against its published checksum, installs to `~/.coase/app`, and prints the command to start Coase, `~/.coase/bin/coase`. Running it again updates Coase.

## 2. Add Coase to your MCP servers

A stdio server named `coase`, whose command is the full path to `~/.coase/bin/coase`, with no arguments:

- Claude Code: `claude mcp add --scope user coase -- "$HOME/.coase/bin/coase"`
- Codex: `codex mcp add coase -- "$HOME/.coase/bin/coase"`
- Cursor: in `~/.cursor/mcp.json`, add `"coase": { "command": "<full path>" }` under `mcpServers`, keeping any servers already there.
- Any other agent: add it the way your MCP settings expect.

## 3. Add the extension to Chrome (the person does this once)

Open Chrome's extensions page and copy the extension folder's path for them. On a Mac:

```bash
open -a "Google Chrome" "chrome://extensions"
printf %s "$HOME/.coase/app/extension" | pbcopy
```

Then tell the person, in these words or close to them:

> In the Chrome tab that just opened: turn on **Developer mode** (top right), click **Load unpacked**, press **Cmd+Shift+G**, paste, press Enter, and click **Select**. I copied the folder for you.

If Coase was already added from this folder (an update), they only click the reload arrow on the Coase card instead.

## 4. Finish

Ask the person to restart you so the Coase tools load. A Coase setup tab in Chrome turns green when you connect. After that they can ask you to do things in Chrome. Phone calls also need a Google Voice number signed in to the same Chrome.

How to use Coase comes with its tools when you connect, so you need nothing else.
