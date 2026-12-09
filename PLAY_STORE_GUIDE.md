# Passo a Passo Completo: Publicar o VoltLog na Play Store pelo GitHub (Sem Servidor e Sem Rodar Nada Localmente)

Este guia foi feito para você conseguir **compilar o aplicativo Android, publicar a Política de Privacidade, cadastrar o app na Google Play Store e configurar o recebimento em Reais (CPF)** usando apenas o navegador.

> **Antes de começar:** certifique-se de que as últimas alterações feitas aqui foram sincronizadas para o seu repositório `https://github.com/ricardofjayme/voltlog`.
> **Dica de segurança:** recomendamos deixar esse repositório como **Privado** (`Settings > General > Danger Zone > Change repository visibility`), principalmente se você for gerar a chave de assinatura pelo GitHub Actions.

---

## Passo 1 — Publicar a Política de Privacidade gratuita (GitHub Pages)

A Google Play exige um link público com a Política de Privacidade (já configurada em `public/privacy.html` com o e-mail `app.voltlog@gmail.com`).

> **Importante (conta GitHub Free):** No plano gratuito do GitHub, o **GitHub Pages só funciona em repositórios Públicos** (se o repositório `voltlog` estiver Privado, o workflow de Pages dá erro `HttpError: Not Found`). Escolha uma das duas opções abaixo:

### Opção 1 — Manter o `voltlog` Privado + criar um repo público só para a Política (Recomendado!)
1. Crie um repositório **Público** separado no GitHub chamado `voltlog-privacy` (com apenas 1 arquivo: copie o conteúdo de `public/privacy.html` e salve nele como `privacy.html`).
2. Nesse novo repositório, vá em **Settings > Pages**.
3. Em **Build and deployment > Source**, deixe **Deploy from a branch**, selecione `main` e `/ (root)`, e clique em **Save**.
4. Em ~1 minuto sua URL pública gratuita ficará no ar em:
   `https://ricardofjayme.github.io/voltlog-privacy/privacy.html`
   *(Assim seu código principal em `voltlog` continua 100% Privado e seguro!)*

### Opção 2 — Usar o próprio repositório `voltlog` (se ele estiver Público ou no GitHub Pro)
1. Em `ricardofjayme/voltlog`, vá em **Settings > Pages**.
2. Em **Build and deployment > Source**, mude para **GitHub Actions** *(precisa habilitar aqui antes de rodar o workflow)*.
3. Depois vá em **Actions > Deploy Privacy Policy (GitHub Pages) > Run workflow**.
4. Sua URL pública ficará em `https://ricardofjayme.github.io/voltlog/privacy.html`.
   *(Se o `voltlog` estiver Público, **não** use o workflow da Keystore no Passo 3 — use a **Opção B via Google Cloud Shell**).*

---

## Passo 2 — Criar os anúncios no Google AdMob

1. Acesse **https://admob.google.com** e entre com a **mesma Conta Google** da sua conta de desenvolvedor da Play Store.
2. No menu esquerdo, clique em **Apps > Adicionar app**:
   * **Plataforma:** Android
   * **O app está listado em uma app store compatível?** Selecione **Não** *(você vincula à Play Store depois que o app estiver publicado)*.
   * **Nome do app:** `VoltLog`
   * Clique em **Adicionar app**.
3. Anote o **ID do app** gerado (ele tem um **`~`** no meio, ex.: `ca-app-pub-1234567890123456~1111222233`).
4. Clique em **Criar bloco de anúncios** e crie **2 blocos**:
   * **Bloco 1 — Banner:** dê o nome `Insights Banner`. Anote o ID gerado (tem **`/`** no meio, ex.: `ca-app-pub-.../111`).
   * **Bloco 2 — Intersticial:** dê o nome `Insights Interstitial`. Anote o ID gerado (tem **`/`** no meio).

---

## Passo 3 — Gerar a chave de assinatura do Android (na nuvem, sem instalar nada)

Todo aplicativo da Google Play precisa de um certificado digital (`.jks`) **único e seu**. **Nunca perca esse arquivo nem as senhas**, pois sem ele você não consegue enviar atualizações futuras do app.

### Opção A — Pelo próprio GitHub (recomendado se o repositório estiver Privado)
1. No GitHub, vá na aba **Actions > Create Android Upload Keystore > Run workflow**.
2. Preencha os campos:
   * `key_alias`: deixe `voltlog-upload` (ou outro apelido sem espaços).
   * `keystore_password`: crie uma senha forte (mínimo 6 caracteres) e **anote em um cofre de senhas**.
   * `key_password`: pode colocar a mesma senha acima.
   * `developer_name`: seu nome completo.
3. Clique em **Run workflow** e aguarde finalizar.
4. Clique na execução concluída, role até **Artifacts** e baixe `voltlog-keystore-secrets`.
5. Extraia o `.zip` no seu computador e guarde o arquivo `voltlog-upload.jks` em local muito seguro (ex.: seu Google Drive pessoal + gerenciador de senhas).
6. Abra o arquivo `ANDROID_KEYSTORE_BASE64.txt` e **copie todo o texto** dele.
7. Volte na página dessa execução no GitHub Actions e clique no ícone de lixeira ao lado do artifact `voltlog-keystore-secrets` para apagá-lo do GitHub.

