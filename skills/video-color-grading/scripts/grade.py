#!/usr/bin/env python3
"""Non-destructive SDR grade with local FFmpeg, LUT support and verified receipts."""
import argparse
import hashlib
import json
import math
import shutil
import subprocess
from pathlib import Path


def run(cmd):
    return subprocess.run(cmd, check=True, capture_output=True, text=True).stdout


def probe(path):
    return json.loads(run(['ffprobe', '-v', 'error', '-show_streams', '-show_format', '-of', 'json', str(path)]))


def digest(path):
    h = hashlib.sha256()
    with path.open('rb') as f:
        for block in iter(lambda: f.read(1024 * 1024), b''):
            h.update(block)
    return h.hexdigest()


def main():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument('source', type=Path)
    p.add_argument('output', type=Path)
    p.add_argument('--exposure', type=float, default=0, help='EV, -3..3')
    p.add_argument('--contrast', type=float, default=1, help='0.5..2')
    p.add_argument('--saturation', type=float, default=1, help='0..2')
    p.add_argument('--gamma', type=float, default=1, help='0.5..2')
    p.add_argument('--warmth', type=float, default=0, help='Midtone red/blue shift, -0.3..0.3; not a Kelvin white balance')
    p.add_argument('--lut', type=Path, help='User supplied .cube LUT; input color space must match')
    a = p.parse_args()
    source, output = a.source.resolve(), a.output.resolve()
    if not source.is_file(): p.error('Source must be an existing file')
    if output.exists() or source == output: p.error('Choose a new output filename; no overwrite')
    if output.suffix.lower() != '.mp4': p.error('Output must be MP4')
    for name, lo, hi in [('exposure',-3,3),('contrast',.5,2),('saturation',0,2),('gamma',.5,2),('warmth',-.3,.3)]:
        value = getattr(a,name)
        if not math.isfinite(value) or not lo <= value <= hi: p.error(f'{name} must be finite in {lo}..{hi}')
    before = probe(source)
    video = next((s for s in before['streams'] if s['codec_type']=='video'), None)
    if not video: p.error('No video stream')
    if video.get('color_transfer') in ('smpte2084','arib-std-b67'):
        p.error('HDR input requires an explicit color-managed conversion; this SDR tool will not silently clip it')
    if video.get('pix_fmt','').endswith(('10le','12le','16le')) and video.get('color_transfer') not in ('bt709','iec61966-2-1'):
        p.error('High bit depth input with unknown transfer: establish color space first')
    output.parent.mkdir(parents=True, exist_ok=True)
    filters=[]
    if a.exposure: filters.append(f'exposure=exposure={a.exposure}')
    filters.append(f'eq=contrast={a.contrast}:saturation={a.saturation}:gamma={a.gamma}')
    if a.warmth: filters.append(f'colorbalance=rm={a.warmth}:bm={-a.warmth}:pl=0')
    # A simple sibling filename avoids shell/filter escaping and keeps a portable copy.
    if a.lut:
        lut=a.lut.resolve()
        if not lut.is_file() or lut.suffix.lower()!='.cube': p.error('LUT must be an existing .cube file')
        lut_copy=output.parent/('lut-'+digest(lut)+'.cube')
        if lut_copy.exists() and digest(lut_copy)!=digest(lut): p.error('Existing LUT cache has changed')
        if not lut_copy.exists(): shutil.copy2(lut,lut_copy)
        filters.append(f"lut3d=file='{lut_copy.name}':interp=tetrahedral")
    filters.append('format=yuv420p')
    cmd=['ffmpeg','-hide_banner','-loglevel','error','-n','-i',str(source),'-map','0:v:0','-map','0:a?',
         '-vf',','.join(filters),'-c:v','libx264','-crf','18','-preset','medium','-c:a','copy','-movflags','+faststart',str(output)]
    subprocess.run(cmd, cwd=output.parent, check=True)
    after=probe(output)
    run(['ffmpeg','-v','error','-i',str(output),'-f','null','-'])
    rendered=next(s for s in after['streams'] if s['codec_type']=='video')
    if (video['width'],video['height'])!=(rendered['width'],rendered['height']): raise RuntimeError('Unexpected dimension change')
    if len([s for s in before['streams'] if s['codec_type']=='audio']) != len([s for s in after['streams'] if s['codec_type']=='audio']): raise RuntimeError('Audio stream lost')
    receipt={'source':str(source),'output':str(output),'source_sha256':digest(source),'output_sha256':digest(output),
             'filters':filters,'parameters':{k:str(v) if isinstance(v,Path) else v for k,v in vars(a).items()},
             'input_video':video,'output_video':rendered,'decode':'passed','visual_review':'pending','audio_review':'pending',
             'lut_sha256':digest(a.lut.resolve()) if a.lut else None}
    path=output.with_suffix('.grade.json')
    path.write_text(json.dumps(receipt,ensure_ascii=False,indent=2)+'\n')
    print(json.dumps({'output':str(output),'receipt':str(path),'decode':'passed'},ensure_ascii=False))


if __name__=='__main__':
    main()
