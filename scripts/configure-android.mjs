import fs from 'node:fs';
import path from 'node:path';
import { setupAndroidWidget } from './setup-android-widget.mjs';

const root = process.cwd();
const resDir = path.join(root, 'android/app/src/main/res');
const manifestPath = path.join(root, 'android/app/src/main/AndroidManifest.xml');
const gradlePath = path.join(root, 'android/app/build.gradle');
const sourceIconPath = path.join(root, 'public/pwa-512x512.png');
const assetsDir = path.join(root, 'assets');

if (process.argv.includes('--verify-icons')) {
  verifyAdaptiveIcons();
  process.exit(0);
}

if (!fs.existsSync(manifestPath) || !fs.existsSync(gradlePath)) {
  console.error('Projeto Android não encontrado. Execute "npx cap add android" antes.');
  process.exit(1);
}

const admobAppId =
  (process.env.ADMOB_APP_ID || '').trim() ||
  'ca-app-pub-3940256099942544~3347511713'; // Official Google AdMob test App ID fallback

const versionCodeRaw = (process.env.ANDROID_VERSION_CODE || '').trim();
const versionCode =
  Number.parseInt(versionCodeRaw, 10) > 0 ? Number.parseInt(versionCodeRaw, 10) : 1;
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

const variablesGradlePath = path.join(root, 'android/variables.gradle');
if (fs.existsSync(variablesGradlePath)) {
  let varsGradle = fs.readFileSync(variablesGradlePath, 'utf8');
  varsGradle = varsGradle.replace(
    /minSdkVersion\s*=\s*(\d+)/,
    (_, val) => `minSdkVersion = ${Math.max(24, Number.parseInt(val, 10))}`
  );
  varsGradle = varsGradle.replace(
    /compileSdkVersion\s*=\s*(\d+)/,
    (_, val) => `compileSdkVersion = ${Math.max(36, Number.parseInt(val, 10))}`
  );
  varsGradle = varsGradle.replace(
    /targetSdkVersion\s*=\s*(\d+)/,
    (_, val) => `targetSdkVersion = ${Math.max(36, Number.parseInt(val, 10))}`
  );
  fs.writeFileSync(variablesGradlePath, varsGradle, 'utf8');
}

// 2. Update build.gradle (versionCode + versionName + fallback minSdk/compileSdk/targetSdk)
let gradle = fs.readFileSync(gradlePath, 'utf8');
gradle = gradle.replace(/versionCode\s+\d+/, `versionCode ${versionCode}`);
gradle = gradle.replace(/versionName\s+"[^"]*"/, `versionName "${versionName}"`);
gradle = gradle.replace(
  /minSdk(?:Version)?\s+(\d+)/g,
  (full, val) => full.replace(val, String(Math.max(24, Number.parseInt(val, 10))))
);
gradle = gradle.replace(
  /targetSdk(?:Version)?\s+(\d+)/g,
  (full, val) => full.replace(val, String(Math.max(36, Number.parseInt(val, 10))))
);
gradle = gradle.replace(
  /compileSdk(?:Version)?\s+(\d+)/g,
  (full, val) => full.replace(val, String(Math.max(36, Number.parseInt(val, 10))))
);
gradle = gradle.replace(/minifyEnabled\s+false/g, 'minifyEnabled true');
gradle = gradle.replace(/proguard-android\.txt/g, 'proguard-android-optimize.txt');
fs.writeFileSync(gradlePath, gradle, 'utf8');

// 2b. Append safe R8/ProGuard keep rules for Capacitor, AdMob, and Play Billing
const proguardPath = path.join(root, 'android/app/proguard-rules.pro');
const voltlogProguardMarker = '# --- VoltLog Capacitor + AdMob + Play Billing R8 rules ---';
const voltlogProguardRules = `
${voltlogProguardMarker}
-keepattributes Signature,*Annotation*,AnnotationDefault,EnclosingMethod,InnerClasses
-keep class com.getcapacitor.** { *; }
-keep class com.capacitorjs.plugins.** { *; }
-keep @com.getcapacitor.annotation.CapacitorPlugin public class * { *; }
-keep public class * extends com.getcapacitor.Plugin { *; }
-keep @interface com.getcapacitor.annotation.** { *; }
-keep @interface com.getcapacitor.PluginMethod { *; }
-keepclassmembers class * {
    @android.webkit.JavascriptInterface <methods>;
}

# @capacitor-community/admob & Google Mobile Ads
-keep class com.getcapacitor.community.admob.** { *; }
-keep class com.google.android.gms.ads.** { *; }
-keep public class com.google.android.gms.ads.internal.** { *; }
-keepnames @com.google.android.gms.common.annotation.KeepName class *
-keepclassmembernames class * {
    @com.google.android.gms.common.annotation.KeepName *;
}

# @capgo/native-purchases & Google Play Billing
-keep class ee.forgr.** { *; }
-keep class com.android.vending.billing.** { *; }
-keep class com.android.billingclient.** { *; }
-keep class com.google.android.play.core.** { *; }
-dontwarn com.google.android.play.core.**

# VoltLog Android Home Screen Widget
-keep class io.github.ricardofjayme.voltlog.VoltLogWidgetProvider { *; }
-keep class io.github.ricardofjayme.voltlog.VoltLogWidgetPlugin { *; }
`;
if (fs.existsSync(proguardPath)) {
  const existingProguard = fs.readFileSync(proguardPath, 'utf8');
  if (!existingProguard.includes(voltlogProguardMarker)) {
    fs.writeFileSync(proguardPath, existingProguard + '\n' + voltlogProguardRules, 'utf8');
  }
} else {
  fs.writeFileSync(proguardPath, voltlogProguardRules, 'utf8');
}

