// SPDX-License-Identifier: GPL-3.0-only
// 依赖本机 Chrome 和 playwright-core。运行 node tests/smoke.cjs [构建目录]。
// 全程离线，使用空白表单模拟输入框，不会打开真实客户端。
'use strict'

const { chromium } = require('playwright-core')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const { pathToFileURL } = require('node:url')

const root = path.resolve(process.argv[2] || path.join(__dirname, '..', 'dist'))
const initial = ['DeepSeek', 'Codex', 'Claude', 'Gemini']
const relay = /Claude\s*→\s*Gemini/i
const seed = '保留这条测试草稿'
const personalPath = /(?:[\\/](?:Users|home)[\\/][^\\/\s]+[\\/]|~[\\/]\.local[\\/]bin[\\/])/i
const blank = `<!doctype html><html lang="zh-CN"><meta charset="utf-8">
<body style="margin:0;background:#12141d;color:white">
<form class="surface-composer-card" style="position:fixed;left:118px;top:495px;width:800px;min-height:120px;padding:20px">
  <div data-testid="model-selector-trigger-label">Gemini</div>
  <div id="draft" contenteditable="true" role="textbox" style="min-height:64px">${seed}</div>
  <button type="submit" data-testid="send-button">发送</button>
</form></body></html>`

const cover = page => page.locator('aside').filter({ has: page.locator('#skip') })
const pet = (page, name) => page.locator('.pet[title="' + name + '"]')

async function assertStopped(page) {
  const active = await cover(page).evaluateAll(elements => elements.some(el =>
    getComputedStyle(el).display !== 'none' &&
    (el.style.opacity !== '0' || getComputedStyle(el).pointerEvents !== 'none')
  ))
  assert.equal(active, false, '开场未关闭或被意外重播')
}

async function checkOpening(page) {
  const panel = cover(page)
  await panel.waitFor({ state: 'attached' })
  assert(await panel.evaluate(el =>
    el.style.opacity === '1' && getComputedStyle(el).pointerEvents !== 'none' &&
    el.querySelector('canvas')?.width > 400
  ), '开场未开始')
  await page.keyboard.press('Escape')
  await assertStopped(page)
}

async function positions(page) {
  return page.locator('.pet').evaluateAll(els => els.map(el => {
    const { left, top } = el.getBoundingClientRect()
    return { id: el.title, left, top }
  }).sort((a, b) => a.left - b.left || a.top - b.top))
}

async function settle(page) {
  await page.locator('#dock').evaluate(async dock => {
    await new Promise(resolve => requestAnimationFrame(resolve))
    const transitions = dock.getAnimations({ subtree: true }).filter(a => a instanceof CSSTransition)
    await Promise.allSettled(transitions.map(a => a.finished))
  })
}

async function drag(page, subject, target, stack) {
  const start = await pet(page, subject).boundingBox()
  const end = await pet(page, target).boundingBox()
  assert(start && end, '拖放目标不可见')
  await page.mouse.move(start.x + start.width / 2, start.y + start.height / 2)
  await page.mouse.down()
  try {
    await page.mouse.move(end.x + end.width / 2, end.y + end.height * (stack ? -0.2 : 0.5), { steps: 14 })
    // 插入标记由伪元素绘制，容器本身没有宽高。
    const marker = page.locator('#insertion.' + (stack ? 'above' : 'between'))
    await marker.waitFor({ state: 'attached' })
    assert(await marker.evaluate(el =>
      !el.hidden && getComputedStyle(el).display !== 'none' &&
      getComputedStyle(el, '::before').content !== 'none'
    ), '插入标记没有显示')
  } finally {
    await page.mouse.up()
  }
  await settle(page)
}

