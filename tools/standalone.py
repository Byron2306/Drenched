"""Build an offline game with embedded textures, sound and scripts."""
import base64,json,mimetypes,pathlib,sys
root=pathlib.Path(__file__).resolve().parents[1]
def uri(path):
    return f'data:{mimetypes.guess_type(path)[0]};base64,'+base64.b64encode((root/path).read_bytes()).decode()
paths=[str(f.relative_to(root)) for d in ['pixel','audio'] for f in sorted((root/'assets'/d).iterdir()) if f.name!='title.png']
assets=json.dumps({path:uri(path) for path in paths})
html=(root/'index.html').read_text()
css=(root/'src/style.css').read_text().replace('../assets/pixel/title.png',uri('assets/pixel/title.png'))
html=html.replace('<link rel="stylesheet" href="src/style.css">','<style>'+css+'</style>')
for name in ['sfx','main']:
    code=(root/f'src/{name}.js').read_text()
    if name=='sfx': code='const embedded='+assets+';\n'+code.replace('fetch(path)','fetch(embedded[path])')
    else: code=code.replace("im.src='assets/pixel/'+src;", "im.src=embedded['assets/pixel/'+src];")
    html=html.replace(f'<script src="src/{name}.js"></script>','<script>'+code+'</script>')
pathlib.Path(sys.argv[1]).write_text(html)
