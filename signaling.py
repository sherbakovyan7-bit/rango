"""Small-room WebRTC signaling demo. No media storage. Not school authentication."""
import json
import os
import secrets
import threading
import time
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

LOCK = threading.Lock()
ROOMS = {}
ORIGINS = {'http://127.0.0.1:8089', 'http://localhost:8089',
           'http://127.0.0.1:8090', 'https://sherbakovyan7-bit.github.io'}
ORIGINS.update(filter(None, os.environ.get('RANGO_ORIGINS', '').split(',')))


class Handler(BaseHTTPRequestHandler):
    def log_message(self, *_):
        pass  # Do not log names, tokens, SDP or ICE addresses.

    def reply(self, status, data):
        body = json.dumps(data).encode()
        self.send_response(status)
        origin = self.headers.get('Origin')
        if origin in ORIGINS:
            self.send_header('Access-Control-Allow-Origin', origin)
        self.send_header('Vary', 'Origin')
        self.send_header('Access-Control-Allow-Headers', 'Content-Type')
        self.send_header('Access-Control-Allow-Methods', 'POST, OPTIONS')
        self.send_header('Content-Type', 'application/json')
        self.send_header('Content-Length', str(len(body)))
        self.send_header('Cache-Control', 'no-store')
        self.end_headers()
        self.wfile.write(body)

    def do_OPTIONS(self):
        self.reply(204, {})

    def do_POST(self):
        if self.headers.get('Origin') not in ORIGINS:
            return self.reply(403, {'error': 'Origin not allowed'})
        try:
            size = int(self.headers.get('Content-Length', '0'))
            if not 0 < size <= 100000:
                raise ValueError()
            d = json.loads(self.rfile.read(size))
            room = d['room']
            if not isinstance(room, str) or not 1 <= len(room) <= 150:
                raise ValueError()
        except (ValueError, KeyError, TypeError):
            return self.reply(400, {'error': 'Invalid request'})
        with LOCK:
            now = time.time()
            for key in list(ROOMS):
                for uid in list(ROOMS[key]):
                    if now - ROOMS[key][uid]['seen'] > 35:
                        del ROOMS[key][uid]
                if not ROOMS[key]:
                    del ROOMS[key]
            if self.path == '/join':
                if room not in ROOMS and len(ROOMS) >= 100:
                    return self.reply(429, {'error': 'Server full'})
                users = ROOMS.setdefault(room, {})
                if len(users) >= 4:
                    return self.reply(409, {'error': 'Демокомната рассчитана на 4 участников'})
                uid, token = secrets.token_hex(12), secrets.token_urlsafe(32)
                name = str(d.get('name', 'Участник'))[:60]
                users[uid] = {'token': token, 'name': name, 'seen': now, 'queue': []}
                return self.reply(200, {'id': uid, 'token': token})
            users = ROOMS.get(room, {})
            user = users.get(d.get('id', ''))
            if not user or not secrets.compare_digest(user['token'], str(d.get('token', ''))):
                return self.reply(403, {'error': 'Session expired; rejoin'})
            user['seen'] = now
            if self.path == '/poll':
                messages = user['queue']
                user['queue'] = []
                return self.reply(200, {'peers': [{'id': uid, 'name': u['name']} for uid, u in users.items() if uid != d['id']], 'messages': messages})
            if self.path == '/signal':
                target = users.get(d.get('to'))
                msg = d.get('message')
                if not isinstance(msg, dict) or msg.get('type') not in ('offer', 'answer', 'candidate'):
                    return self.reply(400, {'error': 'Invalid signal'})
                if target:
                    if len(target['queue']) >= 200:
                        return self.reply(429, {'error': 'Signal queue full'})
                    target['queue'].append({'from': d['id'], 'message': msg})
                return self.reply(200, {'ok': True})
            if self.path == '/leave':
                del users[d['id']]
                return self.reply(200, {'ok': True})
            return self.reply(404, {'error': 'Not found'})


if __name__ == '__main__':
    ThreadingHTTPServer((os.environ.get('RANGO_BIND', '127.0.0.1'), int(os.environ.get('PORT', '8091'))), Handler).serve_forever()
