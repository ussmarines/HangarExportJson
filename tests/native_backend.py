"""Unmodified browser archives against Juliet's owned PHP/MySQL recipe.

Run only after Juliet's coordinator signals RUNNING. Secrets stay in the
private owned fixture and browser cookie jar; public results contain aggregates.
"""
import argparse
import hashlib
import json
import pathlib
import re
import socket
import subprocess
import threading
import time
import types
import urllib.error
import urllib.request
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import urlparse
from native_sync import NativeRun, ROOT
from native_fixture import JULIET, API

class BackendFixture:
    def __init__(self, juliet, config):
        self.juliet, self.config = juliet, config
        self.state = types.SimpleNamespace(report=json.loads((ROOT/'contracts/juliet-v2.synthetic.json').read_text('utf-8')),mode='normal', release=threading.Event(), errors=[], reads=[], preflights=0)
        self.opener = urllib.request.build_opener(urllib.request.ProxyHandler({}))
        self.observations = []
        outer = self
        class Handler(BaseHTTPRequestHandler):
            def log_message(self, *_): pass
            def do_CONNECT(self): self.send_error(502)
            def respond(self, status, body, headers=None):
                self.send_response(status)
                for key, value in (headers or {}).items():
                    if key.lower() not in ('content-length','connection','transfer-encoding'):
                        self.send_header(key,value)
                self.send_header('Content-Length',str(len(body)));self.end_headers();self.wfile.write(body)
            def do_GET(self): self.dispatch()
            def do_DELETE(self): self.dispatch()
            def do_POST(self): self.dispatch()
            def do_OPTIONS(self): self.dispatch()
            def dispatch(self):
                host=self.headers.get('Host','').split(':')[0];parsed=urlparse(self.path)
                if host==JULIET:
                    if parsed.path.startswith('/api/'):self.respond(410,b'Retired web API');return
                    self.respond(200,b'<!doctype html><title>Juliet owned local recipe</title><h1>Juliet synthetic</h1>',{'Content-Type':'text/html'});return
                if host!=API:self.respond(502,b'External host blocked');return
                if parsed.path=='/native-login':
                    if parsed.query=='anonymous=1':cookie='juliet_session=; Max-Age=0; Secure; HttpOnly; SameSite=Lax; Path=/api/v1'
                    else:
                        selected=json.loads(pathlib.Path(config['selectedActorFile']).read_text('utf-8'))
                        value=selected['actor']['cookie']
                        if not isinstance(value,str) or any(c in value for c in '\r\n;'):raise RuntimeError('INVALID_SYNTHETIC_SESSION')
                        cookie='juliet_session='+value+'; Secure; HttpOnly; SameSite=Lax; Path=/api/v1'
                    self.respond(200,b'Synthetic API session bootstrap',{'Content-Type':'text/html','Set-Cookie':cookie});return
                if parsed.path=='/favicon.ico':self.respond(404,b'');return
                own_item=self.command in ('OPTIONS','DELETE') and re.fullmatch(r'/api/v1/hangar/me/[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}',parsed.path)
                if self.command=='DELETE' and not own_item:self.respond(403,b'');return
                if not own_item and parsed.path not in ('/api/v1/session','/api/v1/catalog/models','/api/v1/hangar/me'):
                    outer.state.errors.append('UNEXPECTED_API_PATH');self.respond(404,b'');return
                body=self.rfile.read(int(self.headers.get('Content-Length','0'))) if self.command in ('POST','DELETE') else None
                headers={k:v for k,v in self.headers.items() if k.lower() in ('cookie','origin','content-type','x-csrf-token','idempotency-key','access-control-request-method','access-control-request-headers')}
                req=urllib.request.Request(config['origin']+self.path,data=body,headers=headers,method=self.command)
                try:
                    try:r=outer.opener.open(req,timeout=18)
                    except urllib.error.HTTPError as error:r=error
                    with r:
                        data=r.read(1024*1024+1)
                        if len(data)>1024*1024:raise RuntimeError('RESPONSE_LIMIT')
                        outer.observations.append({'method':self.command,'path':parsed.path,'status':r.status})
                        self.respond(r.status,data,dict(r.headers))
                except Exception:
                    if outer.state.mode!='timeout':outer.state.errors.append('BACKEND_TRANSPORT_FAILED')
                    self.close_connection=True
                    try:self.connection.shutdown(socket.SHUT_RDWR)
                    except OSError:pass
        self.server=ThreadingHTTPServer(('127.0.0.1',0),Handler)
        self.server.daemon_threads=True;self.port=self.server.server_port
        self.thread=threading.Thread(target=self.server.serve_forever,daemon=True);self.thread.start()

    def control(self,operation,index,argument=None):
        args=['node','scripts/php-opening-addon.mjs',self.config['directory'],operation,str(index)]
        if argument is not None:args.append(argument)
        result=subprocess.run(args,cwd=self.juliet,capture_output=True,text=True,timeout=40)
        if result.returncode:raise RuntimeError('BACKEND_CONTROL_FAILED:'+operation)
        try:data=json.loads(result.stdout)
        except Exception:raise RuntimeError('BACKEND_CONTROL_RESPONSE_INVALID') from None
        if data.get('status')!='PASS':raise RuntimeError('BACKEND_CONTROL_REFUSED:'+operation)
        return data

    def policy(self):
        cases=[('https://'+JULIET,204),('https://invalid.example',403)]
        for origin,expected in cases:
            req=urllib.request.Request(self.config['origin']+'/api/v1/hangar/me',method='OPTIONS',headers={
                'Origin':origin,'Access-Control-Request-Method':'POST','Access-Control-Request-Headers':'content-type,x-csrf-token,idempotency-key'})
            try:r=self.opener.open(req,timeout=10)
            except urllib.error.HTTPError as error:r=error
            with r:
                assert r.status==expected,'REAL_PREFLIGHT_POLICY_FAILED'
                if expected==204:
                    assert r.headers.get('Access-Control-Allow-Origin')=='https://'+JULIET
                    assert r.headers.get('Access-Control-Allow-Credentials')=='true'
        return {'allowedOrigin':204,'foreignOrigin':403,'transport':'real PHP CorsPolicy; explicit OPTIONS, not an observed browser-generated preflight'}

    def close(self):
        self.server.shutdown();self.server.server_close()

