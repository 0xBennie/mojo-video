#!/usr/bin/env python3
"""Configuration-driven Space assets, source-clock editing, captions, rendering and QA."""
import argparse, array, copy, hashlib, html, json, math, re, shutil, subprocess, sys, urllib.request, wave
from pathlib import Path
SKILL=Path(__file__).resolve().parents[1]

def save(p,obj):
    p=Path(p);p.parent.mkdir(parents=True,exist_ok=True);p.write_text(json.dumps(obj,ensure_ascii=False,indent=2)+'\n')
def read(p):return json.loads(Path(p).read_text())
def sha(p):
    h=hashlib.sha256()
    with Path(p).open('rb') as f:
        for b in iter(lambda:f.read(1024*1024),b''):h.update(b)
    return h.hexdigest()
def canonical(v):return hashlib.sha256(json.dumps(v,sort_keys=True,ensure_ascii=False).encode()).hexdigest()
def resolve(root,p):return (root/Path(p)).resolve()
def run(cmd,log=None):
    if log:
        with Path(log).open('w') as f:subprocess.run(list(map(str,cmd)),check=True,stdout=f,stderr=subprocess.STDOUT)
    else:subprocess.run(list(map(str,cmd)),check=True)
def probe(p):return json.loads(subprocess.check_output(['ffprobe','-v','error','-show_streams','-show_format','-of','json',str(p)]))
def duration(p):return float(probe(p)['format']['duration'])
def stamp(t):
    ms=round(t*1000);return f'{ms//3600000:02}:{ms//60000%60:02}:{ms//1000%60:02},{ms%1000:03}'
def safe(s):return isinstance(s,str) and bool(re.fullmatch(r'[a-z0-9]+(?:-[a-z0-9]+)*',s))
def finite(n):return isinstance(n,(int,float)) and not isinstance(n,bool) and math.isfinite(n)
def require(b,msg):
    if not b:raise ValueError(msg)
def normalized(s):return ' '.join(s.split()).casefold()

def plan(clip):
    speed=clip.get('speed',1.05);lead=clip.get('lead_in',.12);hold=clip.get('outro_hold',.45)
    require(finite(speed) and .5<=speed<=2,'speed must be between 0.5 and 2')
    require(all(finite(n) and 0<=n<=10 for n in [lead,hold]),'lead/hold must be 0..10 seconds')
    edits=[];clock=lead;previous=-1;ids=set()
    for i,e in enumerate(clip['keep']):
        require(safe(e['id']) and e['id'] not in ids,'duplicate/invalid edit id');ids.add(e['id'])
        a,b=e['start'],e['end'];require(all(finite(v) for v in [a,b]) and a>=0 and b-a>=.3,'invalid source interval or segment shorter than 0.3s')
        if e.get('hook'):require(i==0,'only the first edit may be a hook')
        else:require(a>=previous,'non-hook source intervals overlap or are reordered');previous=b
        end=clock+(b-a)/speed;edits.append(dict(e,outStart=round(clock,6),outEnd=round(end,6)));clock=end
    require(bool(edits),'empty keep list')
    caps=[];cids=set();index={e['id']:e for e in edits}
    for c in clip['captions']:
        require(safe(c['id']) and c['id'] not in cids,'duplicate/invalid caption id');cids.add(c['id']);spans=[]
        for r in c['ranges']:
            require(r['edit'] in index,'caption refers to unknown edit');e=index[r['edit']]
            a,b=r['start'],r['end'];require(all(finite(v) for v in [a,b]) and b>a and a>=e['start']-1e-5 and b<=e['end']+1e-5,'caption source range lies outside edit')
            require(c['speaker']==e['speaker'],'caption crosses a speaker boundary')
            spans.append((e['outStart']+(a-e['start'])/speed,e['outStart']+(b-e['start'])/speed))
        require(bool(spans),'caption has no ranges');spans.sort()
        require(all(b[0]-a[1]<=.05 for a,b in zip(spans,spans[1:])),'caption ranges leave an unexplained gap')
        tail=c.get('hold',0);require(finite(tail) and 0<=tail<=1,'caption hold must be 0..1 second')
        start,end=spans[0][0],spans[-1][1]+tail
        require(end<=clock+hold+1e-4,'caption extends beyond audio timeline')
        for e in edits:
            if min(end,e['outEnd'])-max(start,e['outStart'])>.01:require(e['speaker']==c['speaker'],'caption hold crosses speaker handoff')
        texts=c['texts'];require(bool(texts),'caption has no translations')
        for lang,v in texts.items():
            require(safe(lang) and isinstance(v['text'],str) and v['text'].strip(),'empty caption text/invalid language')
            if v.get('keep_together'):require(isinstance(v['keep_together'],list) and all(isinstance(w,str) and w.strip() for w in v['keep_together']),'invalid keep_together words')
            if v.get('lines'):
                require(normalized(' '.join(r['text'] for r in v['lines']))==normalized(v['text']),'display lines differ from translated text')
                require(len(v['lines'])<=5,'more than five bold lines')
                for r in v['lines']:require(isinstance(r['text'],str) and r['text'].strip() and finite(r.get('size',100)) and 40<=r.get('size',100)<=190,'invalid bold line')
        caps.append(dict(c,start=round(start,6),end=round(end,6)))
    caps.sort(key=lambda c:c['start']);require(bool(caps),'no captions')
    require(all(a['end']<=b['start']+1e-4 for a,b in zip(caps,caps[1:])),'overlapping captions')
    return dict(id=clip['id'],speaker_ids=clip['speaker_ids'],variants=clip['variants'],speed=speed,duration=round(clock+hold,6),edits=edits,captions=caps)

