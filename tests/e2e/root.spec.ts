import { expect, test } from '@playwright/test'
import { boot, check, command, firstExercise, rows } from './terminal'

const labs = [
  ['basiscommandos/eerste-commando', "mkdir -p notities; printf '%s\\n' 'Hallo Linux!' > notities/welkom.txt", 'De map en het welkomstbestand zijn correct.'],
  ['basiscommandos/bestanden-vinden', "find project -type f -name '*.log' | sort > logs.txt", 'Alle logbestanden zijn gevonden en gesorteerd.'],
  ['basiscommandos/tekst-filteren', "grep '^ERROR ' app.log | sort -u > fouten.txt", 'De foutregels zijn goed gefilterd.'],
  ['basiscommandos/links-maken', 'ln bron.txt hard.txt; ln -s bron.txt sym.txt', 'Beide links zijn correct.'],
  ['systeembeheer/schijfruimte', "du -b data/rapport.bin | cut -f1 > bytes.txt", 'De bestandsgrootte klopt.'],
  ['systeembeheer/kernel-onderzoeken', 'cat /proc/sys/kernel/osrelease > kernel.txt', 'De kernelrelease is opgeslagen.'],
  ['systeembeheer/processen-stoppen', 'sleep 300 & pid=$!; echo "$pid" > proces.pid; kill -TERM "$pid"; wait "$pid"; echo "$?" > status.txt', 'De achtergrondtaak is beëindigd met SIGTERM.'],
  ['performance-monitoring/geheugen-rapport', "awk '/^MemTotal:/ {print $2}' /proc/meminfo > geheugen-kib.txt", 'Het geheugenrapport klopt'],
  ['performance-monitoring/vmstat-lezen', 'vmstat 1 2 > meting.txt', 'De koppen en twee metingen zijn aanwezig.'],
  ['gebruikers-en-permissies/rechten-instellen', 'chmod u=rw,g=r,o= vertrouwelijk.txt', 'De permissies zijn correct ingesteld op 640.'],
  ['gebruikers-en-permissies/gedeelde-map', 'chmod 2770 team', 'De gedeelde map heeft groepstoegang en setgid.'],
  ['applicaties-installeren/archief-uitpakken', 'tar -xzf release.tar.gz -C uitgepakt', 'De distributie is correct uitgepakt.'],
  ['applicaties-installeren/pakket-bestanden', 'dpkg -L bash > pakket.txt; command -v bash > executable.txt', 'De pakketlijst en de executable kloppen.'],
] as const

