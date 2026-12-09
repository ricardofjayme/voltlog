import { initializeApp, getApps, FirebaseOptions } from 'firebase/app';
import {
  Auth,
  getAuth,
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithPopup,
  User,
} from 'firebase/auth';
import { AppData } from '../types/ev';

const SCOPES = ['https://www.googleapis.com/auth/drive.file'];

const configModules = import.meta.glob('/firebase-applet-config.json', {
  eager: true,
}) as Record<string, { default?: FirebaseOptions } | FirebaseOptions>;

const localConfigEntry = configModules['/firebase-applet-config.json'];
const localConfig: FirebaseOptions | undefined =
  localConfigEntry && 'default' in localConfigEntry
    ? localConfigEntry.default
    : (localConfigEntry as FirebaseOptions | undefined);

const envConfig: FirebaseOptions | undefined =
  import.meta.env.VITE_FIREBASE_API_KEY &&
  import.meta.env.VITE_FIREBASE_AUTH_DOMAIN &&
  import.meta.env.VITE_FIREBASE_PROJECT_ID
    ? {
        apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
        authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
        projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
        appId: import.meta.env.VITE_FIREBASE_APP_ID || undefined,
      }
    : undefined;

const resolvedConfig = localConfig?.apiKey ? localConfig : envConfig;

const auth: Auth | null = resolvedConfig
  ? getAuth(
      getApps().length ? getApps()[0] : initializeApp(resolvedConfig)
    )
  : null;

const provider = new GoogleAuthProvider();
for (const scope of SCOPES) {
  provider.addScope(scope);
}

let isSigningIn = false;
// Strictly in-memory token cache (never stored in localStorage/sessionStorage)
let cachedAccessToken: string | null = null;

export interface DriveBackupFile {
  id: string;
  name: string;
  modifiedTime: string;
  size?: string;
}

export const initDriveAuth = (
  onAuthSuccess?: (user: User, token: string) => void,
  onAuthCleared?: (user: User | null) => void
) => {
  if (!auth) {
    if (onAuthCleared) onAuthCleared(null);
    return () => {};
  }
  return onAuthStateChanged(auth, (user: User | null) => {
    if (user && cachedAccessToken) {
      if (onAuthSuccess) onAuthSuccess(user, cachedAccessToken);
    } else if (!isSigningIn) {
      if (!user) {
        cachedAccessToken = null;
      }
      if (onAuthCleared) onAuthCleared(user);
    }
  });
};

export const signInWithGoogleDrive = async (): Promise<{
  user: User;
  accessToken: string;
}> => {
  if (!auth) {
    throw new Error(
      'Configuração do Firebase/Google Drive não encontrada neste ambiente.'
    );
  }
  try {
    isSigningIn = true;
    const result = await signInWithPopup(auth, provider);
    const credential = GoogleAuthProvider.credentialFromResult(result);
    if (!credential?.accessToken) {
      throw new Error(
        'Não foi possível obter a permissão de acesso ao Google Drive.'
      );
    }
    cachedAccessToken = credential.accessToken;
    return { user: result.user, accessToken: cachedAccessToken };
  } finally {
    isSigningIn = false;
  }
};

export const getDriveAccessToken = (): string | null => {
  return cachedAccessToken;
};

export const signOutGoogleDrive = async (): Promise<void> => {
  if (auth) {
    await auth.signOut();
  }
  cachedAccessToken = null;
};

async function handleDriveResponse(res: Response): Promise<Response> {
  if (res.status === 401) {
    cachedAccessToken = null;
    throw new Error(
      'Sua sessão do Google expirou. Clique em "Entrar com Google" para reconectar.'
    );
  }
  if (!res.ok) {
    let message = `Erro no Google Drive (${res.status})`;
    try {
      const errJson = await res.json();
      if (errJson?.error?.message) {
        message = errJson.error.message;
      }
    } catch {
      // Ignore parse error
    }
    throw new Error(message);
  }
  return res;
}

export async function listDriveBackups(
  accessToken: string
): Promise<DriveBackupFile[]> {
  const query = encodeURIComponent(
    "name contains 'voltlog-backup' and trashed = false"
  );
  const url = `https://www.googleapis.com/drive/v3/files?q=${query}&fields=files(id,name,modifiedTime,size)&orderBy=modifiedTime desc&pageSize=20`;
  const res = await fetch(url, {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  await handleDriveResponse(res);
  const data = await res.json();
  return Array.isArray(data.files) ? data.files : [];
}

function buildMultipartBody(
  metadata: Record<string, unknown>,
  contentJson: string,
  boundary: string
): string {
  return [
    `--${boundary}`,
    'Content-Type: application/json; charset=UTF-8',
    '',
    JSON.stringify(metadata),
    `--${boundary}`,
    'Content-Type: application/json; charset=UTF-8',
    '',
    contentJson,
    `--${boundary}--`,
  ].join('\r\n');
}

export async function createDriveBackup(
  accessToken: string,
  appData: AppData,
  filename = 'voltlog-backup.json'
): Promise<DriveBackupFile> {
  const boundary = `voltlog_boundary_${Date.now()}`;
  const body = buildMultipartBody(
    {
      name: filename,
      mimeType: 'application/json',
      description: 'Backup offline de veículos, recargas e viagens do VoltLog',
    },
    JSON.stringify(appData, null, 2),
    boundary
  );

  const res = await fetch(
    'https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id,name,modifiedTime,size',
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': `multipart/related; boundary=${boundary}`,
      },
      body,
    }
  );
  await handleDriveResponse(res);
  return (await res.json()) as DriveBackupFile;
}

export async function updateDriveBackup(
  accessToken: string,
  fileId: string,
  appData: AppData
): Promise<DriveBackupFile> {
  const boundary = `voltlog_boundary_${Date.now()}`;
  const body = buildMultipartBody(
    {
      mimeType: 'application/json',
      description: 'Backup offline de veículos, recargas e viagens do VoltLog',
    },
    JSON.stringify(appData, null, 2),
    boundary
  );

  const res = await fetch(
    `https://www.googleapis.com/upload/drive/v3/files/${encodeURIComponent(
      fileId
    )}?uploadType=multipart&fields=id,name,modifiedTime,size`,
    {
      method: 'PATCH',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': `multipart/related; boundary=${boundary}`,
      },
      body,
    }
  );
  await handleDriveResponse(res);
  return (await res.json()) as DriveBackupFile;
}

export async function downloadDriveBackup(
  accessToken: string,
  fileId: string
): Promise<string> {
  const res = await fetch(
    `https://www.googleapis.com/drive/v3/files/${encodeURIComponent(
      fileId
    )}?alt=media`,
    {
      headers: { Authorization: `Bearer ${accessToken}` },
    }
  );
  await handleDriveResponse(res);
  return await res.text();
}

export async function deleteDriveBackup(
  accessToken: string,
  fileId: string
): Promise<void> {
  const res = await fetch(
    `https://www.googleapis.com/drive/v3/files/${encodeURIComponent(fileId)}`,
    {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${accessToken}` },
    }
  );
  await handleDriveResponse(res);
}
