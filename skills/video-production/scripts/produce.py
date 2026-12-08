#!/usr/bin/env python3
"""Higgsfield generation -> verified assets -> editable timeline -> delivery.

Agent owns creative decisions. This runner owns provenance and safe resumption.
"""
import argparse, datetime, fcntl, hashlib, json, os, pathlib, re, shutil, subprocess, sys
from contextlib import contextmanager
import delivery
import shotcheck
import providers
import iteration

EDIT = pathlib.Path(__file__).resolve().parents[2]/'video-editing/scripts/video_workflow.py'
GRADE = pathlib.Path(__file__).resolve().parents[2]/'video-color-grading/scripts/grade.py'
TERMINAL_BAD={'failed','cancelled','canceled','rejected','error'}
MEDIA_FLAGS={'image','video','audio','image-references','video-references','audio-references','start-image','end-image'}
CONTENT_TYPES=('presenter','promotional','product-demo','story','explainer','interview','music-led','edit-only','custom')

@contextmanager
def project_lock(root):
    """Keep a stable inode; the OS releases ownership even after SIGKILL."""
    path=pathlib.Path(root)/'.production.lock'
    with path.open('a+') as lock:
        try:
            fcntl.flock(lock.fileno(),fcntl.LOCK_EX|fcntl.LOCK_NB)
        except BlockingIOError:
            raise ValueError('Production is already running for this project') from None
        try:
            lock.seek(0);previous=lock.read().strip()
            # Old versions used a plain PID without an OS lock. Do not take
            # over from a live legacy process during an in-place upgrade.
            if previous.isdecimal():
                pid=int(previous)
                if pid<=0:raise ValueError('Invalid legacy lock owner; inspect before recovery')
                try:os.kill(pid,0)
                except ProcessLookupError:pass
                except PermissionError:raise ValueError('Legacy production owner may still be running') from None
                else:raise ValueError('Legacy production process is still running')
            # Modern metadata is advisory: a crash may interrupt its write.
            # Successfully acquiring flock is the ownership check, not JSON.
            lock.seek(0);lock.truncate()
            lock.write(json.dumps({'version':2,'pid':os.getpid()}));lock.flush()
            yield
        finally:
            # Do not unlink: other processes may already have this inode open.
            fcntl.flock(lock.fileno(),fcntl.LOCK_UN)

def object_hash(obj):return hashlib.sha256(json.dumps(obj,sort_keys=True,ensure_ascii=False).encode()).hexdigest()

def absolute_media(plan,base):
    plan=json.loads(json.dumps(plan))
    for group in ['clips','audio']:
        for item in plan.get(group,[]):
            value=item.get('file')
            if value and not value.startswith('asset:'):
                p=pathlib.Path(value).expanduser();item['file']=str((base/p).resolve() if not p.is_absolute() else p.resolve())
    return plan

def parameter_args(root,name,params):
    argv=[]
    for k,v in params.items():
        if not re.fullmatch(r'[a-zA-Z][a-zA-Z0-9_-]*',k) or k in ['wait','json','wait-timeout']:raise ValueError('Invalid/reserved generation parameter')
        if k.replace('_','-') in MEDIA_FLAGS:
            for value in v if isinstance(v,list) else [v]:
                value=str(value)
                if not re.fullmatch(r'[0-9a-fA-F]{8}(?:-[0-9a-fA-F]{4}){3}-[0-9a-fA-F]{12}',value):
                    path=pathlib.Path(value).expanduser()
                    if not path.is_absolute():path=root/path
                    if not path.is_file():raise ValueError('Missing reference media: '+str(path))
                    value=str(path.resolve())
                argv.extend(['--'+k.replace('_','-'),value])
            continue
        if isinstance(v,(list,dict)):
            fp=root/'receipts'/f'{name}-{k}.json';atomic(fp,v);v='@'+str(fp)
        elif isinstance(v,bool):v=str(v).lower()
        argv.extend(['--'+k,str(v)])
    return argv

def atomic(path,data):
    path=pathlib.Path(path);tmp=path.with_suffix(path.suffix+'.tmp')
    tmp.write_text(json.dumps(data,ensure_ascii=False,indent=2)+'\n');tmp.replace(path)
