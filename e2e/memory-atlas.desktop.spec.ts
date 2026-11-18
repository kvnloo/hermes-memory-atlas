/**
 * Memory Atlas in the real Hermes desktop app: real Electron, real `hermes serve`, the package dropped
 * into the sandbox's plugins/ exactly as a user installs it, the agent half enabled in config.yaml and
 * the desktop half switched on in Capabilities -> Plugins. The sandbox is seeded with a copy of a real
 * profile's skills/ + memories/ (MEMORY_ATLAS_SEED) so the page draws a real learning graph.
 *
 * Run from hermes-agent/apps/desktop (copied into e2e/ by scripts/desktop-e2e.sh).
 */
import fs from 'node:fs'
import path from 'node:path'

import os from 'node:os'

import { _electron } from '@playwright/test'

import { resolveElectronBinary } from './electron-binary'
import { expect, test } from './test'

// Self-contained (the suite's fixtures.ts pulls tests-js deps an installed runtime may not have).
// Env mirrors fixtures.buildAppEnv: isolated backend, sandbox HOME/HERMES_HOME, no inherited secrets.
const DESKTOP = path.resolve(import.meta.dirname, '..')
function appEnv(root: string, home: string): Record<string, string> {
  const env: Record<string, string> = {}
  for (const [k, v] of Object.entries(process.env)) {
    if (!v || /(_API_KEY|_TOKEN|_SECRET|_PASSWORD|_CREDENTIALS|_ACCESS_KEY|_PRIVATE_KEY|_BASE_URL)$/.test(k)) continue
    if (k.startsWith('HERMES_') && !k.startsWith('HERMES_DESKTOP_') && !k.startsWith('HERMES_E2E_')) continue
    env[k] = v
  }
  return { ...env, HOME: root, HERMES_HOME: home, HERMES_DESKTOP_USER_DATA_DIR: path.join(root, 'ud'), HERMES_DESKTOP_IGNORE_EXISTING: '1',
    HERMES_DESKTOP_ISOLATED_BACKEND: '1', HERMES_DESKTOP_HERMES_ROOT: path.resolve(DESKTOP, '../..'), HERMES_DESKTOP_APP_NAME: `HermesE2E-${Date.now()}`,
    HERMES_DESKTOP_SKIP_QUIT_CONFIRM: '1', HERMES_DESKTOP_SKIP_PROTOCOL_REGISTRATION: '1' }
}

const PKG = process.env.MEMORY_ATLAS_PKG!
const SEED = process.env.MEMORY_ATLAS_SEED
const SHOTS = process.env.MEMORY_ATLAS_SHOTS ?? path.join(PKG, 'preview/dist/shots')

