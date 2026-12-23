# Web search with Exa

Eight skills research the web. When [Exa](https://exa.ai) is connected they search with `web_search_exa` and read pages with `web_fetch_exa`. When it isn't, they use your agent's own search tools.

Setup checked 2026-12-24 against the [Exa MCP docs](https://docs.exa.ai/reference/exa-mcp).

## Connect Exa

**Claude Code**

```bash
claude mcp add --scope user --transport http exa https://mcp.exa.ai/mcp
```

**Codex**

```bash
codex mcp add exa --url https://mcp.exa.ai/mcp
```

Codex opens an Exa sign-in page in your browser. Authorize it to run searches on your own Exa account.

**Cursor**: add this to `~/.cursor/mcp.json`:

```json
{
  "mcpServers": {
    "exa": {
      "url": "https://mcp.exa.ai/mcp"
    }
  }
}
```

Start a new session, then ask your agent to list its Exa tools. You should see `web_search_exa` and `web_fetch_exa`.

## Add an API key

Search and fetch work without a key at a free rate limit. For your own limits, create a key in the [Exa dashboard](https://dashboard.exa.ai/api-keys) and send it as the `x-api-key` header. In Claude Code, with the key in `EXA_API_KEY`:

```bash
claude mcp remove --scope user exa
claude mcp add --scope user --transport http exa https://mcp.exa.ai/mcp --header "x-api-key: $EXA_API_KEY"
```

This saves the key in your user-level Claude Code config. Never commit a key to a repository.

## What each skill searches for

| Skill | What it uses Exa for |
| --- | --- |
| [`fact-check`](../fact-check/SKILL.md) | the primary source behind each number, quote and date |
| [`who-to-sell-to`](../who-to-sell-to/SKILL.md) | your company and the customers you name |
| [`cold-outreach`](../cold-outreach/SKILL.md) | the recipient's public work, company news and job posts |
| [`fundraising`](../fundraising/SKILL.md) | a firm's thesis, partners and recent investments |
| [`product-launch`](../product-launch/SKILL.md) | alternatives, audience language and channel rules |
| [`decision-doc`](../decision-doc/SKILL.md) | evidence that could change the choice |
| [`search-ready`](../search-ready/SKILL.md) | competitors, audience questions and platform docs |
| [`ai-cost-audit`](../ai-cost-audit/SKILL.md) | official model pricing pages |

## Try it

```text
/fact-check Check this line before I publish it: "The Agent Skills spec limits a skill name to 64 characters."
```

In Codex, start the prompt with `$fact-check`.

## What leaves your machine

Search queries and the URLs being read go to Exa. Each skill tells the agent what to keep out of a query, such as deal values, unannounced launches and round terms. Those are instructions, not a technical block. Neither slashskills nor its Claude Code plugins install Exa for you.

## Remove it

```bash
claude mcp remove --scope user exa
codex mcp remove exa
```

In Cursor, delete the `exa` entry from `mcp.json`. The skills keep working with your agent's own search.
