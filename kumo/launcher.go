// Kumo Browser — always use the bundled Chromium and the user's existing Kumo profile.
package main

import (
	"net/url"
	"os"
	"os/exec"
	"path/filepath"
	"strings"
	"syscall"
	"unsafe"
)

func fail(msg string) {
	title, _ := syscall.UTF16PtrFromString("Kumo Browser")
	text, _ := syscall.UTF16PtrFromString(msg)
	syscall.NewLazyDLL("user32.dll").NewProc("MessageBoxW").Call(0, uintptr(unsafe.Pointer(text)), uintptr(unsafe.Pointer(title)), 16)
	os.Exit(1)
}
func main() {
	self, err := os.Executable()
	if err != nil || os.Getenv("LOCALAPPDATA") == "" {
		fail("Не удалось определить путь к профилю.")
	}
	dir := filepath.Dir(self)
	ext := filepath.Join(dir, "extension")
	if strings.Contains(ext, ",") {
		fail("Выберите папку установки без запятых.")
	}
	for _, p := range []string{"manifest.json", "newtab.html", "nova.js", "worker.js"} {
		if _, e := os.Stat(filepath.Join(ext, p)); e != nil {
			fail("Файлы Kumo не найдены. Установите браузер повторно.")
		}
	}
	start := filepath.Join(dir, "Kumo-Start.html")
	engine := filepath.Join(dir, "Chrome-bin", "chrome.exe")
	for _, file := range []string{start, engine} {
		if info, e := os.Stat(file); e != nil || !info.Mode().IsRegular() {
			fail("Комплект Kumo Browser повреждён. Переустановите Kumo.")
		}
	}
	args := []string{"--user-data-dir=" + filepath.Join(os.Getenv("LOCALAPPDATA"), "KumoFlowChromium", "Profile"), "--load-extension=" + ext, "--no-first-run", "--no-default-browser-check", "--force-dark-mode"}
	defaults := len(args)
	for _, arg := range os.Args[1:] {
		u, e := url.Parse(arg)
		if e == nil && (u.Scheme == "http" || u.Scheme == "https") && u.Host != "" {
			args = append(args, u.String())
		}
	}
	if len(args) == defaults {
		landing := url.URL{Scheme: "file", Path: "/" + filepath.ToSlash(start), Fragment: "kumo-start"}
		args = append(args, "--new-window", landing.String())
	}
	cmd := exec.Command(engine, args...)
	cmd.Dir = dir
	if e := cmd.Start(); e != nil {
		fail("Не удалось запустить встроенный Chromium.")
	}
}
