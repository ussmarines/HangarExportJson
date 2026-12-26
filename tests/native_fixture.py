"""Loopback-only HTTP fixture behind native browser BiDi response interception.

No account data, certificate override or existing browser profile is used.
Browser requests keep their original HTTPS origins; only synthetic responses
are provided by BiDi. This server never forwards traffic to external hosts.
"""
import copy
import html
import json
import threading
import uuid
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import urlparse, parse_qs


JULIET = 'juliet.sibylla.fr'
API = 'api.juliet.sibylla.fr'
RSI = 'robertsspaceindustries.com'

def identifier(label):
    return str(uuid.uuid5(uuid.NAMESPACE_URL, 'hangarexportjson-synthetic:' + label))

class State:
    def __init__(self, report):
        self.report = copy.deepcopy(report)
        self.owner = identifier('owner')
        self.models = []
        for i, group in enumerate(report['fleet']):
            maker, code = group['manufacturer'].rsplit(' (', 1)
            self.models.append(dict(id=identifier(f'model{i}'), name=group['model'], active=True,
                manufacturer=dict(name=maker, code=code.rstrip(')'))))
        for i in range(101):
            self.models.append(dict(id=identifier(f'filler{i}'), name=f'Synthetic filler {i}', active=True,
                manufacturer=dict(name='Synthetic Works', code='SYN')))
        self.release = threading.Event()
        self.reset()

    def reset(self):
        self.account = self.owner
        self.can_write = True
        self.mode = 'normal'
        self.hangar = [self.possession('existing', 0, 'Synthetic North')]
        self.hangar += [self.possession(f'extra{i}', 4) for i in range(102)]
        self.hangar += [self.possession('game', 0, origin='in_game')]
        self.posts = []
        self.deleted = []
        self.receipts = {}
        self.reads = []
        self.errors = []
        self.preflights = 0
        self.api_origins = 0
        self.release.set()

    def possession(self, label, model, callsign=None, origin='pledge'):
        m = self.models[model]
        return dict(id=identifier(label), ownerId=self.owner, shipModelId=m['id'], origin=origin,
                    callsign=callsign, version=1, model=m)

    def rsi_html(self):
        items = []
        for group in self.report['fleet']:
            for instance in group['instances']:
                if instance['source'] != 'pledge':
                    continue
                title, maker = html.escape(group['model']), html.escape(group['manufacturer'])
                custom = f'<span class="custom-name-text">{html.escape(instance["customName"])}</span>' if instance['customName'] else ''
                items.append(f'<div class="with-images"><div class="item"><div class="title">{title}</div><div class="kind">Ship</div><div class="liner">{maker}</div>{custom}</div></div>')
        return '<!doctype html><meta charset="utf-8"><title>Synthetic RSI hangar</title><ul class="list-items"><li><div class="items">' + ''.join(items) + '</div></li></ul>'

