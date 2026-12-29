# Tools · Meeting transcript recorder

Goal: a macOS menu bar app that records a meeting (mic + system audio) after a consent click and saves an on-device transcript with detected languages into knowledge/raw/meetings/<folder>/.
Task file: ~/hub/tasks/meeting-recorder.md (what and why, defaults, and the approved plan, go from Dmytro 2026-12-29).
Repo: ~/hub (code in tools/meeting-recorder). Branch tools/meeting-recorder, worktree ~/hub/.claude/worktrees/tools-meeting-recorder.

What we know:
- macOS 26.7, Apple silicon, Swift from the command line tools, no Xcode. Homebrew is there; whisper.cpp and the model are not installed: write the exact Terminal commands for Dmytro (brew install whisper-cpp; the model download), he runs them.
- Model path (Dmytro installed it, 2026-12-29): ~/Library/Application Support/meeting-recorder/models/ggml-large-v3-turbo.bin, as a setting with that default; whisper-cli from Homebrew.
- Network to Hugging Face and GitHub is probably blocked in this app; don't work around it.
- say has voices for Ukrainian (Lesya) and Russian (Milena) for test audio.
- Mic and system audio permissions need Dmytro's click once; ask him when you get there.

Good result:
- One click to start (after "Everyone agreed?"), one to stop; a transcript in the chosen folder within a few minutes for a 30-min call.
- Me and Others both there, each part in its own language, header as in the task file.
- No network during recording or transcription, checked (nettop, Wi-Fi off).
- Starts at login, no Dock icon; a short how-to in the result.
