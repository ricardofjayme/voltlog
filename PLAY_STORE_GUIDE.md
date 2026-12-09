# Guia de Publicação na Google Play Store (Sem Servidor e Sem Domínio Pago)

Este projeto foi estruturado para rodar **100% empacotado no aplicativo Android** via Capacitor (`dist/`), mantendo **zero custo mensal** de servidor ou domínio.

---

## 1. Política de Privacidade gratuita (GitHub Pages)
A Google Play exige uma URL pública para a Política de Privacidade (especialmente ao usar AdMob e Google Drive).

1. Edite `public/privacy.html` e substitua `[SEU-EMAIL@EXEMPLO.COM]` pelo seu e-mail de contato do desenvolvedor.
2. Suba o arquivo `privacy.html` (ou habilite o GitHub Pages no repositório) em:
   `https://<seu-usuario>.github.io/<seu-repo>/privacy.html` (ou na raiz de um repositório `<seu-usuario>.github.io`).
3. Use essa URL gratuita no **Play Console > Conteúdo do app > Política de privacidade**.

---

## 2. Configurar variáveis de ambiente (`.env.local`)
Copie os campos do `.env.example` para seu `.env.local` de build Android:

- `VITE_PLAY_PRO_PRODUCT_ID="voltlog_pro_adfree"` (mesmo ID criado no Play Console)
- `VITE_ADMOB_BANNER_ID` (ID do bloco de banner da aba Insights)
- `VITE_ADMOB_INTERSTITIAL_ID` (ID do bloco intersticial da aba Insights)

> Enquanto não definir os IDs reais de produção do AdMob, o app usa automaticamente os IDs oficiais de teste do Google.

---

## 3. Empacotar com Capacitor para Android
No seu computador local, com Node.js e Android Studio instalados:

```bash
# 1. Instalar dependências e gerar o build estático (dist/)
npm install
npm run build

# 2. Instalar Capacitor e plugins nativos (apenas localmente para o build Android)
npm install @capacitor/core @capacitor/cli @capacitor/android
npm install @capacitor-community/admob
npm install @capgo/native-purchases
# (Opcional para Google Drive nativo no WebView — veja seção 4)
npm install @capacitor-firebase/authentication

# 3. Criar projeto Android e sincronizar dist/
npx cap add android
npx cap sync android
```

O arquivo `capacitor.config.ts` já está configurado com `appId: 'com.voltlog.app'` e `webDir: 'dist'`. Se preferir outro pacote (ex.: `br.com.seunome.voltlog`), altere `appId` **antes** de rodar `npx cap add android`.

### Conectar a ponte nativa (`VoltLogNativeAdMob` e `VoltLogNativeBilling`)
O arquivo `src/services/monetization.ts` já está pronto para detectar automaticamente:
- `window.VoltLogNativeAdMob` (`showBanner`, `hideBanner`, `prepareAndShowInterstitial`)
- `window.VoltLogNativeBilling` (`getPurchases`, `purchaseProduct`, `restorePurchases`)

Você pode registrar uma pequena ponte no início do app (`src/main.tsx` no projeto Android local) conectando `@capacitor-community/admob` e `@capgo/native-purchases` a essas duas interfaces (ou usar diretamente `window.Capacitor.Plugins`), mantendo o código Web/PWA limpo.

### Permissões e ID do AdMob no `AndroidManifest.xml`
Dentro de `android/app/src/main/AndroidManifest.xml`, adicione:
- Permissão de cobrança Play Billing:
  `<uses-permission android:name="com.android.vending.BILLING" />`
- Meta-data com o **App ID** do AdMob (dentro de `<application>`):
  ```xml
  <meta-data
      android:name="com.google.android.gms.ads.APPLICATION_ID"
      android:value="ca-app-pub-XXXXXXXXXXXXXXXX~YYYYYYYYYY" />
  ```

---

## 4. Importante sobre Backup no Google Drive dentro do Android
Na Web/PWA, `src/services/googleDrive.ts` usa `signInWithPopup` do Firebase. Dentro de um WebView Android nativo, pop-ups OAuth externos podem ser bloqueados pelo sistema.

Antes da publicação final com backup no Drive:
1. Adicione a impressão digital **SHA-1** (de debug e da chave de assinatura do Play Console) no **Firebase Console > Configurações do projeto > Seu app Android**.
2. Instale `@capacitor-firebase/authentication` para obter o `idToken` / `accessToken` Google nativamente e repassar ao fluxo de backup do Drive.

---

## 5. Configurar Monetização e Segurança dos Dados no Google Play Console
1. **Produtos no aplicativo (Compra única):**
   - Vá em **Monetizar > Produtos > Produtos no aplicativo > Criar produto**.
   - ID do produto: `voltlog_pro_adfree` (deve bater com `VITE_PLAY_PRO_PRODUCT_ID`).
   - Tipo: **Compra única (não consumível)** — garante que o usuário possa restaurar gratuitamente se trocar de celular.
2. **AdMob + Segurança dos Dados (Data Safety):**
   - No Play Console, responda que o app **exibe anúncios** (via Google AdMob).
   - Em **Segurança dos dados**, declare que o SDK do AdMob pode coletar **ID de publicidade / ID do dispositivo** e **dados aproximados de localização/diagnóstico** para publicidade e prevenção de fraudes, enquanto os dados do veículo e viagens ficam apenas no dispositivo (ou no Google Drive do usuário, se ativado).
3. **Gerar o `.aab` assinado:**
   - Execute `npx cap open android`.
   - No Android Studio: **Build > Generate Signed Bundle / APK > Android App Bundle (.aab)** e envie a faixa de teste fechado/produção no Play Console.
