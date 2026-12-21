const fs = require('node:fs/promises');
const path = require('node:path');
const { TwaManifest, TwaGenerator, fetchUtils, ConsoleLog } = require('@bubblewrap/core');

const root = path.resolve(__dirname, '..');
const origin = 'https://panel.narjin.ir';
const webManifestUrl = new URL(`${origin}/manifest.webmanifest`);
const assetPaths = new Map([
  [`${origin}/manifest.webmanifest`, ['web-manifest.json', 'application/manifest+json']],
  [`${origin}/web-app-manifest-192x192.png`, ['web-app-manifest-192x192.png', 'image/png']],
  [`${origin}/web-app-manifest-512x512.png`, ['web-app-manifest-512x512.png', 'image/png']],
]);

async function main() {
  const webManifest = JSON.parse(await fs.readFile(path.join(root, 'source-assets/web-manifest.json'), 'utf8'));
  const base = TwaManifest.fromWebManifestJson(webManifestUrl, webManifest);
  const manifest = new TwaManifest({
    ...base.toJson(),
    navigationColor: '#ffffff',
    navigationColorDark: '#121212',
    themeColorDark: '#19705D',
  });
  manifest.packageId = 'ir.narjin.panel';
  manifest.name = 'نارژین';
  manifest.launcherName = 'نارژین';
  manifest.appVersionCode = 1;
  manifest.appVersionName = '1.0.0';
  manifest.enableNotifications = false;
  manifest.enableSiteSettingsShortcut = true;
  manifest.signingKey = { path: './release.keystore', alias: 'narjin' };
  manifest.generatorApp = 'bubblewrap';
  manifest.minSdkVersion = 24;

  const originalFetch = fetchUtils.fetch.bind(fetchUtils);
  fetchUtils.fetch = async (input) => {
    const url = input.toString();
    const asset = assetPaths.get(url);
    if (!asset) throw new Error(`Unexpected external asset: ${url}`);
    const body = await fs.readFile(path.join(root, 'source-assets', asset[0]));
    return new Response(body, { status: 200, headers: { 'content-type': asset[1] } });
  };
  try {
    await manifest.saveToFile(path.join(root, 'twa-manifest.json'));
    await new TwaGenerator().createTwaProject(root, manifest, new ConsoleLog('Narjin TWA'));
    const gradleFile = path.join(root, 'build.gradle');
    await fs.writeFile(gradleFile, (await fs.readFile(gradleFile, 'utf8')).replaceAll('jcenter()', 'mavenCentral()'));
    require('./patch-gradle.cjs');
    require('./clean-generated.cjs');
    require('./add-themed-icon.cjs');
  } finally {
    fetchUtils.fetch = originalFetch;
  }
  console.log('Android TWA project generated for', manifest.packageId);
}

main().catch((error) => { console.error(error); process.exitCode = 1; });
