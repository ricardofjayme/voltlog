// Configuração do Capacitor para empacotar o build estático (dist/) na Play Store
// sem necessidade de servidor próprio ou domínio pago.
// Observação: mantemos sem import de '@capacitor/cli' para não exigir o pacote no build Web/PWA.

const config = {
  appId: 'io.github.ricardofjayme.voltlog',
  appName: 'VoltLog',
  webDir: 'dist',
  bundledWebRuntime: false,
  server: {
    androidScheme: 'https',
  },
  android: {
    allowMixedContent: false,
    captureInput: true,
    webContentsDebuggingEnabled: false,
  },
  plugins: {
    // Após instalar @capacitor-community/admob, configure o App ID no AndroidManifest.xml
    // (com.google.android.gms.ads.APPLICATION_ID)
    AdMob: {
      initializeForTesting: false,
    },
    // Caso ative login nativo do Google para Backup no Drive dentro do app Android:
    // @capacitor-firebase/authentication
    FirebaseAuthentication: {
      skipNativeAuth: false,
      providers: ['google.com'],
    },
  },
};

export default config;