def validate(config,check_assets=True):
    root=config.parent;c=read(config);require(c.get('version')==1,'unsupported project version');require(bool(c.get('source',{}).get('id')),'source identity missing')
    require(bool(c.get('speakers')) and bool(c.get('clips')),'speakers/clips missing');ids=set()
    if check_assets:
        src=resolve(root,c['source']['audio']);require(src.is_file(),'source audio missing');dur=duration(src)
        if c['source'].get('sha256'):require(sha(src)==c['source']['sha256'],'source hash does not match recorded identity')
    else:dur=math.inf
    for k,s in c['speakers'].items():
        require(safe(k) and s.get('name') and s.get('role'),'invalid speaker')
        require(s.get('evidence'),'speaker identity evidence missing')
        if check_assets:
            require(resolve(root,s['avatar']).is_file(),'avatar missing: '+k)
            require(s.get('avatar_evidence'),'avatar provenance missing: '+k)
    end=c.get('ending_seconds',3 if c.get('logo') else 0);require(finite(end) and 0<=end<=10,'invalid ending duration')
    require(end==0 or c.get('logo'),'ending requested without a logo')
    if check_assets and c.get('logo'):require(resolve(root,c['logo']).is_file(),'logo missing')
    for clip in c['clips']:
        require(safe(clip['id']) and clip['id'] not in ids,'duplicate/invalid clip id');ids.add(clip['id'])
        require(1<=len(clip['speaker_ids'])<=2 and len(set(clip['speaker_ids']))==len(clip['speaker_ids']),'use one or two unique portrait slots')
        require(all(i in c['speakers'] for i in clip['speaker_ids']),'unknown portrait speaker')
        require(finite(clip.get('loudness',-16)) and -36<=clip.get('loudness',-16)<=-8,'invalid loudness')
        p=plan(clip);seen=set()
        for e in p['edits']:
            require(e['speaker'] in clip['speaker_ids'],'edit speaker not visible');require(e['end']<=dur+.01,'edit exceeds source audio')
        require(bool(clip['variants']),'no output variants')
        for v in clip['variants']:
            key=(v['language'],v['style']);require(safe(v['language']) and v['style'] in ['classic','bold'] and key not in seen,'invalid/duplicate variant');seen.add(key)
            for x in p['captions']:
                require(v['language'] in x['texts'],'missing translation')
                if v['style']=='bold':require(x['texts'][v['language']].get('lines'),'bold variant needs reviewed lines for every caption')
    return c