### Opção B — Se preferir manter o repositório Público (via Google Cloud Shell no navegador)
1. Acesse **https://shell.cloud.google.com** (gratuito no navegador).
2. Rode:
   ```bash
   keytool -genkeypair -v -keystore voltlog-upload.jks -storetype PKCS12 -keyalg RSA -keysize 2048 -validity 10000 -alias voltlog-upload
   base64 -w 0 voltlog-upload.jks
   ```
3. Copie o texto Base64 impresso e baixe o `voltlog-upload.jks` pelo menu de 3 pontinhos do Cloud Shell (`Download`).

---

## Passo 4 — Cadastrar os Secrets no GitHub

No seu repositório do GitHub, vá em **Settings > Secrets and variables > Actions** e clique em **New repository secret** para criar cada item abaixo:

### Obrigatórios para gerar o `.aab`
| Nome do Secret | O que colar |
| :--- | :--- |
| `ANDROID_KEYSTORE_BASE64` | Todo o texto copiado de `ANDROID_KEYSTORE_BASE64.txt` |
| `ANDROID_KEYSTORE_PASSWORD` | A `keystore_password` que você criou |
| `ANDROID_KEY_ALIAS` | O `key_alias` (ex.: `voltlog-upload`) |
| `ANDROID_KEY_PASSWORD` | A `key_password` que você criou |

### Para ativar seus anúncios reais do AdMob
*(Se não cadastrar agora, o app gera com IDs de teste do Google — ótimo para testar antes de publicar!)*
| Nome do Secret | O que colar |
| :--- | :--- |
| `ADMOB_APP_ID` | ID do app no AdMob (o que tem **`~`**) |
| `VITE_ADMOB_BANNER_ID` | ID do bloco Banner (o que tem **`/`**) |
| `VITE_ADMOB_INTERSTITIAL_ID` | ID do bloco Intersticial (o que tem **`/`**) |

### Opcional (Backup no Google Drive dentro do app)
Se quiser embutir sua configuração web do Firebase no build Android:
`VITE_FIREBASE_API_KEY`, `VITE_FIREBASE_AUTH_DOMAIN`, `VITE_FIREBASE_PROJECT_ID`, `VITE_FIREBASE_APP_ID`.
*(Atenção: dentro de WebView Android, o login Google via pop-up pode ser bloqueado; para uso completo do Drive no app Android nativo no futuro, será necessário adicionar a assinatura SHA-1 do Play App Signing no Firebase e usar plugin nativo de login Google).*

---

## Passo 5 — Gerar o arquivo `.aab` pelo GitHub Actions

1. No GitHub, vá em **Actions > Play Store Release (.aab) > Run workflow**.
2. Preencha:
   * `version_name`: `1.0.0`
   * `version_code`: `auto` *(incrementa automaticamente a cada execução)*
   * `track`: `artifact_only` *(na 1ª vez o Google Play exige envio manual do `.aab` no site)*
3. Clique em **Run workflow** e aguarde cerca de 3 a 5 minutos.
4. Ao ficar verde (`✓`), entre na execução e, em **Artifacts**, baixe **`voltlog-play-store-aab-1.0.0`**.
5. Descompacte o `.zip` para obter o arquivo **`app-release.aab`**.

---

## Passo 6 — Cadastrar o app, subir o 1º `.aab` e definir o preço na Play Store

Acesse **https://play.google.com/console** com sua conta de desenvolvedor:

1. Clique em **Criar app**:
   * **Nome do app:** `VoltLog`
   * **Idioma padrão:** Português (Brasil)
   * **App ou jogo:** App
   * **Gratuito ou pago:** **Gratuito** *(o download é grátis; a remoção de anúncios é compra dentro do app).*
2. No **Painel** inicial do app, vá preenchendo os blocos obrigatórios:
   * **Política de privacidade:** cole `https://ricardofjayme.github.io/voltlog/privacy.html`.
   * **Anúncios:** marque **"Sim, meu app contém anúncios"**.
   * **Acesso ao app:** marque **"Todas as funcionalidades estão disponíveis sem acesso especial"** (ou informe que não exige login obrigatório).
   * **Classificação indicativa:** responda o questionário (app utilitário sem violência/conteúdo sensível).
   * **Público-alvo:** marque **18 anos ou mais** (ou 13+) — **não** marque crianças para evitar restrições de anúncios infantis.
   * **Segurança dos dados (Data Safety):**
     * Diga que o app coleta/compartilha dados? **Sim**, por causa do SDK do **Google AdMob** (marque **IDs do dispositivo ou outros** e **Diagnóstico/Interações com app**, usados para **Publicidade/Marketing** e **Prevenção a fraudes**). Os dados de veículos, recargas e viagens ficam salvos localmente no aparelho do usuário.
   * **Página da loja:** adicione ícone (`public/pwa-512x512.png`), banner gráfico (`1024x500`), capturas de tela do app e defina seu **E-mail do desenvolvedor** público como `app.voltlog@gmail.com`.