test('Memory Atlas opens as a popup over Hermes desktop and draws the learning graph', async () => {
  test.setTimeout(300_000)
  const root = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'hermes-e2e-atlas-')))
  const sandbox = { root, hermesHome: path.join(root, 'hermes-home') }
  fs.mkdirSync(path.join(root, 'ud'), { recursive: true })
  fs.writeFileSync(path.join(root, 'ud', 'window-state.json'), JSON.stringify({ x: 0, y: 0, width: 1280, height: 820, isMaximized: false }))
  fs.mkdirSync(sandbox.hermesHome, { recursive: true })
  // A custom provider that is never called: the app boots past onboarding; no chat happens in this spec.
  fs.writeFileSync(path.join(sandbox.hermesHome, 'config.yaml'), [
    'model: {default: e2e-none, provider: custom, base_url: "http://127.0.0.1:9/v1", context_length: 64000}',
    'custom_providers: [{name: e2e-none, base_url: "http://127.0.0.1:9/v1", key_env: OPENAI_API_KEY}]',
    'onboarding: {run: false}', 'stt: {enabled: false}', 'auxiliary: {title_generation: {enabled: false}}',
    'plugins: {enabled: [memory-atlas]}', ''].join('\n'))
  fs.writeFileSync(path.join(sandbox.hermesHome, '.env'), 'OPENAI_API_KEY=e2e-inert\n')
  const dest = path.join(sandbox.hermesHome, 'plugins', 'memory-atlas')
  fs.mkdirSync(dest, { recursive: true })
  for (const f of ['plugin.yaml', 'desktop', 'dashboard']) fs.cpSync(path.join(PKG, f), path.join(dest, f), { recursive: true })
  if (SEED) for (const d of ['skills', 'memories']) if (fs.existsSync(path.join(SEED, d))) fs.cpSync(path.join(SEED, d), path.join(sandbox.hermesHome, d), { recursive: true, verbatimSymlinks: true })

  const video = process.env.MEMORY_ATLAS_VIDEO // a dir: record the run (the demo video)
  const app = await _electron.launch({ executablePath: resolveElectronBinary([DESKTOP]), args: [DESKTOP, '--disable-gpu', '--no-sandbox'], env: appEnv(root, sandbox.hermesHome), cwd: DESKTOP,
    ...(video ? { recordVideo: { dir: video, size: { width: 1280, height: 820 } } } : {}) })
  const page = await app.firstWindow()
  try {
    await page.waitForLoadState('domcontentloaded')
    await page.evaluate(() => { window.location.hash = '#/capabilities?tab=plugins' })
    const search = page.getByPlaceholder(/search plugins/i).first()
    await search.waitFor({ timeout: 120_000 })
    await search.fill('memory atlas') // the Discover carousel re-renders the list under an unfiltered click
    const sw = page.getByRole('switch', { name: 'Memory Atlas' })
    await expect(async () => {
      if ((await sw.getAttribute('aria-checked')) !== 'true') await sw.click({ timeout: 5_000 })
      await expect(sw).toHaveAttribute('aria-checked', 'true', { timeout: 3_000 })
    }).toPass({ timeout: 60_000 })
    await page.screenshot({ path: path.join(SHOTS, 'desktop-plugins.png') })

    // back to the chat, then open it the way a user does: the title-bar star, a popup over the app
    await page.evaluate(() => { window.location.hash = '#/' })
    const star = page.getByRole('button', { name: 'Memory Atlas', exact: true })
    await star.click({ timeout: 30_000 })
    const popup = page.getByRole('dialog', { name: 'Memory Atlas' })
    const root = popup.getByTestId('memory-atlas')
    await root.locator('canvas').waitFor({ timeout: 90_000 }) // a cold gateway can take a while on its first /graph
    await page.waitForTimeout(2500)
    fs.mkdirSync(SHOTS, { recursive: true })
    await page.screenshot({ path: path.join(SHOTS, 'desktop-overview.png') })
    const win = page.viewportSize() ?? { width: 1280, height: 820 }, box = (await popup.boundingBox())!
    expect(box.x).toBeGreaterThan(8); expect(box.y).toBeGreaterThan(20); expect(box.width).toBeLessThan(win.width) // an inset card, not a page
    expect(await root.evaluate((e) => getComputedStyle(e).backgroundColor)).toBe('rgb(13, 17, 18)') // dark by default
    const fill = (await root.boundingBox())!
    expect(fill.height).toBeGreaterThan(box.height * 0.9) // the map fills the host dialog, not a 0px body box
    const fitted = () => page.evaluate(() => { const c = document.querySelector('[data-testid=memory-atlas] canvas') as any, A = c.__atlas
      const xs = [...A.graph.byId.values()].filter((n: any) => n.level === 4).map((n: any) => A.screenOf(n.id).x)
      return { buf: c.width === Math.round(c.clientWidth * devicePixelRatio), span: (Math.max(...xs) - Math.min(...xs)) / Math.min(A.region.w, A.region.h) } }) // against the free map between the chips and the rail
    expect(await fitted()).toMatchObject({ buf: true }); expect((await fitted()).span).toBeGreaterThan(0.8) // fitted to the settled card

    const leaves = await page.evaluate(() => [...(document.querySelector('[data-testid=memory-atlas] canvas') as any).__atlas.graph.byId.values()].filter((n: any) => n.level === 4).length)
    expect(leaves).toBeGreaterThan(SEED ? 10 : 0)

    // the magic tour, like a viewer would: the legend filters in place, lenses recolour, Time is the star map's axis,
    // the map replays how it learned, and a held dot reads itself
    const count = () => root.getByTestId('count').textContent()
    await root.locator('[data-area=craft]').click(); await page.waitForTimeout(1600)
    expect(await count()).toMatch(/^\d+ of \d+$/)
    await page.screenshot({ path: path.join(SHOTS, 'desktop-real-filter.png') })
    await root.locator('[data-area=craft]').click(); await page.waitForTimeout(600)
    const sortTo = async (id: string) => { await root.getByTestId('sort').click(); await page.waitForTimeout(500); await root.locator(`.ma-menu [data-sort=${id}]`).click(); await page.waitForTimeout(2200) }
    await root.getByTestId('sort').click(); await page.waitForTimeout(600)
    await page.screenshot({ path: path.join(SHOTS, 'desktop-real-sort-menu.png') })
    await root.locator('.ma-menu [data-sort=use]').click(); await page.waitForTimeout(2200)
    expect(await root.getByTestId('sort-name').textContent()).toBe('Use')
    await page.screenshot({ path: path.join(SHOTS, 'desktop-real-lens.png') })
    await sortTo('time')
    expect(await root.locator('[data-testid=time-rings] circle').count()).toBeGreaterThanOrEqual(SEED ? 1 : 0)
    await page.screenshot({ path: path.join(SHOTS, 'desktop-real-time.png') })
    await sortTo('purpose')
    await root.getByRole('button', { name: 'Watch it learn' }).click(); await page.waitForTimeout(5000)
    await page.screenshot({ path: path.join(SHOTS, 'desktop-real-replay.png') })
    await page.waitForTimeout(8500)
    expect(await count()).toMatch(/^\d+$/) // the replay ends with everything lit
    await root.getByRole('button', { name: 'Stop replay' }).click(); await page.waitForTimeout(600)
    const held = await page.evaluate(() => { const A = (document.querySelector('[data-testid=memory-atlas] canvas') as any).__atlas
      const L = A.graph.leaves.find((n: any) => n.t.node.description) ?? A.graph.leaves[0]; A.focus(L.id, 0); return L.id })
    await page.waitForTimeout(500) // the focus jump lands on the next frame; then zoom out so the loupe has dots to spread
    await page.evaluate(() => { const A = (document.querySelector('[data-testid=memory-atlas] canvas') as any).__atlas; A.flyCam({ ...A.cam, s: 0.9 }, 0) })
    await page.waitForTimeout(900)
    const hp = await page.evaluate((id: string) => { const c = document.querySelector('[data-testid=memory-atlas] canvas') as any, s = c.__atlas.screenOf(id), r = c.getBoundingClientRect(); return { x: r.left + s.x, y: r.top + s.y } }, held)
    await page.mouse.move(hp.x, hp.y); await page.mouse.down(); await page.waitForTimeout(700)
    await page.mouse.move(hp.x + 18, hp.y + 6, { steps: 20 }); await page.waitForTimeout(500)
    await expect(root.getByTestId('peek')).toHaveCount(1)
    await page.screenshot({ path: path.join(SHOTS, 'desktop-real-hold.png') })
    await page.mouse.up(); await page.waitForTimeout(1500)
    await expect(root.getByTestId('card')).toHaveCount(1)
    await root.getByRole('button', { name: 'Refresh' }).click(); await page.waitForTimeout(1500)

    // tap the busiest skill's dot like a user, expect its card with SKILL.md text from the backend
    const id = await page.evaluate(() => {
      const A = (document.querySelector('[data-testid=memory-atlas] canvas') as any).__atlas
      const L = [...A.graph.byId.values()].filter((n: any) => n.level === 4 && n.t.node.kind !== 'memory').sort((a: any, b: any) => (b.t.node.useCount ?? 0) - (a.t.node.useCount ?? 0))[0]
      A.focus(L.id, 900); return L.id
    })
    await page.waitForTimeout(1300)
    const xy = await page.evaluate((id: string) => { const c = document.querySelector('[data-testid=memory-atlas] canvas') as any, s = c.__atlas.screenOf(id), r = c.getBoundingClientRect(); return { x: r.left + s.x, y: r.top + s.y } }, id)
    await page.mouse.move(xy.x - 60, xy.y - 40); await page.mouse.move(xy.x, xy.y, { steps: 12 })
    await page.mouse.click(xy.x, xy.y)
    const cardBody = root.locator('[data-testid=card-body]') // the skill's markdown, rendered
    await expect(cardBody).not.toContainText('loading', { timeout: 30_000 }); await expect(cardBody).toContainText(/[A-Za-z]{4,}/)
    await page.waitForTimeout(2000)
    await page.screenshot({ path: path.join(SHOTS, 'desktop-selected.png') })

    // light map on demand, Esc closes back to the chat, the star reopens it (dark choice restored)
    await root.getByRole('button', { name: /switch to light/i }).click(); await page.waitForTimeout(1800)
    await root.getByRole('button', { name: /switch to dark/i }).click(); await page.waitForTimeout(1000)
    await page.keyboard.press('Escape')
    await expect(popup).toHaveCount(0)
    await page.waitForTimeout(1000)
    await page.screenshot({ path: path.join(SHOTS, 'desktop-closed.png') })
    await star.click(); await root.locator('canvas').waitFor({ timeout: 60_000 }); await page.waitForTimeout(2000)
    expect(await fitted()).toMatchObject({ buf: true }); expect((await fitted()).span).toBeGreaterThan(0.8) // and again on reopen
    await root.getByRole('button', { name: 'Close Memory Atlas' }).click()
    await expect(popup).toHaveCount(0)
    // reference: the built-in star map over the same graph, for side-by-side design comparison
    await page.evaluate(() => { window.location.hash = '#/starmap' }); await page.waitForTimeout(8000)
    await page.screenshot({ path: path.join(SHOTS, 'desktop-starmap.png') })
  } finally {
    const vid = video ? page.video() : null
    await app.close().catch(() => undefined)
    if (vid) fs.copyFileSync(await vid.path(), path.join(video!, 'memory-atlas-desktop.webm'))
    fs.rmSync(root, { recursive: true, force: true })
  }
})
