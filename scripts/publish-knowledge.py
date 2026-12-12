"""Run quantitative editorial checks and build a static batch of Knowledge Library articles."""
import argparse
from collections import Counter
from copy import deepcopy
import json
from pathlib import Path
import re

ROOT = Path(__file__).resolve().parents[1]
PUBLIC = ROOT / 'public' / 'knowledge'
INDEX = ROOT / 'content' / 'knowledge' / 'index.json'
RATES = {'B1': 95, 'B2': 110, 'C1': 125}
CATEGORIES = {'history','science','technology','economics','psychology','adventure'}
WORD = re.compile(r"[a-zA-Z0-9]+(?:[’'-][a-zA-Z0-9]+)*")
SENTENCES = re.compile(r'(?<=[.!?])\s+(?=[“"A-Z0-9])')

def normalize(text):
    return re.sub(r'\s+', ' ', text.casefold().replace('’', "'").replace('‘', "'")).strip()

def exact(phrase):
    return re.compile(r'(?<![a-z0-9])' + re.escape(normalize(phrase)) + r'(?![a-z0-9])')

def compile_entry(raw, editorial_only=False):
    uid = raw['id']; chapters = deepcopy(raw['chapters']); level = raw['level']
    assert re.fullmatch(r'kl-[a-z0-9-]+', uid), uid
    assert raw['category'] in CATEGORIES, uid
    assert raw['kind'] in ('article','fiction'), uid
    assert raw['title'].strip() and raw['titleAr'].strip(), uid
    assert len(chapters) >= 2, (uid, 'chapter count')
    sections = [p for chapter in chapters for p in chapter['paragraphs']]
    words = sum(len(WORD.findall(p)) for p in sections)
    minutes = (words + RATES[level] - 1) // RATES[level]
    assert 10 <= minutes <= 90, (uid, minutes)
    assert len(set(map(normalize, sections))) == len(sections), (uid, 'duplicate paragraph')
    assert all(WORD.search(p) for p in sections), uid
    assert all(chapter['title'] and chapter['titleAr'] and chapter['summaryAr'] for chapter in chapters), uid
    if raw['kind'] == 'article':
        assert len(raw['sources']) >= 2, (uid, 'sources')
    assert all(src['label'] and src['url'].startswith('https://') for src in raw['sources']), uid
    if not editorial_only: assert (PUBLIC / 'covers' / f'{uid}.webp').is_file(), (uid, 'cover')

    cards=[]
    seen=set()
    for g in raw['glosses']:
        ch = g['chapter']
        assert isinstance(ch, int) and 0<=ch<len(chapters), (uid, g)
        assert g['term'] and g['meaning'] and re.search(r'[\u0600-\u06ff]',g['meaning']), (uid,g)
        key=(normalize(g['term']),ch)
        if key in seen: continue
        seen.add(key)
        expr=exact(g['term'])
        start=sum(len(c['paragraphs']) for c in chapters[:ch])
        for index,p in enumerate(chapters[ch]['paragraphs']):
            if expr.search(normalize(p)):
                examples=[part for part in SENTENCES.split(p) if expr.search(normalize(part))]
                example=examples[0] if examples else p
                cards.append(dict(g,id=f'{uid}-word-{len(cards)+1}',sentenceId=f'{uid}-p{start+index}',example=example,storyId=uid))
                break
        else:
            raise AssertionError((uid, 'gloss not found',g))
    assert len(cards)>=12, (uid, 'gloss count')
    questions=[]
    for index,q in enumerate(raw['questions']):
        options=q['distractors'].copy()
        assert len(options)==2 and len(set(map(normalize,[q['answer'],*options])))==3, (uid,q)
        answer=(index+len(uid)) % 3
        options.insert(answer,q['answer'])
        questions.append(dict(id=f'{uid}-q{index+1}',source=uid,level=level,skill='reading',topic=raw['title'],
                              prompt=q['prompt'],answer=answer,options=options,why=q['explanationAr']))
    assert len(questions)>=4 and len(set(q['prompt'] for q in questions))==len(questions),uid
    assert len(raw['recall'])>=2 and all(r['prompt'] and r['model'] for r in raw['recall']),uid
    assert len(raw['speaking'])>=2 and len(raw['summary']['checklist'])>=3,uid
    listen = raw['listening'].copy()
    assert 0<=listen['chapter']<len(chapters),uid
    listen['transcript']='\n\n'.join(chapters[listen['chapter']]['paragraphs'])
    listen.setdefault('model', chapters[listen['chapter']]['summaryAr'])
    for accent in ([] if editorial_only else ['us','gb']):
        for chapter in range(1,len(chapters)+1):
            assert (PUBLIC/'audio'/f'{uid}-c{chapter}-{accent}.mp3').is_file(), (uid,'missing audio',chapter,accent)

    item = {k:raw[k] for k in ('id','category','title','titleAr','description','descriptionAr','level','kind')}
    item.update(words=words,minutes=minutes,paragraphs=len(sections),chapters=len(chapters),cover=f'/knowledge/covers/{uid}.webp')
    entry = {**item, 'chaptersData':chapters, 'sources':raw['sources'],'glosses':cards,'questionIds':[q['id'] for q in questions],
             'recall':raw['recall'],'listening':listen,'speaking':raw['speaking'],'summary':raw['summary']}
    return item, cards, questions, entry

def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('batch',type=Path)
    parser.add_argument('--editorial-only',action='store_true')
    args=parser.parse_args()
    files=sorted(args.batch.glob('*.json'))
    assert len(files)==10, f'Expected ten reviewed items, got {len(files)}'
    approved=[compile_entry(json.loads(path.read_text()),args.editorial_only) for path in files]
    assert len({a[0]['id'] for a in approved}) == len(approved), 'duplicate IDs'
    if args.editorial_only:
        for item,cards,questions,_ in approved: print(item['id'],item['words'],item['minutes'],len(cards),len(questions))
        return
    index=json.loads(INDEX.read_text())
    seen={item['id'] for item,_,_,_ in approved}
    index['items']=[item for item in index['items'] if item['id'] not in seen]
    index['cards']=[card for card in index['cards'] if card['storyId'] not in seen]
    index['questions']=[q for q in index['questions'] if q['source'] not in seen]
    for item,cards,questions,entry in approved:
        (PUBLIC/'entries'/f"{item['id']}.json").write_text(json.dumps(entry,ensure_ascii=False,separators=(',',':'))+'\n')
        index['items'].append(item)
        index['cards'].extend(cards)
        index['questions'].extend(questions)
        print(item['id'],item['level'],item['words'],item['minutes'])
    counts=Counter(item['category'] for item in index['items'])
    assert all(count<=10 for count in counts.values()), counts
    INDEX.write_text(json.dumps(index,ensure_ascii=False,separators=(',',':'))+'\n')
    print('Approved category counts',dict(counts))

if __name__=='__main__':
    main()
