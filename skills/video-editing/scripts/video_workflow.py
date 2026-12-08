#!/usr/bin/env python3
"""Local, frame-based video workflow. Python stdlib; Remotion + FFmpeg runtime."""
import argparse, hashlib, json, math, os, pathlib, re, shutil, subprocess, sys

SKILL = pathlib.Path(__file__).resolve().parents[1]
RUNTIME = pathlib.Path(os.environ.get('AGENT_VIDEO_RUNTIME', str(pathlib.Path.home()/'.local/share/agent-video/runtime')))

def run(args, log=None, cwd=None):
    p = subprocess.run([str(x) for x in args], cwd=cwd, text=True, stdout=subprocess.PIPE, stderr=subprocess.PIPE)
    if log: pathlib.Path(log).write_text(p.stdout+'\n'+p.stderr)
    if p.returncode: raise RuntimeError(f'{args[0]} failed ({p.returncode}): '+(p.stderr or p.stdout)[-2500:])
    return p.stdout

def dump(path, value): pathlib.Path(path).write_text(json.dumps(value,ensure_ascii=False,indent=2)+'\n')
def probe(path): return json.loads(run(['ffprobe','-v','error','-show_format','-show_streams','-of','json',path]))
def duration(meta): return float(meta['format']['duration'])
def number(v): return isinstance(v,(int,float)) and not isinstance(v,bool) and math.isfinite(v)

def doctor():
    result={'ffmpeg':shutil.which('ffmpeg'),'ffprobe':shutil.which('ffprobe'),'node':shutil.which('node'),'runtime':str(RUNTIME)}
    for name in ['remotion','@remotion/cli','react','react-dom']:
        p=RUNTIME/'node_modules'/name/'package.json'
        result[name]=json.loads(p.read_text())['version'] if p.exists() else None
    result['ready']=all(result.values())
    print(json.dumps(result,indent=2));return result['ready']

