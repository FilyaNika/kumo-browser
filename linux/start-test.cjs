const { chromium } = require('playwright')
const { spawn } = require('node:child_process')
const fs = require('node:fs')
const assert = require('node:assert/strict')
const delay = require('node:timers/promises').setTimeout
const root = process.env.RUNNER_TEMP + '/shortcut-test'
fs.mkdirSync(root, {recursive:true})
const wrapper = root + '/test-chromium'
fs.writeFileSync(wrapper, '#!/bin/sh\nexec "$TEST_ENGINE" --no-sandbox --remote-debugging-port=0 "$@"\n', {mode:0o700})
async function run(){
 const portFile = root + '/kumo-flow/DevToolsActivePort'
 fs.rmSync(portFile,{force:true})
 const proc = spawn(process.argv[2], [], {env:{...process.env,XDG_CONFIG_HOME:root,
  TEST_ENGINE:process.env.KUMO_CHROMIUM,KUMO_CHROMIUM:wrapper}})
 proc.stderr.pipe(process.stderr)
 try {
  for(let i=0;i<100 && !fs.existsSync(portFile);i++) await delay(100)
  const port = fs.readFileSync(portFile,'utf8').split('\n')[0]
  const browser = await chromium.connectOverCDP('http://127.0.0.1:'+port)
  await delay(2500)
  const pages = browser.contexts()[0].pages()
  console.log(await Promise.all(pages.map(async p=>[await p.title(),p.url()])))
  assert.equal(pages.length,1)
  assert.equal(await pages[0].title(),'Kumo Browser')
  assert.ok(!pages[0].url().startsWith('file:'))
  await browser.close()
 } finally {
  proc.kill('SIGTERM')
  await delay(1500)
 }
}
run().then(run).catch(e=>{ console.error(e); process.exit(1) })
