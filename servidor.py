"""Álbum local. Solo se exponen recursos conocidos y fotos numeradas."""
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlsplit, unquote
import json, mimetypes, re, shutil, webbrowser, io, sys, threading
from functools import lru_cache

ROOT = Path(__file__).resolve().parent
FOTOS = ROOT / 'Fotos'
FOTOS.mkdir(exist_ok=True)
NAME = re.compile(r'F([0-9]{1,12})\.(jpg|jpeg|png|webp)', re.I | re.ASCII)
STATIC = {'index.html','script.js','style.css','Caveat_700Bold.ttf','muestra.jpg','pinza.svg'}
try:
    from PIL import Image, ImageOps
except ImportError:
    Image = None

def catalog():
    files = {}
    for p in sorted(FOTOS.iterdir()):
        m = NAME.fullmatch(p.name)
        if m and not p.is_symlink() and p.is_file():
            try:
                stat = p.stat()
            except OSError:
                continue
            files.setdefault(int(m[1]), [p.name, f'{stat.st_mtime_ns}-{stat.st_size}'])
    return [files[k] for k in sorted(files)]

slots = threading.Semaphore(2)
@lru_cache(maxsize=120)
def thumbnail(path, version):
    with slots, Image.open(path) as im:
        im.draft('RGB',(640,640))
        im.thumbnail((1280,1280))
        small = ImageOps.fit(ImageOps.exif_transpose(im).convert('RGB'), (520,520))
        out = io.BytesIO()
        small.save(out, 'JPEG', quality=86)
        return out.getvalue()

class Handler(BaseHTTPRequestHandler):
    def log_message(self,*args):
        pass

    def respond(self, kind, size, cache=False):
        self.send_response(200)
        self.send_header('Content-Type',kind)
        self.send_header('Content-Length',str(size))
        self.send_header('Cache-Control','private, max-age=3600' if cache else 'no-store')
        self.send_header('Cross-Origin-Resource-Policy','same-origin')
        self.send_header('X-Content-Type-Options','nosniff')
        self.end_headers()

    def do_GET(self):
        if self.headers.get('Host') != f'127.0.0.1:{self.server.server_port}':
            return self.send_error(403)
        url = urlsplit(self.path)
        name = unquote(url.path[1:]) or 'index.html'
        try:
            if name == 'fotos.json':
                data = json.dumps(catalog()).encode()
                self.respond('application/json',len(data))
                return self.wfile.write(data)
            folder, _, file = name.partition('/')
            photo = folder in ('mini','Fotos') and NAME.fullmatch(file)
            if photo:
                path = FOTOS / file
                if path.is_symlink():
                    return self.send_error(404)
                if folder == 'mini' and Image:
                    try:
                        data = thumbnail(path,path.stat().st_mtime_ns)
                    except Exception:
                        pass
                    else:
                        self.respond('image/jpeg',len(data),True)
                        return self.wfile.write(data)
            elif name in STATIC:
                path = ROOT / name
            else:
                return self.send_error(404)
            with path.open('rb') as f:
                self.respond(mimetypes.guess_type(path.name)[0] or 'application/octet-stream',path.stat().st_size,bool(photo))
                shutil.copyfileobj(f,self.wfile)
        except ConnectionError:
            pass
        except OSError:
            self.send_error(404)

if __name__ == '__main__':
    with ThreadingHTTPServer(('127.0.0.1',0),Handler) as server:
        address = f'http://127.0.0.1:{server.server_port}/'
        print('Abre',address,' | Ctrl+C para cerrar',flush=True)
        if '--sin-navegador' not in sys.argv:
            webbrowser.open(address)
        try:
            server.serve_forever()
        except KeyboardInterrupt:
            pass
