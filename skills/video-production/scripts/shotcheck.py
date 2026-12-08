"""Optional, evidence-bound shot planning and editorial selection checks.

No network, generation, perceptual scoring, or automatic approval.
"""
import hashlib
import json
import math
import pathlib
import re

MEDIA = {'image', 'video', 'audio', 'image-references', 'video-references',
         'audio-references', 'start-image', 'end-image'}

def digest(path):
    h = hashlib.sha256()
    with open(path, 'rb') as f:
        for block in iter(lambda: f.read(1024*1024), b''):
            h.update(block)
    return h.hexdigest()

def path(root, value, plan):
    if value.startswith('asset:'):
        value = 'assets/' + plan['assets'][value[6:]]['output']
    p = pathlib.Path(value).expanduser()
    return (root/p).resolve() if not p.is_absolute() else p.resolve()

def load(root, plan):
    if not plan.get('shot_review'):
        return None
    source = path(root, plan['shot_review'], plan)
    data = json.loads(source.read_text())
    if data.get('version') != 1 or not isinstance(data.get('shots'), list):
        raise ValueError('shot_review must have version 1 and a shots list')
    return data

def check_plan(root, plan, only_asset=None, params=None):
    root = pathlib.Path(root).resolve()
    data = load(root, plan)
    if data is None:
        return {'configured': False, 'warnings': []}
    ids, assets, warnings = set(), set(), []
    for shot in data['shots']:
        sid, asset = shot.get('id'), shot.get('asset')
        if not isinstance(sid, str) or not sid or sid in ids:
            raise ValueError('Missing or duplicate shot id')
        if asset not in plan['assets'] or asset in assets:
            raise ValueError(f'{sid}: unknown or duplicate shot asset')
        ids.add(sid); assets.add(asset)
        if only_asset and asset != only_asset:
            continue
        for field in ('purpose', 'change', 'action', 'camera', 'reject_if'):
            if not isinstance(shot.get(field), str) or not shot[field].strip():
                raise ValueError(f'{sid}: missing {field}')
        if not isinstance(shot.get('dialogue'), list) or any(not isinstance(x, str) for x in shot['dialogue']):
            raise ValueError(f'{sid}: dialogue must be a list; use [] for no speech')
        declared = set()
        for ref in shot.get('references', []):
            p = path(root, ref['file'], plan)
            if not ref.get('role') or not p.is_file():
                raise ValueError(f'{sid}: missing reference file or role')
            if ref.get('sha256') != digest(p):
                raise ValueError(f'{sid}: reference changed; review and record its new hash')
            declared.add(p)
        actual = set()
        values = params if params is not None and asset == only_asset else plan['assets'][asset].get('params', {})
        for key, value in values.items():
            if key.replace('_', '-') not in MEDIA:
                continue
            for item in value if isinstance(value, list) else [value]:
                if not isinstance(item, str):
                    raise ValueError(f'{sid}: reference must be a file or provider UUID')
                if re.fullmatch(r'[a-fA-F0-9]{8}(?:-[a-fA-F0-9]{4}){3}-[a-fA-F0-9]{12}', item):
                    warnings.append(f'{sid}: remote reference {key} requires provider-receipt review')
                else:
                    actual.add(path(root, item, plan))
        if declared != actual:
            raise ValueError(f'{sid}: planned reference files do not match generation inputs')
    if only_asset and only_asset not in assets:
        raise ValueError(f'{only_asset}: no shot card in configured shot_review')
    return {'configured': True, 'shots': len(data['shots']), 'warnings': warnings}

def check_edit(root, plan, timeline, state):
    root = pathlib.Path(root).resolve()
    data = load(root, plan)
    if data is None:
        return {'configured': False, 'warnings': []}
    result = {'configured': True, 'shots': len(data['shots']), 'warnings': []}
    selected = []
    fps = timeline.get('fps', 30)
    tolerance = 1 / fps + .00001
    for shot in data['shots']:
        asset = shot['asset']
        source = path(root, 'asset:'+asset, plan)
        used = [c for c in timeline.get('clips', [])
                if path(root, c['file'], plan) == source]
        if not used:
            continue
        # Unused alternatives need not have reference media or complete cards yet.
        checked = check_plan(root, plan, only_asset=asset)
        result['warnings'].extend(checked['warnings'])
        review = shot.get('review', {})
        if review.get('status') != 'selected' or not review.get('evidence'):
            raise ValueError(f'{asset}: used shot has not been selected with evidence')
        if not source.is_file() or review.get('media_sha256') != digest(source):
            raise ValueError(f'{asset}: selected media hash changed or is missing')
        if state.get('assets', {}).get(asset, {}).get('sha256') != review['media_sha256']:
            raise ValueError(f'{asset}: selected media does not match production receipt')
        checks = review.get('checks', {})
        for criterion in ('identity', 'performance', 'continuity'):
            if checks.get(criterion) not in ('passed', 'not_applicable'):
                raise ValueError(f'{asset}: unresolved {criterion} check')
        for criterion in ('dialogue', 'audio'):
            if checks.get(criterion) == 'failed':
                raise ValueError(f'{asset}: failed {criterion} check; repair or replace the shot')
            if checks.get(criterion) not in ('passed', 'not_applicable'):
                result['warnings'].append(f'{asset}: {criterion} remains pending; preview only')
        ranges = review.get('usable_ranges', [])
        if not ranges or any(not isinstance(r, list) or len(r) != 2 or
            any(isinstance(n, bool) or not isinstance(n, (float, int)) or not math.isfinite(n) for n in r)
            or r[0] < 0 or r[1] <= r[0] for r in ranges):
            raise ValueError(f'{asset}: invalid or missing usable source ranges')
        for clip in used:
            speed = clip.get('speed', 1)
            begin = clip.get('in', 0) + clip.get('freeze', 0)*speed
            end = begin + (1/fps if 'freeze' in clip else clip['duration']*speed)
            if not any(begin >= a-tolerance and end <= b+tolerance for a,b in ranges):
                raise ValueError(f'{asset}: edit uses source outside the selected range ({begin:.3f}–{end:.3f})')
        selected.append(asset)
    result['selected_used_assets'] = selected
    return result