test('dashboard, course navigation, theory, settings, and mobile layout', async ({ page }) => {
  await page.goto('./')
  await expect(page.getByRole('heading', { name: 'Learn Linux by using Linux.' })).toBeVisible()
  await page.getByRole('link', { name: 'Cursusoverzicht' }).click()
  await expect(page.getByRole('heading', { name: 'Linux Fundamentals', level: 1 })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Applicaties installeren' })).toBeVisible()
  await page.getByRole('link', { name: /Services, koppelingen en logboeken/ }).click()
  await page.getByLabel('Jouw antwoord').fill('systemctl enable en journalctl -u gebruiken.')
  await page.getByRole('button', { name: 'Antwoord opslaan' }).click()
  await expect(page.getByText('Je antwoord is opgeslagen.')).toBeVisible()
  await page.reload()
  await expect(page.getByLabel('Jouw antwoord')).toHaveValue('systemctl enable en journalctl -u gebruiken.')
  await page.goto('oefeningen/linux-fundamentals/performance-monitoring/cpu-wachtrij')
  await page.getByRole('radio', { name: 'Processen die wachten op opslag-I/O.' }).check()
  await page.getByRole('button', { name: 'Controleer antwoord' }).click()
  await expect(page.getByText(/Dit antwoord klopt nog niet/)).toBeVisible()
  await page.getByRole('radio', { name: /Processen die draaien of klaarstaan/ }).check()
  await page.getByRole('button', { name: 'Controleer antwoord' }).click()
  await expect(page.getByText('Voltooid', { exact: true })).toBeVisible()
  await page.goto('oefeningen/linux-fundamentals/basiscommandos/shell-en-path')
  await page.getByRole('button', { name: 'Markeer als gelezen' }).click()
  await expect(page.getByText('De leesopdracht is afgerond.')).toBeVisible()
  await page.getByRole('link', { name: 'Instellingen', exact: true }).click()
  await page.locator('#theme').selectOption('light')
  await page.reload()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light')
  await page.setViewportSize({ width: 390, height: 844 })
  await page.getByRole('button', { name: 'Open navigatie' }).click()
  await page.getByRole('link', { name: 'Overzicht', exact: true }).click()
  const dimensions = await page.evaluate(() => ({ scroll: document.documentElement.scrollWidth, viewport: innerWidth }))
  expect(dimensions.scroll).toBeLessThanOrEqual(dimensions.viewport)
})

test('all available practical labs use real Debian, preserve state, and support exercise reset', async ({ page }) => {
  await page.goto('./')
  await page.getByRole('link', { name: 'Start met leren' }).click()
  await expect(page).toHaveURL(new RegExp(firstExercise + '$'))
  await page.getByRole('button', { name: 'Toon een hint' }).click()
  await expect(page.getByText('Met mkdir maak je een map.')).toBeVisible()
  await boot(page)
  await expect(check(page)).toBeEnabled()
  await check(page).click()
  await expect(page.getByText('Maak notities/welkom.txt in de oefenmap.')).toBeVisible()
  await command(page, "uname -s | sed 's/^/guest-kernel=/'", 'guest-kernel=Linux')
  await page.getByRole('button', { name: 'Terminal op volledig scherm' }).click()
  await expect(page.getByRole('button', { name: 'Volledig scherm sluiten' })).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(page.getByRole('button', { name: 'Terminal op volledig scherm' })).toBeVisible()

  for (const [index, [path, input, expected]] of labs.entries()) {
    if (index > 0) {
      await page.getByRole('navigation', { name: 'Oefeningnavigatie' }).getByRole('link', { name: 'Volgende oefening' }).click()
      while (!page.url().endsWith(path)) {
        const forward = page.getByRole('navigation', { name: 'Oefeningnavigatie' }).getByRole('link', { name: 'Volgende oefening' })
        await expect(forward).toBeVisible()
        await forward.click()
      }
    }
    await expect(rows(page)).toContainText(path.split('/').at(-1)!)
    await expect(check(page)).toBeEnabled()
    await command(page, `${input}; printf '\\x6c\\x61\\x62\\x2d\\x72\\x65\\x61\\x64\\x79\\n'`, 'lab-ready')
    await check(page).click()
    await expect(page.getByText(expected, { exact: false })).toBeVisible()
    if (index === 0) {
      await page.getByRole('button', { name: 'Uitvoer vastleggen' }).click()
      await expect(page.getByText('Terminaluitvoer vastgelegd.')).toBeVisible()
    }
  }
  await page.goto('/' + firstExercise)
  await expect(page.getByText('Voltooid', { exact: true })).toBeVisible()
  await boot(page)
  await expect(check(page)).toBeEnabled()
  await check(page).click()
  await expect(page.getByText('De map en het welkomstbestand zijn correct.')).toBeVisible()
  await page.getByRole('button', { name: 'Oefening resetten' }).click()
  await page.getByRole('dialog').getByRole('button', { name: 'Reset oefening', exact: true }).click()
  await expect(page.getByText('De werkmap is opnieuw voorbereid.')).toBeVisible()
  await check(page).click()
  await expect(page.getByText('Maak notities/welkom.txt in de oefenmap.')).toBeVisible()
  await expect(page.getByText('Voltooid', { exact: true })).toBeVisible()

  await page.getByRole('link', { name: 'Instellingen', exact: true }).click()
  const downloadEvent = page.waitForEvent('download')
  await page.getByRole('button', { name: 'Exporteer Markdown' }).click()
  expect((await downloadEvent).suggestedFilename()).toBe('linuxlab-rapport.md')
  await page.getByRole('button', { name: 'Reset cursusomgeving' }).click()
  await page.getByRole('dialog').getByRole('button', { name: 'Reset cursusomgeving' }).click()
  await expect(page.getByText('De cursusomgeving is gereset.')).toBeVisible()
})

test('playground PTYs, restart, and reset use the separate persistent disk', async ({ page }) => {
  await page.goto('speeltuin')
  await boot(page)
  await command(page, "printf '%s\\n' 'playground-marker' > ~/bewaar.txt; wc -c < ~/bewaar.txt", '18')
  await page.getByRole('button', { name: 'Nieuwe terminalsessie' }).click()
  await command(page, 'cat ~/bewaar.txt', 'playground-marker')
  await page.getByRole('button', { name: 'Sluit sessie 2' }).click()
  await expect(page.getByRole('button', { name: 'bash 1' })).toHaveAttribute('aria-pressed', 'true')
  await page.getByRole('button', { name: 'Herstarten' }).click()
  await expect(page.getByText('De speeltuin is opnieuw gestart.')).toBeVisible()
  await command(page, 'cat ~/bewaar.txt', 'playground-marker')
  await page.getByRole('button', { name: 'Resetten', exact: true }).click()
  await page.getByRole('dialog').getByRole('button', { name: 'Reset speeltuin' }).click()
  await expect(page.getByRole('button', { name: 'Linux starten' })).toBeVisible()
  await boot(page)
  await command(page, 'test -e ~/bewaar.txt || printf "\\x77eg\\n"', 'weg')
  await expect(rows(page)).not.toContainText('playground-marker')
})

test('disk ownership is enforced across tabs and a blocked tab can retry', async ({ page, context }) => {
  await page.goto('speeltuin')
  await boot(page)
  const other = await context.newPage()
  await other.goto('speeltuin')
  await other.getByRole('button', { name: 'Linux starten' }).click()
  await expect(other.getByText(/al geopend in een ander tabblad/)).toBeVisible()
  await page.getByRole('button', { name: 'Resetten', exact: true }).click()
  await page.getByRole('dialog').getByRole('button', { name: 'Reset speeltuin' }).click()
  await expect(page.getByText('De speeltuin is gereset.')).toBeVisible()
  await other.getByRole('button', { name: 'Opnieuw proberen' }).click()
  await expect(other.getByText('Online', { exact: true })).toBeVisible()
  await command(other, "uname -s | sed 's/^/guest=/'", 'guest=Linux')
})

test('settings validate imported JSON and replace progress only after confirmation', async ({ page }) => {
  await page.goto('instellingen')
  const picker = page.locator('input[type=file]')
  await picker.setInputFiles({ name: 'invalid.json', mimeType: 'application/json', buffer: Buffer.from('{}') })
  await expect(page.getByText(/geen geldig LinuxLab-voortgangsformaat/)).toBeVisible()
  const key = firstExercise.replace(/^oefeningen\//, '')
  const completed = { [key]: new Date().toISOString() }
  const progress = { version: 1, completed, answers: {}, evidence: {} }
  await picker.setInputFiles({ name: 'progress.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(progress)) })
  await page.getByRole('dialog').getByRole('button', { name: 'Importeer voortgang' }).click()
  await expect(page.getByText('Voortgang geïmporteerd.')).toBeVisible()
  await page.getByRole('link', { name: 'Overzicht', exact: true }).click()
  await expect(page.getByText('1 van 18 afgerond')).toBeVisible()
})
