# PulseOps Live WebMCP Tool

Realtime WebMCP testing app for beta previews.

This project demonstrates a production-style browser workflow where an agent can invoke in-page tools and immediately update live UI state.

## WebMCP tools exposed

- `triage_live_incident`
- `broadcast_status_update`

## What this tool does

- Streams realtime events in the UI
- Updates KPIs continuously (`Open Incidents`, `Resolved Today`, `P95 Latency`, `Customer Impact`)
- Accepts tool calls from Model Context Tool Inspector
- Returns structured JSON via `respondWith(...)`
- Supports human-in-the-loop operation through visible UI updates

## Requirements

See `/Users/vijaychauhan/Documents/New project/REQUIREMENTS.md` for full setup matrix.

Quick requirements:

- Chrome build with WebMCP testing support enabled
- `chrome://flags` -> enable **WebMCP for testing**
- [Model Context Tool Inspector](https://chromewebstore.google.com/detail/model-context-tool-inspec/gbpdfapgefenggkahomfgkhfehlcenpd)
- Python 3.9+ (for local static server)

## Run locally

```bash
cd "/Users/vijaychauhan/Documents/New project"
python3 -m http.server 8080
```

Open: `http://localhost:8080/index.html`

## Test with Inspector

### Tool 1: `triage_live_incident`

```json
{
  "service": "Payments",
  "severity": "Sev-1",
  "symptom": "Card auth timeout above 12%",
  "impact": "High"
}
```

Expected result:

- Tool output panel returns incident payload
- Realtime stream appends a new incident event
- KPI cards reflect changed impact/latency/open incidents

### Tool 2: `broadcast_status_update`

```json
{
  "audience": "Customers",
  "tone": "Calm",
  "facts": "Mitigation in progress and latency has started trending down"
}
```

Expected result:

- Tool output panel returns message draft payload
- Realtime stream appends comms event

## Project structure

- `/Users/vijaychauhan/Documents/New project/index.html` -> WebMCP declarative tool forms + UI shell
- `/Users/vijaychauhan/Documents/New project/styles.css` -> realtime dashboard design system
- `/Users/vijaychauhan/Documents/New project/script.js` -> stream engine, KPI logic, tool handlers
- `/Users/vijaychauhan/Documents/New project/assets/pulseops-realtime-screenshot.png` -> app screenshot

## Notes for beta testers

- If tools show **activated** but no response, hard refresh and re-run.
- Ensure `toolautosubmit` is present and extension has page access.
- This app is intentionally frontend-only for fast WebMCP prototyping.

## License

MIT (see `/Users/vijaychauhan/Documents/New project/LICENSE`).
