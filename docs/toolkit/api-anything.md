# api-anything

Permanent Agentic OS capability for Justin's ToolStack assistants.

`api-anything` (npm package `api-anything`, MIT, Node >= 22.13) turns public websites that have no official API into structured JSON APIs. Repository: [goodnight000/api-anything](https://github.com/goodnight000/api-anything).

This file is operator documentation for assistants. Live site routes, tool registrations, and public pages stay unchanged.

## What it is

The client tries plain HTTP first (`tier 1`, no browser). v0.7.0 ships 116+ bundled sites and 355+ read operations, including Hacker News, YouTube, Goodreads, Open Library, and more.

## Where it is wired

| Surface | Location |
| --- | --- |
| Global install on the shared bot computer | `/home/box/.local/bin/api-anything` (v0.7.0, Node v22.23.4) |
| Local copy on the shared computer | `/workspace/toolkit/api-anything.md` |
| Shared MCP server | `user-api-anything`, stdio transport, 11 tools. Registered for every Grok Bot assistant and in Claude Code with `claude mcp add --scope user api-anything ...` |
| Shared user skill | `api-anything`, available to all bots automatically |

The canonical copy for this repository is `docs/toolkit/api-anything.md`.

## How to invoke it

### CLI discovery

```bash
api-anything sites
api-anything context "<topic, domain, or url>" --budget 1500
api-anything ops <site>
api-anything ops <site> <op> --schema
api-anything search <keywords>
```

### CLI public reads

```bash
api-anything call <site> <op> [key=value ...] --fields a,b --max-tier 1
```

Example:

```bash
api-anything call hacker-news search query=sqlite --fields title,url --max-tier 1
```

### Learning a new public site

```bash
api-anything learn 'https://site.example/search?q={q}' --args q=a --args2 q=b --args3 q=c
```

### MCP server

```bash
api-anything mcp
# or
npx -y api-anything mcp
```

The server exposes these 11 tools:

- `list_sites`
- `find_sites`
- `find_context`
- `list_operations`
- `call_operation`
- `call_batch`
- `get_result`
- `get_job`
- `site_status`
- `login`
- `learn_site`

`login` is exposed by the server. Do not call it. See the safety boundary below.

## Safety boundary

Use public, signed-out reads only, and pass `--max-tier 1` on every call.

Do not run any of the following:

- `login`
- cookie import
- `API_ANYTHING_CDP`
- writes
- `publish`
- `setup`

When a response has `ok: false`, read `class`, `reason`, and `next`. Honor `retryAfterMs`. If the call still cannot complete, fall back to a normal web fetch or the browser.
