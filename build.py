#!/usr/bin/env python3
"""Build Tainan island from Taichung original coding: replace DATA/ISLANDS/BRIDGES/buildSite/music/texts."""
import json, re, shutil, os
SRC='/home/hatch/workspace/taichung-arch-island/index.html'
CAND='/home/hatch/workspace/your_files/tainan-island-candidates'
OUT='/home/hatch/workspace/tainan-arch-island'
s=open(SRC).read()

# selected 105 names order from 勾選105件.md parse lines
sel=open(f'{CAND}/勾選105件.md').read()
# island jsons in order; filter unselected
unselected={'大東門','天壇','永樂市場','大東夜市','研森','泰嘉璞日'}
keys=['history','dining','modern','contemporary','festival']
data={}
for i,k in enumerate(keys,1):
    items=json.load(open(f'{CAND}/island{i}.json'))
    keep=[]
    for d in items:
        name=d['name']
        if any(u in name for u in unselected): continue
        keep.append(d)
    data[k]=keep
    print(k,len(keep))

# outline mapping: outlines/<key>-<no>.svg must exist (copied by assemble step); feat from desc first clause
DATA={}
for k,items in data.items():
    arr=[]
    for idx,d in enumerate(items,1):
        photo=d.get('photo',''); official=d.get('official','')
        src=f"照片 Photo {photo}｜官方／原始出處 Official source：{official}" if official and official!='待查' else f"照片 Photo {photo}｜官方／原始出處 Official source：待查 To be verified"
        arr.append({
          'island':k,'name':d['name'],'en':d.get('en',''),
          'meta':d.get('year') or d.get('meta',''),
          'feat':(d.get('desc','')[:28]+'\n'+d.get('descEn',d.get('endesc',''))[:60]),
          'architect':d.get('architect','—'),
          'history':d.get('desc',''),'historyEn':d.get('descEn',d.get('endesc','')),
          'source':src,'outline':f'outlines/{k}-{idx:02d}.svg'})
    DATA[k]=arr

ISLANDS="""const ISLANDS=[
 {k:'history',zh:'時光古蹟島',en:'History · 18',x:0,y:-430,c:'#B5523C',land:'#E8C9A0'},
 {k:'dining',zh:'美食市場島',en:'Food · 20',x:-470,y:-60,c:'#E8A04A',land:'#FBE09A'},
 {k:'modern',zh:'現代島',en:'Modern · 20',x:470,y:-60,c:'#3DA764',land:'#A8E6CF'},
 {k:'contemporary',zh:'當代島',en:'Contemporary · 27',x:-320,y:380,c:'#7DB8E8',land:'#B8D9F0',rx:6.4,rz:5.6},
 {k:'festival',zh:'節慶島',en:'Festival · 20',x:340,y:380,c:'#E4572E',land:'#F6C46E'}];"""

bridges=json.load(open(f'{CAND}/bridges.json'))
# a,b island indices: 曾文 當代-節慶 3-4, 安平 時光-美食0-1, 漁光 美食-當代1-3, 虎月 現代-當代2-3, 凌波 美食-現代1-2, 水月 節慶-時光4-0, 同安/枕木 decorative on contemporary 3-3
pairs=[(3,4),(0,1),(1,3),(2,3),(1,2),(4,0),(3,3),(3,3)]
BR=[]
for (a,b),d in zip(pairs,bridges):
    BR.append({'a':a,'b':b,'zh':d['name'],'en':d.get('en',''),'meta':d.get('link',''),'metaEn':'',
      'body':d.get('desc',''),'bodyEn':d.get('descEn',''),
      'src':f"照片 Photo {d.get('photo','')}｜官方／原始出處 Official source：{d.get('official','')}"})

def replace_between(s,start_marker,end_marker,new):
    i=s.index(start_marker); j=s.index(end_marker,i)
    return s[:i]+new+s[j:]

