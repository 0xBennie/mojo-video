"""Local delivery registry: bind the media, source snapshot and reviews to one revision."""
import datetime, hashlib, importlib.util, json, pathlib, re, shutil, tempfile
import iteration

EDIT=pathlib.Path(__file__).resolve().parents[2]/'video-editing/scripts/video_workflow.py'
FIELDS=('visual','audio','dialogue','user_approval')
STATUSES={'pending','passed','failed','not_applicable','approved','changes_requested','approved_except'}

def digest(file):
    h=hashlib.sha256()
    with open(file,'rb') as f:
        for b in iter(lambda:f.read(1024*1024),b''):h.update(b)
    return h.hexdigest()

def read(file):return json.loads(pathlib.Path(file).read_text())
def atomic(file,obj):
    file=pathlib.Path(file);tmp=file.with_suffix(file.suffix+'.tmp')
    tmp.write_text(json.dumps(obj,ensure_ascii=False,indent=2)+'\n');tmp.replace(file)
def editing():
    spec=importlib.util.spec_from_file_location('video_workflow',EDIT)
    module=importlib.util.module_from_spec(spec);spec.loader.exec_module(module);return module

def reviews(file,media_hash):
    result={k:{'status':'pending','evidence':None} for k in FIELDS}
    if file:
        data=read(file)
        if data.get('media_sha256')!=media_hash:raise ValueError('Review belongs to different media bytes; review this revision')
        for key in FIELDS:
            if key not in data:continue
            item=data[key]
            if item.get('status') not in STATUSES:raise ValueError('Invalid review status: '+key)
            if item['status']!='pending' and not item.get('evidence'):raise ValueError('Review evidence required: '+key)
            if key!='user_approval' and item['status'] in {'approved','approved_except','changes_requested'}:raise ValueError('User approval is separate from technical/editorial review')
            if key=='user_approval' and item['status'] not in {'pending','approved','approved_except','changes_requested'}:raise ValueError('Invalid user approval state')
            result[key]=item
    return result

def review_state(items):
    if any(v['status']=='failed' for v in items.values()) or items['user_approval']['status']=='changes_requested':return 'needs_revision'
    complete=all(items[k]['status'] in {'passed','not_applicable'} for k in ['visual','audio','dialogue'])
    return 'reviewed' if complete else 'preview_pending_review'

def verify_snapshot(folder,manifest):
    for name,expected in manifest['files'].items():
        file=(folder/name).resolve()
        if not file.is_relative_to(folder.resolve()) or not file.is_file() or digest(file)!=expected:
            raise ValueError('Render source snapshot changed or missing: '+name)

