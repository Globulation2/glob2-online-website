import {test, expect} from '@playwright/test';
import {linuxDebDownloads, linuxDebReleaseUrl, linuxDebVersion} from '../src/data/linux-deb-downloads';
import {archDownload} from '../src/data/linux-arch-download';
import {tumbleweedDownload} from '../src/data/linux-rpm-downloads';
import releaseMetadata from '../src/data/release-metadata.json' with {type: 'json'};
import experimentalRelease from '../src/data/experimental-release.json' with {type: 'json'};
import downloadChannels from '../src/data/download-channels.json' with {type: 'json'};
import AxeBuilder from '@axe-core/playwright';
for (const colorScheme of ['light', 'dark'] as const) for (const width of [360, 768, 1440]) {
  test(`download choices reflow and remain accessible ${colorScheme} ${width}`, async ({page}) => {
    await page.addInitScript(() => localStorage.setItem('glob2-theme-v2', 'system'));
    await page.emulateMedia({colorScheme}); await page.setViewportSize({width, height: 900});
    const requests: string[] = []; page.on('request', request => requests.push(request.url()));
    await page.goto('/downloads/');
    for (const name of ['Windows', 'macOS', 'Linux', 'Android', 'iPhone & iPad', 'Source code']) await expect(page.getByRole('heading', {name, exact: true}).last()).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    expect((await new AxeBuilder({page}).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze()).violations).toEqual([]);
    expect(requests.some(url => /api.github.com|\.wasm/.test(url))).toBe(false);
  });
}
test('downloads present the selected release with public package links', async ({page}) => {
  test.skip(releaseMetadata.manifest !== null, 'A qualified release is now available');
  await page.goto('/downloads/');
  await page.locator('details').evaluateAll(items => items.forEach(item => (item as HTMLDetailsElement).open = true));
  await expect(page.getByText(`Release ${experimentalRelease.version}`, {exact: true})).toBeVisible();
  await expect(page.locator(`a[href*="/releases/download/${experimentalRelease.tag}/"]`)).toHaveCount(experimentalRelease.packages.length + experimentalRelease.sources.length);
  await expect(page.locator('main')).not.toContainText(/experimental|early testing|testing is still in progress/i);
  await expect(page.locator('main')).not.toContainText('same qualified release');
  for (const pkg of experimentalRelease.packages) await expect(page.locator(`a[href="${pkg.url}"]`)).toBeVisible();
  await expect(page.getByRole('link', {name: /Play in browser/}).last()).toHaveAttribute('href', 'https://app.glob2.online/play/');
});
test('platform choices work with JavaScript disabled and keyboard navigation', async ({browser}) => {
  const context = await browser.newContext({javaScriptEnabled: false}); const page = await context.newPage();
  await page.goto((process.env.SITE_URL ?? 'http://127.0.0.1:4322') + '/downloads/');
  await page.keyboard.press('Tab'); await expect(page.getByRole('link', {name: 'Skip to content'})).toBeFocused();
  for (const name of ['Windows', 'macOS', 'Linux', 'iPhone & iPad']) await expect(page.getByRole('heading', {name, exact: true})).toBeVisible();
  await expect(page.getByRole('link', {name: 'Windows', exact: true})).toHaveAttribute('href', '#windows');
  await expect(page.locator('[data-recommend]:visible')).toHaveCount(0);
  await page.locator('#windows .direct-files > summary').focus(); await page.keyboard.press('Enter');
  await expect(page.locator('#windows .download-packages a').first()).toBeVisible();
  await expect(page.getByRole('heading', {name: 'Android', exact: true})).toBeVisible();
  await context.close();
});

test('desktop and mobile downloads have branded assets and continuous link underlines', async ({page}) => {
  await page.goto('/downloads/');
  const desktop = page.getByRole('region', {name: 'Desktop', exact: true});
  const mobile = page.getByRole('region', {name: 'Mobile', exact: true});
  for (const [group, platform] of [[desktop, 'Windows'], [desktop, 'macOS'], [desktop, 'Linux'], [mobile, 'Android'], [mobile, 'iPhone & iPad']] as const) {
    await expect(group.getByRole('heading', {name: platform, level: 3})).toBeVisible();
  }
  const brandImages = page.locator('.download-platform img[src^="/images/platforms/"]');
  await expect(brandImages).toHaveCount(4);
  await expect.poll(() => brandImages.evaluateAll(images => images.every(image => image instanceof HTMLImageElement && image.complete && image.naturalWidth > 0))).toBe(true);
  const iconBackgrounds = await page.locator('.download-platform .platform-mark').evaluateAll(icons =>
    icons.map(icon => getComputedStyle(icon).backgroundColor));
  expect(new Set(iconBackgrounds).size).toBe(1);
  for (const name of [/Read release notes/, /Report it with your platform and game version/]) {
    await expect(page.getByRole('link', {name})).toHaveCSS('text-decoration-skip-ink', 'none');
  }
});

