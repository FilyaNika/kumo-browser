"""Build-time Windows icon branding for the pinned, unsigned Chromium build."""
from pathlib import Path
import struct
import ctypes as c
from ctypes import wintypes as w

kernel = c.WinDLL("kernel32", use_last_error=True)
begin = kernel.BeginUpdateResourceW
begin.argtypes, begin.restype = [w.LPCWSTR,w.BOOL],w.HANDLE
update = kernel.UpdateResourceW
update.argtypes = [w.HANDLE,c.c_void_p,c.c_void_p,w.WORD,c.c_void_p,w.DWORD]
end = kernel.EndUpdateResourceW
end.argtypes = [w.HANDLE,w.BOOL]
def check(ok):
    if not ok:
        raise c.WinError(c.get_last_error())

ico = Path("icon.ico").read_bytes()
reserved,kind,count = struct.unpack_from("<HHH",ico)
assert (reserved,kind)==(0,1) and 1<=count<=10
images = []
group = bytearray(ico[:6])
for i in range(count):
    off = 6+16*i
    size,pos = struct.unpack_from("<II",ico,off+8)
    image = ico[pos:pos+size]
    assert len(image)==size
    images.append(image)
    group.extend(ico[off:off+12]+struct.pack("<H",801+i))

# Only replace the main app artwork. Keep incognito and document icons.
for file,key in [('Kumo Browser.exe',1),('Chrome-bin/chrome.exe',c.c_wchar_p('IDR_MAINFRAME')),
                 ('Chrome-bin/159.0.8154.59/chrome.dll',101)]:
    h = begin(str(Path(file).resolve()),False)
    check(h)
    try:
        for i,image in enumerate(images):
            check(update(h,3,801+i,1033,image,len(image)))
        check(update(h,14,key,1033,bytes(group),len(group)))
    except BaseException:
        end(h,True)
        raise
    check(end(h,False))
    print("Kumo icon applied:",file)