def audio_filter(p,loudness):
    filters=[]
    for i,e in enumerate(p['edits']):
        n=(e['end']-e['start'])/p['speed']
        filters.append(f"[0:a]atrim=start={e['start']}:end={e['end']},asetpts=PTS-STARTPTS,atempo={p['speed']},apad=whole_dur={n:.9f},atrim=duration={n:.9f},afade=t=in:d=0.006,afade=t=out:st={max(0,n-.008):.9f}:d=0.008[a{i}]")
    filters.append(''.join(f'[a{i}]' for i in range(len(p['edits'])))+f"concat=n={len(p['edits'])}:v=0:a=1,highpass=f=65,loudnorm=I={loudness}:TP=-2:LRA=9,aresample=48000,adelay={round(p['edits'][0]['outStart']*1000)}|{round(p['edits'][0]['outStart']*1000)},apad=whole_dur={p['duration']}[out]")
    return ';\n'.join(filters)

def build(config):
    c=validate(config);root=config.parent;out=root/'build';pub=out/'public';pub.mkdir(parents=True,exist_ok=True);(out/'out').mkdir(exist_ok=True);(out/'checks').mkdir(exist_ok=True)
    bundle=dict(source=c['source'],theme=c.get('theme',{}),logo=None,ending_seconds=c.get('ending_seconds',3 if c.get('logo') else 0),speakers={},clips=[])
    for k,s in c['speakers'].items():
        src=resolve(root,s['avatar']);name='portrait-'+k+src.suffix;shutil.copy2(src,pub/name);bundle['speakers'][k]=dict(s,avatar=name)
    if c.get('logo'):
        src=resolve(root,c['logo']);name='logo'+src.suffix;shutil.copy2(src,pub/name);bundle['logo']=name
    fingerprints={'config':sha(config),'source_audio':sha(resolve(root,c['source']['audio'])),'assets':{}}
    for f in pub.iterdir():
        if f.is_file() and not f.name.endswith('.wav'):fingerprints['assets'][f.name]=sha(f)
    for clip in c['clips']:
        p=plan(clip);p['audio']=clip['id']+'.wav';flt=out/(clip['id']+'-audio-filter.txt');flt.write_text(audio_filter(p,clip.get('loudness',-16)))
        run(['ffmpeg','-v','error','-y','-i',resolve(root,c['source']['audio']),'-filter_complex_script',flt,'-map','[out]','-ac','2','-ar','48000',pub/p['audio']],out/'checks'/(clip['id']+'-audio.log'))
        require(abs(duration(pub/p['audio'])-p['duration'])<.06,'audio duration mismatch')
        levels=[]
        with wave.open(str(pub/p['audio'])) as w:
            require(w.getsampwidth()==2,'expected 16-bit WAV')
            while True:
                samples=array.array('h',w.readframes(1600))
                if not samples:break
                if sys.byteorder!='little':samples.byteswap()
                levels.append(round(min(1,math.sqrt(sum(x*x for x in samples)/len(samples))/32768*6),4))
        p['wave']=levels;bundle['clips'].append(p)
        for v in clip['variants']:
            lang=v['language'];sid=clip['id']+'-'+lang+'-'+v['style']
            (out/'out'/(sid+'.srt')).write_text('\n\n'.join(f'{i+1}\n{stamp(x["start"])} --> {stamp(x["end"])}\n'+ ('\n'.join(r['text'] for r in x['texts'][lang]['lines']) if v['style']=='bold' else x['texts'][lang]['text']) for i,x in enumerate(p['captions'])))
    save(out/'project.json',bundle);fingerprints['project']=sha(out/'project.json');fingerprints['audio']={p.name:sha(p) for p in pub.glob('*.wav')};save(out/'build-receipt.json',fingerprints)
    for f in ['index.tsx','package.json']:shutil.copy2(SKILL/'assets/player'/f,out/f)
    print(json.dumps({'build':str(out),'clips':len(bundle['clips'])}))

