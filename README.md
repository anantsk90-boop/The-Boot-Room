# The Boot Room

A chat simulator from an alternate universe where Liverpool's manager is an old friend of yours, and the smartest football mind you know. He has taken you on as his apprentice and teaches you to think like a manager, using tactics and whatever is being reported and debated around the club.

It's a simulation. Andoni Iraola is real, but he didn't write any of this, and it isn't connected to him or Liverpool FC. It has no private information: facts come from public reports, linked under each message and marked Confirmed, Reported, Rumour or Analysis. Messages with no link are the simulation's own reading of the game.

## On a phone

`phone/index.html` is a version that runs as a claude.ai artifact, published with `data/briefing.json` beside it as `briefing.json`. It needs the `sample` capability with `webSearch`, and uses the viewer's own Claude account instead of an API key.

`phone/group.html` is the shared version for a few friends, published the same way as its own artifact. It also needs the `db` capability. People from outside the owner's organization must be invited as Editors to write in it. Only **Ask the bosses** and the opening message described below use Claude.

Both phone pages also include a simulated Jürgen Klopp, labelled as such. The Gaffer can start a conversation when the page is opened after six quiet hours, searching the web for news first. In the group, only the owner's page does this.

## Run it on a computer

Needs Node 20 or later.

```bash
npm install
npm start        # then open http://localhost:3000
```

Without credentials it looks up matching reports for free. To have Claude reason about your questions and refresh the reports:

```bash
ant auth login   # or set ANTHROPIC_API_KEY, ant CLI: https://platform.claude.com/docs/en/cli-sdks-libraries/cli/quickstart
```

## What costs credits

- Each message you send (messages sent within a second of each other share one request).
- Pressing **Refresh reports** in the info panel. This runs up to five web searches.

Opening the chat and browsing reports are free. Reports never refresh on their own.

| Variable | What it does |
|---|---|
| `PORT` | Port to listen on (default 3000) |
| `CHAT_MODEL` | Claude model to use (default `claude-haiku-5-5`, the cheapest; larger models give deeper analysis for more) |
| `OFFLINE=1` | Never call Claude |

The server only listens on your own machine. Chat history is kept in your browser; the last 20 messages are sent to Claude each time you post.

## Change it

- `data/briefing.json`: the starting reports. Refreshed ones are saved in `.cache/`.
- `lib/prompt.js`: his character, tone and sourcing rules.

Restart the server after editing. Run the tests with `npm test`.
