# Icons, drawings and small helpers shared by the templates
import json
A=dict(wall='',satin='/_blob/5352705bd6cdb587fc95b0d217395b32',p1='/_blob/8c30db161198d24b72cb74f3c4fd6a99',p2='/_blob/6ea1316de4915130dcaaf1d09a96e93b',p3='/_blob/aec4f0d12495d19e8a96c05316723a7b',p4='/_blob/c58a29107de6a6b5a09f1c91d2ebb082',p5='/_blob/d09eb95a72d44be22ad80eac80f1b83f',p6='/_blob/d208d07305d49505f906513747c5975b',p7='/_blob/3ed31613934954af86a8fb33e5679d09',p8='/_blob/3bc4e34bc5876b36b195e4022bf44fc0')
def img(k,st,alt=''): return f'<img src="{A[k]}" alt="{alt}" style="display: block; object-fit: cover; {st}">'
def ln(d,s=20,w=1.6,st=''): return f'<svg width="{s}" height="{s}" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="{w}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="flex: none; {st}"><path d="{d}"></path></svg>'
I=dict(search='M9 3a6 6 0 1 1 0 12a6 6 0 0 1 0-12ZM13.500 13.500L17 17',wifi='M2.500 8a11 11 0 0 1 15 0M5.300 11a7 7 0 0 1 9.400 0M8.200 14a3 3 0 0 1 3.600 0',lib='M3 5h14v10H3ZM3 12.500l4-3.500 3.500 3 2.500-2 4 3',clock='M10 3a7 7 0 1 1 0 14a7 7 0 0 1 0-14ZM10 6v4l2.700 1.700',heart='M10 16S3.500 12 3.500 7.600A3.400 3.400 0 0 1 10 6.200a3.400 3.400 0 0 1 6.500 1.400C16.500 12 10 16 10 16Z',pin='M10 17s-5-5-5-9a5 5 0 0 1 10 0c0 4-5 9-5 9ZM10 6.300a1.700 1.700 0 1 1 0 3.400a1.700 1.700 0 0 1 0-3.400Z',share='M10 12.500V3M6.800 6L10 2.800 13.200 6M5 9H4v8h12V9h-1',minus='M5 10h10',x='M5.500 5.500l9 9M14.500 5.500l-9 9',grid='M3.500 3.500h5v5h-5ZM11.500 3.500h5v5h-5ZM3.500 11.500h5v5h-5ZM11.500 11.500h5v5h-5Z',plus='M10 4v12M4 10h12',cam='M3 6h9v8H3ZM12 9l5-2.500v7L12 11',ret='M16 5v5H5M8 7l-3 3 3 3')
SQ='M32 0C55 0 64 9 64 32S55 64 32 64S0 55 0 32S9 0 32 0Z'
G={ # name:(top,bottom,glyph with {c}=main colour,{s}=second)
'Files':('#5cb2f5','#1f74d8','<path d="M14 22a4 4 0 0 1 4-4h8l4 4h16a4 4 0 0 1 4 4v3H14Z" fill="{s}"></path><path d="M12 28h40l-2 15a4 4 0 0 1-4 3H18a4 4 0 0 1-4-3Z" fill="{c}"></path>'),
'Browser':('#ffffff','#dfe6ee','<circle cx="32" cy="32" r="19" fill="{a}"></circle><path d="M42 22L36 36 22 42 28 28Z" fill="{c}"></path><path d="M42 22L36 36 28 28Z" fill="{s}"></path>'),
'Mail':('#3f4a5c','#1c2431','<path d="M13 21h38v23H13Z" fill="{c}"></path><path d="M13 21l19 14 19-14" fill="none" stroke="{k}" stroke-width="2.600" stroke-linejoin="round"></path>'),
'Calendar':('#ffffff','#e9edf2','<path d="M0 0H64V18H0Z" fill="#e2503a" clip-path="url(#sq)"></path><text x="32" y="47" text-anchor="middle" font-size="27" font-weight="600" fill="{t}">22</text>'),
'Photos':('#f7b267','#e4572e','<circle cx="43" cy="22" r="6" fill="{c}"></circle><path d="M8 47L25 24 37 40 43 33 56 47Q46 54 32 54T8 47Z" fill="{c}"></path>'),
'Music':('#ff6b7d','#d61f4c','<path d="M17 28v8M24.500 21v22M32 15v34M39.500 23v18M47 28v8" stroke="{c}" stroke-width="4.200" stroke-linecap="round"></path>'),
'Notes':('#fff6d8','#f4d977','<path d="M18 22h28M18 31h28M18 40h17" stroke="{t}" stroke-width="3" stroke-linecap="round"></path>'),
'Messages':('#58d6a4','#149a6c','<path d="M32 15c11 0 19 7 19 16s-8 16-19 16c-2.500 0-4.800-.4-7-1l-8 4 2-7.500C15 39.500 13 35.500 13 31c0-9 8-16 19-16Z" fill="{c}"></path>'),
'Terminal':('#2a2e36','#0d0f13','<path d="M18 23l9 9-9 9M31 42h15" fill="none" stroke="{c}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"></path>'),
'Settings':('#aab4c1','#6c7785','<path d="M15 23h34M15 41h34" stroke="{c}" stroke-width="3.600" stroke-linecap="round"></path><circle cx="40" cy="23" r="6" fill="{c}"></circle><circle cx="24" cy="41" r="6" fill="{c}"></circle>')}
def icon(n,s):
    a,b,g=G[n]; i='g'+n
    g=g.replace('{c}','#ffffff').replace('{s}','#cfe6fb' if n=='Files' else '#ff6a4d').replace('{a}','#2b7fe0').replace('{k}','#6d7a8d').replace('{t}','#26303d' if n=='Calendar' else '#7d6420').replace('url(#sq)',f'url(#c{n})')
    return f'<svg viewBox="0 0 64 64" width="{s}" height="{s}" aria-hidden="true" style="display: block; filter: drop-shadow(0 3px 5px rgba(12,28,48,0.28))"><defs><linearGradient id="{i}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="{a}"></stop><stop offset="1" stop-color="{b}"></stop></linearGradient><clipPath id="c{n}"><path d="{SQ}"></path></clipPath></defs><path d="{SQ}" fill="url(#{i})"></path>{g}<path d="M32 .7C54.500 .7 63.300 9.500 63.300 32S54.500 63.300 32 63.300S.7 54.500 .7 32S9.500 .7 32 .7Z" fill="none" stroke="#ffffff" stroke-opacity="0.35" stroke-width="1.200"></path></svg>'
def page(name,title,fonts,body):
    open(R+name+'.dc.html','w').write(f'''<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>{title}</title>
<script src="./support.js"></script>
</head>
<body>
<x-dc>
<helmet>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?{fonts}&display=swap">
<style>
body{{margin:0}}
</style>
</helmet>
{body}
</x-dc>
<script type="text/x-dc" data-dc-script data-props='{{"$preview":{{"width":1440,"height":900}}}}'>
class Component extends DCLogic {{
  renderVals() {{ return {{}}; }}
}}
</script>
</body>
</html>
''')
BT='border: 0; background: none; color: inherit; font: inherit; padding: 0; cursor: pointer;'
