"""Build local English–Arabic reader data from the reviewed Knowledge Library catalog."""
import argparse
from collections import Counter, defaultdict
import gzip
import json
from pathlib import Path
import re
import struct
from zipfile import ZipFile

import ctranslate2
import pysbd
import sentencepiece


ROOT = Path(__file__).resolve().parents[1]
WORD = re.compile(r"[A-Za-zÀ-ÖØ-öø-ÿĀ-ſ]+(?:[’‘'\u2011-][A-Za-zÀ-ÖØ-öø-ÿĀ-ſ]+)*|[0-9]+(?:[.,][0-9]+)*")
ARABIC = re.compile('[\u0621-\u064a]')
QUOTED_BREAK = re.compile(r'([.!?])[”"]*\s+(?=[“"A-Z])')
ABBREVIATION = re.compile(r'\b(?:Mr|Mrs|Ms|Dr|Prof|St|Sr|Jr|vs|etc|e\.g|i\.e|[A-Z])\.$')
GRAMMAR = dict(item.split('=', 1) for item in (
    "a=أداة تنكير|an=أداة تنكير قبل صوت متحرك|the=أداة التعريف «الـ»|be=يكون|am=أكون / أنا|is=يكون / هو أو هي|are=يكون / تكون بصيغة الجمع|"
    "was=كان / كانت|were=كانوا / كانوا بصيغة الجمع، أو كان في سياق افتراضي|been=كان، صيغة التصريف الثالث|being=الكون / صيغة تدل على الحدوث|"
    "i=أنا|we=نحن|you=أنت / أنتم|he=هو|she=هي|it=هذا الشيء / هو أو هي لغير العاقل|they=هم / هنّ|"
    "me=إياي / لي|us=إيّانا / لنا|them=إيّاهم / لهم|him=إيّاه / له|her=إيّاها / لها|"
    "my=الخاص بي|our=الخاص بنا|your=الخاص بك|their=الخاص بهم|its=الخاص به أو بها لغير العاقل|his=الخاص به|"
    "s=حرف «إس»|and=و|or=أو|but=لكن|to=إلى / أداة قبل مصدر الفعل|of=من / للإضافة بين اسمين|in=في|at=عند / في|on=على / في|"
    "as=مثل / بينما / بصفته|by=بواسطة / بجانب / في موعد أقصاه|than=مِن للمقارنة|with=مع / باستخدام|for=لـ / لأجل / لمدة|"
    "do=يفعل / فعل مساعد للسؤال والنفي|does=يفعل / فعل مساعد للمفرد الغائب|did=فعل / فعل مساعد للماضي|"
    "have=يملك / فعل مساعد للزمن التام|has=يملك / فعل مساعد للزمن التام مع المفرد الغائب|had=كان لديه / فعل مساعد للماضي التام|"
    "will=سوف / فعل مساعد للمستقبل|would=سوف في الماضي أو في سياق افتراضي أو طلب مهذب|n't=علامة النفي|"
    "i'm=أنا، اختصار لـ I am|it's=إنه / إنها، اختصار لـ it is أو it has|don't=لا، اختصار لـ do not|doesn't=لا، اختصار لـ does not|"
    "didn't=لم، اختصار لـ did not|can't=لا يستطيع، اختصار لـ cannot|couldn't=لم يستطع، اختصار لـ could not|"
    "won't=لن، اختصار لـ will not|wouldn't=لن في سياق افتراضي أو ماضٍ، اختصار لـ would not|"
    "we're=نحن، اختصار لـ we are|they're=هم، اختصار لـ they are|you're=أنت، اختصار لـ you are|"
    "what=ماذا / ما|which=أيّ / الذي|who=مَن / الذي|that=ذلك / أنّ / الذي|this=هذا / هذه|where=أين / حيث|"
    "up=إلى الأعلى|down=إلى الأسفل|out=إلى الخارج|off=بعيدًا / خارج التشغيل|back=إلى الخلف / عائدًا"
).split('|'))


def normalize(word):
    return word.lower().replace('’', "'").replace('‘', "'").replace('‑', '-')


def further_split(sentence):
    start = 0
    for match in QUOTED_BREAK.finditer(sentence):
        if match[1] == '.' and ABBREVIATION.search(sentence[:match.start()+1]):
            continue
        part = sentence[start:match.end()].strip()
        if part:
            yield part
        start = match.end()
    if sentence[start:].strip():
        yield sentence[start:].strip()


def corpus():
    splitter = pysbd.Segmenter(language='en', clean=False)
    catalog = json.loads((ROOT / 'content/knowledge/index.json').read_text())
    entries = {}
    for item in catalog['items']:
        uid = item['id']
        content = json.loads((ROOT / f'public/knowledge/entries/{uid}.json').read_text())
        entries[uid] = [[[part for sentence in splitter.segment(paragraph) for part in further_split(sentence)]
                         for paragraph in chapter['paragraphs']]
                        for chapter in content['chaptersData']]
    return entries


def dictionary(archive_path, needed):
    if not archive_path:
        return {}
    with ZipFile(archive_path) as archive:
        def open_named(suffix):
            return archive.read(next(name for name in archive.namelist() if name.endswith(suffix)))

        index = open_named('.idx')
        raw = gzip.decompress(open_named('.dict.dz'))
        rows = []
        result = defaultdict(list)
        cursor = 0
        while cursor < len(index):
            end = index.index(b'\0', cursor)
            word = normalize(index[cursor:end].decode('utf-8'))
            offset, size = struct.unpack_from('>II', index, end + 1)
            rows.append((offset, size))
            if word in needed:
                result[word].append((offset, size))
            cursor = end + 9
        suffixes = [name for name in archive.namelist() if name.endswith('.syn')]
        if suffixes:
            synonyms = archive.read(suffixes[0]); cursor = 0
            while cursor < len(synonyms):
                end = synonyms.index(b'\0', cursor)
                word = normalize(synonyms[cursor:end].decode('utf-8'))
                if word in needed:
                    result[word].append(rows[struct.unpack_from('>I', synonyms, end + 1)[0]])
                cursor = end + 5
    return {word: [raw[offset:offset+size].decode('utf-8') for offset,size in senses]
            for word,senses in result.items()}


