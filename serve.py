#!/usr/bin/env python3
"""Local static server for Relay.

Relay is a dependency-free static site. This tiny server only exists so that
the ES modules, fonts and images can be served from one local origin, and so
that `start.bat` / `start.sh` can open the right page in the browser.

Usage:
    python serve.py                 # http://127.0.0.1:4173
    python serve.py --port 8080
    python serve.py --no-open
"""

from __future__ import annotations

import argparse
import socket
import threading
import webbrowser
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

ROOT = Path(__file__).resolve().parent


class RelayHandler(SimpleHTTPRequestHandler):
    """Static handler with explicit MIME types and no-store caching for demos."""

    extensions_map = {
        **SimpleHTTPRequestHandler.extensions_map,
        ".html": "text/html; charset=utf-8",
        ".css": "text/css; charset=utf-8",
        ".js": "text/javascript; charset=utf-8",
        ".mjs": "text/javascript; charset=utf-8",
        ".json": "application/json; charset=utf-8",
        ".svg": "image/svg+xml",
        ".png": "image/png",
        ".jpg": "image/jpeg",
        ".jpeg": "image/jpeg",
        ".webp": "image/webp",
        ".woff2": "font/woff2",
        ".ico": "image/x-icon",
    }

    def end_headers(self) -> None:
        self.send_header("Cache-Control", "no-store")
        self.send_header("X-Content-Type-Options", "nosniff")
        super().end_headers()

    def log_message(self, fmt: str, *args) -> None:  # quieter console output
        if args and str(args[1]).startswith(("4", "5")):
            super().log_message(fmt, *args)


def port_is_free(host: str, port: int) -> bool:
    with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as sock:
        sock.setsockopt(socket.SOL_SOCKET, socket.SO_REUSEADDR, 1)
        try:
            sock.bind((host, port))
        except OSError:
            return False
    return True


def main() -> None:
    parser = argparse.ArgumentParser(description="Serve the Relay local demo.")
    parser.add_argument("--host", default="127.0.0.1", help="Bind address (default: 127.0.0.1)")
    parser.add_argument("--port", type=int, default=4173, help="Preferred port (default: 4173)")
    parser.add_argument("--no-open", action="store_true", help="Do not open a browser window")
    args = parser.parse_args()

    port = args.port
    last_error: OSError | None = None
    for candidate in range(args.port, args.port + 20):
        if not port_is_free(args.host, candidate):
            continue
        try:
            handler = partial(RelayHandler, directory=str(ROOT))
            server = ThreadingHTTPServer((args.host, candidate), handler)
            port = candidate
            break
        except OSError as error:  # port raced with another process; try the next one
            last_error = error
    else:
        raise SystemExit(f"Could not find a free port near {args.port}: {last_error}")

    url = f"http://{args.host}:{port}/"
    print("")
    print("  RELAY — prescription pathways, in perspective")
    print("  -------------------------------------------------")
    print(f"  Local build:   {url}")
    print("  Perspective:   #perspective")
    print("  Patient side:  #patient")
    print("  Practice side: #practice")
    print("")
    print("  Press Ctrl+C to stop the local server.")
    print("")

    if not args.no_open:
        threading.Timer(0.7, lambda: webbrowser.open(url)).start()

    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\n  Relay server stopped.")
    finally:
        server.server_close()


if __name__ == "__main__":
    main()