s=replace_between(s,'const ISLANDS=[','const PRITZKER',ISLANDS+'\n')
s=re.sub(r"const PRITZKER=\{.*?\};","const PRITZKER={};",s,count=1,flags=re.S)
s=replace_between(s,'const BRIDGES=[','let style=', 'const BRIDGES='+json.dumps(BR,ensure_ascii=False)+';\n')
# DATA is before BRIDGES? check order: ISLANDS, PRITZKER, BRIDGES ... DATA after? In taichung DATA after bridges? replace const DATA={...};\nlet style handled above would clobber. Verify:
print('DATA present', 'const DATA' in s)
s=replace_between(s,'const DATA=','const ISLANDS=','const DATA='+json.dumps(DATA,ensure_ascii=False)+';\n')
print('history in DATA', '安平古堡' in s, '台中州廳' in s)

# KINDS generic
s=re.sub(r'const KINDS=\{.*?\};',"const KINDS={history:[],dining:[],modern:[],contemporary:[],festival:[]};",s,count=1,flags=re.S)
s=s.replace("sites.forEach(s=>s.kind=KINDS[s.island][s.no-1]);","sites.forEach(s=>s.kind='outline');")
s=s.replace("'taichung-style'","'tainan-style'").replace("'taichung-stamps'","'tainan-stamps'")

# buildSite replacement: outline facade plane + plinth, style variants
new_build='''function buildSite(s){const g=new THREE.Group();g.position.set(s.x,GY,s.z);
 g.rotation.y=(s.col-2)*0.05;
 const frameC=style==='cute'?'#F28BB4':style==='block'?'#263238':style==='toy'?'#E4572E':'#2B2B2B';
 const baseC=style==='cute'?'#FDE9A8':style==='block'?'#7DB8E8':style==='toy'?'#F6C46E':'#E7DCC4';
 box(g,1.9,0.12,1.25,baseC,0,0.06,0);
 if(style==='block'){for(let i=-2;i<=2;i++)cyl(g,0.09,0.09,0.1,baseC,i*0.36,0.17,0.5,{seg:10});}
 box(g,1.78,1.32,0.16,'#FFFDF6',0,0.82,-0.06);
 const tex=new THREE.TextureLoader().load(s.outline,t=>{t.colorSpace=THREE.SRGBColorSpace;});
 const plane=new THREE.Mesh(new THREE.PlaneGeometry(1.72,1.2),
   new THREE.MeshStandardMaterial({map:tex,transparent:true,roughness:style==='toy'?0.25:0.8,side:THREE.DoubleSide}));
 plane.position.set(0,0.82,0.03);plane.castShadow=true;g.add(plane);
 /* 邊框線 3D frame (台南島標誌) */
 box(g,1.84,0.07,0.2,frameC,0,1.51,-0.02);box(g,1.84,0.07,0.2,frameC,0,0.13,-0.02);
 box(g,0.07,1.45,0.2,frameC,-0.92,0.82,-0.02);box(g,0.07,1.45,0.2,frameC,0.92,0.82,-0.02);
 if(style==='toy')sph(g,0.11,'#E4572E',0,1.68,0,{e:'#8F2D12'});
 if(style==='cute'){sph(g,0.1,'#F7B8CC',-0.92,1.62,0);sph(g,0.1,'#A9D7F5',0.92,1.62,0);}
 tree(g,-1.05,0.42,0.75);tree(g,1.05,0.42,0.65,'#5FA85C');
 return g;}
'''
i=s.index('function buildSite'); j=s.index('function personMesh')
s=s[:i]+new_build+s[j:]

# bridge types mapping to existing builders; decorative handled as short bridges (a==b offset in bridgePoint patch)
s=s.replace("const BRIDGE_TYPE=['greenArch','gaomei','hongyang','lovers','butterfly','wood'];",
            "const BRIDGE_TYPE=['gaomei','butterfly','hongyang','lovers','butterfly','wood','wood','greenArch'];")
s=s.replace("return new THREE.Vector3(A.cx+(B.cx-A.cx)*t,GY+0.12+Math.sin(t*Math.PI)*0.5,A.cz+(B.cz-A.cz)*t);",
            "if(b.a===b.b){const o=b.zh.includes('同安')?-2.2:2.2;return new THREE.Vector3(A.cx+o+(t-0.5)*3.2,GY+0.12+Math.sin(t*Math.PI)*0.35,A.cz+3.4);}\n return new THREE.Vector3(A.cx+(B.cx-A.cx)*t,GY+0.12+Math.sin(t*Math.PI)*0.5,A.cz+(B.cz-A.cz)*t);")