def current(config):
    out=config.parent/'build';r=read(out/'build-receipt.json');c=read(config)
    require(sha(config)==r['config'],'config changed: rebuild before rendering/verifying')
    require(sha(resolve(config.parent,c['source']['audio']))==r['source_audio'],'source changed: rebuild')
    for name,h in r['assets'].items():require(sha(out/'public'/name)==h,'built asset changed: rebuild')
    require(r['project']==sha(out/'project.json'),'built timeline changed: rebuild')
    for name,h in r['audio'].items():require(sha(out/'public'/name)==h,'built audio changed: rebuild')
    return out,read(out/'project.json')

def render(config,node_modules=None,browser=None):
    out,d=current(config);modules=Path(node_modules).resolve() if node_modules else out/'node_modules'
    require((modules/'.bin/remotion').is_file(),'Remotion missing: pass --node-modules or install build/package.json dependencies')
    if not (out/'node_modules').exists():(out/'node_modules').symlink_to(modules,target_is_directory=True)
    require((out/'node_modules').resolve()==modules.resolve(),'build/node_modules points to a different runtime')
    require(browser and Path(browser).is_file(),'pass an installed --browser executable; no automatic browser download')
    for clip in d['clips']:
        for v in clip['variants']:
            sid=clip['id']+'-'+v['language']+'-'+v['style'];mp4=out/'out'/(sid+'.mp4')
            run([modules/'.bin/remotion','render',out/'index.tsx',sid,mp4,'--public-dir='+str(out/'public'),'--browser-executable='+browser,'--codec=h264','--crf=20','--concurrency=3','--log=error'],out/'checks'/(sid+'-render.log'))
            print('Rendered '+sid,flush=True)
    save(out/'render-receipt.json',{'config':sha(config),'project':sha(out/'project.json'),'template':sha(out/'index.tsx'),'videos':{p.name:sha(p) for p in (out/'out').glob('*.mp4')}})
    preview(out,d)

def preview(out,d):
    cards=[]
    for c in d['clips']:
        for v in c['variants']:
            sid=c['id']+'-'+v['language']+'-'+v['style'];label=html.escape(sid)
            cards.append(f'<article><h2>{label}</h2><video controls playsinline preload="metadata" src="out/{sid}.mp4"></video><p><a href="out/{sid}.mp4" download>MP4</a> · <a href="out/{sid}.srt" download>SRT</a></p></article>')
    (out/'review.html').write_text('<!doctype html><html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Space clips</title><style>body{background:#191919;color:#f2efe6;font:16px system-ui;max-width:1200px;margin:32px auto;padding:0 20px}video{width:100%}a{color:#ffe69b}article{margin:0 0 48px}</style><h1>Space clips</h1>'+''.join(cards)+'</html>')

