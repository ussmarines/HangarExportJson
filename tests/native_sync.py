"""Native Firefox/Chrome extension acceptance on synthetic loopback fixtures.

Run after scripts/package.ps1. Install tests/requirements-native.txt in a venv
or output/native-deps. Chrome uses native Windows UIA for real permission prompts;
Firefox uses WebDriver's browser-chrome context to operate its real prompt.
Only fresh WebDriver profiles and packaged, unmodified manifests are used.
"""
import argparse
import base64
import json
import os
import pathlib
import sys
import subprocess
import tempfile
import threading
import time
import uuid
import traceback
import urllib.request
import urllib.error
from contextlib import contextmanager, nullcontext
from urllib.parse import urlparse

ROOT = pathlib.Path(__file__).resolve().parents[1]
DEPS = pathlib.Path(os.environ.get('HANGAR_NATIVE_DEPS', ROOT/'output/native-deps')).resolve()
if DEPS.exists() and ('HANGAR_NATIVE_DEPS' in os.environ or sys.prefix == sys.base_prefix):
    sys.path.insert(0,str(DEPS))
    if sys.platform == 'win32' and (DEPS/'pywin32_system32').exists():
        sys.path.extend(str(DEPS/p) for p in ('win32','win32/lib','pythonwin','pywin32_system32'))
        DLLS = os.add_dll_directory(str(DEPS/'pywin32_system32'))
from selenium import webdriver
from selenium.webdriver.common.by import By
from selenium.webdriver.support.ui import WebDriverWait
from selenium.webdriver.firefox.service import Service as FirefoxService
from native_fixture import Fixture, JULIET, API, RSI, identifier

@contextmanager
def fail_on_bidi_thread_errors():
    errors = []
    previous_hook = threading.excepthook

    def report_thread_error(args):
        for frame, _ in traceback.walk_tb(args.exc_traceback):
            module = frame.f_globals.get('__name__', '')
            if module == 'selenium.webdriver.remote.websocket_connection' or module.startswith('selenium.webdriver.common.bidi.'):
                errors.append(f'{args.exc_type.__name__}: {args.exc_value}')
                break
        previous_hook(args)

    threading.excepthook = report_thread_error
    try:
        yield
    finally:
        threading.excepthook = previous_hook
    if errors:
        raise RuntimeError(f'Firefox BiDi background exception: {errors[0]}')

