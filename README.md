# Second Life: repair it or replace it?

A repair-or-replace advisor built on the [idealo MCP](https://github.com/idealo/mcp-server-guide) for the Agentic Hackathon (Berlin, 27 Nov 2026), idealo challenge.

Type in a broken device, what's wrong and how old it is. An agent works through idealo's commerce data (spare parts, offers, 30-day price history, product details, five country marketplaces) and returns one verdict: **Repair it**, **Replace it now**, **Replace it, but wait** or **Switch model**, with the evidence behind it.

See [SUBMISSION.md](SUBMISSION.md) for the full write-up.

## How it works

- `index.html`: the whole front end (no framework). Results are grouped into four topics: Verdict, What it costs, Will it last?, When & where.
- `server.mjs`: a small Node.js server with no dependencies. For each request it runs Claude Code in headless mode, which calls the idealo MCP and web search, and returns a structured result. All arithmetic (repair totals, the long-run comparison, savings abroad) is done in code, not by the model. A second pass checks the part and the new device on idealo in AT, FR, IT and ES.
- `cache.json`: saved results, so the example devices load instantly and cost no idealo calls.
- `build-static.mjs`: builds `dist/second-life.html`, a standalone copy with the saved examples and product photos built in, which runs without the server or an idealo login.

## Run it

Requirements: Node.js 18+ and [Claude Code](https://claude.com/claude-code) with the idealo MCP added and signed in:

```bash
claude mcp add --transport http --scope user idealo https://mcp.idealo.com/mcp --callback-port 6274
```

Then sign in once inside `claude` with `/mcp`, and start the app:

```bash
node server.mjs
```

Open http://localhost:4321. Environment variables: `PORT` (default 4321), `MODEL` (default `sonnet`), `CLAUDE_BIN` (path to the `claude` binary).

To rebuild the standalone demo after new saved results:

```bash
node build-static.mjs
```

## Limits

- Fitting costs and years of use are estimates and are marked as such.
- Shipping for orders from abroad isn't included.
- A fresh analysis takes about 40–60 seconds and roughly 20–25 idealo calls (the trial tier allows 500 per day).
