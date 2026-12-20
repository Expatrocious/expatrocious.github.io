#!/usr/bin/env python3
"""Exact word times for a KNOWN script by forced alignment (wav2vec2 + torchaudio's CTC forced_align, CPU).
Whisper's word timestamps drift by tenths of a second; forced alignment pins each word to the audio.

usage (as a module): from align_words import align; align(wav_path, text) -> [{"w","s","e"}...]
CLI:   uv run --python 3.12 --index https://download.pytorch.org/whl/cpu --index-strategy unsafe-best-match \
         --with torch==2.5.1 --with torchaudio==2.5.1 python3 -I align_words.py voice.wav "exact text" [out.json]
Words come back exactly as written in the text (punctuation kept); numbers must be spelled out in the
text (the voice says them that way anyway). The model (~360 MB) downloads once to the torch cache."""
import json, re, sys

import torch
import torchaudio

_B = torchaudio.pipelines.WAV2VEC2_ASR_BASE_960H
_M = None
_D = {c: i for i, c in enumerate(_B.get_labels())}


def _model():
    global _M
    if _M is None:
        _M = _B.get_model().eval()
    return _M


def align(wav_path, text):
    wav, sr = torchaudio.load(wav_path)
    wav = wav.mean(0, keepdim=True)
    if sr != _B.sample_rate:
        wav = torchaudio.functional.resample(wav, sr, _B.sample_rate)
    with torch.inference_mode():
        em, _ = _model()(wav)
        em = torch.log_softmax(em, dim=-1)
    words = text.split()
    # each written word -> one or more letter groups ("forty-nine" -> FORTY, NINE); remember the owner
    parts, owner = [], []
    for i, w in enumerate(words):
        for p in re.split(r"[-‑]", w):
            p = re.sub(r"[^A-Z']", "", p.upper())
            if p:
                parts.append(p); owner.append(i)
    tokens = []
    for j, p in enumerate(parts):
        if j:
            tokens.append(_D["|"])
        tokens += [_D[c] for c in p]
    ali, scores = torchaudio.functional.forced_align(em, torch.tensor([tokens], dtype=torch.int32), blank=0)
    spans = torchaudio.functional.merge_tokens(ali[0], scores[0].exp())
    # spans run letter by letter; the "|" separators are tokens too
    sep = _D["|"]
    groups, cur = [], []
    for s in spans:
        if s.token == sep:
            if cur:
                groups.append(cur); cur = []
        else:
            cur.append(s)
    if cur:
        groups.append(cur)
    ratio = wav.size(1) / em.size(1) / _B.sample_rate
    out = [None] * len(words)
    for g, i in zip(groups, owner):
        s, e = g[0].start * ratio, g[-1].end * ratio
        out[i] = (s, e) if out[i] is None else (out[i][0], e)
    return [{"w": w, "s": round(t[0], 3), "e": round(t[1], 3)} for w, t in zip(words, out)]


if __name__ == "__main__":
    res = align(sys.argv[1], sys.argv[2])
    js = json.dumps(res, indent=1)
    if len(sys.argv) > 3:
        open(sys.argv[3], "w").write(js)
    else:
        print(js)