def publish(root,render,name=None,review=None,legacy=False):
    root=pathlib.Path(root).resolve();render=pathlib.Path(render)
    if not render.is_absolute():render=root/render
    render=render.resolve();name=name or render.name
    if not re.fullmatch(r'[\w.-]+\.mp4',name):raise ValueError('Delivery name must be a plain .mp4 filename')
    if not render.is_relative_to(root/'edit/renders'):raise ValueError('Delivery requires a render from this project edit/renders')
    media_hash=digest(render);audit=root/'edit/qa'/render.stem
    qa=read(audit/'result.json');source=audit/'project';source_info=audit/'render-source.json'
    review_items=reviews(review,media_hash)
    out=root/'delivery';out.mkdir(exist_ok=True)
    dest=out/name;receipt_file=dest.with_suffix('.receipt.json');bundle=out/(dest.stem+'.project')
    if receipt_file.exists():raise ValueError('Delivery receipt exists; use review command for review updates or a new revision')
    if dest.exists() and digest(dest)!=media_hash:raise ValueError('Delivery filename contains a different version')
    if bundle.exists():raise ValueError('Delivery project snapshot already exists')
    if qa.get('sha256') and qa['sha256']!=media_hash:raise ValueError('Render no longer matches its QA receipt')
    module=editing()
    with tempfile.TemporaryDirectory(prefix='.package-',dir=out) as tmp:
        stage=pathlib.Path(tmp)
        if source_info.exists():
            source_meta=read(source_info);verify_snapshot(source,source_meta)
            shutil.copytree(source,stage/'project')
        elif legacy:
            # Historical sources cannot be retroactively declared captured at render time.
            if read(audit/'edit.json')!=read(root/'edit/edit.json') or read(audit/'render-plan.json')!=read(root/'edit/render-plan.json'):
                raise ValueError('Legacy working edit differs from selected render; restore the exact version first')
            source_meta={'files':module.snapshot(root/'edit',stage/'project'),'provenance':'legacy_reconstructed_at_import'}
        else:raise ValueError('No source snapshot; use --legacy only after checking historical project provenance')
        if not qa.get('sha256'):
            module.qa(render,stage/'qa',read(audit/'render-plan.json'));qa=read(stage/'qa/result.json')
        if qa.get('technical_pass') is not True:raise ValueError('Technical QA failed; delivery not advanced')
        if qa.get('sha256')!=media_hash:raise ValueError('QA is not bound to these media bytes')
        shutil.copy2(render,stage/name)
        captions=stage/'project/captions.srt'
        has_subtitles=captions.exists() and bool(captions.read_text().strip())
        subtitle_dest=dest.with_suffix('.srt')
        if has_subtitles and subtitle_dest.exists() and digest(subtitle_dest)!=digest(captions):raise ValueError('Subtitle destination already differs')
        receipt={'version':2,'created_at':datetime.datetime.now(datetime.timezone.utc).isoformat(),
                 'file':name,'sha256':media_hash,'source_render':str(render.relative_to(root)),
                 'project_snapshot':bundle.name,'source':source_meta,'qa':qa,'reviews':review_items,
                 'status':review_state(review_items),'production_plan':read(root/'production.json')}
        # All validation precedes publication. Existing byte-identical files are adopted, never overwritten.
        if not dest.exists():(stage/name).replace(dest)
        (stage/'project').replace(bundle)
        subtitle=bundle/'captions.srt'
        if has_subtitles:
            if not subtitle_dest.exists():shutil.copy2(subtitle,subtitle_dest)
            receipt['subtitles']=subtitle_dest.name
        atomic(receipt_file,receipt)
    advance(root,receipt_file,receipt)
    return receipt

def advance(root,file,receipt):
    out=root/'delivery'
    latest={'file':receipt['file'],'receipt':file.name,'sha256':receipt['sha256'],
            'project_snapshot':receipt['project_snapshot'],'technical_pass':receipt['qa']['technical_pass'],
            'status':receipt['status'],'reviews':receipt['reviews']}
    atomic(out/'latest.json',latest)
    state_file=root/'state.json';state=read(state_file) if state_file.exists() else {'assets':{}}
    state['delivery']=dict(latest,file='delivery/'+receipt['file']);atomic(state_file,state)
    (out/'LATEST.md').write_text('# 最新视频交付\n\n'+f"视频：{receipt['file']}\n\n工程：{receipt['project_snapshot']}\n\n技术检查：通过\n\n审片状态：{receipt['status']}\n\n"+'\n'.join(f"- {k}: {v['status']}；{v.get('evidence') or '待复核'}" for k,v in receipt['reviews'].items())+'\n')
    iteration.ensure(root,receipt)

def update_review(root,review):
    root=pathlib.Path(root).resolve();latest=read(root/'delivery/latest.json');file=root/'delivery'/latest['receipt'];receipt=read(file)
    if digest(root/'delivery'/receipt['file'])!=receipt['sha256']:raise ValueError('Delivered media changed')
    values=reviews(review,receipt['sha256'])
    supplied=read(review)
    # Updating audio must not erase earlier visual checks for these exact bytes.
    values={key:values[key] if key in supplied else receipt['reviews'][key] for key in FIELDS}
    history=receipt.setdefault('review_history',[]);history.append(receipt['reviews'])
    receipt['reviews']=values;receipt['status']=review_state(values);atomic(file,receipt);advance(root,file,receipt)

def status(root):
    root=pathlib.Path(root);file=root/'delivery/latest.json'
    if not file.exists():return {'registered':False}
    result=read(file);media=root/'delivery'/result['file']
    result['registered']=True;result['media_intact']=media.is_file() and digest(media)==result['sha256']
    receipt=read(root/'delivery'/result['receipt'])
    try:verify_snapshot(root/'delivery'/receipt['project_snapshot'],receipt['source']);result['snapshot_intact']=True
    except ValueError:result['snapshot_intact']=False
    return result
