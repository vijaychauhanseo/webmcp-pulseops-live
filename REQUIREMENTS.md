# Requirements

## Runtime

- macOS, Linux, or Windows
- Python 3.9+
- Modern Chromium-based browser

## WebMCP beta setup

1. Install Chrome build that supports WebMCP testing APIs.
2. Open `chrome://flags`.
3. Enable **WebMCP for testing**.
4. Relaunch browser.
5. Install Model Context Tool Inspector extension.

## Local serve

```bash
python3 -m http.server 8080
```

## Validation checklist

- Page loads at `http://localhost:8080/index.html`
- Inspector lists these tools:
  - `triage_live_incident`
  - `broadcast_status_update`
- Inspector execute returns structured response payload
- Dashboard updates realtime stream and KPI cards after each tool invocation

## Optional developer tooling

- Node.js 20+ (optional, if you want lint/build tooling)
- Playwright (optional, for screenshot automation)
