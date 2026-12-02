#!/usr/bin/env python3
"""Pre-record every spoken line of the game with a neural TTS voice.

    python3 -m pip install edge-tts      # also needs ffmpeg + node on PATH
    python3 scripts/gen-audio.py         # or: npm run gen:audio

Lines come from src/content/lines.ts (via scripts/dump-lines.mjs). Output:
  public/audio/<id>.<hash>.mp3     mono 24 kHz ~48 kbps, silence trimmed
  src/content/audio-manifest.json  text -> file lookup used by src/lib/audio.ts

Only lines whose text or voice settings changed are re-synthesised (the hash in
the file name covers both); recordings no longer referenced are deleted.
"""
import argparse
import asyncio
import hashlib
import json
import subprocess
import sys
import tempfile
from pathlib import Path

import edge_tts

ROOT = Path(__file__).resolve().parent.parent
OUT_DIR = ROOT / "public" / "audio"
MANIFEST = ROOT / "src" / "content" / "audio-manifest.json"

DEFAULT_VOICE = "zh-CN-XiaoxiaoNeural"
# Slower for short items so a single character is drawn out, not clipped;
# near-normal for chatty prompts so they sound like talking, not dictation.
RATE = {
    "char": "-30%",
    "word": "-20%",
    "callout": "-18%",
    "sentence": "-12%",
    "hint": "-12%",
    "card": "-10%",
    "prompt": "-5%",
    "story": "-10%",
}
PITCH = "+0Hz"
LEAD_S, TAIL_S = 0.04, 0.18
# Bump when the post-processing below changes, to force a full re-render.
PIPELINE = "v1"


def load_lines():
    raw = subprocess.run(["node", str(ROOT / "scripts" / "dump-lines.mjs")], cwd=ROOT, check=True, capture_output=True, text=True).stdout
    lines = json.loads(raw)
    seen = {}
    for ln in lines:
        if ln["text"] in seen:
            continue
        seen[ln["text"]] = ln
    return list(seen.values())


def file_name(ln, voice):
    key = "|".join([PIPELINE, voice, RATE[ln["kind"]], PITCH, ln["text"]])
    return f'{ln["id"]}.{hashlib.sha1(key.encode()).hexdigest()[:8]}.mp3'


def postprocess(src: Path, dst: Path):
    trim = "silenceremove=start_periods=1:start_threshold=-50dB:start_silence={}"
    af = ",".join([trim.format(LEAD_S), "areverse", trim.format(TAIL_S), "areverse"])
    subprocess.run(
        ["ffmpeg", "-y", "-loglevel", "error", "-i", str(src), "-af", af, "-ac", "1", "-ar", "24000", "-c:a", "libmp3lame", "-b:a", "48k", "-map_metadata", "-1", str(dst)],
        check=True,
    )


def duration_ms(path: Path) -> int:
    out = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(path)], check=True, capture_output=True, text=True).stdout
    return round(float(out) * 1000)


async def synth(ln, voice, dst: Path, sem: asyncio.Semaphore):
    async with sem:
        for attempt in range(5):
            try:
                with tempfile.TemporaryDirectory() as tmp:
                    raw = Path(tmp) / "raw.mp3"
                    await edge_tts.Communicate(ln["text"], voice, rate=RATE[ln["kind"]], pitch=PITCH).save(str(raw))
                    postprocess(raw, dst)
                print(f"  + {dst.name}  {ln['text']}")
                return
            except Exception as e:  # network hiccups: back off and retry
                if attempt == 4:
                    raise
                wait = 2 ** (attempt + 2)
                print(f"  ! {ln['id']}: {e!r}, retrying in {wait}s", file=sys.stderr)
                await asyncio.sleep(wait)


def make_silence():
    dst = OUT_DIR / "silence.mp3"
    if not dst.exists():
        subprocess.run(
            ["ffmpeg", "-y", "-loglevel", "error", "-f", "lavfi", "-i", "anullsrc=r=24000:cl=mono", "-t", "0.1", "-c:a", "libmp3lame", "-b:a", "32k", str(dst)],
            check=True,
        )
    return dst.name


async def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--voice", default=DEFAULT_VOICE, help=f"edge-tts voice (default {DEFAULT_VOICE})")
    ap.add_argument("--force", action="store_true", help="re-synthesise everything")
    ap.add_argument("--jobs", type=int, default=4)
    args = ap.parse_args()

    OUT_DIR.mkdir(parents=True, exist_ok=True)
    lines = load_lines()
    sem = asyncio.Semaphore(args.jobs)
    todo = []
    for ln in lines:
        ln["file"] = file_name(ln, args.voice)
        dst = OUT_DIR / ln["file"]
        if args.force or not dst.exists():
            todo.append(synth(ln, args.voice, dst, sem))
    print(f"{len(lines)} lines, {len(todo)} to synthesise with {args.voice}")
    await asyncio.gather(*todo)

    silence = make_silence()
    keep = {ln["file"] for ln in lines} | {silence}
    for f in OUT_DIR.glob("*.mp3"):
        if f.name not in keep:
            f.unlink()
            print(f"  - {f.name}")

    manifest = {
        "voice": args.voice,
        "silence": silence,
        "lines": {ln["text"]: {"file": ln["file"], "ms": duration_ms(OUT_DIR / ln["file"])} for ln in lines},
    }
    MANIFEST.write_text(json.dumps(manifest, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    total = sum(f.stat().st_size for f in OUT_DIR.glob("*.mp3"))
    print(f"wrote {MANIFEST.relative_to(ROOT)}; public/audio = {len(keep)} files, {total / 1024:.0f} KB")


if __name__ == "__main__":
    asyncio.run(main())