class BackendRun(NativeRun):
    def bootstrap(self,anonymous=False):
        self.driver.switch_to.window(self.juliet)
        self.driver.get('https://'+API+'/native-login'+('?anonymous=1' if anonymous else ''))
        self.driver.get('https://'+JULIET+'/hangar');self.switch()

    def run_backend(self,index):
        f=self.fixture;f.control('actor',index);f.control('reset',index)
        self.setup();self.element('connect').click();self.prompt(True);self.idle();self.load()
        self.wait_text('5 à ajouter','summary');f.control('assert',index,'empty')
        self.check('real PHP session/catalogue/hangar comparison, no writes before approval')
        self.bootstrap(True);self.compare();self.wait_text('HEJ_AUTH_REQUIRED');f.control('assert',index,'empty')
        self.check('real anonymous API session refused, zero SQL business effects')
        self.bootstrap();self.load();f.control('rsi-off',index);self.compare();self.wait_text('HEJ_ACCESS_RSI_REQUIRED')
        f.control('assert',index,'empty');f.control('rsi-on',index);self.load()
        self.check('RSI revocation on existing SQL session refused without writes')
        consent=self.browser=='firefox'
        for module in ('hangars','catalog'):
            f.control('modules-off',index,module)
            self.apply(data_prompt=True if consent else None);consent=False
            self.wait_text('HEJ_ACCESS_DENIED');f.control('assert',index,'empty')
            f.control('modules-on',index,module);self.load()
            self.check('real '+module+' module closure after comparison refused before POST')
        self.apply();self.wait_text('après vérification');first=f.control('assert',index,'imported')
        self.check('five reviewed archive additions match SQL possessions/receipts/audits exactly')
        self.check('repeat import disabled after authoritative readback',not self.element('apply').is_enabled())
        index+=1;f.control('actor',index);f.control('reset',index);self.bootstrap();self.load()
        f.control('drop-once',index);f.state.mode='timeout';self.apply();self.wait_text('avant toute reprise')
        partial=f.control('assert',index,'single');f.state.mode='normal'
        self.check('lost real 201 after SQL commit stops archive at exactly one business effect')
        self.load();self.wait_text('4 à ajouter','summary');self.apply();self.wait_text('après vérification')
        recovered=f.control('assert',index,'imported')
        self.check('fresh comparison recovers four remaining additions without duplicate SQL effect')
        self.check('no unexpected bridge paths or transport failures',not f.state.errors)
        result={'status':'PASS','browser':self.browser,'version':self.version,'checks':self.checks,'unmodifiedPackage':True,
            'realPhpMysql':True,'syntheticSessions':True,'origins':['https://'+JULIET,'https://'+API],
            'productionWrites':False,'oauth':'NOT_EXECUTED','browserGeneratedPreflight':'NOT_OBSERVED_WITH_INTERCEPTION',
            'businessCounts':{'authorized':first['counts'],'afterLostResponse':partial['counts'],'afterRecovery':recovered['counts']},
            'observations':f.observations}
        (self.output/'backend-result.json').write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
        print(json.dumps({'browser':self.browser,'status':'PASS','checks':len(self.checks),'result':str(self.output/'backend-result.json')}),flush=True)
        return result

    def run_transport(self,index):
        f=self.fixture;f.control('actor',index);f.control('reset',index)
        self.setup();self.element('connect').click();self.prompt(True);self.idle()
        report=json.loads((ROOT/'contracts/juliet-v2.synthetic.json').read_text('utf-8'))
        report['fleet']=report['fleet'][:1];report['fleet'][0]['quantity']=1
        report['fleet'][0]['instances']=report['fleet'][0]['instances'][:1]
        self.load(report);self.wait_text('1 à ajouter','summary');self.idle()
        f.control('assert',index,'empty');self.check('targeted real API comparison after transport header correction')
        self.apply(data_prompt=True if self.browser=='firefox' else None);self.wait_text('après vérification')
        state=f.control('assert',index,'single')
        self.check('one archive addition and readback match exactly one SQL receipt/audit/possession')
        self.check('no bridge transport error after header preservation',not f.state.errors)
        observed=[o for o in f.observations if o['method']=='OPTIONS']
        assert all(o['status']==204 for o in observed),'BROWSER_PREFLIGHT_REJECTED'
        result={'status':'PASS','scenario':'transport','browser':self.browser,'version':self.version,'checks':self.checks,
            'unmodifiedPackage':True,'realPhpMysql':True,'syntheticSessions':True,'productionWrites':False,
            'businessCounts':state['counts'],'browserPreflights':observed,'observations':f.observations}
        (self.output/'backend-transport-result.json').write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
        print(json.dumps({'browser':self.browser,'status':'PASS','checks':len(self.checks),'result':str(self.output/'backend-transport-result.json')}),flush=True)
        return result

