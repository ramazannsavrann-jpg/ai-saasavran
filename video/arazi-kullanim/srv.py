import http.server,os,sys
os.chdir('/home/claude/kv/web')
class H(http.server.SimpleHTTPRequestHandler):
  def do_GET(s):
    p=s.path.split('?')[0]
    if not os.path.isfile('.'+p): s.path='/index.html'
    super().do_GET()
  def log_message(s,*a):pass
http.server.ThreadingHTTPServer(('127.0.0.1',8081),H).serve_forever()