// 2c. Write Gradle init script prioritizing Google Maven & Google's Maven Central mirror
// to avoid Maven Central HTTP 429 rate-limiting on shared CI runners
const gradleInitScriptPath = path.join(root, 'android/maven-mirror.init.gradle');
const gradleInitScript = `allprojects {
    buildscript {
        repositories {
            google()
            maven {
                name = "GoogleMavenCentralMirror"
                url = uri("https://maven-central.storage-download.googleapis.com/maven2/")
            }
        }
    }
    repositories {
        google()
        maven {
            name = "GoogleMavenCentralMirror"
            url = uri("https://maven-central.storage-download.googleapis.com/maven2/")
        }
    }
}
`;
fs.writeFileSync(gradleInitScriptPath, gradleInitScript, 'utf8');

const gradlePropertiesPath = path.join(root, 'android/gradle.properties');
const httpTimeoutMarker = '# --- VoltLog Gradle HTTP timeouts ---';
const httpTimeoutProps = `
${httpTimeoutMarker}
systemProp.org.gradle.internal.http.connectionTimeout=60000
systemProp.org.gradle.internal.http.socketTimeout=60000
`;
if (fs.existsSync(gradlePropertiesPath)) {
  const existingGradleProps = fs.readFileSync(gradlePropertiesPath, 'utf8');
  if (!existingGradleProps.includes(httpTimeoutMarker)) {
    fs.writeFileSync(gradlePropertiesPath, existingGradleProps + '\n' + httpTimeoutProps, 'utf8');
  }
}

// 3. Prepare assets/ for @capacitor/assets (requires >=1024x1024 icons and >=2732x2732 splash)
const androidAssetsSourceDir = path.join(root, 'store-assets/android-assets');
fs.mkdirSync(assetsDir, { recursive: true });
for (const filename of [
  'icon-only.png',
  'icon-foreground.png',
  'icon-background.png',
  'splash.png',
]) {
  const src = path.join(androidAssetsSourceDir, filename);
  const dest = path.join(assetsDir, filename);
  if (fs.existsSync(src)) {
    fs.copyFileSync(src, dest);
  }
}

setupAndroidWidget(root);

console.log(
  `Android configurado: versionCode=${versionCode}, versionName=${versionName}, admobAppId=${admobAppId}`
);

function hasMipmapResource(baseName) {
  if (!fs.existsSync(resDir)) return false;
  const entries = fs.readdirSync(resDir, { withFileTypes: true });
  for (const entry of entries) {
    if (entry.isDirectory() && entry.name.startsWith('mipmap-')) {
      const files = fs.readdirSync(path.join(resDir, entry.name));
      if (files.some((f) => f.startsWith(`${baseName}.`))) {
        return true;
      }
    }
  }
  return false;
}

function verifyAdaptiveIcons() {
  const anydpiDir = path.join(resDir, 'mipmap-anydpi-v26');
  if (!fs.existsSync(anydpiDir)) return;

  const hasMipmapBg = hasMipmapResource('ic_launcher_background');
  const hasMipmapFg = hasMipmapResource('ic_launcher_foreground');

  if (!hasMipmapBg) {
    const valuesDir = path.join(resDir, 'values');
    fs.mkdirSync(valuesDir, { recursive: true });
    const bgColorXml = path.join(valuesDir, 'ic_launcher_background.xml');
    if (!fs.existsSync(bgColorXml)) {
      fs.writeFileSync(
        bgColorXml,
        '<?xml version="1.0" encoding="utf-8"?>\n<resources>\n    <color name="ic_launcher_background">#0F172A</color>\n</resources>\n',
        'utf8'
      );
    }
  }

  for (const xmlName of ['ic_launcher.xml', 'ic_launcher_round.xml']) {
    const xmlPath = path.join(anydpiDir, xmlName);
    if (!fs.existsSync(xmlPath)) continue;
    let xml = fs.readFileSync(xmlPath, 'utf8');
    if (!hasMipmapBg) {
      xml = xml.replace(/@mipmap\/ic_launcher_background/g, '@color/ic_launcher_background');
    }
    if (!hasMipmapFg) {
      xml = xml.replace(/@mipmap\/ic_launcher_foreground/g, '@mipmap/ic_launcher');
    }
    fs.writeFileSync(xmlPath, xml, 'utf8');
  }

  console.log('Ícones adaptativos do Android verificados com sucesso.');
}
