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
import { usePro } from '../context/ProContext';
import { useSettings } from '../context/SettingsContext';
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
  const { settings, t, locale } = useSettings();
  const { isNativeAndroid } = usePro();
  const isCompact = settings.density === 'compact';
  const sectionPad = isCompact ? 'p-4 sm:p-5' : 'p-4 sm:p-6';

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
    if (isNativeAndroid) return;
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
  }, [isNativeAndroid]);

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
          : 'Failed to list Google Drive backups.';
      setErrorMessage(msg);
      if (!getDriveAccessToken()) {
        setDriveToken(null);
      }
    } finally {
      setIsDriveBusy(false);
    }
  };

  useEffect(() => {
    if (!isNativeAndroid && driveToken && isOnline) {
      refreshDriveFiles(driveToken);
    }
  }, [isNativeAndroid, driveToken, isOnline]);

  const handleExportJson = async () => {
    setErrorMessage(null);
    setStatusMessage(null);
    try {
      const ok = await exportBackupJson(appData);
      if (ok) {
        setStatusMessage(t.backup.jsonGenerated);
      }
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : 'Failed to export JSON backup.'
      );
    }
  };

  const handleExportCsv = async () => {
    setErrorMessage(null);
    setStatusMessage(null);
    try {
      const ok = await exportChargesCsv(
        appData.charges,
        appData.vehicles,
        appData.trips
      );
      if (ok) {
        setStatusMessage(t.backup.csvGenerated);
      }
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : 'Failed to export CSV.'
      );
    }
  };

  const handleGoogleSignIn = async () => {
    setIsAuthBusy(true);
    setErrorMessage(null);
    setStatusMessage(null);
    try {
      const { user, accessToken } = await signInWithGoogleDrive();
      setDriveUser(user);
      setDriveToken(accessToken);
      setStatusMessage(t.backup.googleConnected);
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : 'Google Sign-In error.';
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
    setStatusMessage(t.backup.googleDisconnected);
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
        err instanceof Error ? err.message : 'Invalid JSON backup file.'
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
      setStatusMessage(`${t.backup.driveSaved} (${created.name})`);
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : 'Google Drive upload failed.'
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
        err instanceof Error ? err.message : 'Failed to download backup.'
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
      setStatusMessage(`${t.backup.localImported} (${pendingAction.filename})`);
      setPendingAction(null);
      return;
    }

    if (pendingAction.type === 'clear_local') {
      onResetAllData();
      setStatusMessage(t.backup.localCleared);
      setPendingAction(null);
      return;
    }

    if (!driveToken) {
      setErrorMessage('Google session expired.');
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
        setStatusMessage(`${t.backup.driveUpdated} (${updated.name})`);
      } else if (pendingAction.type === 'restore_drive') {
        onReplaceAppData(pendingAction.data);
        setStatusMessage(
          `${t.backup.driveRestored} (${pendingAction.file.name})`
        );
      } else if (pendingAction.type === 'delete_drive') {
        await deleteDriveBackup(driveToken, pendingAction.file.id);
        setDriveFiles((prev) =>
          prev.filter((f) => f.id !== pendingAction.file.id)
        );
        setStatusMessage(`${t.backup.driveDeleted} (${pendingAction.file.name})`);
      }
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : 'Google Drive operation failed.'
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
          title: t.backup.importTitle,
          description: `${pendingAction.filename} (${pendingAction.data.vehicles.length} · ${pendingAction.data.charges.length} · ${pendingAction.data.trips.length})`,
          confirmLabel: t.backup.importConfirm,
          tone: 'primary' as const,
        };
      case 'clear_local':
        return {
          title: t.backup.clearTitle,
          description: t.backup.clearDesc,
          confirmLabel: t.backup.clearConfirm,
          tone: 'danger' as const,
        };
      case 'overwrite_drive':
        return {
          title: t.backup.overwriteTitle,
          description: `${pendingAction.file.name} (${appData.vehicles.length} · ${appData.charges.length} · ${appData.trips.length})`,
          confirmLabel: t.backup.overwriteConfirm,
          tone: 'primary' as const,
        };
      case 'restore_drive':
        return {
          title: t.backup.restoreTitle,
          description: `${pendingAction.file.name} (${pendingAction.data.vehicles.length} · ${pendingAction.data.charges.length} · ${pendingAction.data.trips.length})`,
          confirmLabel: t.backup.restoreConfirm,
          tone: 'primary' as const,
        };
      case 'delete_drive':
        return {
          title: t.backup.deleteDriveTitle,
          description: pendingAction.file.name,
          confirmLabel: t.backup.deleteDriveConfirm,
          tone: 'danger' as const,
        };
    }
  })();

  return (
    <div className={isCompact ? 'space-y-4' : 'space-y-6'}>
      {statusMessage && (
        <div className="rounded-lg border border-[var(--accent-soft-border)] bg-[var(--accent-soft-bg)] px-4 py-3 text-xs font-medium text-[var(--accent-text)]">
          {statusMessage}
        </div>
      )}

      {errorMessage && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-700 dark:border-red-900/60 dark:bg-red-950/50 dark:text-red-300">
          {errorMessage}
        </div>
      )}

      <div
        className={
          isNativeAndroid
            ? 'mx-auto max-w-2xl'
            : 'grid grid-cols-1 gap-6 lg:grid-cols-2'
        }
      >
        {/* Local Export / Import */}
        <section
          className={`min-w-0 rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900 ${sectionPad}`}
        >
          <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
            {t.backup.localTitle}
          </h2>
          <p className="mt-1 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
            {isNativeAndroid ? t.backup.localDescNative : t.backup.localDesc}
          </p>

          <div className="mt-5 grid grid-cols-3 gap-3 rounded-lg border border-slate-200 bg-slate-50/70 p-4 text-center dark:border-slate-800 dark:bg-slate-800/50">
            <div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                {t.backup.vehiclesCount}
              </p>
              <p className="mt-0.5 font-mono-tabular text-base font-semibold text-slate-900 dark:text-slate-100">
                {appData.vehicles.length}
              </p>
            </div>
            <div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                {t.backup.chargesCount}
              </p>
              <p className="mt-0.5 font-mono-tabular text-base font-semibold text-slate-900 dark:text-slate-100">
                {appData.charges.length}
              </p>
            </div>
            <div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                {t.backup.tripsCount}
              </p>
              <p className="mt-0.5 font-mono-tabular text-base font-semibold text-slate-900 dark:text-slate-100">
                {appData.trips.length}
              </p>
            </div>
          </div>

          <div className="mt-5 space-y-3">
            <button
              type="button"
              onClick={() => void handleExportJson()}
              className="flex w-full items-center justify-between rounded-lg border border-slate-200 bg-white px-4 py-3 text-left text-sm font-medium text-slate-800 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              <span className="flex items-center gap-2.5">
                <Download className="h-4 w-4 text-[var(--accent-text)]" />
                {t.backup.exportJson}
              </span>
              <span className="text-xs text-slate-400 dark:text-slate-500">
                {t.backup.offlineTag}
              </span>
            </button>

            <button
              type="button"
              onClick={() => void handleExportCsv()}
              disabled={appData.charges.length === 0}
              className="flex w-full items-center justify-between rounded-lg border border-slate-200 bg-white px-4 py-3 text-left text-sm font-medium text-slate-800 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              <span className="flex items-center gap-2.5">
                <FileSpreadsheet className="h-4 w-4 text-[var(--accent-text)]" />
                {t.backup.exportCsv}
              </span>
              <span className="text-xs text-slate-400 dark:text-slate-500">
                {t.backup.sheetTag}
              </span>
            </button>

            <div>
              <input
                ref={fileInputRef}
                type="file"
                accept=".json,application/json,text/plain,*/*"
                onChange={handleLocalFileSelected}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="flex w-full items-center justify-between rounded-lg border border-slate-200 bg-white px-4 py-3 text-left text-sm font-medium text-slate-800 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
              >
                <span className="flex items-center gap-2.5">
                  <Upload className="h-4 w-4 text-slate-600 dark:text-slate-400" />
                  {t.backup.importJson}
                </span>
                <span className="text-xs text-slate-400 dark:text-slate-500">
                  {t.backup.restoreTag}
                </span>
              </button>
            </div>
          </div>

          <div className="mt-6 border-t border-slate-100 pt-4 dark:border-slate-800">
            <button
              type="button"
              onClick={() => setPendingAction({ type: 'clear_local' })}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-red-600 hover:text-red-700 dark:text-red-400 dark:hover:text-red-300"
            >
              <Trash2 className="h-3.5 w-3.5" />
              {isNativeAndroid ? t.backup.clearLocalNative : t.backup.clearLocal}
            </button>
          </div>
        </section>

        {/* Google Drive Backup (Web / PWA only for now) */}
        {!isNativeAndroid && (
        <section
          className={`min-w-0 rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900 ${sectionPad}`}
        >
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                {t.backup.driveTitle}
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                {t.backup.driveDesc}
              </p>
            </div>
            <Cloud className="h-5 w-5 shrink-0 text-slate-400 dark:text-slate-500" />
          </div>

          {!isOnline ? (
            <div className="mt-6 rounded-lg border border-amber-200 bg-amber-50 p-4 text-xs text-amber-800 dark:border-amber-800/60 dark:bg-amber-950/50 dark:text-amber-300">
              {t.backup.driveOffline}
            </div>
          ) : !driveToken ? (
            <div className="mt-6 rounded-lg border border-slate-200 bg-slate-50/70 p-5 dark:border-slate-800 dark:bg-slate-800/50">
              <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                {t.backup.driveConnectDesc}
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
                      {isAuthBusy ? t.backup.connecting : t.backup.signInGoogle}
                    </span>
                  </div>
                </button>
              </div>
            </div>
          ) : (
            <div className="mt-5 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-200 bg-slate-50/70 px-4 py-3 dark:border-slate-800 dark:bg-slate-800/50">
                <div className="min-w-0">
                  <p className="truncate text-xs font-semibold text-slate-900 dark:text-slate-100">
                    {driveUser?.displayName || t.backup.connectedFallback}
                  </p>
                  <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                    {driveUser?.email}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleGoogleSignOut}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 whitespace-nowrap shrink-0"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  {t.backup.disconnect}
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={handleCreateNewDriveBackup}
                  disabled={isDriveBusy}
                  className="inline-flex items-center gap-2 rounded-lg bg-[var(--accent-solid)] px-4 py-2 text-xs font-medium text-[var(--accent-on-solid)] transition-colors hover:bg-[var(--accent-solid-hover)] disabled:opacity-50 whitespace-nowrap shrink-0"
                >
                  <FolderSync className="h-4 w-4" />
                  {t.backup.saveNewDrive}
                </button>

                <button
                  type="button"
                  onClick={() => refreshDriveFiles(driveToken)}
                  disabled={isDriveBusy}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 whitespace-nowrap shrink-0"
                >
                  <RefreshCw
                    className={`h-3.5 w-3.5 ${isDriveBusy ? 'animate-spin' : ''}`}
                  />
                  {t.backup.refreshList}
                </button>
              </div>

              <div className="border-t border-slate-100 pt-4 dark:border-slate-800">
                <h3 className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  {t.backup.foundTitle} ({driveFiles.length})
                </h3>

                {driveFiles.length === 0 ? (
                  <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
                    {t.backup.noneFound}
                  </p>
                ) : (
                  <div className="mt-3 divide-y divide-slate-100 dark:divide-slate-800">
                    {driveFiles.map((file) => (
                      <div
                        key={file.id}
                        className="flex flex-col justify-between gap-3 py-3 first:pt-0 last:pb-0 sm:flex-row sm:items-center"
                      >
                        <div className="min-w-0">
                          <p className="truncate text-xs font-semibold text-slate-900 dark:text-slate-100">
                            {file.name}
                          </p>
                          <p className="mt-0.5 font-mono-tabular text-[11px] text-slate-500 dark:text-slate-400">
                            {t.backup.updatedAt} {formatDateTime(file.modifiedTime, locale)}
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
                            className="rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 whitespace-nowrap"
                          >
                            {t.backup.updateBtn}
                          </button>
                          <button
                            type="button"
                            disabled={isDriveBusy}
                            onClick={() => handlePrepareRestoreDrive(file)}
                            className="rounded-md border border-[var(--accent-soft-border)] bg-[var(--accent-soft-bg)] px-2.5 py-1.5 text-xs font-medium text-[var(--accent-text)] hover:opacity-90 disabled:opacity-50 whitespace-nowrap"
                          >
                            {t.backup.restoreBtn}
                          </button>
                          <button
                            type="button"
                            disabled={isDriveBusy}
                            onClick={() =>
                              setPendingAction({ type: 'delete_drive', file })
                            }
                            aria-label={`${t.common.delete} ${file.name}`}
                            className="rounded-md p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600 disabled:opacity-50 dark:text-slate-500 dark:hover:bg-red-950/60 dark:hover:text-red-400"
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
        )}
      </div>

      <ConfirmDialog
        open={Boolean(dialogProps)}
        title={dialogProps?.title || ''}
        description={dialogProps?.description || ''}
        confirmLabel={dialogProps?.confirmLabel || t.common.confirm}
        tone={dialogProps?.tone || 'primary'}
        busy={isDriveBusy}
        onCancel={() => setPendingAction(null)}
        onConfirm={executePendingAction}
      />
    </div>
  );
};
