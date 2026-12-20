#!/usr/bin/env python3
import json, os, shutil, glob
CAND='/home/hatch/workspace/your_files/tainan-island-candidates'
OUT='/home/hatch/workspace/tainan-arch-island/outlines'
os.makedirs(OUT,exist_ok=True)
unselected={'大東門','天壇','永樂市場','大東夜市','研森','泰嘉璞日'}
dirs={'history':'heritage-outlines','dining':'food-outlines','modern':'modern-outlines','contemporary':'contemporary-outlines','festival':'festival-outlines'}
for i,(k,d) in enumerate(dirs.items(),1):
    items=[x for x in json.load(open(f'{CAND}/island{i}.json')) if not any(u in x['name'] for u in unselected)]
    # build name->svg from data.json if available
    mapping={}
    dj=f'{CAND}/{d}/data.json'
    if os.path.exists(dj):
        data=json.load(open(dj))
        if isinstance(data,dict):
            for slug,v in data.items():
                if isinstance(v,dict):
                    zh=v.get('zh') or v.get('name') or ''
                    ol=v.get('outline') or v.get('svg') or f'outlines/{slug}.svg'
                    if zh: mapping[zh]=ol
        else:
            for v in data:
                if isinstance(v,dict):
                    zh=v.get('zh') or v.get('name') or ''
                    ol=v.get('outline') or v.get('svg') or ''
                    if zh and ol: mapping[zh]=ol
    svgs=sorted(glob.glob(f'{CAND}/{d}/outlines/*.svg'))
    print(k,'items',len(items),'svgs',len(svgs),'mapped',len(mapping))
    for idx,item in enumerate(items,1):
        src=None
        if item['name'] in mapping:
            src=f"{CAND}/{d}/{mapping[item['name']]}"
        else:
            # fuzzy: first 4 chars
            for zh,ol in mapping.items():
                if zh[:3]==item['name'][:3] or zh in item['name'] or item['name'].split('（')[0] in zh: src=f"{CAND}/{d}/{ol}";break
        if not src or not os.path.exists(src):
            print(' MISSING',idx,item['name']); continue
        colored=src.replace('/outlines/','/colored/')
        if os.path.exists(colored): src=colored
        shutil.copy(src,f'{OUT}/{k}-{idx:02d}.svg')
print('copied',len(glob.glob(OUT+'/*.svg')))
