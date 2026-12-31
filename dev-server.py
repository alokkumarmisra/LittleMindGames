#!/usr/bin/env python3
"""Dev server for Little Mind Games that never lets stale files linger.

Why this exists
---------------
Plain `python -m http.server` sends no Cache-Control header. Chrome may then
apply *heuristic* HTTP caching, so after an edit the browser (and the app's
service worker, which revalidates through the same HTTP cache) can keep
serving OLD sw.js / CSS / JS for a long time. That is what made updated
builds "invisible" on localhost ports during development.

This server marks every response `Cache-Control: no-store`, so every request
hits disk and always serves the current files.

Usage
-----
    python dev-server.py [port]        (default port: 8765)

Run it from the project directory. Prefer this over `python -m http.server`
for all local testing.
"""
import os
import socket
import sys
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer


class DualStackHTTPServer(ThreadingHTTPServer):
    """Accept IPv6 and IPv4 (the old http.server accepted ::1 connections)."""
    address_family = socket.AF_INET6

    def server_bind(self):
        # Allow IPv4-mapped addresses on the IPv6 socket (Windows default is
        # already dual-stack; set it explicitly for other platforms).
        try:
            self.socket.setsockopt(socket.IPPROTO_IPV6, socket.IPV6_V6ONLY, 0)
        except OSError:
            pass
        super().server_bind()


class NoStoreHandler(SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header("Cache-Control", "no-store, must-revalidate")
        self.send_header("Pragma", "no-cache")
        self.send_header("Expires", "0")
        super().end_headers()


if __name__ == "__main__":
    port = int(sys.argv[1]) if len(sys.argv) > 1 else 8765
    print(f"Serving {os.getcwd()} on http://localhost:{port} (Cache-Control: no-store)")
    DualStackHTTPServer(("::", port), NoStoreHandler).serve_forever()