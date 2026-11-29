#!/usr/bin/env python3
"""Lightweight local preview server for ZAELZO Maison de Parfum supporting clean routes."""
import http.server
import os
import socketserver
from urllib.parse import urlparse

PORT = int(os.environ.get("PORT", "4173"))
ROOT = os.path.dirname(os.path.abspath(__file__))


class ZaelzoHandler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=ROOT, **kwargs)

    def do_GET(self):
        parsed = urlparse(self.path)
        clean_path = parsed.path.rstrip("/")
        if clean_path == "/favicon.ico":
            self.path = "/favicon.svg"
            return super().do_GET()
        # Support clean paths without trailing slash (e.g., /login -> /login/index.html)
        if clean_path and "." not in os.path.basename(clean_path):
            candidate = os.path.join(ROOT, clean_path.lstrip("/"), "index.html")
            if os.path.isfile(candidate):
                self.path = clean_path + "/index.html" + (f"?{parsed.query}" if parsed.query else "")
        return super().do_GET()

    def end_headers(self):
        self.send_header("Cache-Control", "no-store, must-revalidate")
        super().end_headers()


class ReusableTCPServer(socketserver.TCPServer):
    allow_reuse_address = True


if __name__ == "__main__":
    with ReusableTCPServer(("0.0.0.0", PORT), ZaelzoHandler) as httpd:
        print(f"ZAELZO preview server listening on http://localhost:{PORT}", flush=True)
        httpd.serve_forever()
