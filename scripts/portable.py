"""Build a single local HTML menu from reviewed website assets."""
from pathlib import Path
import base64,json,mimetypes,sys
root=Path(__file__).resolve().parents[1]
def url(name):
    source=Path(sys.argv[2]) if len(sys.argv)>2 and name=='assets/menu/Deconart.pdf' else root/name
    data=base64.b64encode(source.read_bytes()).decode()
    return f'data:{mimetypes.guess_type(name)[0]};base64,{data}'
html=(root/'menu.html').read_text().replace('<link rel="stylesheet" href="assets/menu/studio.css">','<style>'+(root/'assets/menu/studio.css').read_text().replace('../brand/deconart-logo.png','assets/brand/deconart-logo.png')+'</style>').replace('href="index.html"','href="#menu"').replace('download>','download="Deconart.pdf">')
html=html.replace('href="https://smartdoor.ge/collections/smart-home-components"','href="Smart-Door-Home.html"')
for a in ['assets/brand/smart-door-ka.png','assets/menu/bath-layout.svg','assets/menu/bath-shelves.svg','Smartdoor-font.woff2','assets/brand/deconart-logo.png','assets/brand/deconart-logo.webp','assets/menu/Deconart.pdf']:
    html=html.replace(a,url(a))
html=html.replace('src="assets/menu/hall-v3.jpg"','')
files={str(p.relative_to(root)):url(str(p.relative_to(root))) for p in (root/'assets').glob('*/*.jpg') if not p.stem.endswith("-v2") and p.stem not in ['bath-v7','bath-v6','bath-ceramic-v6','bath-v5','bath-ribbed','bath-v3','bath-v4','bath-ceramic','doors-oak','sage-mist','glacier','pearl','0894','0904','0895','bed','bath','floor','shower']}
js=(root/'assets/menu/menu.js').read_text().replace("const asset=k=>'assets/menu/'+k+'.jpg';","const asset=k=>files['assets/menu/'+k+'.jpg'];")
files.update({f'assets/menu/{p.name}':url(f'assets/menu/{p.name}') for p in (root/'assets/menu').glob('card-*.webp')})
js=js.replace("const cardAsset=k=>'assets/menu/card-'+k+'.webp';","const cardAsset=k=>files['assets/menu/card-'+k+'.webp'];")
js=js.replace("""src="assets/finishes/'+f.toLowerCase().replaceAll(' ','-')+'.jpg" """.strip(),"""src="'+files['assets/finishes/'+f.toLowerCase().replaceAll(' ','-')+'.jpg']+'" """.strip())
for k in ['a','b']:
    js=js.replace('src="assets/menu/\'+'+k+'+\'.jpg"','src="\'+asset('+k+')+\'"')
html=html.replace('<script src="assets/brand/icons.js"></script>','<script>'+(root/'assets/brand/icons.js').read_text()+'</script>')
js=js.replace("const finishImage=file=>'assets/finishes/'+file+'.jpg';","const finishImage=file=>files['assets/finishes/'+file+'.jpg'];")
out=Path(sys.argv[1])
out.write_text(html.replace('<script src="assets/menu/menu.js"></script>','<script>const files='+json.dumps(files)+';\n'+js+'</script>'))