# texts
repl=[('台中建築島','台南建築島'),('TAICHUNG ARCHITECTURE ISLAND · 五島89件 WebGL 3D v17','TAINAN ARCHITECTURE ISLAND · 五島105件+8橋 WebGL 3D v1'),
('Taichung Architecture Island','Tainan Architecture Island'),('五島89件','五島105件+8橋'),
('台中海線 Taichung coast','台南海線 Tainan coast'),('梧棲、高美一帶的海線意象','安平、七股一帶的海線意象'),
('brand-new Taichung music','brand-new Tainan music')]
for a,b in repl: s=s.replace(a,b)
s=s.replace("btn('臺中觀光旅遊網","btn('臺南觀光旅遊網").replace("name||'台中'","name||'台南'")
s=re.sub(r'<p>台中造型橋六座：.*?</p>','<p>台南造型橋八座：曾文雙塔脊背／安平候鳥展翼／漁光拱橋／虎月吊橋／凌波紅塔／水月三拱／同安石拱／枕木跨橋，每座照照片輪廓與滴管色。<br><span class="en">Eight sculptural Tainan bridges, each traced from photos with eyedropper colours.</span></p>',s,flags=re.S)
s=re.sub(r"\[\['路思義教堂'.*?\]\]\.map"," [['安平古堡','#B5523C'],['赤崁樓','#C96F4A'],['林百貨','#8A6D4B'],['美術館2館','#E8E4DA'],['河樂廣場','#7DB8E8'],['奇美博物館','#F1DCB4'],['鹽水蜂炮','#E4572E'],['月津港燈節','#F6C46E']].map",s,flags=re.S)
s=s.replace('音樂為台中主題全新創作四編曲','音樂為台南主題全新創作四編曲（邊框線+滴管著色為台南島標誌）')
s=s.replace('WebGL 3D v17: five islands, 89 sites (History 18, Food 16, Modern 19, Contemporary 21, Festival 15)','WebGL 3D v1: five islands, 105 sites + 8 bridges (History 18, Food 20, Modern 20, Contemporary 27, Festival 20), outlined facades coloured by eyedropper from photos')
s=s.replace('新增十四座專屬色票 New dedicated palettes','專屬色票範例 Dedicated palettes (eyedropper)')
# about/mind/color sheets: replace counts text generically
s=re.sub(r'五島89件（時光18、美食16、現代19、當代21、節慶15）[^<]*','五島105件+8橋（時光18、美食20、現代20、當代27、節慶20），每件邊框線+滴管著色照照片輪廓，',s)
s=s.replace('最初上架：西元2026年12月16日','台南建築島 v1 · 待上架').replace('First launched: Dec 16, 2026 AD','Tainan Architecture Island v1 · pending launch')
# brand-new Tainan melodies (pentatonic, not Taichung tunes)
s=re.sub(r'const SONGS=\{.*?\};',"""const SONGS={
 japanese:{bpm:80,wave:'sine',vol:.13,mel:[74,76,79,81,79,76,74,72,74,76,79,84,81,79,76,null],bass:[50,null,57,null,55,null,57,null,50,null,57,null,53,null,57,null]},
 block:{bpm:140,wave:'square',vol:.045,mel:[86,88,91,88,89,88,86,84,86,88,91,96,93,91,88,86],bass:[62,null,69,null,64,null,69,null,62,null,69,null,65,null,69,null]},
 toy:{bpm:72,wave:'sine',vol:.15,mel:[81,null,84,null,86,null,84,81,79,null,81,null,76,null,null,null],bass:[53,null,null,null,58,null,null,null,53,null,null,null,60,null,null,null]},
 cute:{bpm:116,wave:'triangle',vol:.12,mel:[84,86,89,86,84,81,84,null,86,89,91,89,86,84,81,null],bass:[53,null,60,null,62,null,57,null,58,null,60,null,53,null,null,null]}};""",s,count=1,flags=re.S)
open(f'{OUT}/index.html','w').write(s)
print('written',len(s))