3. **Enviar o `.aab`:**
   * Se sua conta pessoal for nova (criada após nov/2023), a Google Play exige passar primeiro por **Testar e lançar > Testes > Teste fechado** (geralmente com **12 testadores por 14 dias seguidos**) antes de liberar **Produção**.
   * Crie a versão no Teste Fechado (ou Interno), faça o upload do **`app-release.aab`** baixado do GitHub Actions e salve.
   * *Importante:* na primeira vez que enviar, escolha **"Usar chave gerenciada pelo Google (Play App Signing)"** — é o padrão recomendado.
4. **Definir o valor do desbloqueio Sem Anúncios (`voltlog_pro_adfree`):**
   * Assim que o `.aab` for salvo no Play Console (pois ele já contém a permissão de cobrança `BILLING`), vá no menu esquerdo em **Monetizar com o Google Play > Produtos > Produtos no aplicativo > Criar produto**.
   * **ID do produto:** `voltlog_pro_adfree` *(deve ser exatamente igual a esse texto!)*.
   * **Nome:** `VoltLog Sem Anúncios`
   * **Descrição:** `Remove definitivamente os anúncios da aba Insights.`
   * **Preço:** clique em **Definir preço**, escolha o valor em **BRL** (ex.: `R$ 9,90` ou `R$ 14,90`) e salve.
   * Clique em **Ativar** no canto inferior direito!

---

## Passo 7 — Configurar o RECEBIMENTO de dinheiro (Pessoa Física / CPF no Brasil)

Como existem **duas fontes de receita** (vendas na loja + anúncios), você configura o recebimento em **dois painéis** (ambos aceitam CPF):

### A) Recebimento das vendas do Desbloqueio (Play Console)
1. No Google Play Console (tela inicial, antes de entrar em um app específico), vá em **Configurações > Perfil para pagamentos** (ou **Configuração > Conta de comerciante / pagamentos**).
2. Clique em **Criar perfil para pagamentos** e escolha **Pessoa Física** (informe seu CPF e endereço no Brasil).
3. Em **Formas de pagamento**, adicione uma **conta bancária brasileira em seu CPF habilitada para receber ordem de pagamento internacional (USD)**.
   * Você vai precisar do código **SWIFT/BIC** e do **IBAN** da sua conta (bancos digitais ou serviços de câmbio no Brasil fornecem esses códigos no app e costumam ter taxas bem menores que bancos tradicionais).
4. O Google desconta 15% de taxa da Play Store (para o primeiro US$ 1 milhão/ano) e transfere o saldo mensalmente quando atingir o valor mínimo de repasse.

### B) Recebimento dos Anúncios (Google AdMob / AdSense)
1. Acesse **https://admob.google.com** e clique em **Pagamentos** no menu esquerdo.
2. Cadastre seus dados de **Pessoa Física** (nome exato do CPF e endereço real onde chegue correspondência).
3. **Verificação de endereço (PIN):** ao atingir **US$ 10**, o Google envia uma carta física pelos Correios com um código PIN de 6 dígitos para validar sua conta (pode levar 2 a 4 semanas).
4. **Formulário fiscal dos EUA (W-8BEN) — Muito importante!**
   * Em **Pagamentos > Gerenciar configurações > Informações fiscais dos Estados Unidos**, preencha o formulário **W-8BEN** (Pessoa Física não residente nos EUA) informando seu **CPF** no campo de número fiscal estrangeiro (*Foreign TIN*). Isso evita que o Google retenha imposto americano máximo sobre seus ganhos.
5. **Conta bancária:** ao atingir **US$ 100** (mínimo de pagamento), cadastre sua conta bancária no Brasil com **SWIFT/IBAN** (no mesmo CPF). Os repasses ocorrem entre os dias 21 e 26 de cada mês após atingir o mínimo.

### C) Imposto de Renda no Brasil (CPF)
* Os valores recebidos do Google no exterior (tanto Play Store quanto AdMob) são rendimentos do exterior para Pessoa Física.
* Nos meses em que a soma convertida para Reais ultrapassar a faixa de isenção mensal da tabela do IRPF, declare e gere a guia pelo **Carnê-Leão Web** (portal e-CAC da Receita Federal), e importe na declaração anual do Imposto de Renda.

---

## Passo 8 — (Opcional) Publicar direto do GitHub para a Play Store nas próximas atualizações

Depois que o **1º `.aab`** tiver sido enviado manualmente no Play Console:
1. No **Google Cloud Console** do projeto vinculado ao Play Console, crie uma **Conta de Serviço** com chave `.json`.
2. No **Play Console > Usuários e permissões**, convide o e-mail dessa Conta de Serviço dando permissão de **Lançar versões em faixas de teste / produção**.
3. Copie todo o conteúdo do `.json` para um Secret no GitHub chamado **`PLAY_SERVICE_ACCOUNT_JSON`**.
4. Nas próximas vezes que rodar **Actions > Play Store Release (.aab)**, basta escolher `track: internal`, `alpha` ou `production` e o GitHub envia o `.aab` direto para a Play Store automaticamente!
