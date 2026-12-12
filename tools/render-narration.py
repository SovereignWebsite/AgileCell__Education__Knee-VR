"""Render one local MP3 per guided lesson cue. See site/classroom/narration/CREDITS.txt."""
import argparse
import io
import json
from pathlib import Path
import subprocess
from tempfile import TemporaryDirectory
import wave

import numpy as np
import onnxruntime as ort
from piper_tts import PiperConfig, PiperVoice, SynthesisConfig


CLASSROOM = Path(__file__).resolve().parents[1] / "site" / "classroom"


def make_voice(model):
    options = ort.SessionOptions()
    options.intra_op_num_threads = 3
    options.inter_op_num_threads = 1
    session = ort.InferenceSession(str(model), sess_options=options, providers=["CPUExecutionProvider"])
    config = json.loads(Path(str(model) + ".json").read_text(encoding="utf-8"))
    return PiperVoice(session=session, config=PiperConfig.from_dict(config))


def render(voice, settings, caption, output):
    text = caption.replace("oedema", "edema").replace("’", "'").replace("“", '"').replace("”", '"')
    for abbreviation in ("ACL", "PCL", "MRI"):
        text = text.replace(abbreviation, " ".join(abbreviation))
    data = io.BytesIO()
    with wave.open(data, "wb") as wav:
        voice.synthesize_wav(text, wav, settings)

    subprocess.run([
        "ffmpeg", "-v", "error", "-y", "-i", "pipe:0", "-vn", "-map_metadata", "-1",
        "-codec:a", "libmp3lame", "-ar", "22050", "-ac", "1", "-b:a", "56k", str(output)
    ], input=data.getvalue(), check=True)

    decoded = subprocess.check_output([
        "ffmpeg", "-v", "error", "-i", str(output), "-f", "f32le", "-ac", "1", "pipe:1"
    ])
    samples = np.frombuffer(decoded, dtype="<f4")
    if not samples.size or not np.isfinite(samples).all() or np.sqrt(np.mean(samples**2)) < 0.01:
        raise ValueError(f"No audible speech in {output.name}")
    if output.stat().st_size > 2 * 1024 * 1024:
        raise ValueError(f"{output.name} exceeds the repository file size limit")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("model", type=Path, help="Local en_US-ljspeech-medium.onnx, with adjacent .onnx.json")
    parser.add_argument("--script", type=Path, default=CLASSROOM / "guide-script.js")
    parser.add_argument("--outdir", type=Path, default=CLASSROOM / "narration")
    args = parser.parse_args()

    scenes = json.loads(subprocess.check_output([
        "node", "--input-type=module", "-e",
        "const {scenes}=await import(process.argv[1]); process.stdout.write(JSON.stringify(scenes));",
        args.script.resolve().as_uri()
    ]))
    voice = make_voice(args.model)
    settings = SynthesisConfig(length_scale=1, noise_scale=0.59, noise_w_scale=0.67,
                               sentence_silence=0.19, volume=0.87)
    args.outdir.mkdir(parents=True, exist_ok=True)
    with TemporaryDirectory(dir=args.outdir) as temporary:
        generated = []
        for chapter_number, chapter in enumerate(scenes, start=1):
            for cue_number, cue in enumerate(chapter["beats"], start=1):
                track = Path(temporary) / f"{chapter_number:02}-{cue_number:02}.mp3"
                render(voice, settings, cue["text"], track)
                generated.append(track)

        if not generated:
            raise ValueError("The script contains no spoken cues")
        for track in generated:
            track.replace(args.outdir / track.name)
        print(f"Rendered and verified {len(generated)} clips in {args.outdir}")


if __name__ == "__main__":
    main()