class Fixture:
    def __init__(self, output, report):
        self.state = State(report)
        state = self.state

        class Handler(BaseHTTPRequestHandler):
            protocol_version = 'HTTP/1.1'
            def log_message(self, *_):
                pass

            def send(self, data, status=200, content_type='application/json', headers=None):
                body = (json.dumps(data, ensure_ascii=False) if content_type.endswith('json') else data).encode('utf-8')
                try:
                    self.send_response(status)
                    self.send_header('Content-Type', content_type + '; charset=utf-8')
                    self.send_header('Content-Length', str(len(body)))
                    self.send_header('Cache-Control', 'no-store')
                    if self.headers.get('Host','').split(':')[0] == API and self.headers.get('Origin') == f'https://{JULIET}':
                        self.send_header('Access-Control-Allow-Origin', f'https://{JULIET}')
                        self.send_header('Access-Control-Allow-Credentials', 'true')
                    for k, v in (headers or {}).items(): self.send_header(k, v)
                    self.end_headers(); self.wfile.write(body)
                except (BrokenPipeError, ConnectionResetError):
                    self.close_connection = True

            def do_CONNECT(self):
                self.send('Fixture blocks external hosts',502,'text/plain');self.close_connection=True

            def do_OPTIONS(self):
                allowed={'content-type','x-csrf-token','idempotency-key'}
                requested={v.strip().lower() for v in self.headers.get('Access-Control-Request-Headers','').split(',') if v.strip()}
                if self.headers.get('Host','').split(':')[0] != API or self.headers.get('Origin') != f'https://{JULIET}' or self.headers.get('Access-Control-Request-Method') not in ('GET','POST','DELETE') or not requested.issubset(allowed):
                    state.errors.append('INVALID_PREFLIGHT');self.send({'code':'CORS_REJECTED'},403);return
                state.preflights += 1
                self.send('',204,'text/plain',{'Access-Control-Allow-Methods':'GET, POST, DELETE, OPTIONS',
                    'Access-Control-Allow-Headers':', '.join(sorted(allowed))})

            def do_GET(self):
                parsed = urlparse(self.path)
                host = self.headers.get('Host', '').split(':')[0]
                if host == RSI:
                    if parsed.path not in ('/account/pledges', '/en/account/pledges'):
                        self.send('Not found', 404, 'text/plain'); return
                    self.send(state.rsi_html(), content_type='text/html'); return
                if host == JULIET and not parsed.path.startswith('/api/'):
                    self.send('<!doctype html><meta charset="utf-8"><title>Juliet native synthetic</title><h1>Juliet synthetic</h1>',
                              content_type='text/html'); return
                if host != API: self.send('Retired web API',410,'text/plain');return
                if parsed.path == '/native-login':
                    self.send('Synthetic API session',content_type='text/html',headers={'Set-Cookie':'native_session=synthetic; Secure; HttpOnly; SameSite=Lax; Path=/api/v1'});return
                if parsed.path == '/favicon.ico': self.send('',404,'text/plain');return
                if self.headers.get('Origin') != f'https://{JULIET}':
                    state.errors.append('INVALID_ORIGIN');self.send({'code':'CORS_REJECTED'},403);return
                state.api_origins += 1
                if 'native_session=synthetic' not in self.headers.get('Cookie', ''):
                    self.send({'code':'SESSION_EXPIRED'}, 401); return
                state.reads.append(parsed.path + ('?' + parsed.query if parsed.query else ''))
                if parsed.path == '/api/v1/session':
                    self.send(dict(accountId=state.account, discordName='Compte synthétique natif',
                        capabilities=['catalog.read','hangars.read'] + (['hangars.write.own'] if state.can_write else []),
                        enabledModules=['catalog','hangars'], rsiVerified=True, csrfToken='csrf-native-only')); return
                if parsed.path not in ('/api/v1/catalog/models','/api/v1/hangar/me'):
                    state.errors.append(parsed.path); self.send({'code':'NOT_FOUND'},404); return
                query = parse_qs(parsed.query)
                offset, limit = int(query.get('offset',['0'])[0]), int(query.get('limit',['100'])[0])
                rows = state.models if parsed.path.endswith('models') else state.hangar
                data = rows[offset:offset+limit]
                if state.mode == 'broken-page' and offset > 0: data = []
                if state.mode == 'changed-readback' and parsed.path.endswith('/me') and len(state.receipts)==4:
                    data=copy.deepcopy(data)
                    for row in data:
                        if row['id'].startswith('saved-'):row['callsign']='Changed after save'
                self.send(dict(data=data, page=dict(offset=offset,limit=limit,total=len(rows)))); return

            def do_DELETE(self):
                target=self.path.rsplit('/',1)[-1]
                row=next((v for v in state.hangar if v['id']==target),None)
                body=json.loads(self.rfile.read(int(self.headers['Content-Length'])))
                if (self.path!='/api/v1/hangar/me/'+target or self.headers.get('Host','').split(':')[0]!=API
                    or self.headers.get('Origin')!='https://'+JULIET or not state.can_write
                    or 'native_session=synthetic' not in self.headers.get('Cookie','')
                    or self.headers.get('x-csrf-token')!='csrf-native-only' or not self.headers.get('idempotency-key')
                    or not row or row['origin']!='pledge' or row['ownerId']!=state.account
                    or body!={'version':row['version']}):
                    state.errors.append('INVALID_REMOVAL');self.send({'code':'FORBIDDEN'},403);return
                state.deleted.append(target);state.hangar.remove(row)
                self.send(dict(id=target,deleted=True))

            def do_POST(self):
                if self.headers.get('Host','').split(':')[0] != API or self.path != '/api/v1/hangar/me' or self.headers.get('Origin') != f'https://{JULIET}':
                    state.errors.append(self.path); self.send({'code':'FORBIDDEN'},403); return
                draft = json.loads(self.rfile.read(int(self.headers['Content-Length'])))
                key = self.headers.get('idempotency-key','')
                state.posts.append(dict(draft=draft,key=key,csrf=self.headers.get('x-csrf-token')))
                if self.headers.get('x-csrf-token') != 'csrf-native-only' or state.mode == 'csrf':
                    self.send({'code':'CSRF_INVALID'},403,'application/problem+json'); return
                if not state.can_write or state.mode == 'forbidden' or state.mode == 'partial' and len(state.posts)>1:
                    self.send({'code':'FORBIDDEN'},403); return
                if state.mode == 'malformed-success': self.send({}); return
                try:
                    uuid.UUID(key)
                    assert set(draft)=={'shipModelId','origin','details'}
                    assert draft['origin']=='pledge' and set(draft['details'])=={'callsign'}
                    assert draft['details']['callsign'] is None or isinstance(draft['details']['callsign'],str)
                    assert 'native_session=synthetic' in self.headers.get('Cookie','')
                except (ValueError, AssertionError):
                    state.errors.append('INVALID_WRITE'); self.send({'code':'VALIDATION_FAILED'},400); return
                if key not in state.receipts:
                    m = next(m for m in state.models if m['id']==draft['shipModelId'])
                    saved=dict(id='saved-'+str(len(state.receipts)+1),ownerId=state.account,shipModelId=m['id'],
                        origin='pledge',callsign=draft['details']['callsign'],version=1,model=m)
                    state.hangar.append(saved); state.receipts[key]=saved
                if state.mode == 'pause': state.release.wait(25)
                if state.mode == 'timeout': threading.Event().wait(16)
                self.send(state.receipts[key],201)

        class Server(ThreadingHTTPServer):
            daemon_threads = True
            def handle_error(self, *_): pass
        self.server = Server(('127.0.0.1',0),Handler)
        self.port = self.server.server_port
        self.thread = threading.Thread(target=self.server.serve_forever,daemon=True)
        self.thread.start()

    def close(self):
        self.state.release.set()
        self.server.shutdown(); self.server.server_close()
