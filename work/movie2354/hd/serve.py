from http.server import BaseHTTPRequestHandler,ThreadingHTTPServer
from pathlib import Path
import shutil
class Viewer(BaseHTTPRequestHandler):
 def do_GET(self):
  name=self.path.split('?')[0]
  if name not in ('/','/old'):
   self.send_error(404);return
  f=Path('../../outputs')/('金伞流光_高清互动版.html' if name=='/' else '金伞流光_录屏互动版.html')
  self.send_response(200)
  self.send_header('Content-Type','text/html; charset=utf-8')
  self.send_header('Cache-Control','no-store')
  self.send_header('Content-Length',str(f.stat().st_size))
  self.end_headers()
  with f.open('rb') as inp:shutil.copyfileobj(inp,self.wfile)
ThreadingHTTPServer(('127.0.0.1',8659),Viewer).serve_forever()
