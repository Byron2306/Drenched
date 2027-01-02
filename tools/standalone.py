"""Build an offline game with embedded textures, sound and scripts."""
import base64,mimetypes,pathlib,sys
root=pathlib.Path(__file__).resolve().parents[1]
def uri(path):
    return f'data:{mimetypes.guess_type(path)[0]};base64,'+base64.b64encode((root/path).read_bytes()).decode()
paths=[str(f.relative_to(root)) for d in ['pixel','audio'] for f in sorted((root/'assets'/d).iterdir()) if f.name not in {'title.png','cover.jpg','spill.jpg'}]
# Keep the large payload out of the JS parser and code cache. Materialise
# one binary Blob at a time. The URL survives scene changes and is released
# by the browser when the document closes.
assets=["""<script>
const embedded=Object.create(null);
function unpackAsset(){
 const node=document.currentScript.previousElementSibling, raw=node.textContent;
 const bytes=Uint8Array.fromBase64?Uint8Array.fromBase64(raw):decode64(raw);
 embedded[node.dataset.path]=URL.createObjectURL(new Blob([bytes],{type:node.dataset.mime}));
 node.remove();document.currentScript.remove();
}
function decode64(raw){
 const data=atob(raw), out=new Uint8Array(data.length);
 for(let i=0;i<data.length;i++)out[i]=data.charCodeAt(i);
 return out;
}
</script>"""]
for path in paths:
    mime=mimetypes.guess_type(path)[0]
    data=base64.b64encode((root/path).read_bytes()).decode()
    assets.append(f'<script type="application/octet-stream" data-path="{path}" data-mime="{mime}">{data}</script><script>unpackAsset()</script>')
html=(root/'index.html').read_text()
html=html.replace("src/sfx.js?v=44c","src/sfx.js").replace("src/main.js?v=44c","src/main.js")
css=(root/'src/style.css').read_text()
for name in ['cover.jpg','spill.jpg']:
    if "../assets/pixel/"+name not in css: continue
    css=css.replace('../assets/pixel/'+name,uri('assets/pixel/'+name))
html=html.replace('<link rel="stylesheet" href="src/style.css?v=44c">','<style>'+css+'</style>')
html=html.replace('<link rel="stylesheet" href="src/final.css?v=44c">','<style>'+(root/'src/final.css').read_text()+'</style>')
for name in ['sfx','main']:
    code=(root/f'src/{name}.js').read_text()
    if name=='sfx': code=code.replace('fetch(path)','fetch(embedded[path])')
    else: code=code.replace("im.src='assets/pixel/'+src;", "im.src=embedded['assets/pixel/'+src];")
    prefix=''.join(assets) if name=='sfx' else ''
    html=html.replace(f'<script src="src/{name}.js"></script>',prefix+'<script>'+code+'</script>')
pathlib.Path(sys.argv[1]).write_text(html)