async function checkPets(page, live) {
  await pet(page, 'Gemini').waitFor({ state: 'visible' })
  await settle(page)
  const order = async () => (await positions(page)).map(p => p.id)
  assert.deepEqual(await order(), initial)
  for (const name of initial) {
    await pet(page, name).dblclick({ delay: 42 })
    await assertStopped(page)
  }
  assert.deepEqual(await order(), initial)
  await drag(page, 'Codex', 'Claude', false)
  assert.deepEqual(await order(), ['DeepSeek', 'Claude', 'Codex', 'Gemini'], '横向插入后顺序异常')
  await page.locator('#reset').click()
  await settle(page)
  assert.deepEqual(await order(), initial)
  await drag(page, 'Claude', 'Gemini', true)
  const list = await positions(page)
  const claude = list.find(p => p.id === 'Claude')
  const gemini = list.find(p => p.id === 'Gemini')
  assert(Math.abs(claude.left - gemini.left) < 1 && claude.top < gemini.top - 10, 'Claude 未叠到 Gemini 上方')
  assert.match(await page.locator('#hint span').innerText(), relay)
  if (!live) {
    assert.match(await page.locator('#route').innerText(), relay)
    assert.equal(await page.locator('#apply').isVisible(), false)
    return
  }
  const draft = page.locator('#draft')
  assert.equal(await draft.innerText(), seed, '未确认前草稿不应改动')
  await page.locator('#apply').click()
  await page.waitForFunction(() => document.querySelector('#draft').innerText.includes('Claude'))
  const text = await draft.innerText()
  assert(relay.test(text), '接力顺序未写入草稿')
  assert(text.includes(seed), '原草稿未保留')
  assert(!personalPath.test(text), '接力草稿包含个人路径')
  await settle(page)
}

async function loadOverlay(page, source) {
  await page.setContent(blank)
  await page.evaluate(() => {
    window.dzPlayOnce = true
    window.outbound = { submitted: 0, clicked: 0, enter: 0 }
    document.addEventListener('submit', e => {
      e.preventDefault()
      window.outbound.submitted++
    }, true)
    document.querySelector('[data-testid="send-button"]').addEventListener('click', () => window.outbound.clicked++)
    document.addEventListener('keydown', e => {
      if (e.key === 'Enter') window.outbound.enter++
    }, true)
  })
  await page.addScriptTag({ content: source })
}

async function run(browser, folder, full, live) {
  const file = path.join(root, folder, live ? 'dz-pet-stack/sidecars/pets/overlay.js' : '预览.html')
  const source = fs.readFileSync(file, 'utf8')
  assert(!personalPath.test(source), '界面代码包含个人路径')
  const context = await browser.newContext({
    offline: true, serviceWorkers: 'block', viewport: { width: 1120, height: 770 }
  })
  const network = [], errors = []
  try {
    const page = await context.newPage()
    page.setDefaultTimeout(5000)
    page.on('pageerror', error => errors.push(error.message))
    page.on('request', req => {
      if (/^https?:/i.test(req.url())) network.push(req.method())
    })
    page.on('websocket', () => network.push('WS'))
    await context.route(/^https?:\/\//i, route => route.abort())
    if (live) await loadOverlay(page, source)
    else await page.goto(pathToFileURL(file).href)
    await checkOpening(page)
    assert.equal(await page.locator('.pet').count(), full ? 4 : 0)
    if (!live) {
      await page.locator('#replay').click()
      await checkOpening(page)
    }
    if (full) await checkPets(page, live)
    else {
      assert.equal(await page.locator('.pet,#dock').count(), 0, '纯开场版有常驻宠物')
      if (live) assert.equal(await page.locator('#draft').innerText(), seed)
    }
    if (live) {
      assert.deepEqual(await page.evaluate(() => window.outbound), { submitted: 0, clicked: 0, enter: 0 })
    }
    assert.deepEqual(errors, [], '存在浏览器脚本错误')
    assert.deepEqual(network, [], '界面发起了网络请求')
  } finally {
    await context.close()
  }
}

async function main() {
  const browser = await chromium.launch({ channel: 'chrome', args: ['--autoplay-policy=no-user-gesture-required'] })
  let failures = 0
  try {
    for (const [folder, full] of [['开场版', false], ['开场和宠物版', true]]) {
      for (const live of [false, true]) {
        const label = folder + (live ? ' / 模拟客户端' : ' / 离线预览')
        try {
          await run(browser, folder, full, live)
          console.log('PASS', label)
        } catch (error) {
          failures++
          console.error('FAIL', label, error)
        }
      }
    }
  } finally {
    await browser.close()
  }
  if (failures) throw new Error(failures + ' / 4 个测试未通过')
}

main().catch(error => {
  console.error(error.message)
  process.exitCode = 1
})
