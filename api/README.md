---
title: SayRight API
emoji: 🗣️
colorFrom: green
colorTo: gray
sdk: docker
app_port: 7860
pinned: false
license: mit
short_description: Pronunciation scoring API (wav2vec2 phonemes)
---

# SayRight API

Pronunciation scoring service for SayRight. It recognises the individual sounds in a short
recording and compares them with the target pronunciation.

- `GET  /api/health`
- `GET  /api/phonemes?text=quinoa&accent=us|uk`
- `POST /api/score` (multipart: `audio`, `text`, `accent`, optional curated `ipa`)
