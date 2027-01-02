# SayRight

**Live: [sayright-app.vercel.app](https://sayright-app.vercel.app)**

Free pronunciation checker: every word gets an SEO page (`/pronounce/<word>`) where you can
**hear** it and **record yourself** for sound-by-sound AI feedback.

## Positioning (why this can win search traffic)

Google Search already has a "practice pronunciation" box for common American English words, so
competing on `how to pronounce <common word>` is a losing game. SayRight targets the long tail
Google handles poorly:

- **Names and proper nouns**: brands (Hermès, Huawei), people (Saoirse, Joaquin), places (Leicester).
- **Specialist vocabulary**: drug names, medical terms, food.
- **US vs UK pronunciation**, side by side, with scoring against the accent you pick.
- Planned: **feedback tuned to your native language** (e.g. v/w for Urdu/Hindi speakers).

Competing tools (ScreenApp, Practice Speech, PronounceItRight…) are single tool pages with capped
free tiers. Our edge is having a page per word, each with real interactive value.

## Architecture

```
web/   Next.js 16 (static pages)       api/   FastAPI + PyTorch (CPU)
 ├ /pronounce/[slug]  (SSG, 1 per word)   ├ G2P: espeak-ng (US/UK) or curated IPA
 ├ /words/[category]                      ├ ASR: wav2vec2-lv-60-espeak-cv-ft (phoneme CTC,
 ├ sitemap.xml, robots.txt, JSON-LD       │       int8, English-only logit mask)
 └ PracticeWidget ── audio (webm) ──────▶ ├ align: weighted Levenshtein w/ phonetic similarity
                     ◀── per-phoneme JSON ┘ └ feedback: articulation tips for common confusions
data/seeds.csv ── api/scripts/build_words.py ──▶ web/data/words.json
```

**Calibration:** native LibriSpeech speech scores a mean of 95/100 (minimum 86, 55 utterances).
Errors get caught: "tink" for "think" scores 75 and returns a tip on /θ/ → /t/.
Latency is about 200–700 ms per word on a laptop CPU.

## Run locally

Requirements: `uv`, Node 20+, `espeak-ng`, and `ffmpeg`. On Fedora: `sudo dnf install espeak-ng ffmpeg`.

```bash
# API (the first run downloads the ~1.2 GB model)
cd api && uv sync && uv run sayright-api          # http://localhost:8000

# Web
cd web && cp .env.example .env.local && npm install && npm run dev   # http://localhost:3000
```

Tests: `cd api && uv run pytest`

## Vocabulary

There are 1,775 entries from two sources:

- **Curated** (`data/seeds.csv`): about 80 hand-checked words with notes.
  - Leave `say_as` empty if espeak already gets the word right.
  - Otherwise write a respelling with CAPS on the stressed part, e.g. `KEEN-wah`.
  - Use `ipa_us` / `ipa_uk` for full control.
- **Wikipedia and Wiktionary** (`data/wiki_words.jsonl`): Wikipedia adds an `{{IPAc-en}}` pronunciation only
  to articles whose names aren't obvious, which makes it a ready-made list of words people mispronounce.
  - `api/scripts/wikipa.py` converts Wikipedia's diaphonemic notation to US and UK IPA.
  - Many entries link a real recording on Wikimedia Commons, which is played instead of synthetic speech.
  - Food and medicine names fall back to Wiktionary.
  - Source categories and list pages are in `data/wiki_sources.json`.

```bash
cd api
uv run python scripts/harvest_wikipedia.py   # slow: Wikipedia rate-limits; checkpoints in data/wiki_cache/
uv run python scripts/build_words.py         # -> web/data/words.json
```

Delete `data/wiki_cache/<category>.jsonl` to re-fetch a category.

Fix a wrong harvested entry in `data/wiki_overrides.json` (exclude it, move its category or correct its IPA), then
re-run `build_words.py`. Its `hint` section adds a plain comparison ("rhymes with cow") for short names whose
respelling is easy to misread; the hint also goes in the page title. Don't edit `wiki_words.jsonl` or `words.json`: both are regenerated.

`/pronunciation-checker` scores any typed word or phrase. Dictionary words use their curated IPA (from the static
`/pronunciation-checker/words.json`); anything else is left to espeak in the API.

UK places lead with the British pronunciation and get a county and a region page (`/words/places/<region>`). The
county comes from the Wikipedia description; if the build says "no county for UK place", add it to `COUNTY_OF_SLUG`
in `build_words.py`. Written notes for a place (the usual slip, and the name's origin) go in
`web/lib/place-notes.ts`. A new region needs an entry in `REGIONS` there and an intro in `web/lib/regions.ts`.

## Deploy (current setup)

- **Web:** Vercel project `sayright` at https://sayright-app.vercel.app (old sayright-iota.vercel.app 308-redirects here). Env vars: `NEXT_PUBLIC_API_URL`
  and `NEXT_PUBLIC_SITE_URL`. The project's Root Directory is `web`, so pushes to `main` deploy to production and
  pull requests get preview deployments. To deploy by hand, run `npx vercel deploy --prod` from the **repo root**
  (running it inside `web/` would look for `web/web`).
- **API:** Azure Container Apps (Azure for Students, scales to zero), resource group `sayright`, region `austriaeast`, at
  https://sayright-api.victoriouspebble-e266c08d.austriaeast.azurecontainerapps.io. 2 vCPU, 4 GB, at most 2 replicas.
  - Pushing API changes to `main` runs `.github/workflows/api-image.yml`, which publishes
    `ghcr.io/usama-codes/sayright-api:<commit sha>`. It doesn't deploy. To deploy, run this in
    [Azure Cloud Shell](https://shell.azure.com/bash):
    ```bash
    az containerapp update -n sayright-api -g sayright --image ghcr.io/usama-codes/sayright-api:<commit sha>
    ```
  - It's an "express" environment: fast cold starts, but no Azure Files mounts or custom domains. Word suggestions
    are in the `suggestions` table of the `sayrightdata…` storage account.
  - The page pings `/api/health` on load to wake the server early. A cold start took 18 s (2 Jan 2027).
  - Read the suggestions key with
    `az containerapp secret show -n sayright-api -g sayright --secret-name admin-key --query value -o tsv`.
  - The student credit lasts a year and has to be renewed.
- **Modal** (previous API host, `api/modal_app.py`) now needs a payment card. To use it again:
  ```bash
  cd api && SAYRIGHT_CORS=http://localhost:3000 \
    SAYRIGHT_CORS_REGEX='https://sayright[a-z0-9-]*[.]vercel[.]app' \
    uv run --with modal modal deploy modal_app.py
  ```
  - Don't put backslashes in env values: Modal's image `ENV` step rejects them.
- **Hugging Face Spaces** (Docker) now needs a PRO subscription. `api/Dockerfile` and the Space README
  front-matter are ready for it. The same image also runs on Fly.io and Railway.
- Submit `/sitemap.xml` in Google Search Console.
  It lists only the word pages in `web/data/sitemap-words.json` (mostly small UK towns). The other word pages stay live and
  linked; add their slugs as Google indexes the current ones.
- **Changing the domain:** add it to the Vercel project, set `NEXT_PUBLIC_SITE_URL` and redeploy, and redeploy the API
  with the new origin in `SAYRIGHT_CORS` (comma-separated), or the recording check stops working. Then 308-redirect the old domain to the
  new one and use Change of Address, or add the new property, in Search Console.

## Env vars (API)

| var | default | meaning |
|---|---|---|
| `SAYRIGHT_CORS` | `http://localhost:3000` | comma-separated allowed origins |
| `SAYRIGHT_CORS_REGEX` | none | regex of allowed origins (e.g. Vercel previews) |
| `SAYRIGHT_QUANTIZE` | `1` | int8 dynamic quantization (same accuracy, about 35% faster) |
| `SAYRIGHT_THREADS` | `4` | torch CPU threads |
| `SAYRIGHT_RATE_LIMIT` | `30` | score requests per minute per IP (in memory) |
| `SAYRIGHT_TRUSTED_PROXIES` | `0` | reverse proxies in front of the API that append to `X-Forwarded-For`; `1` on Azure, `0` on Modal |
| `SAYRIGHT_STORE` | file | where word suggestions go: `azure`, `modal`, or a local JSON file |
| `SAYRIGHT_STORAGE` | none | storage account connection string, for `SAYRIGHT_STORE=azure` |
| `SAYRIGHT_PRELOAD` | `1` | load the model at startup |

## Roadmap

1. **More words.** Add more sources to `data/wiki_sources.json`. Footballers and foods mostly carry
   native-language IPA on Wikipedia, so those need Wiktionary or curation.
2. **Real reference audio.** Replace browser speechSynthesis with Piper or Kokoro TTS driven
   directly by the curated IPA, pre-rendered to object storage.
3. **Better scoring.** Use Goodness-of-Pronunciation (GOP) from CTC posteriors via forced alignment, plus a stress check.
4. **Native-language feedback.** Ask for the user's first language and prioritise its known confusions (v/w, θ/t, ɪ/i…).
5. **Retention.** Streaks and "practise your weak sounds" sessions, then a subscription for accent training and IELTS/TOEFL speaking.
6. **Spin-off.** A "What's my accent?" quiz for backlinks.

## License

- **Code:** [MIT](LICENSE).
- **Pronunciation data** (`data/wiki_words.jsonl`, `data/wiki_cache/`, and the entries built from them in
  `web/data/words.json`): adapted from Wikipedia and Wiktionary under
  [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). If you reuse it, credit Wikipedia/Wiktionary
  and share your changes under the same licence. Each entry's `source` field links the original article.
- **Recordings** are not stored in this repo. They are linked from Wikimedia Commons, under each file's own
  licence (see its `audio.page` link).
- **Font:** `web/assets/fonts/` holds Gentium Book Plus, under the [SIL Open Font License](web/assets/fonts/OFL.txt).
