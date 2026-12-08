#!/usr/bin/env python3
"""Transcribe local Space audio in resumable chunks with original-recording timestamps."""
import argparse
import hashlib
import json
import math
from pathlib import Path
import shutil
import subprocess


def sha256(path):
    h = hashlib.sha256()
    with open(path, 'rb') as f:
        for block in iter(lambda: f.read(1024 * 1024), b''):
            h.update(block)
    return h.hexdigest()


def timestamp(t, separator='.'):
    ms = round(t * 1000)
    return f'{ms//3600000:02}:{ms//60000%60:02}:{ms//1000%60:02}{separator}{ms%1000:03}'


def main():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument('--source', type=Path, required=True)
    p.add_argument('--model', type=Path, required=True)
    p.add_argument('--out', type=Path, required=True)
    p.add_argument('--language', default='auto')
    p.add_argument('--chunk-seconds', type=int, default=600)
    p.add_argument('--threads', type=int, default=6)
    p.add_argument('--no-gpu', action='store_true')
    a = p.parse_args()
    if a.chunk_seconds < 30 or a.threads < 1:
        p.error('chunk-seconds must be >=30 and threads >=1')
    for binary in ['ffmpeg', 'ffprobe', 'whisper-cli']:
        if not shutil.which(binary):
            p.error(f'Missing executable: {binary}')
    if not a.source.is_file() or not a.model.is_file():
        p.error('Source audio and Whisper model must exist')
    duration = float(subprocess.check_output(['ffprobe','-v','error','-show_entries',
        'format=duration','-of','default=nw=1:nk=1',str(a.source)], text=True))
    if not math.isfinite(duration) or duration <= 0:
        p.error('Invalid source duration')
    identity = dict(source_sha256=sha256(a.source),model_sha256=sha256(a.model),
                    language=a.language,chunk_seconds=a.chunk_seconds,duration=duration)
    a.out.mkdir(parents=True, exist_ok=True)
    manifest = a.out / 'manifest.json'
    if manifest.exists() and json.loads(manifest.read_text())['identity'] != identity:
        p.error('Output belongs to a different audio/model/configuration; choose a new directory')
    state = dict(identity=identity,source=str(a.source.resolve()),complete=False,
                 coverage=[],verification='ASR only; not human listening or speaker diarization')
    manifest.write_text(json.dumps(state, indent=2))
    segments=[]
    for i in range(math.ceil(duration/a.chunk_seconds)):
        start=i*a.chunk_seconds; stop=min(duration,start+a.chunk_seconds)
        stem=a.out/f'part-{i+1:03}'
        output=stem.with_suffix('.json')
        if not output.exists():
            wav=stem.with_suffix('.wav')
            subprocess.run(['ffmpeg','-v','error','-y','-ss',str(start),'-i',str(a.source),
                '-t',str(stop-start),'-ar','16000','-ac','1',str(wav)],check=True)
            cmd=['whisper-cli','-m',str(a.model),'-f',str(wav),'-l',a.language,
                 '-ojf','-otxt','-of',str(stem),'-t',str(a.threads),'-mc','0']
            if a.no_gpu:cmd.append('-ng')
            with stem.with_suffix('.log').open('w') as log:
                run=subprocess.run(cmd,stdout=log,stderr=log)
            if run.returncode and not a.no_gpu:
                print(f'Chunk {i+1}: GPU/backend failed; retrying once on CPU.',flush=True)
                with stem.with_suffix('.cpu.log').open('w') as log:
                    run=subprocess.run(cmd+['-ng'],stdout=log,stderr=log)
            if run.returncode:
                raise SystemExit(f'Chunk {i+1} failed. See {stem}.log. Earlier chunks are retained.')
        raw=json.loads(output.read_text())
        if not isinstance(raw.get('transcription'),list):
            raise SystemExit(f'Invalid cached transcript: {output}')
        rows=[]
        for s in raw['transcription']:
            x=start+s['offsets']['from']/1000; y=min(stop,start+s['offsets']['to']/1000)
            if y<=x:continue
            row=dict(start=x,end=y,text=s['text'].strip(),part=i+1,speaker='unverified')
            rows.append(row);segments.append(row)
        stem.with_suffix('.timed.txt').write_text('\n'.join(
            f'[{timestamp(s["start"])}–{timestamp(s["end"])}] {s["text"]}' for s in rows))
        state['coverage'].append(dict(start=start,end=stop,status='transcribed',segments=len(rows)))
        manifest.write_text(json.dumps(state,indent=2))
        print(f'{i+1}/{math.ceil(duration/a.chunk_seconds)}: {timestamp(start)}–{timestamp(stop)}; {len(rows)} segments',flush=True)
    (a.out/'full-transcript.json').write_text(json.dumps(segments,ensure_ascii=False,indent=2))
    (a.out/'full-transcript-timed.txt').write_text('\n'.join(
        f'[{timestamp(s["start"])}–{timestamp(s["end"])}] {s["text"]}' for s in segments))
    (a.out/'full-transcript.srt').write_text('\n'.join(
        f'{i+1}\n{timestamp(s["start"],",")} --> {timestamp(s["end"],",")}\n{s["text"]}\n'
        for i,s in enumerate(segments)))
    state['complete']=True
    state['segment_count']=len(segments)
    manifest.write_text(json.dumps(state,indent=2))
    print(f'Complete: {timestamp(duration)}; {len(segments)} segments. ASR is not auditory review.',flush=True)


if __name__=='__main__':main()
