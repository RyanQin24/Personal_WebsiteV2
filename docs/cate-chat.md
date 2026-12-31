# Chat.LC

Open **Leo & Cate → Chatbot**. Chat.LC is voice-only. Without a key, the red
development preview uses a simulated waveform and never requests microphone access.

## Enable voice

1. Create a [Grok API key](https://console.x.ai/) with speech-to-speech access.
   API usage can incur charges.
2. For local use, put `XAI_API_KEY=your-key` in `.env` in the project root beside
   `package.json`. Git ignores `.env*`. Keep the key out of `NEXT_PUBLIC_*`,
   character notes and client files.
3. From the parent workspace, run `.\site.ps1 dev` and open
   [the local desktop](http://127.0.0.1:3000/Leo&Cate/). Restart after changing the key.
   Use Node 24 for the local launcher and offline tests. The launcher handles socket
   upgrades locally because plain `next dev` and `next start` do not.
4. For deployment, add `XAI_API_KEY` as a **Secret** in the Vercel project's
   **Environment Variables** for Production. Use a separate key for Preview if needed.
   Redeploy after changing it. The local file stays on your machine.

## Deploy and update Cate

Use the Next.js preset, default output directory and Fluid compute on Vercel.
Clear any old `out` output override. The site pages are prerendered. The
[WebSocket route](../app/api/cate/route.ts) runs as a Node.js function.
See [Vercel WebSockets](https://vercel.com/docs/functions/websockets).

Commit the `cate-context/` folder along with the site. Edit its Markdown files
and push updates to the branch connected to Vercel. Nested `.md`, `.markdown`
and extensionless `README` files are read in sorted order. Empty sections
are fine. Keep at least one nonempty file. Keep the notes concise since they
go into every voice session. Treat them as material Cate can discuss publicly.
Do not include secrets, personal visitor information or conversation logs.

Each build computes a content fingerprint. `/api/cate/version/` exposes the
fingerprint and whether a key was configured at build time. A running chat checks
every 20 seconds. A new deployment with changed notes ends the previous call on
the next successful check. Press Start to open a fresh session against the updated
deployment. Unchanged notes do not force a reset. There is no shared visitor memory,
model training step or persistent document index.

## Controls and privacy

- **Start** opens the mic and a fresh session. **Pause** ends it. Closing Chat.LC,
  leaving the page or hiding the tab also disconnects the call and stops the mic.
- **Mic** mutes your input and **Speaker** silences playback. The waveform uses
  measured audio levels without an FFT.
- The browser sends only microphone audio to the same-origin WebSocket. The server
  connects to Grok with the API key and applies the character prompt. Chat.LC never
  writes audio, transcripts or replies to a database, browser storage or the notes.
  Session resumption is disabled. Provider-side audit retention is separate.
  Review [Grok's data retention and Zero Data Retention settings](https://docs.grok.com/developers/faq/security)
  before enabling the public demo.

## Demo limits and testing

[The relay](../lib/cate/relay.ts) caps each session at three minutes and closes
after 45 seconds without speech activity.
It permits six starts per IP in ten minutes **per server instance**. Multiple
instances can serve traffic. For a public site, set a Vercel Firewall rate limit
for `/api/cate/` and cap spending in [Grok billing](https://console.x.ai/team/default/billing).

Run `pnpm test:cate` in the project with the workspace-local runtime for offline
tests. No API key or real device is needed. After adding a key, try asking about
Leo, then end the session and check that a new call doesn't recall anything you
told the previous one.

[Speech protocol](https://docs.grok.com/developers/model-capabilities/audio/speech-to-speech)