test('store releases lead each platform while browser and packages remain alternatives', async ({page}) => {
  await page.goto('/');
  await expect(page.locator('.hero .actions .primary')).toHaveAttribute('href','/downloads/');
  await expect(page.locator('.hero .actions .secondary')).toHaveAttribute('href','https://app.glob2.online/play/');
  await page.locator('.hero .actions .primary').click();
  await expect(page.locator('#windows a.btn.primary[href="https://apps.microsoft.com/detail/9PH4FCRMX19F"]')).toBeVisible();
  const appleListing = 'https://apps.apple.com/us/app/globulation-2/id6817603328';
  await expect(page.getByRole('link', {name: 'Download on the App Store', exact: true})).toHaveAttribute('href', appleListing);
  const macStore = page.getByRole('link', {name: 'Mac App Store ↗', exact: true});
  await expect(macStore).toHaveAttribute('href', appleListing);
  await expect(page.locator('#macos .direct-files > summary')).toHaveClass(/primary/);
  await expect(page.locator('#windows a[href^="https://apps.microsoft.com/"] + a.btn.secondary[href="https://store.epicgames.com/p/globulation-2-fd481f"]')).toBeVisible();
  await expect(page.locator('#linux a.btn.secondary[href="https://snapcraft.io/globulation2"]')).toBeVisible();
  await expect(page.getByRole('link', {name: /Download Flatpak/})).toHaveClass(/primary/);
  await expect(page.locator('#android .direct-files > summary')).toHaveClass(/secondary/);
  await expect(page.locator('#android .platform-heading + a.btn.primary')).toHaveAttribute('href', '/android-testing/');
  await expect(page.locator('#windows .direct-files')).not.toHaveAttribute('open','');
  await expect(page.locator('a[href*="play.google.com"]')).toHaveCount(0);
});

test('opening a desktop disclosure keeps the neighboring control in place', async ({page}) => {
  await page.setViewportSize({width: 1366, height: 900});
  await page.goto('/downloads/');
  const windows = page.locator('#windows .direct-files > summary');
  const mac = page.locator('#macos .direct-files > summary');
  const top = (locator: typeof windows) => locator.evaluate(element => element.getBoundingClientRect().top + scrollY);
  const windowsTop = await top(windows);
  const macTop = await top(mac);
  await windows.click();
  await expect(page.locator('#macos .direct-files')).not.toHaveAttribute('open', '');
  expect(await top(mac)).toBeCloseTo(macTop);
  await mac.click();
  await expect(page.locator('#windows .direct-files')).toHaveAttribute('open', '');
  await expect(page.locator('#macos').getByRole('link', {name: /Download for Apple Silicon/})).toBeVisible();
  await expect(page.locator('#macos').getByRole('link', {name: /Download for Intel/})).toBeVisible();
  await expect(page.locator('#macos')).not.toContainText('About This Mac');
  expect(await top(windows)).toBeCloseTo(windowsTop);
  await windows.click();
  await expect(page.locator('#macos .direct-files')).toHaveAttribute('open', '');
  expect(await top(mac)).toBeCloseTo(macTop);
});

test('Linux release files and distribution projects are distinct and visible', async ({page}) => {
  await page.goto('/downloads/');
  const linux = page.getByRole('region', {name:'Linux', exact:true});
  await expect(linux).toBeVisible();
  await linux.locator('#linux-other-formats > summary').click();
  const release = releaseMetadata.manifest ?? experimentalRelease;
  const withdrawn = new Set<string>(downloadChannels.withdrawnPackages);
  const files = release.packages.filter(pkg => pkg.platform === 'linux' && !withdrawn.has(pkg.filename));
  for (const pkg of files) await expect(linux.locator(`a[href="${pkg.url}"]`)).toBeVisible();
  await linux.getByText('Distribution repositories', {exact: true}).click();
  await expect(linux.getByRole('link', {name:'Track distribution packaging ↗'})).toHaveAttribute('href', 'https://github.com/Globulation2/glob2/issues/1311');
  const logos = linux.locator('.distro-list img');
  await expect(logos).toHaveCount(6);
  for (const logo of await logos.all()) {
    await expect(logo).toHaveAttribute('alt', '');
    expect(await logo.evaluate((image: HTMLImageElement) => image.complete && image.naturalWidth > 0)).toBe(true);
  }
});

test('Android closed-test recruitment links to the self-serve walkthrough from home and downloads', async ({page}) => {
  const guide = '/android-testing/';
  await page.goto('/');
  await expect(page.locator(`section.android-testing a[href="${guide}"]`)).toBeVisible();
  await page.goto('/downloads/');
  await expect(page.locator(`#android a.btn.android-testing[href="${guide}"]`)).toBeVisible();
  await expect(page.locator(`main a[href="${guide}"]`)).toHaveCount(1);
});

test('Android walkthrough gives the three join steps in order with their links', async ({page}) => {
  await page.goto('/android-testing/');
  await expect(page.getByRole('heading', {level: 1})).toContainText('3 steps');
  const steps = page.locator('.guide-steps > li');
  await expect(steps).toHaveCount(3);
  await expect(steps.nth(0).locator('a.btn')).toHaveAttribute('href', 'https://groups.google.com/g/glob2-android-testers');
  await expect(steps.nth(1).locator('a.btn')).toHaveAttribute('href', 'https://play.google.com/apps/testing/org.globulation2.glob2');
  await expect(steps.nth(2).locator('a.btn')).toHaveAttribute('href', 'https://play.google.com/store/apps/details?id=org.globulation2.glob2');
  await expect(page.locator('main a[href*="forms.gle"]')).toHaveCount(0);
});

