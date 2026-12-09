import React, { useEffect, useRef, useState } from 'react';
import { User } from 'firebase/auth';
import {
  Cloud,
  Download,
  FileSpreadsheet,
  FolderSync,
  LogOut,
  RefreshCw,
  Trash2,
  Upload,
} from 'lucide-react';
import { useOnlineStatus } from '../hooks/useOnlineStatus';
import {
  createDriveBackup,
  deleteDriveBackup,
  downloadDriveBackup,
  DriveBackupFile,
  getDriveAccessToken,
  initDriveAuth,
  listDriveBackups,
  signInWithGoogleDrive,
  signOutGoogleDrive,
  updateDriveBackup,
} from '../services/googleDrive';
import { AppData } from '../types/ev';
import { formatDateTime } from '../utils/calculations';
import {
  exportBackupJson,
  exportChargesCsv,
  parseAndValidateBackup,
} from '../utils/storage';
import { ConfirmDialog } from './ConfirmDialog';

interface BackupViewProps {
  appData: AppData;
  onReplaceAppData: (nextData: AppData) => void;
  onResetAllData: () => void;
}

type PendingAction =
  | { type: 'import_local'; data: AppData; filename: string }
  | { type: 'clear_local' }
  | { type: 'overwrite_drive'; file: DriveBackupFile }
  | { type: 'restore_drive'; file: DriveBackupFile; data: AppData }
  | { type: 'delete_drive'; file: DriveBackupFile };

