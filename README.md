# Repair Desk

A simulated campus repair café. Find a session that has the right tools and preview a reservation before confirming it. The session calendar is fictional. Each browser keeps its own reservations and no personal details are needed.

## Try it

- Use the session cards and tool filter directly, or open **Ask the repair guide** and configure an OpenAI-compatible provider and a tool-capable model using the runtime settings. For Otari, the default router is prefilled by the app. Model requests and relevant tool results go to the provider you select.
- Try “Which session has a multimeter?” Then ask “Book the Small electronics session.” Review the confirmation dialog. Closing it leaves the slot available. Confirming it updates the session card.
- Run locally with `python3 -m http.server 8080 --bind 127.0.0.1`. Open http://127.0.0.1:8080. The [official development server](https://github.com/cognizant-ai-labs/agentic-web/blob/be495ff20bb06af2034dd466513d21cba6d7f4e5/skills/agentify-website/scripts/serve_site.mjs) also serves cross-origin metadata.
- Run `npm test` with Node 22 or newer.

## Agent integration

[agent-manifest.json](agent-manifest.json) points to the validated [published network](repair_desk.network.json). The repair guide looks up sessions and delegates booking to a second agent. The booking agent previews the requested session, then requests an action marked irreversible. The runtime waits for the site's confirmation dialog. Both the website and the agent use the same browser-local reservation code. Agent discovery files are public. Reservations execute on the site's own page.

[Submission-period specification](https://github.com/cognizant-ai-labs/agentic-web/blob/e4a8727d5c6807233b8976f28494bbdac7bc1c6e/docs/worldwide_agentic_web_mvp_spec.md). The browser runtime was vendored unchanged from [challenge starter revision be495ff](https://github.com/cognizant-ai-labs/agentic-web/tree/be495ff20bb06af2034dd466513d21cba6d7f4e5/skills/agentify-website). Rebuild or verify generated files using that revision's `build_network.mjs` from this site directory with `repair_desk.hocon --manifest agent-manifest.json` and add `--check` to verify. The upstream runtime includes its own license and provenance. Project development used AI assistance.
