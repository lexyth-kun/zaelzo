#!/usr/bin/env python3
"""Lightweight local preview server for ZAELZO Maison de Parfum supporting clean routes."""
import http.server
import os
from pathlib import Path
from urllib.parse import urlsplit

PORT = int(os.environ.get("PORT", "4173"))
ROOT = os.path.dirname(os.path.abspath(__file__))


class ZaelzoHandler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=ROOT, **kwargs)

    def respond(self, status, content_type, body):
        self.send_response(status)
        self.send_header("Content-Type", content_type + "; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        if self.command != "HEAD":
            self.wfile.write(body)

    def serve_preview(self):
        path = urlsplit(self.path).path
        if path == "/api" or path.startswith("/api/"):
            # Match the D1-unavailable response used by the store and admin UI.
            return self.respond(501, "application/json", b'{"ok":false,"fallback":true}')
        if self.command not in ("GET", "HEAD"):
            return self.respond(405, "text/plain", b"Method not allowed")

        target = Path(self.translate_path(path))
        if target.is_dir() and (target / "index.html").is_file():
            # Keep clean routes such as /collection?gender=Unisex in the browser.
            self.path = path.rstrip("/") + "/index.html"
        elif not target.is_file() or path.endswith("/"):
            # Never expose directory listings or return HTML for missing assets.
            if not target.suffix or target.suffix.lower() in (".htm", ".html") or (
                "text/html" in self.headers.get("Accept", "")
            ):
                return self.respond(404, "text/html", Path(ROOT, "404.html").read_bytes())
            return self.respond(404, "text/plain", b"Not found")

        if self.command == "HEAD":
            return super().do_HEAD()
        return super().do_GET()

    do_GET = do_HEAD = do_POST = do_PUT = do_DELETE = do_PATCH = serve_preview

    def end_headers(self):
        self.send_header("Cache-Control", "no-store, must-revalidate")
        super().end_headers()


if __name__ == "__main__":
    with http.server.ThreadingHTTPServer(("0.0.0.0", PORT), ZaelzoHandler) as httpd:
        print(f"ZAELZO preview server listening on http://localhost:{PORT}", flush=True)
        httpd.serve_forever()