class NativeRun:
    def __init__(self,browser,fixture=None):
        self.browser=browser
        self.output=pathlib.Path(tempfile.mkdtemp(prefix=browser+'-',dir=ROOT/'output/native-sync'))
        self.fixture=fixture or Fixture(self.output,json.loads((ROOT/'contracts/juliet-v2.synthetic.json').read_text('utf-8')))
        self.state=self.fixture.state
        self.checks=[]
        self.driver=None
        self.bridge=None
        self.request_handler=None
        self.bidi_callbacks = set()
        self.bidi_callbacks_lock = threading.Lock()

    def check(self,label,condition=True):
        assert condition,label
        self.checks.append(label)
        print(f'PASS {self.browser}: {label}',flush=True)

    def setup(self):
        manifest=json.loads((ROOT/'extension/manifest.json').read_text('utf-8'))
        package=ROOT/'output/installable'/f'HangarExportJson-{manifest["version"]}-{self.browser}'
        if self.browser=='firefox':
            options=webdriver.FirefoxOptions()
            options.enable_bidi=True
            options.binary_location=os.environ.get('HANGAR_FIREFOX_BINARY',r'C:\Program Files\Mozilla Firefox\firefox.exe')
            options.add_argument('-headless')
            for key,value in {'network.proxy.type':1,'network.proxy.http':'127.0.0.1','network.proxy.http_port':self.fixture.port,
                'network.proxy.ssl':'127.0.0.1','network.proxy.ssl_port':self.fixture.port,'network.proxy.no_proxies_on':'',
                'browser.shell.checkDefaultBrowser':False,'datareporting.policy.dataSubmissionEnabled':False}.items():
                options.set_preference(key,value)
            self.driver=webdriver.Firefox(options=options,service=FirefoxService(
                env={**os.environ,'MOZ_REMOTE_ALLOW_SYSTEM_ACCESS':'1'},log_output=str(self.output/'geckodriver.log')))
            installed=self.driver.install_web_extension(str(package),permanent=False)
            self.driver.set_context('chrome')
            host=self.driver.execute_script('return WebExtensionPolicy.getByID(arguments[0]).mozExtensionHostname',installed.id)
            self.driver.set_context('content')
            self.extension=f'moz-extension://{host}/sync.html'
        else:
            self.bridge=subprocess.Popen(['node',str(ROOT/'tests/native_chrome_bridge.cjs'),str(self.output),str(package),str(self.fixture.port)],
                cwd=ROOT,stdin=subprocess.PIPE,stdout=subprocess.PIPE,stderr=open(self.output/'chrome-bridge.log','w',encoding='utf-8'),text=True,encoding='utf-8')
            info=json.loads(self.bridge.stdout.readline())
            self.browser_pid=info['browserPid']
            options=webdriver.ChromeOptions()
            options.binary_location=os.environ.get('HANGAR_CHROME_BINARY',r'C:\Program Files\Google\Chrome\Application\chrome.exe')
            options.debugger_address=info['debuggerAddress']
            self.driver=webdriver.Chrome(options=options)
            self.extension=f'chrome-extension://{info["extensionId"]}/sync.html'
        d=self.driver
        if self.browser=='firefox':self.install_interception()
        d.set_page_load_timeout(25);d.set_script_timeout(20)
        self.version=d.capabilities['browserVersion']
        d.get(f'https://{API}/native-login')
        d.get(f'https://{JULIET}/hangar');self.juliet=d.current_window_handle
        d.switch_to.new_window('tab');d.get(self.extension);self.sync=d.current_window_handle
        self.wait=WebDriverWait(d,25,poll_frequency=.1)
        self.idle()
        self.prompts=0
        self.skipped=[]
        self.check('unmodified dedicated package loaded in fresh profile')

    def install_interception(self):
        network=self.driver.network
        network.add_data_collector(data_types=['request'],max_encoded_data_size=2*1024*1024)
        opener=urllib.request.build_opener(urllib.request.ProxyHandler({}))
        def intercept(request):
            with self.bidi_callbacks_lock:
                self.bidi_callbacks.add(threading.current_thread())
            parsed=urlparse(request.url)
            if parsed.scheme not in ('http','https'):return
            if parsed.hostname not in (JULIET,API,RSI):request.fail();return
            expected_timeout=self.state.mode=='timeout' and request.method=='POST'
            try:
                body=None
                if request.method in ('POST','DELETE'):
                    value=network.get_data(data_type='request',request=request._request_id)['bytes']
                    body=base64.b64decode(value['value']) if value['type']=='base64' else value['value'].encode('utf-8')
                headers={k:v for k,v in request.headers.items() if k.lower() in
                    ('cookie','content-type','x-csrf-token','idempotency-key','origin','access-control-request-method','access-control-request-headers')}
                if not any(k.lower()=='cookie' for k in headers) and request.cookies:
                    headers['Cookie']='; '.join(c['name']+'='+c['value'] for c in request.cookies)
                headers['Host']=parsed.hostname
                local=urllib.request.Request(f'http://127.0.0.1:{self.fixture.port}'+parsed.path+('?' + parsed.query if parsed.query else ''),
                    data=body,headers=headers,method=request.method)
                try:response=opener.open(local,timeout=30)
                except urllib.error.HTTPError as error:response=error
                with response:
                    request.provide_response(status=response.status,headers=dict(response.headers),body=response.read().decode('utf-8'))
            except Exception as error:
                if expected_timeout:return
                self.state.errors.append('INTERCEPTION:'+str(error))
                request.fail()
        self.request_handler=network.add_request_handler(intercept)

    def switch(self,handle=None):
        self.driver.switch_to.window(handle or self.sync)

    def element(self,id):
        return self.driver.find_element(By.ID,id)

    def wait_text(self,text,id='status'):
        self.wait.until(lambda d:text in d.find_element(By.ID,id).text)

    def idle(self):
        self.wait.until(lambda d:d.find_element(By.ID,'connect').is_enabled())

    def prompt(self,allow=True):
        d=self.driver
        if self.browser=='chrome':
            # Some automation builds resolve host access before UIA sees a dialog.
            for _ in range(10):
                if self.element('connect').is_enabled():
                    granted=d.execute_async_script("chrome.permissions.contains({origins:['https://juliet.sibylla.fr/*']}).then(arguments[0])")
                    if granted:
                        self.skipped.append('host prompt not observed, permission already granted')
                        print('SKIP native prompt: access already granted',flush=True)
                        return
                time.sleep(.1)
        self.prompts+=1
        if self.browser=='firefox':
            d.set_context('chrome')
            try:
                self.wait.until(lambda dr:dr.execute_script("const n=document.getElementById('addon-webext-permissions-notification');return n && !n.hidden && n.button && PopupNotifications.panel.state==='open';"))
                text=d.execute_script("return document.getElementById('addon-webext-permissions-notification').textContent")
                self.check('native permission prompt displayed', 'HangarExportJson' in text)
                d.execute_script("const n=document.getElementById('addon-webext-permissions-notification'); arguments[0] ? n.button.click() : n.secondaryButton.click();",allow)
            finally:d.set_context('content')
        else:
            from pywinauto import Desktop
            pids={self.browser_pid}
            names=('Autoriser','Allow') if allow else ('Refuser','Deny')
            def find_button(_):
                for w in Desktop(backend='uia').windows():
                    if w.process_id() not in pids:continue
                    for b in w.descendants(control_type='Button'):
                        if b.window_text() in names and b.is_enabled():return b
                return False
            button=self.wait.until(find_button)
            self.check('native permission prompt displayed')
            button.invoke()

    def load(self, report=None):
        self.switch();self.idle()
        if report is None: report=self.state.report
        self.driver.execute_async_script("const done=arguments[1]; (globalThis.browser||chrome).storage.session.set({latestReport:arguments[0],latestReportRevision:crypto.randomUUID()}).then(done);",report)
        self.wait.until(lambda d:not d.find_element(By.ID,'review').get_attribute('hidden'))
        self.idle()

    def compare(self):
        self.switch();self.idle();self.element('home').click();self.element('compare').click()
        self.idle()

    def apply(self,data_prompt=None):
        self.switch();self.idle()
        if not self.element('ack').is_selected():self.element('ack').click()
        self.element('apply').click()
        if data_prompt is not None:self.prompt(data_prompt)
        self.idle()

    def reset_plan(self):
        self.state.reset();self.load()
        self.wait_text('4 à ajouter','summary')

    def run(self,scenario='full'):
        self.setup();s=self.state;d=self.driver
        if scenario=='readback':
            self.element('connect').click();self.prompt(True);self.idle();self.load()
            s.mode='changed-readback';self.apply(data_prompt=True if self.browser=='firefox' else None)
            self.wait_text('Les ajouts ne sont pas tous retrouvés')
            self.check('changed final readback rejects success and clears consent',len(s.posts)==4 and len(s.receipts)==4 and not self.element('apply').is_enabled())
            return
        self.element('connect').click();self.prompt(False);self.idle()
        if not self.skipped:
            self.wait_text('refusé');self.check('denied optional host causes no write',not s.posts)
            self.element('connect').click();self.prompt(True);self.idle()
        self.load()
        self.wait_text('1 déjà présents · 4 à ajouter','summary')
        self.check('authenticated catalogue and hangar pagination',any('offset=100' in p and '/models?' in p for p in s.reads) and any('offset=100' in p and '/me?' in p for p in s.reads))
        self.check('no mutation before explicit acknowledgment',not s.posts and not self.element('apply').is_enabled())
        if self.browser=='firefox':
            self.apply(data_prompt=False);self.wait_text('Transmission à Juliet refusée')
            self.check('denied Firefox data consent causes no write',not s.posts)
            self.load()
        s.hangar[0]['callsign']='Changed outside the extension'
        self.apply(data_prompt=True if self.browser=='firefox' else None)
        self.wait_text('a changé');self.check('stale approved snapshot rejected',not s.posts)
        self.load();self.apply();self.wait_text('après vérification')
        self.check('four missing instances saved and verified',len(s.posts)==4 and len(s.receipts)==4)
        self.check('null callsigns, cookies, CSRF and idempotency preserved',sum(p['draft']['details']['callsign'] is None for p in s.posts)==3 and not s.errors)
        self.check('API cross-origin Origin and host-only session verified',s.api_origins>0)
        self.check('repeat synchronization disabled',not self.element('apply').is_enabled())
        self.check('game purchases and Juliet-only entries retained',len(s.hangar)==108)
        d.save_screenshot(str(self.output/'comparison.png'))

        self.reset_plan();s.account=identifier('another-owner');self.apply();self.wait_text('Propriétaire du hangar inattendu')
        self.check('changed account rejected before write',not s.posts)
        self.reset_plan();s.can_write=False;self.element('home').click();self.element('compare').click();self.idle();self.wait_text('HEJ_ACCESS_DENIED')
        self.check('read-only account cannot synchronize',not self.element('apply').is_enabled() and not s.posts)

        self.reset_plan();s.mode='partial';self.apply();self.wait_text('FORBIDDEN')
        self.check('partial server failure stops after first saved addition',len(s.posts)==2 and len(s.receipts)==1)
        s.mode='normal';self.load();self.wait_text('3 à ajouter','summary');self.apply();self.wait_text('après vérification')
        self.check('fresh comparison resumes without duplicate',len(s.receipts)==4 and len(s.posts)==5)

        self.reset_plan();s.mode='csrf';self.apply();self.wait_text('CSRF_INVALID')
        self.check('problem+json CSRF diagnostic preserved',len(s.posts)==1 and not s.receipts)
        self.reset_plan();s.mode='malformed-success';self.apply();self.wait_text('Réponse d’ajout Juliet invalide')
        self.check('malformed success response never counted or retried',len(s.posts)==1 and not s.receipts)

        self.reset_plan();s.mode='broken-page';self.compare();self.wait_text('Pagination Juliet incomplète')
        self.check('incomplete pagination blocks plan',not self.element('apply').is_enabled() and not s.posts)

        self.reset_plan()
        self.check('no file import',not d.find_elements(By.CSS_SELECTOR,'input[type=file]'))

        self.reset_plan()
        d.switch_to.new_window('tab');d.get(self.extension);locker=d.current_window_handle
        d.execute_script("navigator.locks.request('hangarexportjson-juliet-sync',async()=>new Promise(resolve=>{window.releaseTestLock=resolve;}));")
        self.wait.until(lambda dr:dr.execute_script('return typeof window.releaseTestLock === "function"'))
        self.switch();self.apply();self.wait_text('autre onglet')
        self.check('concurrent extension tab cannot write',not s.posts)
        d.switch_to.window(locker);d.execute_script('window.releaseTestLock()');d.close();self.switch()

        self.reset_plan()
        d.switch_to.new_window('tab');d.get(f'https://{RSI}/en/account/pledges');self.rsi=d.current_window_handle
        self.check('no RSI overlay',not d.execute_script("return !!document.querySelector('#hangar-export-json')"))
        self.switch();self.element('home').click();self.element('scan').click()
        self.switch();self.idle();self.wait_text('4 à ajouter','summary')
        self.check('RSI collector, window transfer and existing comparison tab',not s.posts)
        revision=d.execute_async_script("(globalThis.browser||chrome).storage.session.get('latestReportRevision').then(v=>arguments[0](v.latestReportRevision));")
        self.element('ack').click();self.element('home').click();self.element('scan').click()
        self.switch();self.wait.until(lambda dr:dr.execute_async_script("const before=arguments[0], done=arguments[1];(globalThis.browser||chrome).storage.session.get('latestReportRevision').then(v=>done(v.latestReportRevision!==before));",revision))
        self.idle();self.wait.until(lambda dr:not dr.find_element(By.ID,'ack').is_selected())
        self.check('identical fresh export resets consent without automatic writes',not s.posts)

        self.reset_plan()
        # Verify a real, versioned own-pledge DELETE through the packaged client.
        extra = s.possession('removed',4)
        extra['id']=str(uuid.uuid4())
        s.hangar.insert(0,extra)
        self.element('home').click();self.element('scan').click();self.idle()
        self.wait_text('4 à ajouter','summary')
        box=d.find_element(By.CSS_SELECTOR,'#extra-rows input')
        self.check('removal requires explicit selection',not box.is_selected())
        box.click();self.apply();self.wait_text('1 retiré')
        self.check('one verified removal leaves other pledges and game purchases',s.deleted==[extra['id']] and len(s.hangar)==108 and not s.errors)

        self.reset_plan();s.mode='pause';s.release.clear()
        self.element('ack').click();self.element('apply').click()
        self.wait.until(lambda _:len(s.posts)==1)
        d.switch_to.new_window('tab');d.get(self.extension);self.idle();self.element('home').click();self.element('scan').click()
        self.switch();self.wait_text('Un nouvel export est disponible');s.release.set();self.idle()
        self.check('new export stops subsequent writes during synchronization',len(s.posts)==1 and len(s.receipts)==1 and not self.element('apply').is_enabled())

        d.refresh();self.idle();self.reset_plan();s.mode='timeout';self.apply()
        self.wait_text('avant toute reprise')
        self.check('uncertain timed-out write stops without retry',len(s.posts)==1 and len(s.receipts)==1)
        s.mode='normal';self.load();self.wait_text('3 à ajouter','summary');self.apply();self.wait_text('après vérification')
        self.check('timeout recovery compares saved state before resuming',len(s.receipts)==4 and len(s.posts)==4)
        self.check('only expected own-hangar mutations occurred',not s.errors)
    def finish(self,scenario):
        result=dict(browser=self.browser,version=self.version,checks=self.checks,synthetic=True,
                    scenario=scenario,unmodifiedPackage=True,nativePermissionPrompts=bool(self.prompts),skipped=self.skipped,productionRequests=False,
                    preflightsObserved=self.state.preflights)
        (self.output/'result.json').write_text(json.dumps(result,ensure_ascii=False,indent=2),encoding='utf-8')
        print(json.dumps(dict(browser=self.browser,version=self.version,passed=len(self.checks),result=str(self.output/'result.json'))),flush=True)

    def close(self):
        try:
            if self.request_handler is not None:
                # Remove the intercept while the BiDi socket and loopback proxy are still open.
                self.driver.network.remove_request_handler(self.request_handler)
                self.request_handler=None
        finally:
            self.fixture.state.release.set()
            try:
                if self.driver:
                    try:self.driver.quit()
                    except Exception:
                        if self.browser == 'firefox':
                            raise
                if self.bridge:
                    try:
                        self.bridge.stdin.write('close\n');self.bridge.stdin.flush();self.bridge.wait(timeout=15)
                    except Exception:self.bridge.kill()
            finally:
                self.fixture.close()
        # Selenium stops its socket reader on quit, but its request threads can still be active.
        with self.bidi_callbacks_lock:
            callbacks = tuple(self.bidi_callbacks)
        deadline = time.monotonic() + 35
        for callback in callbacks:
            callback.join(timeout=max(0, deadline - time.monotonic()))
            if callback.is_alive():
                raise RuntimeError('Firefox BiDi request callback did not finish during teardown')

def main():
    parser=argparse.ArgumentParser();parser.add_argument('--browser',choices=('firefox','chrome','all'),default='all')
    parser.add_argument('--scenario',choices=('full','readback'),default='full')
    args=parser.parse_args();(ROOT/'output/native-sync').mkdir(parents=True,exist_ok=True)
    for browser in (('firefox','chrome') if args.browser=='all' else (args.browser,)):
        run=NativeRun(browser)
        with fail_on_bidi_thread_errors() if browser == 'firefox' else nullcontext():
            try:run.run(args.scenario)
            except Exception:
                if run.driver:
                    try:
                        run.driver.set_context('content') if browser=='firefox' else None
                        run.driver.save_screenshot(str(run.output/'failure.png'))
                        print('FAILURE STATUS:',run.driver.find_element(By.ID,'status').text,flush=True)
                        print('FIXTURE READS:',run.state.reads[-8:],flush=True)
                        print('FIXTURE ERRORS:',run.state.errors[-5:],flush=True)
                    except Exception:pass
                raise
            finally:run.close()
        run.finish(args.scenario)

if __name__=='__main__':main()
