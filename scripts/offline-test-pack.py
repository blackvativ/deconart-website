"""Run after menu-preview.py. Only include the approved local customer previews."""
from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED
import sys

root = Path(__file__).resolve().parents[1]
out = root / 'preview-output'
partner = Path(sys.argv[1]) if len(sys.argv)>1 else root.parent / 'Smart-Door-Home.html'
files = {
    'Example.html':out/'Example.html',
    'Deconart-Menu.html':out/'Deconart-Menu.html',
    'Smart-Door-Home.html':partner,
    'Deconart.pdf':out/'Deconart.pdf',
}
if not all(path.is_file() for path in files.values()):
    raise SystemExit('Run the previews and supply the Smart Door HTML first.')
if 'Deconart-Menu.html#quote=DA1-' not in files['Example.html'].read_text():
    raise SystemExit('Sample quote missing')
if 'id="plans"' not in partner.read_text():
    raise SystemExit('Check the standalone Smart Door export')
archive = out/'Decon-Art-Test.zip'
with ZipFile(archive,'w',ZIP_DEFLATED,compresslevel=2) as pack:
    for name,path in files.items():
        pack.write(path,name)
with ZipFile(archive) as pack:
    if pack.testzip() is not None or set(pack.namelist())!=set(files):
        raise SystemExit('Archive validation failed')
print('PASS offline bundle',archive.name)
