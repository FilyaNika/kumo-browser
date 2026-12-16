// One persistent writer. Each message contains a complete, single-line JSON snapshot.
use std::{env,fs,io::{self,BufRead},path::PathBuf};
fn main() -> io::Result<()> {
    let dir = PathBuf::from(env::args_os().nth(1).expect("profile directory"));
    fs::create_dir_all(&dir)?;
    let target = dir.join("nova.json");
    let temp = dir.join("nova.tmp");
    for line in io::stdin().lock().lines() {
        let data = line?;
        #[cfg(windows)]
        if data == "VOICE" { voice_typing(); continue; }
        if data.starts_with('{') && data.ends_with('}') {
            fs::write(&temp, data.as_bytes())?;
            fs::rename(&temp,&target)?;
        }
    }
    Ok(())
}

// Trigger the Windows voice typing panel for the focused search input.
#[cfg(windows)]
fn voice_typing() {
    #[link(name = "user32")]
    extern "system" {
        fn keybd_event(vk: u8, scan: u8, flags: u32, extra: usize);
    }
    unsafe {
        keybd_event(0x5B, 0, 0, 0);
        keybd_event(0x48, 0, 0, 0);
        keybd_event(0x48, 0, 2, 0);
        keybd_event(0x5B, 0, 2, 0);
    }
}
