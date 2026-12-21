# Repair Desk

A simulated campus repair café. Find a session that has the right tools and preview a reservation before confirming it. The session calendar is fictional. Each browser keeps its own reservations and no personal details are needed.

## Try it

1. Search for **flat tyre** or **torn jeans**. Combine the day and tool filters. Choose **Review session** to check the room, equipment and what to bring. Search and booking work without a model or account.
2. Close the dialog to leave availability unchanged, or reserve a demo spot. Open **My bookings** after a reload. Choose **Manage booking** to cancel and release the spot. The browser shares changes between tabs on this origin when local storage is available.
3. For the two-agent flow, select **Ask the guide**. Choose a tool-capable model with a compatible provider in AI model settings. Review the provider's terms and costs before connecting. Messages and relevant tool results go to that provider. Do not include personal details. Use a private browser window on shared devices.
4. Try “Which session has a multimeter?” Then ask to book Small electronics. The guide looks up the tool and delegates booking. The site checks availability and asks for confirmation before changing state. The guide's booking summary and the schedule share the same record.
5. To test locally without a paid service, serve the app on loopback and use a local OpenAI-compatible server with tool calling and browser access enabled. We tested Qwen3-4B-Instruct-2507 with llama.cpp, a context of 8192, Jinja tool support and the alias `qwen3-4b-instruct`. Use the server's local API key, model alias and loopback URL ending in `/v1` in advanced settings. Do not commit credentials. Model responses and tool choices can vary.

## Development

- Run locally with `python3 -m http.server 8080 --bind 127.0.0.1`. Open http://127.0.0.1:8080. The [official development server](https://github.com/cognizant-ai-labs/agentic-web/blob/be495ff20bb06af2034dd466513d21cba6d7f4e5/skills/agentify-website/scripts/serve_site.mjs) also serves cross-origin metadata.
- Run `npm test` with Node 22 or newer.

## Agent integration

[agent-manifest.json](agent-manifest.json) points to the validated [published network](repair_desk.network.json). The repair guide looks up sessions and delegates booking to a second agent. The booking agent previews the requested session, then requests an action marked irreversible. The runtime waits for the site's confirmation dialog. Both the website and the agent use the same browser-local reservation code. Agent discovery files are public. Reservations execute on the site's own page.

[Submission-period specification](https://github.com/cognizant-ai-labs/agentic-web/blob/e4a8727d5c6807233b8976f28494bbdac7bc1c6e/docs/worldwide_agentic_web_mvp_spec.md). The browser runtime was vendored unchanged from [challenge starter revision be495ff](https://github.com/cognizant-ai-labs/agentic-web/tree/be495ff20bb06af2034dd466513d21cba6d7f4e5/skills/agentify-website). Rebuild or verify generated files using that revision's `build_network.mjs` from this site directory with `repair_desk.hocon --manifest agent-manifest.json` and add `--check` to verify. The upstream runtime includes its own license and provenance. Project development used AI assistance.

## Reuse and limitations

The campus, rooms, session capacities and bookings are examples. No real seats are reserved. Capacity is local to a browser profile, not a shared inventory across visitors. No repair instructions or diagnoses are provided. When storage is blocked, bookings remain in the current tab only.

To adapt this for another demo, edit the schedule in `sessions.mjs`, add matching search terms and visit notes in `finder.mjs`, and keep the tool enum, agent instructions and artwork in sync. Regenerate the discovery files if the contract changes. For real deployments, use shared capacity records and authenticated cancellation. The project and included runtime carry Apache 2.0 licenses. The original SVG artwork is included in this project.
