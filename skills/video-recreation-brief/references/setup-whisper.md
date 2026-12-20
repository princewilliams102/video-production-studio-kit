# One-time local transcription setup

This skill transcribes audio fully on-device — the video/audio never gets uploaded anywhere, which matters both for the user's privacy and because it's free (no per-minute transcription API cost eating into whatever budget they're trying to protect). It needs two things installed once; after that, every future video reuses them with zero further downloads or prompts.

## Check first

`scripts/extract_shots.sh` already checks for both automatically and tells you which (if either) is missing. Don't reinstall or re-download if it reports success — that's pure waste.

## If `whisper-cli` is missing

This is a local Homebrew package install — reversible, no data leaves the machine, no permission needed beyond the normal tool-use confirmation:

```bash
brew install whisper-cpp
```

## If the model file is missing

This is a file download, and this harness's rules require explicit permission before downloading any file — state the filename, source, and size when asking. Ask something like:

> "Download ggml-base.en.bin (~148MB) from huggingface.co/ggerganov/whisper.cpp for local transcription?"

Once the user agrees:

```bash
mkdir -p <skill_dir>/models
curl -L -o <skill_dir>/models/ggml-base.en.bin \
  https://huggingface.co/ggerganov/whisper.cpp/resolve/main/ggml-base.en.bin
```

**Always save it inside the skill's own `models/` directory**, not `/tmp` or a scratch folder — that's what makes the permission a one-time ask forever, across every future video and every future project, instead of something you re-request every session.

If the user wants higher transcription accuracy than `base.en` gives (rare — base is usually plenty for a script this short), `ggml-small.en.bin` (~488MB) is the next step up, same source, same caching logic.