def digest(path):
    h=hashlib.sha256()
    with open(path,'rb') as f:
        for b in iter(lambda:f.read(1024*1024),b''):h.update(b)
    return h.hexdigest()
def stamp():return datetime.datetime.now(datetime.timezone.utc).isoformat()
def job_object(data):
    if isinstance(data,list):
        if len(data)!=1:raise ValueError('Expected exactly one generated asset; split batch into named assets')
        data=data[0]
    if not isinstance(data,dict) or not data.get('id'):raise ValueError('No unambiguous job receipt')
    return data

class Production:
    def __init__(self,root):
        self.root=pathlib.Path(root).resolve();self.plan=json.loads((self.root/'production.json').read_text())
        if self.plan.get('version')!=1:raise ValueError('Unsupported production version')
        self.statefile=self.root/'state.json';self.state=json.loads(self.statefile.read_text()) if self.statefile.exists() else {'assets':{}}
        self.env=os.environ.copy()
        if self.plan.get('network')=='direct':
            for k in ['HTTP_PROXY','HTTPS_PROXY','ALL_PROXY','http_proxy','https_proxy','all_proxy']:self.env[k]=''
        for d in ['assets','receipts','delivery']:(self.root/d).mkdir(exist_ok=True)
        self.active=set()
    def save(self):self.state['updated_at']=stamp();atomic(self.statefile,self.state)
    def cmd(self,args,log=None):
        # Persist stdout as it arrives: a crash must not erase a returned receipt.
        if log:
            with open(str(log)+'.stdout','w') as out,open(str(log)+'.stderr','w') as err:
                p=subprocess.run([str(x) for x in args],env=self.env,stdout=out,stderr=err)
            stdout=pathlib.Path(str(log)+'.stdout').read_text();stderr=pathlib.Path(str(log)+'.stderr').read_text()
        else:
            p=subprocess.run([str(x) for x in args],env=self.env,text=True,capture_output=True);stdout=p.stdout;stderr=p.stderr
        if p.returncode:raise RuntimeError(f'{args[0]} failed; '+stderr[-1400:])
        return stdout
    def path(self,value):
        if value.startswith('asset:'):return self.asset(value[6:])
        p=pathlib.Path(value).expanduser()
        return p.resolve() if p.is_absolute() else (self.root/p).resolve()
    def material(self,value):
        if isinstance(value,str) and value.startswith('asset:'):return str(self.path(value))
        if isinstance(value,list):return [self.material(v) for v in value]
        return value
    def request_hash(self,spec):
        content=dict(spec)
        if spec.get('prompt_file'):content['prompt_sha256']=digest(self.path(spec['prompt_file']))
        return hashlib.sha256(json.dumps(content,sort_keys=True,ensure_ascii=False).encode()).hexdigest()
    def quote_fingerprint(self,spec):
        """Bind a quote to actual reference bytes without submitting dependencies."""
        refs={}
        for key,value in spec.get('params',{}).items():
            if key.replace('_','-') not in MEDIA_FLAGS:continue
            for item in value if isinstance(value,list) else [value]:
                if re.fullmatch(r'[0-9a-fA-F]{8}(?:-[0-9a-fA-F]{4}){3}-[0-9a-fA-F]{12}',str(item)):
                    refs[str(item)]='remote-reference';continue
                if str(item).startswith('asset:'):
                    record=self.state['assets'].get(item[6:],{})
                    file=self.root/record.get('file','__missing__')
                    if record.get('status')!='ready' or not file.is_file() or digest(file)!=record.get('sha256'):
                        raise ValueError('Quote needs a verified reference; no generation started: '+item)
                else:
                    file=pathlib.Path(item).expanduser()
                    if not file.is_absolute():file=self.root/file
                refs[str(item)]=digest(file)
        return object_hash({'request_hash':self.request_hash(spec),'references':refs})
    def check_quote(self,name):
        spec=self.plan['assets'][name]
        providers.require(spec)
        file=self.root/'receipts'/f'{name}-quote.json'
        if not file.is_file():raise ValueError(f'{name}: run quote and review batch cost before a new paid submission')
        quote=json.loads(file.read_text())
        if quote.get('input_fingerprint')!=self.quote_fingerprint(spec):
            raise ValueError(f'{name}: quote missing or stale for these inputs; quote again before submitting')
    def quote(self,only=None):
        """Quote planned paid assets; never resolve a dependency by generating it."""
        def ready(value):
            if isinstance(value,list):return [ready(v) for v in value]
            if isinstance(value,dict):return {k:ready(v) for k,v in value.items()}
            if isinstance(value,str) and value.startswith('asset:'):
                name=value[6:];record=self.state.get('assets',{}).get(name,{})
                file=self.root/record.get('file','__missing__')
                if record.get('status')!='ready' or not file.is_file() or digest(file)!=record.get('sha256'):
                    raise ValueError(f'{name}: quote needs an existing verified reference; no generation started')
                return str(file)
            return value
        result={'quotes':{},'skipped':{}}
        for name in [only] if only else self.plan['assets']:
            spec=self.plan['assets'][name];record=self.state.get('assets',{}).get(name,{})
            if spec['kind'] not in ('model','workflow'):
                result['skipped'][name]='local asset';continue
            if record.get('status','planned')!='planned' or record.get('job_id') or spec.get('job_id'):
                result['skipped'][name]='already generated or submitted; inspect original receipt';continue
            providers.require(spec)
            params=ready(spec.get('params',{}))
            if spec.get('prompt_file'):params['prompt']=self.path(spec['prompt_file']).read_text()
            target=spec.get('model') or spec['workflow']
            argv=['higgsfield','generate','cost']+(['workflow'] if spec['kind']=='workflow' else [])+[target]
            argv+=parameter_args(self.root,name,params)+['--json']
            provider=json.loads(self.cmd(argv,self.root/'receipts'/f'{name}-quote'))
            item={'request_hash':self.request_hash(spec),'input_fingerprint':self.quote_fingerprint(spec),
                  'quoted_at':stamp(),'provider':providers.require(spec),'provider_quote':provider}
            atomic(self.root/'receipts'/f'{name}-quote.json',item);result['quotes'][name]=item
        return result
    def asset(self,name):
        if not re.fullmatch(r'[a-zA-Z0-9_-]+',name):raise ValueError('Invalid asset name')
        if name in self.active:raise ValueError('Cyclic asset dependency: '+name)
        if name not in self.plan['assets']:raise ValueError('Unknown asset: '+name)
        spec=self.plan['assets'][name];fingerprint=self.request_hash(spec)
        record=self.state['assets'].setdefault(name,{'status':'planned','request_hash':fingerprint})
        if record['request_hash']!=fingerprint:raise ValueError(f'{name}: request changed; use a new asset name for a new generation')
        if record.get('status')=='ready':
            file=self.root/record['file']
            if file.is_file() and digest(file)==record['sha256']:return file
            raise ValueError(f'{name}: cached file missing/changed; restore it or use a new asset name')
        self.active.add(name)
        try:
            kind=spec['kind'];output=spec['output']
            if pathlib.Path(output).name!=output:raise ValueError('output must be a filename')
            dest=self.root/'assets'/output;tmp=dest.with_name(dest.stem+'.partial'+dest.suffix)
            if dest.exists():raise ValueError(f'Untracked destination already exists: {dest}')
            if kind in ['model','workflow']:
                providers.require(spec)
                job_id=record.get('job_id') or spec.get('job_id')
                if not job_id:
                    if record['status']!='planned':raise ValueError(f'{name}: submission outcome unknown. Reconcile generate list and adopt the exact job; never resubmit automatically.')
                    if spec.get('media_type')=='video':shotcheck.check_plan(self.root,self.plan,only_asset=name)
                    self.check_quote(name)
                    # Resolve dependencies before marking this request as submitted.
                    params={k:self.material(v) for k,v in spec.get('params',{}).items()}
                    if spec.get('prompt_file'):params['prompt']=self.path(spec['prompt_file']).read_text()
                    target=spec['model'] if kind=='model' else spec['workflow']
                    schema=self.cmd(['higgsfield','model' if kind=='model' else 'workflow','get',target,'--json'])
                    atomic(self.root/'receipts'/f'{name}-schema.json',json.loads(schema))
                    argv=['higgsfield','generate','create' if kind=='model' else 'workflow',target]
                    argv+=parameter_args(self.root,name,params)
                    argv+=['--wait','--wait-timeout','20m','--json']
                    record.update(status='submitting',submitted_at=stamp());self.save()
                    # No automatic retry: interruption may occur after server accepted payment.
                    result=job_object(json.loads(self.cmd(argv,self.root/'receipts'/f'{name}-submission')))
                    record['job_id']=result['id'];record['status']='submitted';self.save()
                else:
                    record['job_id']=job_id;record['status']='submitted';self.save()
                    result=job_object(json.loads(self.cmd(['higgsfield','generate','get',job_id,'--json'])))
                if result['status'] in TERMINAL_BAD:raise ValueError(f'{name}: generation {result["status"]}; no new submission made')
                if result['status']!='completed':
                    result=job_object(json.loads(self.cmd(['higgsfield','generate','wait',record['job_id'],'--timeout','20m','--interval','5s','--json'],self.root/'receipts'/f'{name}-wait')))
                atomic(self.root/'receipts'/f'{name}-job.json',result)
                if result['status']!='completed' or not result.get('result_url'):raise ValueError('No completed media result')
                url=result['result_url']
                if not url.startswith('https://'):raise ValueError('Expected HTTPS generation result')
                self.cmd(['curl','-fL','--retry','2','--max-time','300',url,'-o',tmp],self.root/'receipts'/f'{name}-download')
                record['model']=result.get('job_type');record['status']='downloaded'
            elif kind=='local':shutil.copy2(self.path(spec['source']),tmp)
            elif kind=='grade':
                options=spec.get('params',{})
                if set(options)-{'exposure','contrast','saturation','gamma','warmth','lut'}:raise ValueError('Unsupported grade parameter')
                argv=[sys.executable,GRADE,self.path(spec['source']),tmp]
                for key,value in options.items():argv.extend(['--'+key,self.path(value) if key=='lut' else str(value)])
                self.cmd(argv,self.root/'receipts'/f'{name}-grade')
                grade_receipt=json.loads(tmp.with_suffix('.grade.json').read_text())
                grade_receipt['output']=str(dest)
                atomic(self.root/'receipts'/f'{name}-grade.json',grade_receipt)
            elif kind=='ffmpeg':
                src=self.path(spec['source'])
                # Filter string passed as one argv value; never through shell evaluation.
                self.cmd(['ffmpeg','-v','error','-y','-i',src,'-vn','-af',spec['audio_filter'],'-c:a','pcm_s16le',tmp],self.root/'receipts'/f'{name}-transform')
            else:raise ValueError('Unsupported asset kind: '+kind)
            media=json.loads(self.cmd(['ffprobe','-v','error','-show_format','-show_streams','-of','json',tmp]))
            expected=spec.get('media_type')
            if expected and not any(s['codec_type']==('video' if expected=='image' else expected) for s in media['streams']):raise ValueError('Wrong media type: '+name)
            tmp.replace(dest);atomic(self.root/'receipts'/f'{name}-probe.json',media)
            record.update(status='ready',file=str(dest.relative_to(self.root)),sha256=digest(dest),bytes=dest.stat().st_size,ready_at=stamp())
            self.save();print(f'{name}: ready',flush=True);return dest
        finally:self.active.remove(name)
    def discover(self):
        for kind in ['model','workflow']:
            atomic(self.root/'receipts'/f'{kind}-catalog.json',json.loads(self.cmd(['higgsfield',kind,'list','--json'])))
        print('Model and workflow catalogs saved')
    def build(self):
        timeline=json.loads(self.path(self.plan['timeline']).read_text())
        def referenced(obj):
            if isinstance(obj,str) and obj.startswith('asset:'):return {obj[6:]}
            if isinstance(obj,list):return set().union(*(referenced(x) for x in obj))
            if isinstance(obj,dict):return set().union(*(referenced(x) for x in obj.values()))
            return set()
        used=referenced(timeline)
        # sync-edit stores absolute paths; still check tracked media actually used.
        paths={str(self.path(c['file'])) for group in ('clips','audio') for c in timeline.get(group,[]) if not c['file'].startswith('asset:')}
        used.update(n for n,r in self.state['assets'].items() if r.get('file') and str((self.root/r['file']).resolve()) in paths)
        missing=[n for n in sorted(used) if n not in self.plan['assets'] or self.state['assets'].get(n,{}).get('status')!='ready']
        if missing:raise ValueError('Generate/import and review assets first with assets command: '+', '.join(missing))
        for name in sorted(used):self.asset(name)
        shot_report=shotcheck.check_edit(self.root,self.plan,timeline,self.state)
        def resolve(obj):
            if isinstance(obj,str) and obj.startswith('asset:'):return str(self.path(obj))
            if isinstance(obj,list):return [resolve(x) for x in obj]
            if isinstance(obj,dict):return {k:resolve(v) for k,v in obj.items()}
            return obj
        timeline=absolute_media(resolve(timeline),self.root);edit=self.root/'edit'
        if (edit/'edit.json').exists():
            current=absolute_media(json.loads((edit/'edit.json').read_text()),edit)
            previous=self.state.get('timeline_sync',{}).get('edit_hash')
            if current!=timeline and object_hash(current)!=previous:
                raise ValueError('Working edit differs from timeline; run sync-edit to choose the edited version, or restore the intended timeline before build')
        if not (edit/'edit.json').exists():
            self.cmd([sys.executable,EDIT,'init',edit,'--source',timeline['clips'][0]['file']])
        atomic(edit/'edit.json',timeline)
        self.cmd([sys.executable,EDIT,'validate',edit],self.root/'receipts'/'timeline-validation')
        # Keep the editor's own notes intact; snapshot() includes nested Markdown.
        notes=edit/'production-notes'
        for name in ('BRIEF.md','SHOTS.md'):
            source=self.root/name;target=notes/name
            if source.is_file():
                notes.mkdir(exist_ok=True);shutil.copy2(source,target)
            elif target.is_file():target.unlink()
        for name,data in [('SHOT-REVIEW.json',shotcheck.load(self.root,self.plan)),
                          ('SHOT-CHECK.json',shot_report if shot_report['configured'] else None)]:
            target=notes/name
            if data is not None:
                notes.mkdir(exist_ok=True);atomic(target,data)
            elif target.is_file():target.unlink()
        self.state['timeline']='ready';self.state['timeline_sync']={'edit_hash':object_hash(timeline)};self.save();return edit
    def sync_edit(self):
        edit=self.root/'edit'
        self.cmd([sys.executable,EDIT,'validate',edit],self.root/'receipts'/'sync-edit-validation')
        plan=absolute_media(json.loads((edit/'edit.json').read_text()),edit)
        atomic(self.path(self.plan['timeline']),plan)
        self.state['timeline_sync']={'edit_hash':object_hash(plan)};self.save()
    def render(self,name):
        edit=self.build()
        self.cmd([sys.executable,EDIT,'render',edit,'--name',name],self.root/'receipts'/f'render-{name}')
        delivery.publish(self.root,edit/'renders'/name)
        print(self.root/'delivery'/name)