def render(model, texts, target_mode='sentence'):
    source = sentencepiece.SentencePieceProcessor(model_file=str(model / 'source.spm'))
    target = sentencepiece.SentencePieceProcessor(model_file=str(model / 'target.spm'))
    translator = ctranslate2.Translator(str(model), device='cpu', compute_type='int8', inter_threads=2, intra_threads=2)
    all_text = list(dict.fromkeys(texts))
    results = {}
    for start in range(0, len(all_text), 200):
        batch = all_text[start:start+200]
        pieces = [tokens+['</s>'] for tokens in source.encode(batch, out_type=str)]
        translations = translator.translate_batch(pieces, max_batch_size=720, batch_type='tokens', beam_size=3,
                                                   no_repeat_ngram_size=3, max_decoding_length=220)
        for text, translation in zip(batch, translations):
            value = target.decode(translation.hypotheses[0]).strip()
            results[text] = value if value else None
        print(target_mode, start+len(batch), '/', len(all_text), flush=True)
    return results


def compact_json(path, value):
    path.write_text(json.dumps(value, ensure_ascii=False, separators=(',', ':'))+'\n')


def apply_overrides(uid, entry, overrides):
    local = set()
    for chapter in entry['paragraphs']:
        for paragraph in chapter:
            for sentence in paragraph:
                local.update(normalize(match[0]) for match in WORD.finditer(sentence[0]))
                reviewed = overrides['sentences'].get(sentence[0])
                if reviewed:
                    sentence[:] = [sentence[0], reviewed, True]
    edition = overrides['storyWords'].get(uid, {})
    for word in local:
        value = edition.get(word) or overrides['words'].get(word)
        if value:
            entry['glossary'][word] = [value, False]
    return entry


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('model', type=Path)
    parser.add_argument('--dictionary', type=Path)
    parser.add_argument('--lexicon', type=Path, help='A JSON map of English terms to Arabic dictionary meanings')
    parser.add_argument('--plan', type=Path, help='Write original sentence segmentation before starting translation')
    parser.add_argument('--plan-only', action='store_true')
    parser.add_argument('--refresh-overrides', action='store_true', help='Apply editorial corrections without regenerating translations')
    parser.add_argument('--reuse-translations', action='store_true', help='Reuse unchanged sentence translations from the generated files')
    args = parser.parse_args()
    overrides = json.loads((ROOT / 'content/knowledge/reader-overrides.json').read_text())
    out = ROOT / 'public/knowledge/reader'
    if args.refresh_overrides:
        for path in out.glob('kl-*.json'):
            compact_json(path,apply_overrides(path.stem,json.loads(path.read_text()),overrides))
        return
    entries = corpus()
    if args.plan:
        compact_json(args.plan, entries)
    if args.plan_only:
        return
    sentences = [line for chapters in entries.values() for chapter in chapters for paragraph in chapter for line in paragraph]
    forms = defaultdict(Counter)
    for line in sentences:
        for match in WORD.finditer(line):
            forms[normalize(match[0])][match[0]] += 1
    words = {word: GRAMMAR[word] for word in forms if word in GRAMMAR}
    if args.lexicon:
        words.update({word: meaning for word,meaning in json.loads(args.lexicon.read_text()).items()
                      if word in forms and word not in words})
    for word, definitions in dictionary(args.dictionary, forms.keys()-words.keys()).items():
        senses = []
        for definition in definitions:
            for sense in re.findall(r'[\u0621-\u064a][\u0621-\u065f\u0670\sـ]*', definition):
                meaning = ' '.join(sense.split())
                if len(meaning) > 1 and meaning not in senses:
                    senses.append(meaning)
        if senses:
            words[word] = ' / '.join(senses[:4])
    missing = {word: counts.most_common(1)[0][0] for word,counts in forms.items()
               if word not in words and not word[0].isnumeric()}
    translations = {}
    if args.reuse_translations:
        for path in out.glob('kl-*.json'):
            existing = json.loads(path.read_text())
            translations.update({line[0]:line[1] for chapter in existing['paragraphs'] for paragraph in chapter for line in paragraph})
    new_sentences = [sentence for sentence in sentences if sentence not in translations]
    if new_sentences:
        translations.update(render(args.model, new_sentences))
    machine_words = render(args.model, list(missing.values()), 'word')
    for word, preferred in missing.items():
        value = machine_words[preferred]
        words[word] = value if value and ARABIC.search(value) else None
    print('Sentence translations with Arabic script:',sum(bool(text and ARABIC.search(text)) for text in translations.values()),'of',len(translations))
    out.mkdir(exist_ok=True)
    for uid, chapters in entries.items():
        local = {normalize(match[0]) for chapter in chapters for paragraph in chapter for text in paragraph for match in WORD.finditer(text)}
        compact_json(out/f'{uid}.json', apply_overrides(uid, {
            'paragraphs': [[[[sentence, translations[sentence]] for sentence in paragraph] for paragraph in chapter] for chapter in chapters],
            'glossary': {word: [words[word], word in missing] for word in sorted(local) if words.get(word)},
        }, overrides))


if __name__ == '__main__':
    main()
