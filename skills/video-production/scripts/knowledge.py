#!/usr/bin/env python3
"""Local, read-only retrieval; explicit build regenerates human views from canonical JSON."""
import argparse
import html
import json
import os
import re
from collections import Counter
from pathlib import Path

SKILL = Path(__file__).resolve().parents[1]
REPO = SKILL.parents[1]
# The research library is data, not part of the portable skill. Default: this repo's
# library/<skill>/references/experience; VIDEO_KNOWLEDGE_DIR points elsewhere.
DEFAULT_ROOT = REPO / 'library' / SKILL.name / 'references' / 'experience'
ROOT = Path(os.environ['VIDEO_KNOWLEDGE_DIR']).expanduser().resolve() if os.environ.get('VIDEO_KNOWLEDGE_DIR') else DEFAULT_ROOT
KB = ROOT / 'knowledge'
METHOD = SKILL / 'references' / 'knowledge-method.md'

def record_path(record):
    # catalog.json records are absolute evidence paths or paths relative to ROOT.
    p = Path(record).expanduser()
    return p if p.is_absolute() else (ROOT / p).resolve()

def link_from(target, folder):
    return os.path.relpath(target, folder)

def method_link(folder):
    return link_from(METHOD, folder)

def read(name):
    return json.loads((KB / name).read_text())

def load():
    return read('types.json')['types'], read('mechanisms.json')['mechanisms'], read('source-map.json')['sources'], json.loads((ROOT / 'catalog.json').read_text())['entries']

def retrieve(query, types, limit=3):
    q = query.casefold().strip()
    if not q:
        return []
    scored = []
    for t in types:
        # Latin abbreviations such as AI/UI must not match inside retail/build.
        def matches(k):
            k = k.casefold()
            return bool(re.search(r'(?<![a-z0-9])' + re.escape(k) + r'(?![a-z0-9])', q)) if k.isascii() else k in q
        hits = [k for k in t['keywords'] if matches(k)]
        if t['id'].casefold() in q:
            hits.append(t['id'])
        if hits:
            scored.append((len(hits), t, hits))
    scored.sort(key=lambda x: (-x[0], x[1]['id']))
    return [{'id': t['id'], 'name': t['name'], 'matched_keywords': hits, 'job': t['job'], 'sources': t['sources'], 'mechanisms': t['mechanisms'], 'assets': t['assets'], 'read': str(KB / 'types' / (t['id'] + '.md'))} for _, t, hits in scored[:limit]]

def validate():
    types, mechanisms, mapping, catalog = load()
    ti = {t['id'] for t in types}; mi = {m['id'] for m in mechanisms}; ci = {s['id'] for s in catalog}
    errors = []
    for name, rows in [('types', types), ('mechanisms', mechanisms), ('mapping', mapping), ('catalog', catalog)]:
        if len(rows) != len({r['id'] for r in rows}): errors.append(name + ': duplicate ID')
    if {s['id'] for s in mapping} != ci: errors.append('catalog/source-map mismatch')
    for t in types:
        for k in ['job','observed','evidence','why_hypothesis','recipe','assets','sound','avoid','test','idea_prompts']:
            if not t.get(k): errors.append(t['id'] + ': missing ' + k)
        if not set(t['sources']) <= ci: errors.append(t['id'] + ': missing source')
        if not set(t['mechanisms']) <= mi: errors.append(t['id'] + ': missing mechanism')
    for m in mechanisms:
        if not set(m['sources']) <= ci: errors.append(m['id'] + ': missing source')
    for s in mapping:
        if not set(s['types']) <= ti: errors.append(s['id'] + ': missing type')
        if not s['types'] and not s.get('reason'): errors.append(s['id'] + ': unclassified without reason')
    for s in catalog:
        if not record_path(s['record']).exists(): errors.append(s['id'] + ': record missing ' + s['record'])
    # Every declared source/type relationship is navigable in both directions.
    sm = {s['id']: s for s in mapping}
    for t in types:
        for sid in t['sources']:
            if t['id'] not in sm.get(sid, {}).get('types', []): errors.append(t['id'] + '/' + sid + ': asymmetric mapping')
    return {'status': 'pass' if not errors else 'fail', 'types': len(types), 'mechanisms': len(mechanisms), 'catalog_entries': len(catalog), 'source_kinds': dict(Counter(s['kind'] for s in mapping)), 'errors': errors, 'scope': 'Structure, cross references and current record existence; not creative or media acceptance.'}

def bullets(value):
    return '\n'.join('- ' + x for x in value)

