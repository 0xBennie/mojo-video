"""Per-version learning records; facts and unresolved work, never automatic approval."""
import datetime
import hashlib
import json
import math
import pathlib
import re

def read(path):return json.loads(pathlib.Path(path).read_text())

def write(path,data):
    path=pathlib.Path(path);path.parent.mkdir(parents=True,exist_ok=True)
    tmp=path.with_suffix('.tmp');tmp.write_text(json.dumps(data,ensure_ascii=False,indent=2)+'\n');tmp.replace(path)

def now():return datetime.datetime.now(datetime.timezone.utc).isoformat()

def ensure(root,receipt):
    root=pathlib.Path(root)
    file=root/'iterations'/(receipt['sha256']+'.json')
    if not file.exists():
        write(file,{'version':1,'media_sha256':receipt['sha256'],'file':receipt['file'],
                    'status':'pending','created_at':now(),'content':'','rhythm':'','changes':'',
                    'evidence':'','cost':{'amount':None,'unit':'unknown','evidence':''},
                    'next_actions':[],'resolved_actions':[],'user_feedback':[]})
    return read(file)

def template(root):
    root=pathlib.Path(root);latest=read(root/'delivery/latest.json')
    return ensure(root,latest)

def records(root):
    return sorted((read(p) for p in (pathlib.Path(root)/'iterations').glob('*.json')),
                  key=lambda x:x.get('recorded_at',x['created_at']))

def open_actions(items):
    actions={}
    for row in items:
        if row['status']!='recorded':continue
        for item in row['next_actions']:
            actions[item['id']]=dict(item,source_version=row['file'])
        for item in row['resolved_actions']:actions.pop(item['id'],None)
    return actions

def summary(root):
    root=pathlib.Path(root);items=records(root);latest_file=root/'delivery/latest.json'
    latest=read(latest_file) if latest_file.exists() else None
    current=next((r for r in items if latest and r['media_sha256']==latest['sha256']),None)
    actions=open_actions(items)
    return {'latest':latest['file'] if latest else None,
            'retrospective':current['status'] if current else 'not_recorded',
            'pending_reviews':{k:v for k,v in (latest or {}).get('reviews',{}).items()
                               if v['status'] not in ('passed','not_applicable','approved')},
            'open_action_count':len(actions),'next_actions':list(actions.values())[-3:]}

def record(root,source):
    root=pathlib.Path(root);latest=read(root/'delivery/latest.json');data=read(source)
    if data.get('version')!=1 or data.get('media_sha256')!=latest['sha256']:
        raise ValueError('Retrospective must refer to the current delivered media hash')
    h=hashlib.sha256()
    with (root/'delivery'/latest['file']).open('rb') as f:
        for block in iter(lambda:f.read(1024*1024),b''):h.update(block)
    if h.hexdigest()!=latest['sha256']:raise ValueError('Delivered video changed; do not record stale evidence')
    for key in ('content','rhythm','changes','evidence'):
        if not isinstance(data.get(key),str) or not data[key].strip():raise ValueError('Missing retrospective field: '+key)
    cost=data.get('cost',{});amount=cost.get('amount')
    if amount is not None and (isinstance(amount,bool) or not isinstance(amount,(int,float)) or not math.isfinite(amount) or amount<0):
        raise ValueError('Cost must be a nonnegative finite amount or null for unknown')
    if not cost.get('unit') or not cost.get('evidence'):raise ValueError('Cost needs a unit and evidence; record why unknown when unavailable')
    actions=data.get('next_actions');resolved=data.get('resolved_actions',[])
    if not isinstance(actions,list) or len(actions)>3:raise ValueError('Keep at most three next actions')
    if not isinstance(resolved,list):raise ValueError('resolved_actions must be a list')
    ids=set()
    for item in actions:
        if not isinstance(item,dict):raise ValueError('Invalid action')
        key=item.get('id','')
        if not isinstance(key,str) or not re.fullmatch(r'[a-zA-Z0-9_-]+',key) or key in ids:raise ValueError('Missing or duplicate action id')
        ids.add(key)
        for field in ('problem','action','verify'):
            if not isinstance(item.get(field),str) or not item[field].strip():raise ValueError('Action requires '+field)
    existing=records(root)
    old=next((r for r in existing if r['media_sha256']==latest['sha256']),None)
    known=open_actions(existing)
    # Permit editing the evidence for a resolution already recorded on this version.
    known.update({a['id']:a for a in (old or {}).get('resolved_actions',[])})
    resolved_ids=set()
    for item in resolved:
        if not isinstance(item,dict) or item.get('id') not in known or item.get('id') in ids or item.get('id') in resolved_ids:
            raise ValueError('Resolution must name an existing action, once, without reopening it')
        if not isinstance(item.get('evidence'),str) or not item['evidence'].strip():raise ValueError('Resolution needs actual verification evidence')
        resolved_ids.add(item['id'])
    feedback=data.get('user_feedback',[])
    if not isinstance(feedback,list) or any(not isinstance(x,str) or not x.strip() for x in feedback):
        raise ValueError('user_feedback must contain actual user statements; use [] if none')
    if old and old['status']=='recorded':
        # Omission is not resolution: retain previously open actions on same-version edits.
        removed={a['id'] for a in old['next_actions']}-ids-resolved_ids
        if removed:raise ValueError('Do not silently drop actions; retain or resolve with evidence: '+', '.join(sorted(removed)))
        removed_resolutions={a['id'] for a in old['resolved_actions']}-resolved_ids
        if removed_resolutions:raise ValueError('Retain previous resolution evidence')
        history=root/'iterations/history';history.mkdir(exist_ok=True)
        write(history/(latest['sha256']+'-'+str(len(list(history.glob(latest['sha256']+'-*.json')))+1)+'.json'),old)
    row={k:data[k] for k in ('version','media_sha256','content','rhythm','changes','evidence','cost','next_actions')}
    row.update(file=latest['file'],status='recorded',created_at=(old or {}).get('created_at',now()),
               recorded_at=now(),resolved_actions=resolved,user_feedback=feedback)
    write(root/'iterations'/(latest['sha256']+'.json'),row)
    with (root/'RETROSPECTIVE.md').open('a') as f:
        f.write('\n\n## '+row['file']+' · '+row['recorded_at']+'\n\n')
        for key,label in [('content','内容'),('rhythm','节奏'),('changes','修改'),('evidence','证据')]:f.write(label+'：'+row[key]+'\n\n')
        f.write('成本：'+json.dumps(cost,ensure_ascii=False)+'\n\n')
        f.write('结构化记录：iterations/'+row['media_sha256']+'.json；用户认可仍以独立审片记录为准。\n')
    return summary(root)