def init(folder, source, hold=3):
    folder=pathlib.Path(folder).resolve();source=pathlib.Path(source).resolve()
    meta=probe(source);video=next(s for s in meta['streams'] if s['codec_type']=='video')
    folder.mkdir(parents=True,exist_ok=True)
    if (folder/'edit.json').exists(): raise ValueError('edit.json already exists; use a new project folder')
    for name in ['public','renders','qa']: (folder/name).mkdir(exist_ok=True)
    shutil.copy2(SKILL/'assets/index.tsx',folder/'index.tsx')
    dump(folder/'package.json',{'name':'agent-video-project','private':True,'dependencies':{'@remotion/cli':'4.0.460','remotion':'4.0.460','react':'19.2.3','react-dom':'19.2.3'}})
    shutil.copy2(RUNTIME/'package-lock.json',folder/'package-lock.json')
    (folder/'node_modules').symlink_to(RUNTIME/'node_modules',target_is_directory=True)
    still=source.suffix.lower() in {'.jpg','.jpeg','.png','.webp','.bmp'}
    fps=30;d=hold if still else math.floor(duration(meta)*fps)/fps
    if not number(d) or d<=0:raise ValueError('Invalid initial duration')
    clip={'file':str(source),'at':0,'in':0,'duration':d,'volume':0 if still else 1}
    if still:clip['kind']='image'
    dump(folder/'edit.json',{'version':1,'width':video['width']//2*2,'height':video['height']//2*2,'fps':fps,'clips':[clip],'text':[],'audio':[]})
    (folder/'BRIEF.md').write_text('# 剪辑说明\n\n目标 / 受众 / 时长 / 比例 / 风格 / 必须保留的内容。\n\n修改 edit.json 后运行 render；原始素材不覆盖。\n')
    print(folder/'edit.json')

def prepare(folder):
    folder=pathlib.Path(folder).resolve();p=json.loads((folder/'edit.json').read_text())
    if p.get('version')!=1: raise ValueError('Supported edit version: 1')
    for k in ['fps','width','height']:
        if not number(p[k]) or p[k]<=0: raise ValueError(f'Invalid {k}')
    if any(int(p[k])!=p[k] or p[k]%2 for k in ['width','height']): raise ValueError('width and height must be even integers')
    fps=p['fps'];q={k:p[k] for k in ['fps','width','height']};q.update(clips=[],audio=[],text=[],audio_required=False)
    cache={};media={};end=0
    for group in ['clips','audio','text']:
        for item in p.get(group,[]):
            c=dict(item)
            for k in ['at','duration']:
                if not number(c.get(k)) or c[k]<(0 if k=='at' else 1/fps):raise ValueError(f'Invalid {group}.{k}')
            at=round(c['at']*fps);n=round(c['duration']*fps)
            c.update(at=at,frames=n);end=max(end,at+n)
            for k in ['gain','volume','zoom','speed']:
                if k in c and (not number(c[k]) or c[k]<0 or (k in ['zoom','speed'] and c[k]==0)):raise ValueError(f'Invalid {k}')
            for k in ['zoomKeys','gainKeys']:
                if k in c:
                    keys=c[k]
                    if not keys or any(len(x)!=2 or not all(number(v) for v in x) or x[0]<0 or x[1]<0 for x in keys) or any(keys[i][0]>=keys[i+1][0] for i in range(len(keys)-1)):raise ValueError(f'Invalid {k}')
                    c[k]=[[round(x*fps),y] for x,y in keys]
                    if any(c[k][i][0]>=c[k][i+1][0] for i in range(len(c[k])-1)):raise ValueError(f'{k} points collapse to one frame')
            if group!='text':
                src=pathlib.Path(c['file']).expanduser()
                if not src.is_absolute():src=folder/src
                src=src.resolve()
                if not src.is_file():raise ValueError(f'Missing media: {src}')
                c['in']=c.get('in',0)
                if not number(c['in']) or c['in']<0:raise ValueError('Invalid source in')
                if 'freeze' in c and (not number(c['freeze']) or c['freeze']<0):raise ValueError('Invalid freeze time')
                if c.get('kind')!='image':
                    if str(src) not in cache:cache[str(src)]=probe(src)
                    m=cache[str(src)];required='audio' if group=='audio' else 'video'
                    if not any(s['codec_type']==required for s in m['streams']):raise ValueError(f'Missing {required} stream: {src}')
                    if group=='audio':
                        q['audio_required'] |= audible_track(c)
                    elif 'freeze' not in c and c.get('volume',1)>0:
                        q['audio_required'] |= any(s['codec_type']=='audio' for s in m['streams'])
                    used=c['in']+(c['freeze']+1/fps if 'freeze' in c else n/fps)*c.get('speed',1)
                    if used>duration(m)+1/fps:raise ValueError(f'Source too short: {src.name}: {used} > {duration(m)}')
                name=hashlib.sha256(str(src).encode()).hexdigest()[:12]+src.suffix.lower()
                dest=folder/'public'/name
                # Snapshot assets once: portable project, never modify the originals.
                if not dest.exists() or dest.stat().st_size!=src.stat().st_size or dest.stat().st_mtime_ns!=src.stat().st_mtime_ns:shutil.copy2(src,dest)
                media[name]={'source':str(src),'bytes':src.stat().st_size,'mtime_ns':src.stat().st_mtime_ns}
                c['src']=name;c['trim']=round(c['in']*fps)
                if 'freeze' in c:c['freeze']=round(c['freeze']*fps)
            elif not isinstance(c.get('text'),str) or not c['text'].strip():raise ValueError('Text must be nonempty')
            q[group].append(c)
    if not q['clips']:raise ValueError('At least one clip required')
    # Picture coverage is explicit; accidental black gaps are rejected.
    cursor=0
    for c in sorted(q['clips'],key=lambda c:c['at']):
        if c['at']>cursor:raise ValueError(f'Uncovered video gap at frame {cursor}')
        cursor=max(cursor,c['at']+c['frames'])
    if cursor<end:raise ValueError('Audio/text extends beyond picture')
    q['frames']=end;dump(folder/'render-plan.json',q);dump(folder/'qa/media.json',media)
    dump(folder/'editorial-audit.json',editorial_audit(p))
    # Separate editable subtitles. Animated title layout lives in edit.json.
    def stamp(f):
        ms=round(f/fps*1000);return f'{ms//3600000:02}:{ms//60000%60:02}:{ms//1000%60:02},{ms%1000:03}'
    (folder/'captions.srt').write_text('\n\n'.join(f'{i+1}\n{stamp(t["at"])} --> {stamp(t["at"]+t["frames"])}\n{t["text"]}' for i,t in enumerate(q['text']))+'\n')
    return folder,q

def editorial_audit(plan):
    """Locate review candidates; thresholds never grade a joke or recut footage."""
    warnings=[]
    def add(code,group,index,item,reason):
        warnings.append({'code':code,'track':group,'index':index,'at':item['at'],
                         'end':round(item['at']+item['duration'],4),'reason':reason,
                         'editorial_note':item.get('editorial_note'),
                         'status':'intent_recorded_needs_review' if item.get('editorial_note') else 'needs_review'})
    for i,item in enumerate(plan.get('clips',[])):
        if item['duration']<0.35:add('short_picture','clips',i,item,'Very short picture; check whether the action or UI can be understood')
        if item.get('speed',1)!=1 and item.get('volume',1)>0 and 'freeze' not in item:
            add('retimed_source_audio','clips',i,item,'Audible source is retimed; listen for changed speech and cut words')
        if 'freeze' in item:add('frozen_source_audio','clips',i,item,'Freeze mutes source audio; verify intentional silence or replacement sound')
    for i,item in enumerate(plan.get('text',[])):
        text=item['text'];count=len(re.sub(r'\s','',text))
        threshold=12 if re.search(r'[\u3400-\u9fff]',text) else 22
        if count/item['duration']>threshold:
            add('fast_text','text',i,item,f'{count/item["duration"]:.1f} nonspace characters/sec; verify readability at delivery size')
        if text.count('\n')>=2:add('multiline_text','text',i,item,'Three or more lines; inspect phone framing and face/UI obstruction')
    end=max((c['at']+c['duration'] for c in plan.get('clips',[])),default=0)
    return {'version':1,'scope':'timeline_advisory_only','duration':end,'warning_count':len(warnings),
            'warnings':warnings,'unverified':['continuous_visual_review','direct_listening','brand_facts','user_acceptance']}

def audible_track(item):
    # Remotion's gain envelope replaces the base gain, rather than multiplying it.
    keys=item.get('gainKeys')
    return any(gain>0 for _,gain in keys) if keys else item.get('gain',1)>0

def qa(file,folder,expected=None):
    file=pathlib.Path(file).resolve();folder=pathlib.Path(folder);folder.mkdir(parents=True,exist_ok=True)
    m=probe(file);v=next(s for s in m['streams'] if s['codec_type']=='video')
    run(['ffmpeg','-v','error','-i',file,'-f','null','-'],folder/'decode.log')
    d=duration(m);step=max(d/9,0.04)
    run(['ffmpeg','-v','error','-i',file,'-vf',f'fps=1/{step},scale=480:-2,tile=3x3','-frames:v','1','-y',folder/'contact.jpg'])
    has_audio=any(s['codec_type']=='audio' for s in m['streams'])
    if has_audio:run(['ffmpeg','-hide_banner','-i',file,'-vn','-af','ebur128=peak=true','-f','null','-'],folder/'loudness.log')
    checks={'decode':True,'has_audio':has_audio}
    if expected:
        checks.update(resolution=v['width']==expected['width'] and v['height']==expected['height'],frames=int(v.get('nb_frames',-1))==expected['frames'],duration=abs(d-expected['frames']/expected['fps'])<0.12)
        # New compiled plans include original clip audio; legacy plans can still
        # declare a soundtrack. A deliberately silent timeline remains valid.
        required=expected.get('audio_required',False) or any(audible_track(a) for a in expected.get('audio',[]))
        checks['audio_requirement']=not required or has_audio
    result={'file':str(file),'sha256':digest(file),'duration':d,'width':v['width'],'height':v['height'],'frames':v.get('nb_frames'),'checks':checks,'technical_pass':all(x for k,x in checks.items() if k!='has_audio'),'visual_review':'pending','audio_listening':'pending'}
    dump(folder/'probe.json',m);dump(folder/'result.json',result);print(json.dumps(result,ensure_ascii=False,indent=2))
    if not result['technical_pass']:raise RuntimeError('QA failed')

def digest(path):
    h=hashlib.sha256()
    with open(path,'rb') as f:
        for part in iter(lambda:f.read(1024*1024),b''):h.update(part)
    return h.hexdigest()

def snapshot(folder,target):
    """Freeze code, timeline and static media, including custom graphics."""
    folder=pathlib.Path(folder);target=pathlib.Path(target);target.mkdir(parents=True)
    allowed={'.json','.tsx','.ts','.jsx','.js','.css','.srt','.md','.svg','.png','.jpg','.jpeg','.webp','.wav','.mp3','.mp4','.mov','.ttf','.woff','.woff2'}
    excluded={'node_modules','public','renders','qa','.git','.cache','dist','build'}
    for base,dirs,files in os.walk(folder):
        dirs[:]=[d for d in dirs if d not in excluded and not d.startswith('.')]
        for name in files:
            src=pathlib.Path(base)/name
            if src.suffix.lower() in allowed and not name.startswith('.'):
                dest=target/src.relative_to(folder);dest.parent.mkdir(parents=True,exist_ok=True);shutil.copy2(src,dest)
    shutil.copytree(folder/'public',target/'public')
    # The snapshot can render after moving: timeline inputs refer to its own public files.
    edit=json.loads((target/'edit.json').read_text());compiled=json.loads((target/'render-plan.json').read_text())
    for group in ['clips','audio']:
        for item,rendered in zip(edit.get(group,[]),compiled[group]):item['file']='public/'+rendered['src']
    dump(target/'edit.json',edit)
    return {str(f.relative_to(target)):digest(f) for f in target.rglob('*') if f.is_file()}

def render(folder,name,preview=False):
    folder,q=prepare(folder)
    cli=RUNTIME/'node_modules/.bin/remotion'
    if preview:
        subprocess.run([str(cli),'studio','index.tsx'],cwd=folder,check=True);return
    if not re.fullmatch(r'[\w.-]+\.mp4',name):raise ValueError('Output must be a filename ending .mp4')
    output=folder/'renders'/name
    if output.exists():raise ValueError('Output exists; choose a new version name')
    audit=folder/'qa'/pathlib.Path(name).stem
    if audit.exists():raise ValueError('Render revision exists; choose a new version name')
    frozen=audit/'project';hashes=snapshot(folder,frozen)
    dump(audit/'render-source.json',{'files':hashes,'provenance':'captured_before_render'})
    raw=folder/'renders'/('raw-'+name)
    (frozen/'node_modules').symlink_to(RUNTIME/'node_modules',target_is_directory=True)
    try:run([cli,'render','index.tsx','Edit',raw,'--codec=h264','--crf=18','--concurrency=2','--log=error'],audit/'render.log',frozen)
    finally:(frozen/'node_modules').unlink()
    meta=probe(raw)
    if any(s['codec_type']=='audio' for s in meta['streams']):
        run(['ffmpeg','-v','error','-i',raw,'-c:v','copy','-af','alimiter=limit=0.89:level=false','-c:a','aac','-b:a','192k','-movflags','+faststart',output],folder/'qa/mix.log')
    else:shutil.copy2(raw,output)
    qa(output,audit,q);dump(audit/'render-plan.json',q)
    # Use the captured timeline, even if the working editor changed while rendering.
    dump(audit/'edit.json',json.loads((frozen/'edit.json').read_text()))

def main():
    p=argparse.ArgumentParser(description=__doc__);s=p.add_subparsers(dest='cmd',required=True)
    s.add_parser('doctor')
    a=s.add_parser('init');a.add_argument('folder');a.add_argument('--source',required=True);a.add_argument('--hold',type=float,default=3)
    a=s.add_parser('inspect');a.add_argument('source');a.add_argument('--out',required=True)
    for op in ['validate','render','preview','audit']:
        a=s.add_parser(op);a.add_argument('folder')
        if op=='render':a.add_argument('--name',default='v1.mp4')
    a=s.add_parser('qa');a.add_argument('file');a.add_argument('--out',required=True)
    a=p.parse_args()
    if a.cmd=='doctor':sys.exit(0 if doctor() else 1)
    elif a.cmd=='init':init(a.folder,a.source,a.hold)
    elif a.cmd=='inspect':qa(a.source,a.out)
    elif a.cmd=='validate':f,q=prepare(a.folder);print(f'Valid: {q["frames"]} frames at {q["fps"]} fps')
    elif a.cmd=='audit':
        # Read-only: inspect the existing timeline without changing assets or render state.
        print(json.dumps(editorial_audit(json.loads((pathlib.Path(a.folder)/'edit.json').read_text())),ensure_ascii=False,indent=2))
    elif a.cmd=='qa':qa(a.file,a.out)
    else:render(a.folder,getattr(a,'name','v1.mp4'),a.cmd=='preview')

if __name__=='__main__':
    try:main()
    except (ValueError,RuntimeError,KeyError,FileNotFoundError,StopIteration) as e:sys.exit(f'Error: {e}')
