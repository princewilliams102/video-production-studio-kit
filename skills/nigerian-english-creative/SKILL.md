---
name: nigerian-english-creative
description: Write, localize, voice-normalize, and caption video ad scripts and creatives in authentic Nigerian English and Nigerian Pidgin without sounding robotic or overdone.
---

# Nigerian English & Pidgin Creative Skill

Use this skill when scripting, localizing, voicing, or captioning video ads, UGC, or explainers for Nigerian audiences.

## 1. Register Selection (Pick One Per Creative)
Match the register to the product, presenter, and funnel stage:
- **Educated / Corporate Nigerian English**: Clear standard English with natural Nigerian cadence, warmth, and local idioms (e.g., *"no long story"*, *"sharp sharp"*, *"straight to the point"*). Best for fintech, B2B, SaaS, health/beauty trust ads.
- **Conversational Urban (Lagos/Abuja)**: Crisp English mixed with light, natural expressions (*"abeg"*, *"omo"*, *"na so"*, *"e don set"*). Best for UGC, DTC ecommerce, lifestyle.
- **Full Nigerian Pidgin (`pcm`)**: Authentic Pidgin syntax (*"make we"*, *"no dey"*, *"don"*, *"sef"*, *"wahala"*). Best for mass-market hooks, street-style skits, relatable problem-agitation.

## 2. Script Guardrails
- **Avoid caricature**: Never stack slang in every sentence; 1–2 well-placed local markers per 15s beat sound authentic, 10 markers sound fake.
- **Concrete Nigerian context**: Reference real local friction (network/POS delays, fuel/transport, dollar-to-naira pricing, WhatsApp ordering, delivery trust) rather than generic US templates.
- **Hook in <= 2.5s**: Lead with a direct callout or relatable pain point, then show proof immediately.

## 3. Two-Pass Voice & Caption Normalization
Keep spoken TTS audio and on-screen captions separate so neither breaks:
1. **`phonetic_text` (for TTS)**: Spell out currency, abbreviations, and local terms phonetically if the TTS engine mispronounces them (e.g., `₦15,000` -> `fifteen thousand naira`, `POS` -> `P O S`, `abeg` -> `ah-beg`). Sync with `presets/pronunciation_lexicon.json` when using `cloud-video-studio`.
2. **`display_text` (for burned-in captions)**: Keep clean, punchy, readable spelling (`₦15,000`, `POS`, `abeg`) in 2–5 word phrase chunks.

## 4. Open-Source Speech & ASR Stack
- **TTS Fine-tunes**: `aljebraschool/Nigerian-Accent-Text-to-Speech-TTS-Model` (SpeechT5), `samuelolubukun/chatterbox-nigerian-pidgin`, `olawale-ahmed/pidgin_speecht5_tts_nigerian-pidgin-1.0`.
- **ASR / Caption Alignment**: `amina-mardiyyah/ASR-Nigeria-Pidgin`, `thetruesammyjay/speech-to-text-nigerian`, dataset `asr-nigerian-pidgin/nigerian-pidgin-1.0`.
