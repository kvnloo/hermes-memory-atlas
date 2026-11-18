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

test('Memory Atlas draws the learning graph on the Sound Atlas map inside Hermes desktop', async () => {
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

  const app = await _electron.launch({ executablePath: resolveElectronBinary([DESKTOP]), args: [DESKTOP, '--disable-gpu', '--no-sandbox'], env: appEnv(root, sandbox.hermesHome), cwd: DESKTOP })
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

    await page.evaluate(() => { window.location.hash = '#/memory-atlas' })
    const root = page.getByTestId('memory-atlas')
    await root.waitFor({ timeout: 60_000 })
    await page.waitForTimeout(1500)
    fs.mkdirSync(SHOTS, { recursive: true })
    await page.screenshot({ path: path.join(SHOTS, 'desktop-overview.png') })

    const leaves = await page.evaluate(() => [...(document.querySelector('[data-testid=memory-atlas] canvas') as any).__atlas.graph.byId.values()].filter((n: any) => n.level === 4).length)
    expect(leaves).toBeGreaterThan(SEED ? 10 : 0)

    // tap the busiest skill's dot like a user, expect its card with SKILL.md text from the backend
    const id = await page.evaluate(() => {
      const A = (document.querySelector('[data-testid=memory-atlas] canvas') as any).__atlas
      const L = [...A.graph.byId.values()].filter((n: any) => n.level === 4 && n.t.node.kind !== 'memory').sort((a: any, b: any) => (b.t.node.useCount ?? 0) - (a.t.node.useCount ?? 0))[0]
      A.focus(L.id, 0); return L.id
    })
    await page.waitForTimeout(400)
    const xy = await page.evaluate((id: string) => { const c = document.querySelector('[data-testid=memory-atlas] canvas') as any, s = c.__atlas.screenOf(id), r = c.getBoundingClientRect(); return { x: r.left + s.x, y: r.top + s.y } }, id)
    await page.mouse.click(xy.x, xy.y)
    await expect(root.locator('pre')).toContainText(/name:|#/, { timeout: 30_000 })
    await page.screenshot({ path: path.join(SHOTS, 'desktop-selected.png') })
  } finally {
    await app.close().catch(() => undefined)
    fs.rmSync(root, { recursive: true, force: true })
  }
})
