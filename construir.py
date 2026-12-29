"""Genera el sitio estático en una carpeta nueva para GitHub Pages."""
import json, shutil, hashlib
from pathlib import Path
from concurrent.futures import ThreadPoolExecutor
from PIL import Image, ImageOps
from servidor import catalog, ROOT, FOTOS, STATIC

OUT=ROOT/'_site'

def convert(row):
    name,_=row
    src=FOTOS/name
    digest=hashlib.sha256(src.read_bytes()).hexdigest()
    target=src.stem+'-'+digest[:16]+'.webp'
    with Image.open(src) as original:
        original.draft('RGB',(1800,1800))
        original.thumbnail((1800,1800))
        photo=ImageOps.exif_transpose(original).convert('RGB')
        photo.info.clear()
        photo.save(OUT/'Fotos'/target,quality=82,method=3)
        ImageOps.fit(photo,(520,520)).save(OUT/'mini'/target,quality=80,method=3)
    return [target,digest[:16]]

def portada():
    # Los dos retratos se publican por separado del listado del álbum.
    css = []
    for stem, side in [('tu','left'),('yo','right')]:
        candidates = sorted(p for p in FOTOS.iterdir()
                            if p.is_file() and not p.is_symlink()
                            and p.stem.lower() == stem
                            and p.suffix.lower() in ('.jpg','.jpeg','.png','.webp'))
        if not candidates:
            continue
        src = candidates[0]
        target = stem + '-' + hashlib.sha256(src.read_bytes()).hexdigest()[:16] + '.webp'
        with Image.open(src) as im:
            im.draft('RGB',(720,720))
            image = ImageOps.fit(ImageOps.exif_transpose(im).convert('RGB'),(720,720))
            image.info.clear()
            image.save(OUT/target, quality=88)
        css.append('.souvenir.' + side + ' .photo{background:url(' + target + ') center/cover no-repeat}')
    if css:
        css.append("""
@media(max-width:800px){
  .lineup{margin-top:74px;padding-top:clamp(166px,48vw,218px)}
  .lineup:before,.lineup:after{display:none}
  .souvenir{display:block;width:clamp(94px,30vw,141px);top:-12px;padding:6px}
  .souvenir:before{width:23%}
  .souvenir.left{left:29%}
  .souvenir.right{left:71%}
  .souvenir i{font-size:19px}
  #entry:before{display:none}
  #entry{padding-top:15px}
  #entry .letter{height:54px}
}
""")
        with (OUT/'style.css').open('a', encoding='utf8') as f:
            f.write('\n'+'\n'.join(css))

def build():
    OUT.mkdir()
    for folder in ['mini','Fotos']:
        (OUT/folder).mkdir()
    for name in STATIC:
        shutil.copyfile(ROOT/name,OUT/name)
    portada()
    with ThreadPoolExecutor(max_workers=3) as pool:
        rows=list(pool.map(convert,catalog()))
    (OUT/'fotos.json').write_text(json.dumps(rows),encoding='utf8')
    print(len(rows),'fotos preparadas')
if __name__=='__main__':
    build()
