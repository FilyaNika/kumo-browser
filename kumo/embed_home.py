"""Bundle Kumo into the two normal NTP WebUIs of the pinned Windows package."""
from pathlib import Path
import gzip, hashlib, struct, sys
SOURCE = 'a9de9db9daacf15209550e46655ee0a50ec0967f4011640aed8da64f38c3eb79'
def build(src, dest):
    raw = src.read_bytes()
    if hashlib.sha256(raw).hexdigest() != SOURCE:
        raise ValueError('Unrecognized Chromium resources, review NTP IDs before building')
    page = Path('home.html').read_bytes()
    js = Path('home.js').read_text(encoding='utf8')
    nova = Path('../chrome/nova.js').read_text(encoding='utf8')
    render = nova[nova.index('const canvas='):nova.index('function toggleMotion()')]
    clock = nova[nova.index('const glyphs='):nova.index('if(native)window.ipc.onChange')]
    clock = clock.replace("if(!ambient.remaining()&&ambient.end){ambient.end=0;notice('25 минут прошли. Пора сделать перерыв')}",'')
    clock = clock.replace("hh+' · '+(ambient.remaining()?'Остановить таймер':'Таймер на 25 минут')","hh+' · '+dd")
    code = js.replace('// KUMO_RENDERER',render+clock).encode()
    changes = {693:page,18990:page.replace(b'new_tab_page.js',b'new_tab_page_third_party.js'),
               698:code,18574:code,18797:code,18991:code}
    count = struct.unpack_from('<H',raw,8)[0]
    entries = list(struct.iter_unpack('<HI',raw[12:12+6*(count+1)]))
    out = bytearray(raw[:entries[0][1]])
    for i,(rid,start) in enumerate(entries):
        struct.pack_into('<I',out,14+6*i,len(out))
        if i==count: break
        data = raw[start:entries[i+1][1]]
        if rid in changes:
            original = gzip.decompress(data)
            if not any(k in original for k in (b'ntp-app',b'cr-most-visited',b'mostVisitedElement.theme')):
                raise ValueError('Unexpected NTP resource '+str(rid))
            data=gzip.compress(changes.pop(rid),mtime=0)
        out.extend(data)
    if changes or entries[-1][1]!=len(raw): raise ValueError('Unexpected resource table')
    dest.write_bytes(out)
    print('Kumo built-in home',hashlib.sha256(out).hexdigest())
if __name__=='__main__':
    pak=Path('Chrome-bin/159.0.8154.59/resources.pak')
    build(*(map(Path,sys.argv[1:]) if len(sys.argv)>1 else (pak,pak)))