def main():
    parser=argparse.ArgumentParser();parser.add_argument('--juliet-root',required=True)
    parser.add_argument('--scenario',choices=('full','transport'),default='full');args=parser.parse_args()
    juliet=pathlib.Path(args.juliet_root).resolve()
    active=json.loads((juliet/'.local/opening-addon-active.json').read_text('utf-8'))
    config=json.loads(pathlib.Path(active['publicConfig']).read_text('utf-8'))
    assert config['version']==1 and config['status']=='RUNNING' and config['directory']==active['directory']
    assert pathlib.Path(config['directory']).resolve().parent==juliet/'.local'
    assert pathlib.Path(config['directory']).name.startswith('mysql84-owned-')
    assert pathlib.Path(config['selectedActorFile']).resolve()==pathlib.Path(config['directory']).resolve()/'opening-addon-selected.json'
    parsed=urlparse(config['origin']);assert parsed.scheme=='http' and parsed.hostname=='127.0.0.1' and parsed.port
    assert not parsed.path and not parsed.query and not parsed.fragment and not parsed.username
    assert config['frontendOrigin']=='https://'+JULIET and config['apiOrigin']=='https://'+API
    results=[];control_fixture=None
    try:
        for browser,index in (('firefox',0),('chrome',2)):
            fixture=BackendFixture(juliet,config);control_fixture=fixture
            run=BackendRun(browser,fixture=fixture)
            try:
                policy=fixture.policy()
                results.append(run.run_backend(index) if args.scenario=='full' else run.run_transport(index))
                results[-1]['corsPolicy']=policy
            except Exception as error:
                codes=[]
                if run.driver:
                    try:codes=re.findall(r'HEJ_[A-Z_]+',run.driver.find_element('id','status').text)
                    except Exception:pass
                failure={'status':'FAIL','browser':browser,'errorType':type(error).__name__,'lastPassedCheck':run.checks[-1] if run.checks else None,'uiCodes':codes}
                (run.output/'backend-failure.json').write_text(json.dumps(failure,indent=2)+'\n',encoding='utf-8')
                print(json.dumps(failure),flush=True)
                raise
            finally:run.close()
    finally:
        if control_fixture is not None:control_fixture.control('stop',0)
    receipt=pathlib.Path(config['resultFile']);deadline=time.monotonic()+35
    while not receipt.exists() and time.monotonic()<deadline:time.sleep(.2)
    server=json.loads(receipt.read_text('utf-8'));assert server['status']=='PASS' and server['phpStopped'] and server['proxyStopped']
    version=json.loads((ROOT/'extension/manifest.json').read_text('utf-8'))['version']
    artifacts={browser:hashlib.sha256((ROOT/'output/installable'/f'HangarExportJson-{version}-{browser}.zip').read_bytes()).hexdigest() for browser in ('chrome','firefox')}
    result={'status':'PASS','scenario':args.scenario,'version':version,'archiveSha256':artifacts,'browsers':results,'server':server,
        'mysqlShutdown':'COORDINATOR_RECEIPT_REQUIRED','privateConfigCopied':False}
    out=ROOT/'docs/evidence/juliet-addon-archives-0.4.0.json';out.write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
    print('PASS archive-to-PHP/MySQL integration; PHP/proxy stopped; awaiting coordinator MySQL shutdown receipt.',flush=True)

if __name__=='__main__':
    try:main()
    except Exception as error:
        # Do not print arbitrary HTTP bodies, private configuration or traceback locals.
        print('FAIL native backend recipe: '+type(error).__name__,flush=True)
        raise SystemExit(1)
