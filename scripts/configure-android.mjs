import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const manifestPath = path.join(root, 'android/app/src/main/AndroidManifest.xml');
const gradlePath = path.join(root, 'android/app/build.gradle');
const sourceIconPath = path.join(root, 'public/pwa-512x512.png');
const assetsDir = path.join(root, 'assets');

if (!fs.existsSync(manifestPath) || !fs.existsSync(gradlePath)) {
  console.error('Projeto Android não encontrado. Execute "npx cap add android" antes.');
  process.exit(1);
}

const admobAppId =
  (process.env.ADMOB_APP_ID || '').trim() ||
  'ca-app-pub-3940256099942544~3347511713'; // Official Google AdMob test App ID fallback

const versionCodeRaw = (process.env.ANDROID_VERSION_CODE || '').trim();
const versionCode = Number.parseInt(versionCodeRaw, 10) > 0 ? Number.parseInt(versionCodeRaw, 10) : 1;
const versionName = (process.env.ANDROID_VERSION_NAME || '').trim() || '1.0.0';

// 1. Update AndroidManifest.xml (BILLING permission + AdMob APPLICATION_ID)
let manifest = fs.readFileSync(manifestPath, 'utf8');

if (!manifest.includes('com.android.vending.BILLING')) {
  manifest = manifest.replace(
    '<application',
    '    <uses-permission android:name="com.android.vending.BILLING" />\n\n    <application'
  );
}

const metaDataTag = `        <meta-data\n            android:name="com.google.android.gms.ads.APPLICATION_ID"\n            android:value="${admobAppId}" />`;

if (manifest.includes('com.google.android.gms.ads.APPLICATION_ID')) {
  manifest = manifest.replace(
    /<meta-data\s+android:name="com\.google\.android\.gms\.ads\.APPLICATION_ID"\s+android:value="[^"]*"\s*\/>/m,
    metaDataTag.trim()
  );
} else {
  manifest = manifest.replace('</application>', `${metaDataTag}\n    </application>`);
}

fs.writeFileSync(manifestPath, manifest, 'utf8');

// 2. Update build.gradle (versionCode + versionName)
let gradle = fs.readFileSync(gradlePath, 'utf8');
gradle = gradle.replace(/versionCode\s+\d+/, `versionCode ${versionCode}`);
gradle = gradle.replace(/versionName\s+"[^"]*"/, `versionName "${versionName}"`);
fs.writeFileSync(gradlePath, gradle, 'utf8');

// 3. Prepare assets/ from public/pwa-512x512.png for @capacitor/assets
if (fs.existsSync(sourceIconPath)) {
  fs.mkdirSync(assetsDir, { recursive: true });
  for (const filename of ['icon-only.png', 'icon-foreground.png', 'splash.png']) {
    const dest = path.join(assetsDir, filename);
    if (!fs.existsSync(dest)) {
      fs.copyFileSync(sourceIconPath, dest);
    }
  }
}

console.log(
  `Android configurado: versionCode=${versionCode}, versionName=${versionName}, admobAppId=${admobAppId}`
);