def verify(config):
    out,d=current(config);receipt=read(out/'render-receipt.json');require(receipt['config']==sha(config) and receipt['project']==sha(out/'project.json') and receipt['template']==sha(out/'index.tsx'),'stale render receipt')
    results=[]
    for clip in d['clips']:
        hashes=[]
        for v in clip['variants']:
            sid=clip['id']+'-'+v['language']+'-'+v['style'];p=out/'out'/(sid+'.mp4');require(receipt['videos'].get(p.name)==sha(p),'video changed after rendering')
            info=probe(p);stream=next(s for s in info['streams'] if s['codec_type']=='video');expected=(math.ceil(clip['duration']*30)+round(d['ending_seconds']*30))/30
            require((stream['width'],stream['height'])==(1920,1080) and stream['r_frame_rate']=='30/1','unexpected video dimensions/fps');require(abs(float(info['format']['duration'])-expected)<.15,'video duration mismatch')
            run(['ffmpeg','-v','error','-i',p,'-f','null','-'],out/'checks'/(sid+'-decode.log'))
            h=subprocess.check_output(['ffmpeg','-v','error','-i',str(p),'-map','0:a:0','-c:a','pcm_s16le','-f','hash','-hash','sha256','-'],text=True).strip();hashes.append(h)
            cards=[];warnings=[]
            for i,c in enumerate(clip['captions']):
                t=min(c['start']+.7,c['end']-.05);f=out/'checks'/f'{sid}-caption-{i:02}.jpg';run(['ffmpeg','-v','error','-y','-ss',str(t),'-i',p,'-frames:v','1','-q:v','2',f],out/'checks'/'frame.log');cards.append(f.name)
                text=c['texts'][v['language']]['text'];units=len(text) if v['language'].startswith(('zh','ko','ja')) else len(text.split());rate=units/(c['end']-c['start']);limit=10 if v['language'].startswith(('zh','ko','ja')) else 4.5
                if rate>limit:warnings.append({'caption':c['id'],'reading_rate':round(rate,2),'unit':'characters/s' if limit==10 else 'words/s'})
            if d['ending_seconds']:
                f=out/'checks'/(sid+'-logo.jpg');run(['ffmpeg','-v','error','-y','-ss',str(math.ceil(clip['duration']*30)/30+d['ending_seconds']/2),'-i',p,'-frames:v','1',f],out/'checks'/'frame.log');cards.append(f.name)
            results.append({'id':sid,'duration':info['format']['duration'],'decode':'passed','audio_hash':h,'frames':cards,'reading_warnings':warnings})
        require(len(set(hashes))==1,'language/style variants have different audio')
    save(out/'checks/verification.json',{'outputs':results,'visual_review':'pending','auditory_review':'pending','user_acceptance':'pending'})
    gallery=''.join(f'<h2>{html.escape(r["id"])}</h2>'+''.join(f'<figure><img style="width:100%" src="{f}"><figcaption>{f}</figcaption></figure>' for f in r['frames']) for r in results)
    (out/'checks/contact.html').write_text('<!doctype html><meta charset="utf-8"><title>Caption QA</title><style>body{max-width:1000px;margin:auto;font:16px system-ui}</style>'+gallery)
    print(json.dumps({'outputs':len(results),'technical_checks':'passed','visual_review':'pending','auditory_review':'pending'}))

def asset(config,speaker,file,url,evidence,handle):
    c=read(config);require(safe(speaker) and speaker in c['speakers'],'unknown or invalid speaker');root=config.parent;dst=root/'assets'/('portrait-'+speaker+(Path(file).suffix if file else '.jpg'));dst.parent.mkdir(exist_ok=True)
    if file:shutil.copy2(file,dst)
    else:
        require(url.startswith('https://'),'avatar URL must use HTTPS')
        with urllib.request.urlopen(url,timeout=30) as r:dst.write_bytes(r.read(10*1024*1024+1))
        require(dst.stat().st_size<=10*1024*1024,'avatar exceeds 10 MiB')
    # ffprobe checks the downloaded file is an actual decodable visual asset.
    require(any(s['codec_type']=='video' for s in probe(dst)['streams']),'avatar is not an image')
    s=c['speakers'][speaker];s.update(avatar=str(dst.relative_to(root)),avatar_evidence=evidence,avatar_sha256=sha(dst))
    if handle:s['handle']=handle
    s['avatar_url']=url or None;save(config,c);print(str(dst))