test('manual Debian and Ubuntu downloads pair each game package with its matching data', async ({page}) => {
  await page.goto('/downloads/');
  await page.locator('#linux-distro-packages > summary').click();
  const manual = page.getByRole('region', {name:'Manual .deb installation'});
  await expect(manual).toContainText(`Globulation 2 ${linuxDebVersion}`);
  await expect(manual.getByRole('link', {name:/Release notes and source code/})).toHaveAttribute('href', linuxDebReleaseUrl);
  for (const {name, client, data} of linuxDebDownloads) {
    const card = manual.getByRole('listitem').filter({has:page.getByRole('heading', {name, exact:true})});
    await expect(card.getByRole('link', {name:`Download game .deb for ${name}`})).toHaveAttribute('href', client.url);
    await expect(card.getByRole('link', {name:`Download data .deb for ${name}`})).toHaveAttribute('href', data.url);
    await card.locator('summary').click();
    await expect(card.locator('pre')).toHaveText(`sudo apt install ./${data.name} ./${client.name}`);
  }
});

test('manual Tumbleweed download identifies the verified x86-64 RPM and source', async ({page}) => {
  await page.goto('/downloads/');
  await page.locator('#linux-distro-packages > summary').click();
  const manual = page.getByRole('region', {name:'Manual RPM installation'});
  await expect(manual).toContainText(`${tumbleweedDownload.version} for openSUSE Tumbleweed on x86-64`);
  await expect(manual.getByRole('link', {name:/Download Tumbleweed RPM/})).toHaveAttribute('href', tumbleweedDownload.url);
  await expect(manual.getByRole('link', {name:/RPM release notes and source code/})).toHaveAttribute('href', tumbleweedDownload.releaseUrl);
  await manual.locator('summary').click();
  await expect(manual.locator('pre')).toHaveText(`sudo zypper install ./${tumbleweedDownload.filename}`);
  expect(tumbleweedDownload.sha256).toMatch(/^[0-9a-f]{64}$/);
  await expect(manual.locator('dd')).toHaveText(tumbleweedDownload.sha256);
});

test('offers the Arch Linux package with verification and installation instructions', async ({page}) => {
  await page.goto('/downloads/');
  await page.locator('#linux-distro-packages > summary').click();
  const manual = page.getByRole('region', {name: 'Arch Linux package'});
  await expect(manual).toContainText('Arch Linux on x86-64');
  await expect(manual.getByRole('link', {name: /Download Arch package/})).toHaveAttribute('href', archDownload.url);
  await expect(manual.getByRole('link', {name: /Arch release notes and source code/})).toHaveAttribute('href', archDownload.releaseUrl);
  await manual.getByText('Install and verify', {exact: true}).click();
  await expect(manual.locator('pre')).toHaveText(`sudo pacman -U ./${archDownload.filename}`);
  await expect(manual.locator('dd')).toHaveText(archDownload.sha256);
});

test('distribution packages are labelled when they lag the current release', async ({page}) => {
  await page.goto('/downloads/');
  const release = releaseMetadata.manifest ?? experimentalRelease;
  const summary = page.locator('#linux-distro-packages > summary');
  const versions = [archDownload.version, tumbleweedDownload.version];
  if (versions.every(version => version === release.version)) await expect(summary).not.toContainText('older release');
  else await expect(summary).toContainText('older release');
  await expect(page.locator('#linux-distro-packages')).not.toHaveAttribute('open', '');
});

for (const [os, userAgent, platform, card] of [
  ['Windows', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0 Safari/537.36', 'Win32', 'windows'],
  ['Linux', 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0 Safari/537.36', 'Linux x86_64', 'linux'],
  ['Android', 'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0 Mobile Safari/537.36', 'Linux armv8l', 'android'],
] as const) test(`recommends the ${os} download for ${os} visitors`, async ({browser, browserName}) => {
  test.skip(browserName !== 'chromium', 'User-agent emulation is checked once');
  const context = await browser.newContext({userAgent}); const page = await context.newPage();
  await page.addInitScript(value => {
    Object.defineProperty(navigator, 'platform', {get: () => value});
    Object.defineProperty(navigator, 'userAgentData', {get: () => undefined});
  }, platform);
  await page.goto((process.env.SITE_URL ?? 'http://127.0.0.1:4322') + '/downloads/');
  const recommended = page.locator('[data-recommend]:visible');
  await expect(recommended).toHaveCount(1);
  await expect(recommended).toHaveAttribute('data-recommend', card);
  await expect(page.locator(`[data-platform="${card}"]`)).toHaveClass(/is-detected/);
  if (card === 'windows') await expect(recommended).toHaveAttribute('href', 'https://apps.microsoft.com/detail/9PH4FCRMX19F');
  await context.close();
});