export const BackupView: React.FC<BackupViewProps> = ({
  appData,
  onReplaceAppData,
  onResetAllData,
}) => {
  const isOnline = useOnlineStatus();
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [driveUser, setDriveUser] = useState<User | null>(null);
  const [driveToken, setDriveToken] = useState<string | null>(() =>
    getDriveAccessToken()
  );
  const [driveFiles, setDriveFiles] = useState<DriveBackupFile[]>([]);
  const [isAuthBusy, setIsAuthBusy] = useState(false);
  const [isDriveBusy, setIsDriveBusy] = useState(false);

  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [pendingAction, setPendingAction] = useState<PendingAction | null>(null);

  useEffect(() => {
    const unsubscribe = initDriveAuth(
      (user, token) => {
        setDriveUser(user);
        setDriveToken(token);
      },
      (user) => {
        setDriveUser(user);
        setDriveToken(getDriveAccessToken());
      }
    );
    return () => unsubscribe();
  }, []);

  const refreshDriveFiles = async (tokenToUse: string) => {
    setIsDriveBusy(true);
    setErrorMessage(null);
    try {
      const files = await listDriveBackups(tokenToUse);
      setDriveFiles(files);
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : 'Não foi possível listar os backups no Google Drive.';
      setErrorMessage(msg);
      if (!getDriveAccessToken()) {
        setDriveToken(null);
      }
    } finally {
      setIsDriveBusy(false);
    }
  };

  useEffect(() => {
    if (driveToken && isOnline) {
      refreshDriveFiles(driveToken);
    }
  }, [driveToken, isOnline]);

  const handleGoogleSignIn = async () => {
    setIsAuthBusy(true);
    setErrorMessage(null);
    setStatusMessage(null);
    try {
      const { user, accessToken } = await signInWithGoogleDrive();
      setDriveUser(user);
      setDriveToken(accessToken);
      setStatusMessage('Conectado ao Google Drive com sucesso.');
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : 'Não foi possível concluir o login com o Google.';
      setErrorMessage(msg);
    } finally {
      setIsAuthBusy(false);
    }
  };

  const handleGoogleSignOut = async () => {
    await signOutGoogleDrive();
    setDriveUser(null);
    setDriveToken(null);
    setDriveFiles([]);
    setStatusMessage('Sessão do Google Drive encerrada.');
  };

  const handleLocalFileSelected = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    setErrorMessage(null);
    setStatusMessage(null);
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = parseAndValidateBackup(text);
      setPendingAction({
        type: 'import_local',
        data: parsed,
        filename: file.name,
      });
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : 'Erro ao ler o arquivo JSON.'
      );
    } finally {
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleCreateNewDriveBackup = async () => {
    if (!driveToken) return;
    setIsDriveBusy(true);
    setErrorMessage(null);
    setStatusMessage(null);
    try {
      const stamp = new Date().toISOString().slice(0, 10);
      const created = await createDriveBackup(
        driveToken,
        appData,
        `voltlog-backup-${stamp}.json`
      );
      setDriveFiles((prev) => [created, ...prev]);
      setStatusMessage(
        `Backup "${created.name}" salvo no Google Drive com sucesso.`
      );
    } catch (err) {
      setErrorMessage(
        err instanceof Error
          ? err.message
          : 'Falha ao enviar backup para o Google Drive.'
      );
      if (!getDriveAccessToken()) setDriveToken(null);
    } finally {
      setIsDriveBusy(false);
    }
  };

  const handlePrepareRestoreDrive = async (file: DriveBackupFile) => {
    if (!driveToken) return;
    setIsDriveBusy(true);
    setErrorMessage(null);
    setStatusMessage(null);
    try {
      const raw = await downloadDriveBackup(driveToken, file.id);
      const parsed = parseAndValidateBackup(raw);
      setPendingAction({ type: 'restore_drive', file, data: parsed });
    } catch (err) {
      setErrorMessage(
        err instanceof Error
          ? err.message
          : 'Falha ao baixar ou validar o backup do Google Drive.'
      );
      if (!getDriveAccessToken()) setDriveToken(null);
    } finally {
      setIsDriveBusy(false);
    }
  };

  const executePendingAction = async () => {
    if (!pendingAction) return;
    setErrorMessage(null);
    setStatusMessage(null);

    if (pendingAction.type === 'import_local') {
      onReplaceAppData(pendingAction.data);
      setStatusMessage(
        `Backup "${pendingAction.filename}" importado com sucesso.`
      );
      setPendingAction(null);
      return;
    }

    if (pendingAction.type === 'clear_local') {
      onResetAllData();
      setStatusMessage('Todos os dados locais foram apagados.');
      setPendingAction(null);
      return;
    }

    if (!driveToken) {
      setErrorMessage(
        'Sessão expirada. Entre com o Google novamente para continuar.'
      );
      setPendingAction(null);
      return;
    }

    setIsDriveBusy(true);
    try {
      if (pendingAction.type === 'overwrite_drive') {
        const updated = await updateDriveBackup(
          driveToken,
          pendingAction.file.id,
          appData
        );
        setDriveFiles((prev) =>
          prev.map((f) => (f.id === updated.id ? updated : f))
        );
        setStatusMessage(
          `Arquivo "${updated.name}" atualizado no Google Drive.`
        );
      } else if (pendingAction.type === 'restore_drive') {
        onReplaceAppData(pendingAction.data);
        setStatusMessage(
          `Dados restaurados a partir de "${pendingAction.file.name}".`
        );
      } else if (pendingAction.type === 'delete_drive') {
        await deleteDriveBackup(driveToken, pendingAction.file.id);
        setDriveFiles((prev) =>
          prev.filter((f) => f.id !== pendingAction.file.id)
        );
        setStatusMessage(
          `Backup "${pendingAction.file.name}" removido do Google Drive.`
        );
      }
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : 'Erro na operação com o Google Drive.'
      );
      if (!getDriveAccessToken()) setDriveToken(null);
    } finally {
      setIsDriveBusy(false);
      setPendingAction(null);
    }
  };

  const dialogProps = (() => {
    if (!pendingAction) return null;
    switch (pendingAction.type) {
      case 'import_local':
        return {
          title: 'Importar backup local?',
          description: `Isso substituirá seus dados atuais pelo arquivo "${pendingAction.filename}" (${pendingAction.data.vehicles.length} veículo(s), ${pendingAction.data.charges.length} recarga(s) e ${pendingAction.data.trips.length} viagem(ns)).`,
          confirmLabel: 'Importar e substituir',
          tone: 'primary' as const,
        };
      case 'clear_local':
        return {
          title: 'Apagar todos os dados locais?',
          description:
            'Todos os veículos, recargas e viagens salvos neste dispositivo serão removidos permanentemente. Faça um backup antes se desejar preservá-los.',
          confirmLabel: 'Apagar tudo',
          tone: 'danger' as const,
        };
      case 'overwrite_drive':
        return {
          title: 'Sobrescrever backup no Google Drive?',
          description: `O conteúdo do arquivo "${pendingAction.file.name}" no seu Google Drive será atualizado com seus dados locais atuais (${appData.vehicles.length} veículo(s), ${appData.charges.length} recarga(s) e ${appData.trips.length} viagem(ns)).`,
          confirmLabel: 'Sobrescrever arquivo',
          tone: 'primary' as const,
        };
      case 'restore_drive':
        return {
          title: 'Restaurar backup do Google Drive?',
          description: `Seus dados locais atuais serão substituídos pelos dados de "${pendingAction.file.name}" (${pendingAction.data.vehicles.length} veículo(s), ${pendingAction.data.charges.length} recarga(s) e ${pendingAction.data.trips.length} viagem(ns)).`,
          confirmLabel: 'Restaurar dados',
          tone: 'primary' as const,
        };
      case 'delete_drive':
        return {
          title: 'Excluir arquivo do Google Drive?',
          description: `Tem certeza que deseja excluir o backup "${pendingAction.file.name}" do seu Google Drive? Esta ação não afeta os dados salvos localmente no navegador.`,
          confirmLabel: 'Excluir do Drive',
          tone: 'danger' as const,
        };
    }
  })();

  return (
    <div className="space-y-6">
      {statusMessage && (
        <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-medium text-emerald-800">
          {statusMessage}
        </div>
      )}

      {errorMessage && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-700">
          {errorMessage}
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Local Export / Import */}
        <section className="min-w-0 rounded-xl border border-slate-200 bg-white p-4 sm:p-6">
          <h2 className="text-base font-semibold text-slate-900">
            Exportar e importar localmente
          </h2>
          <p className="mt-1 text-xs leading-relaxed text-slate-500">
            Seus registros ficam armazenados apenas no navegador deste dispositivo. Exporte um arquivo JSON para guardar ou transferir seus dados offline para outro aparelho.
          </p>

          <div className="mt-5 grid grid-cols-3 gap-3 rounded-lg border border-slate-200 bg-slate-50/70 p-4 text-center">
            <div>
              <p className="text-[11px] text-slate-500">Veículos</p>
              <p className="mt-0.5 font-mono-tabular text-base font-semibold text-slate-900">
                {appData.vehicles.length}
              </p>
            </div>
            <div>
              <p className="text-[11px] text-slate-500">Recargas</p>
              <p className="mt-0.5 font-mono-tabular text-base font-semibold text-slate-900">
                {appData.charges.length}
              </p>
            </div>
            <div>
              <p className="text-[11px] text-slate-500">Viagens</p>
              <p className="mt-0.5 font-mono-tabular text-base font-semibold text-slate-900">
                {appData.trips.length}
              </p>
            </div>
          </div>

          <div className="mt-5 space-y-3">
            <button
              type="button"
              onClick={() => {
                exportBackupJson(appData);
                setStatusMessage('Arquivo JSON de backup gerado.');
              }}
              className="flex w-full items-center justify-between rounded-lg border border-slate-200 bg-white px-4 py-3 text-left text-sm font-medium text-slate-800 transition-colors hover:bg-slate-50"
            >
              <span className="flex items-center gap-2.5">
                <Download className="h-4 w-4 text-emerald-600" />
                Exportar backup completo (.json)
              </span>
              <span className="text-xs text-slate-400">Offline</span>
            </button>

            <button
              type="button"
              onClick={() => {
                exportChargesCsv(
                  appData.charges,
                  appData.vehicles,
                  appData.trips
                );
                setStatusMessage('Planilha CSV de recargas gerada.');
              }}
              disabled={appData.charges.length === 0}
              className="flex w-full items-center justify-between rounded-lg border border-slate-200 bg-white px-4 py-3 text-left text-sm font-medium text-slate-800 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <span className="flex items-center gap-2.5">
                <FileSpreadsheet className="h-4 w-4 text-emerald-600" />
                Exportar recargas para Excel (.csv)
              </span>
              <span className="text-xs text-slate-400">Planilha</span>
            </button>

            <div>
              <input
                ref={fileInputRef}
                type="file"
                accept=".json,application/json"
                onChange={handleLocalFileSelected}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="flex w-full items-center justify-between rounded-lg border border-slate-200 bg-white px-4 py-3 text-left text-sm font-medium text-slate-800 transition-colors hover:bg-slate-50"
              >
                <span className="flex items-center gap-2.5">
                  <Upload className="h-4 w-4 text-slate-600" />
                  Importar backup (.json)
                </span>
                <span className="text-xs text-slate-400">Restaurar</span>
              </button>
            </div>
          </div>

          <div className="mt-6 border-t border-slate-100 pt-4">
            <button
              type="button"
              onClick={() => setPendingAction({ type: 'clear_local' })}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-red-600 hover:text-red-700"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Limpar todos os dados locais deste navegador
            </button>
          </div>
        </section>

        {/* Google Drive Backup */}
        <section className="min-w-0 rounded-xl border border-slate-200 bg-white p-4 sm:p-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                Backup no Google Drive
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-slate-500">
                Salve e restaure uma cópia de segurança dos seus dados diretamente na sua conta do Google Drive quando estiver conectado à internet.
              </p>
            </div>
            <Cloud className="h-5 w-5 shrink-0 text-slate-400" />
          </div>

          {!isOnline ? (
            <div className="mt-6 rounded-lg border border-amber-200 bg-amber-50 p-4 text-xs text-amber-800">
              Você está offline no momento. Os registros continuam salvos localmente, e a sincronização com o Google Drive ficará disponível assim que a conexão retornar.
            </div>
          ) : !driveToken ? (
            <div className="mt-6 rounded-lg border border-slate-200 bg-slate-50/70 p-5">
              <p className="text-xs leading-relaxed text-slate-600">
                Conecte sua conta Google para criar e gerenciar arquivos de backup exclusivos do VoltLog no seu Google Drive.
              </p>
              <div className="mt-4">
                <button
                  type="button"
                  onClick={handleGoogleSignIn}
                  disabled={isAuthBusy}
                  className="gsi-material-button"
                >
                  <div className="gsi-material-button-state" />
                  <div className="gsi-material-button-content-wrapper">
                    <div className="gsi-material-button-icon">
                      <svg
                        version="1.1"
                        xmlns="http://www.w3.org/2000/svg"
                        viewBox="0 0 48 48"
                        style={{ display: 'block' }}
                      >
                        <path
                          fill="#EA4335"
                          d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
                        />
                        <path
                          fill="#4285F4"
                          d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
                        />
                        <path
                          fill="#FBBC05"
                          d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
                        />
                        <path
                          fill="#34A853"
                          d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
                        />
                        <path fill="none" d="M0 0h48v48H0z" />
                      </svg>
                    </div>
                    <span className="gsi-material-button-contents">
                      {isAuthBusy ? 'Conectando...' : 'Sign in with Google'}
                    </span>
                  </div>
                </button>
              </div>
            </div>
          ) : (
            <div className="mt-5 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-200 bg-slate-50/70 px-4 py-3">
                <div className="min-w-0">
                  <p className="truncate text-xs font-semibold text-slate-900">
                    {driveUser?.displayName || 'Conta Google conectada'}
                  </p>
                  <p className="truncate text-xs text-slate-500">
                    {driveUser?.email}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleGoogleSignOut}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  Desconectar
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={handleCreateNewDriveBackup}
                  disabled={isDriveBusy}
                  className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-emerald-700 disabled:opacity-50 whitespace-nowrap shrink-0"
                >
                  <FolderSync className="h-4 w-4" />
                  Salvar novo backup no Drive
                </button>

                <button
                  type="button"
                  onClick={() => refreshDriveFiles(driveToken)}
                  disabled={isDriveBusy}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50 whitespace-nowrap shrink-0"
                >
                  <RefreshCw
                    className={`h-3.5 w-3.5 ${isDriveBusy ? 'animate-spin' : ''}`}
                  />
                  Atualizar lista
                </button>
              </div>

              <div className="border-t border-slate-100 pt-4">
                <h3 className="text-xs font-semibold text-slate-700">
                  Backups encontrados no Google Drive ({driveFiles.length})
                </h3>

                {driveFiles.length === 0 ? (
                  <p className="mt-2 text-xs text-slate-500">
                    Nenhum arquivo de backup do VoltLog encontrado ainda. Clique em &ldquo;Salvar novo backup no Drive&rdquo; para criar o primeiro.
                  </p>
                ) : (
                  <div className="mt-3 divide-y divide-slate-100">
                    {driveFiles.map((file) => (
                      <div
                        key={file.id}
                        className="flex flex-col justify-between gap-3 py-3 first:pt-0 last:pb-0 sm:flex-row sm:items-center"
                      >
                        <div className="min-w-0">
                          <p className="truncate text-xs font-semibold text-slate-900">
                            {file.name}
                          </p>
                          <p className="mt-0.5 font-mono-tabular text-[11px] text-slate-500">
                            Atualizado em {formatDateTime(file.modifiedTime)}
                          </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-2 shrink-0">
                          <button
                            type="button"
                            disabled={isDriveBusy}
                            onClick={() =>
                              setPendingAction({
                                type: 'overwrite_drive',
                                file,
                              })
                            }
                            className="rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50 whitespace-nowrap"
                          >
                            Atualizar
                          </button>
                          <button
                            type="button"
                            disabled={isDriveBusy}
                            onClick={() => handlePrepareRestoreDrive(file)}
                            className="rounded-md border border-emerald-200 bg-emerald-50 px-2.5 py-1.5 text-xs font-medium text-emerald-800 hover:bg-emerald-100 disabled:opacity-50 whitespace-nowrap"
                          >
                            Restaurar
                          </button>
                          <button
                            type="button"
                            disabled={isDriveBusy}
                            onClick={() =>
                              setPendingAction({ type: 'delete_drive', file })
                            }
                            aria-label={`Excluir ${file.name} do Google Drive`}
                            className="rounded-md p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </section>
      </div>

      <ConfirmDialog
        open={Boolean(dialogProps)}
        title={dialogProps?.title || ''}
        description={dialogProps?.description || ''}
        confirmLabel={dialogProps?.confirmLabel || 'Confirmar'}
        tone={dialogProps?.tone || 'primary'}
        busy={isDriveBusy}
        onCancel={() => setPendingAction(null)}
        onConfirm={executePendingAction}
      />
    </div>
  );
};
