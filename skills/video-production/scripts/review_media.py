#!/usr/bin/env python3
"""Local speech evidence, not an automatic listening or lip-sync approval."""
import argparse, hashlib, json, pathlib, shutil, subprocess, unicodedata

def normalize(text):return ''.join(c for c in text.casefold() if unicodedata.category(c)[0] in 'LN')
def compare(text,expected):
    actual=normalize(text);script=expected.get('script')
    phrases=[]
    for item in expected.get('phrases',[]):
        phrase=normalize(item['text']);wanted=item['count']
        if not phrase or not isinstance(wanted,int) or wanted<1:raise ValueError('Invalid expected phrase/count')
        found=actual.count(phrase);phrases.append(dict(item,observed=found,match=found==wanted))
    exact=normalize(script)==actual if script else None
    return {'exact_script_match':exact,'phrases':phrases,
            'status':'text_matches' if (exact is True or (exact is None and phrases)) and all(x['match'] for x in phrases) else 'needs_review',
            'note':'ASR homophones, names and timing are uncertain. This does not certify speech, lip-sync, mixing or listening.'}

def doctor():
    base=pathlib.Path.home()/'.local/share/agent-video/models'
    models=[str(p) for p in [base/'ggml-small.bin',base/'ggml-base.bin'] if p.is_file()]
    return {'ffmpeg':shutil.which('ffmpeg'),'ffprobe':shutil.which('ffprobe'),'whisper':shutil.which('whisper-cli'),'models':models,'ready':bool(models and all(shutil.which(k) for k in ['ffmpeg','ffprobe','whisper-cli']))}

def run(argv,log):
    with open(log,'w') as f:p=subprocess.run([str(x) for x in argv],stdout=f,stderr=subprocess.STDOUT)
    if p.returncode:raise RuntimeError('Command failed; inspect '+str(log))

def transcribe(source,out,model=None,language='zh',expected=None):
    source=pathlib.Path(source).resolve();out=pathlib.Path(out).resolve();env=doctor()
    if not env['ffmpeg'] or not env['whisper']:raise ValueError('Local transcription tools unavailable; do not claim transcription was run')
    model=pathlib.Path(model) if model else pathlib.Path(env['models'][0]) if env['models'] else None
    if not model or not model.is_file():raise ValueError('No verified local Whisper model; specify --model. Nothing is automatically installed.')
    if out.exists():raise ValueError('Audit directory already exists; select a new revision')
    h=hashlib.sha256()
    with source.open('rb') as f:
        for b in iter(lambda:f.read(1024*1024),b''):h.update(b)
    out.mkdir(parents=True)
    run([env['ffmpeg'],'-v','error','-i',source,'-vn','-ar','16000','-ac','1',out/'speech.wav'],out/'extract.log')
    run([env['whisper'],'-m',model,'-f',out/'speech.wav','-l',language,'-ojf','-osrt','-of',out/'transcript'],out/'transcribe.log')
    transcript=json.loads((out/'transcript.json').read_text());text=''.join(s['text'] for s in transcript['transcription'])
    result={'media':str(source),'media_sha256':h.hexdigest(),'model':str(model),'language':language,'transcript':text,'audio_listening':'pending'}
    if expected:
        file=pathlib.Path(expected);want=json.loads(file.read_text()) if file.suffix=='.json' else {'script':file.read_text()}
        result['comparison']=compare(text,want)
    (out/'audit.json').write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n');return result

if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__);s=p.add_subparsers(dest='command',required=True)
    s.add_parser('doctor');a=s.add_parser('transcribe');a.add_argument('source');a.add_argument('--out',required=True);a.add_argument('--model');a.add_argument('--language',default='zh');a.add_argument('--expected')
    a=p.parse_args()
    try:print(json.dumps(doctor() if a.command=='doctor' else transcribe(a.source,a.out,a.model,a.language,a.expected),ensure_ascii=False,indent=2))
    except (ValueError,RuntimeError,FileNotFoundError) as e:p.exit(1,str(e)+'\n')