def main():
    p=argparse.ArgumentParser(description=__doc__);sub=p.add_subparsers(dest='action',required=True)
    sub.add_parser('providers')
    a=sub.add_parser('init');a.add_argument('project');a.add_argument('--brief',required=True);a.add_argument('--type',choices=CONTENT_TYPES,default='custom')
    for op in ['discover','assets','quote','build','status','render','adopt','sync-edit','deliver','review','preflight','next','retro-template','retro']:
        a=sub.add_parser(op);a.add_argument('project')
        if op in ('assets','quote'):a.add_argument('--only')
        if op=='status':a.add_argument('--brief',action='store_true')
        if op=='render':a.add_argument('--name',required=True)
        if op=='adopt':a.add_argument('asset');a.add_argument('--job',required=True)
        if op=='deliver':
            a.add_argument('--render',required=True);a.add_argument('--name');a.add_argument('--review');a.add_argument('--legacy',action='store_true')
        if op=='review':a.add_argument('--file',required=True)
        if op=='retro':a.add_argument('--file',required=True)
        if op=='preflight':a.add_argument('--stage',choices=['plan','edit'],default='plan')
    args=p.parse_args()
    if args.action=='providers':print(json.dumps(providers.ROUTES,ensure_ascii=False,indent=2));return
    if args.action=='next':print(json.dumps(iteration.summary(args.project),ensure_ascii=False,indent=2));return
    if args.action=='init':
        root=pathlib.Path(args.project).resolve();root.mkdir(parents=True,exist_ok=True)
        if (root/'production.json').exists() or (root/'BRIEF.md').exists():raise ValueError('Production or brief already exists')
        (root/'BRIEF.md').write_text(args.brief+'\n')
        atomic(root/'production.json',{'version':1,'title':root.name,'content_type':args.type,'assets':{},'timeline':'timeline.json'})
        print(root);return
    if args.action=='status':
        prod=Production(args.project)
        if args.brief:
            assets=prod.state.get('assets',{})
            result={'ready':sum(v.get('status')=='ready' for v in assets.values()),'total':len(prod.plan['assets']),
                    'active':{k:{f:v[f] for f in ('status','job_id') if f in v} for k,v in assets.items() if v.get('status')!='ready'},
                    'delivery':{k:v for k,v in prod.state.get('delivery',{}).items() if k in ('file','status','technical_pass')}}
            print(json.dumps(result,ensure_ascii=False));return
        result=dict(prod.state);result['current_delivery']=delivery.status(prod.root)
        result['iteration']=iteration.summary(prod.root)
        print(json.dumps(result,ensure_ascii=False,indent=2));return
    if args.action=='preflight':
        prod=Production(args.project)
        result=shotcheck.check_plan(prod.root,prod.plan) if args.stage=='plan' else shotcheck.check_edit(
            prod.root,prod.plan,json.loads(prod.path(prod.plan['timeline']).read_text()),prod.state)
        print(json.dumps(result,ensure_ascii=False,indent=2));return
    with project_lock(pathlib.Path(args.project).resolve()):
        # Read mutable state only after ownership is acquired.
        prod=Production(args.project)
        if args.action=='quote':print(json.dumps(prod.quote(args.only),ensure_ascii=False,indent=2))
        elif args.action=='retro-template':print(json.dumps(iteration.template(prod.root),ensure_ascii=False,indent=2))
        elif args.action=='retro':print(json.dumps(iteration.record(prod.root,args.file),ensure_ascii=False,indent=2))
        elif args.action=='adopt':
            spec=prod.plan['assets'][args.asset];providers.require(spec)
            r=job_object(json.loads(prod.cmd(['higgsfield','generate','get',args.job,'--json'])))
            if spec.get('model') and spec['model']!=r.get('job_type'):raise ValueError('Model does not match; inspect receipt before adoption')
            prod.state['assets'][args.asset]={'status':'submitted','job_id':r['id'],'request_hash':prod.request_hash(spec)};prod.save()
        elif args.action=='discover':prod.discover()
        elif args.action=='assets':
            keys=[args.only] if args.only else list(prod.plan['assets'])
            # Validate the requested batch before its first paid request.
            for key in keys:
                spec=prod.plan['assets'][key];old=prod.state['assets'].get(key,{})
                if spec['kind'] in ('model','workflow') and old.get('status','planned')=='planned' and not (old.get('job_id') or spec.get('job_id')):prod.check_quote(key)
            for key in keys:prod.asset(key)
        elif args.action=='build':print(prod.build())
        elif args.action=='render':prod.render(args.name)
        elif args.action=='sync-edit':prod.sync_edit();print('Timeline synchronized from edit/edit.json')
        elif args.action=='deliver':
            delivery.publish(prod.root,args.render,args.name,args.review,args.legacy);print(prod.root/'delivery/latest.json')
        elif args.action=='review':delivery.update_review(prod.root,args.file);print(prod.root/'delivery/latest.json')

if __name__=='__main__':
    try:main()
    except (ValueError,RuntimeError,KeyError,FileNotFoundError,FileExistsError) as e:sys.exit(f'Error: {e}')
