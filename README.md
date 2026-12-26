# The Boot Room

A group chat simulator from an alternate universe where you're in the Liverpool men's first-team chat.

This is fan fiction. The players are real, but their personalities here are invented caricatures and every message is made up. It isn't connected to Liverpool FC, the players or WhatsApp.

## Run it

Needs Node 20 or later.

```bash
npm install
ant auth login   # or set ANTHROPIC_API_KEY, ant CLI: https://platform.claude.com/docs/en/cli-sdks-libraries/cli/quickstart
npm start        # then open http://localhost:3000
```

With credentials, Claude writes the lads' replies. This uses paid API credits. Without them, the chat falls back to scripted replies that match keywords.

| Variable | What it does |
|---|---|
| `PORT` | Port to listen on (default 3000) |
| `CHAT_MODEL` | Claude model to use (default `claude-opus-5-6`) |
| `OFFLINE=1` | Always use scripted replies |

The server only listens on your own machine. The chat history is kept in your browser; with Claude on, the last 60 messages are sent to the API each turn.

## Change it

- `data/world.md`: the state of play (table, injuries, transfers). Update it as the season goes on.
- `lib/squad.js`: who's in the chat and how they talk.
- `lib/prompt.js`: how the chat should feel, and its limits.
- `lib/offline.js`: the scripted replies.

Restart the server after editing. Run the tests with `npm test`.