def text_export(config,transcript,chapters,out):
    c=read(config);raw=read(transcript);raw=raw.get('segments',raw) if isinstance(raw,dict) else raw
    require(isinstance(raw,list) and all('start' in s and 'end' in s and 'text' in s for s in raw),'expected source-clock transcript segments')
    out.mkdir(parents=True,exist_ok=True);shutil.copy2(transcript,out/'raw-transcript.json')
    (out/'raw-timed.txt').write_text('原始自动转写，未经耳听校对，可能包含误识别。\n\n'+'\n'.join(f'[{stamp(s["start"])} → {stamp(s["end"])}] {s["text"]}' for s in raw))
    if chapters:
        edit=read(chapters);rows=[f'# {edit["title"]}',f'来源：{c["source"].get("url",c["source"]["id"])}','编辑整理稿，非逐字实录。听审状态：'+edit.get('auditory_review','未完成'),''];last=-1;dur=duration(resolve(config.parent,c['source']['audio']))
        for ch in edit['chapters']:
            require(0<=ch['start']<ch['end']<=dur+.01 and ch['start']>=last,'invalid chapter times');last=ch['end'];rows += ['## '+ch['title'],f'时间：{stamp(ch["start"])}–{stamp(ch["end"])}','']
            for p in ch['paragraphs']:
                require(p['speaker'] in c['speakers'] or p['speaker']=='editor','unknown chapter speaker');name=c['speakers'][p['speaker']]['name'] if p['speaker']!='editor' else '整理说明';rows += [name+'：'+p['text'],'']
            if ch.get('notes'):rows += ['整理说明：'+ch['notes'],'']
        if edit.get('uncertain_terms'):rows+=['## 待核对词语']+[f'- {x}' for x in edit['uncertain_terms']]
        (out/'edited-transcript.md').write_text('\n'.join(rows))
    save(out/'text-receipt.json',{'source_id':c['source']['id'],'raw_segments':len(raw),'raw_sha256':sha(transcript),'edited_chapters':len(edit['chapters']) if chapters else 0,'coverage_claim':'Editorial coverage must be reviewed; export alone is not full review.'});print(str(out))

def main():
    ap=argparse.ArgumentParser(description=__doc__);sub=ap.add_subparsers(dest='cmd',required=True)
    for name in ['validate','build','render','verify','all']:
        q=sub.add_parser(name);q.add_argument('project',type=Path)
        if name in ['render','all']:q.add_argument('--node-modules');q.add_argument('--browser')
    q=sub.add_parser('doctor');q.add_argument('--node-modules');q.add_argument('--browser')
    q=sub.add_parser('init');q.add_argument('directory',type=Path)
    q=sub.add_parser('avatar');q.add_argument('project',type=Path);q.add_argument('--speaker',required=True);g=q.add_mutually_exclusive_group(required=True);g.add_argument('--file');g.add_argument('--url');q.add_argument('--evidence',required=True);q.add_argument('--handle')
    q=sub.add_parser('text');q.add_argument('project',type=Path);q.add_argument('--transcript',type=Path,required=True);q.add_argument('--chapters',type=Path);q.add_argument('--out',type=Path,required=True)
    a=ap.parse_args()
    if a.cmd=='doctor':
        print(json.dumps({'executables':{b:shutil.which(b) for b in ['python3','node','ffmpeg','ffprobe','whisper-cli','yt-dlp']},'remotion':str(Path(a.node_modules).resolve()/'.bin/remotion') if a.node_modules and (Path(a.node_modules)/'.bin/remotion').is_file() else None,'browser':a.browser if a.browser and Path(a.browser).is_file() else None,'note':'Missing discovery is not missing everywhere; pass explicit runtime paths. Models and network access are checked when used.'},indent=2));return
    if a.cmd=='init':
        a.directory.mkdir(parents=True,exist_ok=True);p=a.directory/'project.json';require(not p.exists(),'project already exists');shutil.copy2(SKILL/'assets/project.example.json',p);print(str(p));return
    p=a.project.resolve()
    if a.cmd=='validate':validate(p);print('Project valid')
    elif a.cmd=='build':build(p)
    elif a.cmd=='render':render(p,a.node_modules,a.browser)
    elif a.cmd=='verify':verify(p)
    elif a.cmd=='all':build(p);render(p,a.node_modules,a.browser);verify(p)
    elif a.cmd=='avatar':asset(p,a.speaker,a.file,a.url,a.evidence,a.handle)
    elif a.cmd=='text':text_export(p,a.transcript,a.chapters,a.out)
if __name__=='__main__':
    try:main()
    except (ValueError,KeyError,FileNotFoundError,subprocess.CalledProcessError) as e:print('ERROR: '+str(e),file=sys.stderr);sys.exit(1)