def build():
    check = validate()
    if check['errors']: raise ValueError(check)
    types, mechanisms, mapping, catalog = load()
    sources = {x['id']: x for x in catalog}; mm = {x['id']: x for x in mechanisms}
    (KB / 'types').mkdir(exist_ok=True)
    for t in types:
        lines = [f"# {t['id']} · {t['name']}", f"用途：{t['job']}", f"分类：{t['family']}。可与其他片型组合。", '## 观察与归因', t['observed'], '**证据范围：** ' + t['evidence'], '**机制假设：** ' + t['why_hypothesis'], '## 怎么做', '\n'.join(f'{i+1}. {x}' for i,x in enumerate(t['recipe'])), '**需要的素材**\n\n' + bullets(t['assets']), '**声音方向**\n\n' + t['sound'], '## 不宜照搬与验证', bullets(t['avoid']), '**验证办法：** ' + t['test'], '## 推创意的问题', bullets(t['idea_prompts']), '## 来源与机制']
        for sid in t['sources']:
            s = sources[sid]
            link = f"[原帖]({s['source_url']}) · " if s.get('source_url') else ''
            rec = s['record'] if Path(s['record']).is_absolute() else link_from(record_path(s['record']), KB / 'types')
            lines.append(f"- {sid} {s['title']}：{link}[记录](<{rec}>)。{s['evidence_status']}")
        lines.append('\n'.join(f"- [{mid} · {mm[mid]['name']}](../mechanisms.md#{mid.lower()})" for mid in t['mechanisms']))
        lines.append(f'[返回知识库](../index.md) · [从需求到创意]({method_link(KB / "types")})')
        (KB / 'types' / (t['id'] + '.md')).write_text('\n\n'.join(lines) + '\n')
    lines = ['# 跨片型制作机制', '以下均区分观察与假设，没有把观看量当成因果证据。']
    for m in mechanisms:
        lines.extend([f'<a id="{m["id"].lower()}"></a>\n## {m["id"]} · {m["name"]}', f"**观察：** {m['observation']} 来源：{', '.join(m['sources'])}。", f"**机制假设：** {m['hypothesis']}", f"**适用：** {m['use_when']}", f"**失效：** {m['failure']}", f"**验证：** {m['test']}"])
    (KB / 'mechanisms.md').write_text('\n\n'.join(lines) + '\n')
    coverage = ['# 来源覆盖审计', f'当前 {len(catalog)} 条导航记录全部有分类或明确排除理由；导航记录包含集合、文章、工具和案例，不能当作已审片数量。', '| 编号 | 素材 | 性质 | 类型 | 本轮范围 / 排除理由 |', '|---|---|---|---|---|']
    for s in mapping:
        c = sources[s['id']]
        coverage.append('| ' + ' | '.join([s['id'], c['title'].replace('|','/'), s['kind'], ', '.join(s['types']) or '不适用', s['reason'].replace('|','/')]) + ' |')
    (KB / 'coverage.md').write_text('\n\n'.join(coverage[:2]) + '\n\n' + '\n'.join(coverage[2:]) + '\n')
    index = ['# 视频归因与创意知识库', f'更新：2026-10-15。{len(types)} 类表达路线，{len(mechanisms)} 个跨片型机制，{len(catalog)} 条来源导航完整映射。数量不代表全部原片已看/听完；归因是有边界的机制分析，尚无传播因果实验。', f'[搜索与筛选](library.html) · [从需求到创意]({method_link(KB)}) · [九个跨题材创意](examples.md) · [机制索引](mechanisms.md) · [来源覆盖](coverage.md)', '| 类型 | 解决什么问题 |', '|---|---|']
    index += [f"| [{t['id']} · {t['name']}](types/{t['id']}.md) | {t['job']} |" for t in types]
    index += ['\n## 使用与维护', '先读最相关的 1–3 张卡，再读所引用的机制和原始片段；研究库记录外部观察，工作库记录真实项目结果。', '原始数据在 types.json、mechanisms.json、source-map.json；类型卡、机制表、覆盖表和网页由 `scripts/knowledge.py build` 生成。编辑数据后先 validate 再 build，避免两份手写正文分叉。', '[全部素材目录](../catalog.md) · [工作案例库](../../work-library/index.md)']
    (KB / 'index.md').write_text('\n\n'.join(index[:3]) + '\n\n' + '\n'.join(index[3:]) + '\n')
    payload = json.dumps({'types': types, 'mechanisms': mechanisms, 'sources': catalog}, ensure_ascii=False).replace('<', '\\u003c')
    page = (KB / 'library-template.html').read_text().replace('METHOD_HREF', html.escape(method_link(KB))).replace('PAYLOAD', payload)
    (KB / 'library.html').write_text(page)
    return check

def main():
    p = argparse.ArgumentParser(description=__doc__)
    sub = p.add_subparsers(dest='action', required=True)
    sp = sub.add_parser('search');sp.add_argument('query');sp.add_argument('--limit', type=int, default=3)
    sp = sub.add_parser('type');sp.add_argument('id')
    for cmd in ['list','validate','build','where']:sub.add_parser(cmd)
    args = p.parse_args()
    if args.action == 'where':
        print(json.dumps({'experience': str(ROOT), 'work_library': str(ROOT.parent / 'work-library'), 'references': str(ROOT.parent), 'knowledge_method': str(METHOD), 'source': 'VIDEO_KNOWLEDGE_DIR' if os.environ.get('VIDEO_KNOWLEDGE_DIR') else 'default', 'exists': ROOT.is_dir()}, ensure_ascii=False, indent=2));return 0 if ROOT.is_dir() else 1
    if args.action == 'validate':
        result=validate(); print(json.dumps(result,ensure_ascii=False,indent=2));return 0 if result['status']=='pass' else 1
    if args.action == 'build':print(json.dumps(build(),ensure_ascii=False,indent=2));return 0
    types, mechanisms, mapping, catalog=load()
    if args.action=='search':result=retrieve(args.query,types,max(1,min(args.limit,12)))
    elif args.action=='list':result=[{k:t[k] for k in ['id','name','job']} for t in types]
    else:
        match=next((t for t in types if t['id'].casefold()==args.id.casefold()),None)
        if match is None:p.error('Unknown type '+args.id)
        print((KB/'types'/(match['id']+'.md')).read_text());return 0
    print(json.dumps(result,ensure_ascii=False,indent=2));return 0

if __name__=='__main__':raise SystemExit(main())
