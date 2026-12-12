# The Relay — One Story, Whole Planet

A living novel written by strangers, kept coherent by an agent.
Built for the **Cognizant Open Agentic Web Challenge** (deadline 11 Jan 2027).

## Concept
One global story, continued chapter by chapter by whoever shows up next —
from anywhere on Earth. Each contribution (~60 seconds spoken) is received
by an agent that visibly:

1. **Moderates** — length, links, personal data, profanity, spam
2. **Checks continuity** — known characters, open plot threads, duplicate/false-ending detection
3. **Extracts entities** — new named characters enter the story bible
4. **Stitches** — bridges drift chapters back into the story; reframes "the end" (The Relay never ends)
5. **Updates the story bible** — characters, places, open threads, timeline
6. **Translates** — Spanish edition prepared (dictionary stub; plug an LLM/translation API behind the same interface)
7. **Publishes** — chapter joins the living novel; the next stranger continues

Every tool call appears in the **Agent at work** trace panel — the agentic
behaviour is the product, not a chatbot skin.

## Honest seed data
The opening chapter and Chapters 2–5 are **seeded demo data** written for
this prototype, labelled as simulated stranger contributions (Kyoto,
Valparaíso, Accra, Bergen). Live contributions through the form are real.

## Run
```bash
cd ~/workspace/the-relay
npm start          # http://localhost:8767
# or just open index.html — zero dependencies, GitHub Pages ready
npm test           # node --test, 8 tests
```

## Architecture
- `src/agent.js` — agent core (browser + Node, zero deps): `moderate`,
  `checkContinuity`, `extractEntities`, `stitch`, `translateStub`,
  `processContribution` returning `{accepted, chapter, trace, bible, chapters}`
- `data/story.js` — seed novel + story bible
- `src/app.js`, `index.html`, `styles.css` — UI: living novel, contribution
  form, animated agent trace, story bible panel
- `tests/agent.test.js` — moderation, continuity, extraction, stitching,
  false-ending reframe, drift bridge, translation

## Roadmap
- Phone contributions (voice → transcript → same agent pipeline)
- LLM-backed continuity/translation behind env key (rule-based core works without)
- Persistent shared story (backend store) so the planet writes one canon
- Per-chapter audio narration + daily chapter digest

## Licence
MIT — see LICENSE.
