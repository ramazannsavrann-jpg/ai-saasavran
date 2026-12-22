# Yalnız simülatör testi: güncelleme bilgisini ve paketi yerelden verir. Hangi paketin sunulacağı "aktif" dosyasında.
import hashlib, http.server, json, os, sys, urllib.parse
D = sys.argv[1]
class H(http.server.BaseHTTPRequestHandler):
    def do_GET(self):
        q = urllib.parse.parse_qs(urllib.parse.urlparse(self.path).query); z = q.get("zip", [None])[0]
        no = open(os.path.join(D, "aktif")).read().strip()
        b = open(os.path.join(D, f"{int(z or no)}.zip"), "rb").read()
        if not z: b = json.dumps({"no": int(no), "sha256": hashlib.sha256(b).hexdigest()}).encode()
        self.send_response(200); self.send_header("content-type", "application/zip" if z else "application/json")
        self.send_header("content-length", str(len(b))); self.end_headers(); self.wfile.write(b)
http.server.ThreadingHTTPServer(("127.0.0.1", 8099), H).serve_forever()
