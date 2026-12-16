"""Isolated API tests, no cameras, microphones, model or external requests."""
import json
import threading
import unittest
import urllib.request
import urllib.error
from http.server import ThreadingHTTPServer
import signaling


class SignalingTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.server = ThreadingHTTPServer(('127.0.0.1', 0), signaling.Handler)
        threading.Thread(target=cls.server.serve_forever, daemon=True).start()
        cls.url = 'http://127.0.0.1:' + str(cls.server.server_port)

    @classmethod
    def tearDownClass(cls):
        cls.server.shutdown()
        cls.server.server_close()

    def setUp(self):
        signaling.ROOMS.clear()

    def request(self, path, body, origin='http://127.0.0.1:8089'):
        request = urllib.request.Request(self.url + path, json.dumps(body).encode(),
                                         {'Content-Type': 'application/json', 'Origin': origin})
        try:
            with urllib.request.urlopen(request) as response:
                return response.status, json.load(response)
        except urllib.error.HTTPError as error:
            return error.code, json.load(error)

    def join(self, room='test'):
        code, result = self.request('/join', {'room': room, 'name': 'Test'})
        self.assertEqual(code, 200)
        return {'room': room, **result}

    def test_exchange_and_leave(self):
        a, b = self.join(), self.join()
        code, _ = self.request('/signal', {**a, 'to': b['id'], 'message': {'type': 'offer', 'sdp': {'type': 'offer', 'sdp': 'test'}}})
        self.assertEqual(code, 200)
        _, poll = self.request('/poll', b)
        self.assertEqual(poll['messages'][0]['from'], a['id'])
        self.assertEqual(len(poll['peers']), 1)
        self.assertEqual(self.request('/poll', b)[1]['messages'], [])
        self.assertEqual(self.request('/leave', a)[0], 200)
        self.assertEqual(self.request('/poll', b)[1]['peers'], [])

    def test_invalid_token_and_origin(self):
        a = self.join()
        self.assertEqual(self.request('/poll', {**a, 'token': 'wrong'})[0], 403)
        self.assertEqual(self.request('/join', {'room': 'test'}, 'https://untrusted.example')[0], 403)

    def test_capacity_and_room_isolation(self):
        a = self.join()
        for _ in range(3):
            self.join()
        self.assertEqual(self.request('/join', {'room': 'test'})[0], 409)
        b = self.join('other')
        self.request('/signal', {**a, 'to': b['id'], 'message': {'type': 'candidate', 'candidate': {}}})
        self.assertEqual(self.request('/poll', b)[1]['messages'], [])


if __name__ == '__main__':
    unittest.main()
