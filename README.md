# Telugu call harness

Speech-to-text gets Telugu phone calls almost right, and "almost" is the problem: one wrong number, name or
negation changes what happens to a migrant worker's case. This harness is the layer around speech-to-text that
gets the exact words right on real calls from Telangana's Gulf workers and their families.

## What it fixes

| Problem on real calls | What the harness does |
|---|---|
| Telugu and English mixed in one sentence | Hints the speech model with the caller's known names, places and terms before it listens |
| Village, mandal and agent names misheard | Sound-based repair against known names and places |
| Telugu money words | "oka laksha yaabhai velu" → ₹1,50,000; also AED and SAR amounts |
| Indian-style phone numbers | Digits said in pairs, doubles and triples ("double nine"), +91 and Gulf numbers |
| Gulf terms | kafeel, iqama, huroob and similar words kept exact |
| Self-correction and negation | "oka laksha kadu kadu oka laksha yaabhai velu" keeps the corrected amount; *ichhadu* (gave) vs *ivvaledu* (didn't give) |
| Unsure critical words | A read-back question instead of a silent guess; distress and huroob go to a human |
| Translation | English translation with critical terms locked so the translator can't change them |

## How it is built

| Layer | What | Where |
|---|---|---|
| L0 context | Known names, places and terms → speech-model hint + matching targets | `server/stt/openai.ts`, `server/harness/phonetic.ts` |
| L2 lock | Money, phone numbers, hours, Gulf terms, name and place repair | `server/harness/numbers.ts`, `terms.ts`, `phonetic.ts` |
| L3 meaning | Self-correction, negation, distress words | `server/harness/terms.ts`, `extract.ts` |
| L4 gate | Read-back for unsure critical terms, escalation to a human | `server/harness/index.ts` |
| L5 translate | Translation with critical terms locked as placeholders | `server/stt/openai.ts` |
| Risk engine | Visit visa, fee above the legal cap, passport held, salary unpaid, job or pickup mismatch, huroob, distress | `server/risk/engine.ts` |

The risk engine is the same code with and without the harness, so any difference in risks caught comes from
what was heard. A Python port of the harness lives in `python/`. There is also a shared-phone interpreter
(`interpreter/`): each speaker takes a turn, hears a read-back and confirms before the translation is spoken.

## Provider benchmark

`npm run eval` scores the same clips through several variants: raw speech-to-text, raw plus an LLM extractor
(the strong baseline), hinted speech-to-text, hinted plus repair, and the full harness. It reports risks caught,
meaning errors, critical-term accuracy, false alarms and word error rate. Transcripts are cached, so harness
changes can be re-scored without paying for speech-to-text again.

`npm run benchmark` compares providers on the same calls with blind human labels: label each critical field
first (reported, unclear or absent), then score each system's output, with separate development and held-out
speakers. See `eval/reliability/README.md`.

All call data in this repository is synthetic. `eval/dataset.json` holds template clips; `eval/bolna/calls.json`
holds two made-up sample calls. Add your own recordings under `eval/audio/` (kept out of Git).

## Run

```bash
npm install
cp .env.example .env     # add OPENAI_API_KEY (optional: GEMINI_API_KEY, SARVAM_API_KEY)
npm test
npm start                # http://localhost:3000
```

Without a key it runs in text mode: paste what a speech model heard and see what the harness does.

## Tests

140 TypeScript tests pass (`npm test`, run on 2 Dec 2026), plus 11 Python tests (`python3 -m pytest python`).
The Telugu word list needs review by a native speaker.

Built with AI coding agents (Claude Code), directed and reviewed by the author.
