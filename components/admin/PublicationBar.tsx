'use client';
import { AdminActionLabel } from './AdminActionLabel';
import { Upload } from 'lucide-react';

export function PublicationBar({dirty, unpublished, busy, publishing, savingDraft = false, offline, failed, visibility, canPublish = true, isDraftSaved = true, statusHint, onFix, failedAction, publishLabel, onPublish, onSaveDraft}: {
  dirty: boolean;
  unpublished: boolean;
  busy: boolean;
  publishing: boolean;
  savingDraft?: boolean;
  offline: boolean;
  failed: boolean;
  canPublish?: boolean;
  isDraftSaved?: boolean;
  statusHint?: string;
  onFix?: () => void;
  failedAction?: "save" | "publish" | null;
  visibility?: { checked: boolean; onChange: (checked: boolean) => void };
  publishLabel: string;
  onPublish: () => void;
  onSaveDraft?: () => void;
}) {
  const status = offline ? 'Tidak ada koneksi' : failedAction === 'save' ? 'Draf belum tersimpan' : failedAction === 'publish' ? 'Publikasi gagal' : isDraftSaved && !dirty && unpublished ? 'Draf tersimpan' : '';
  const pending = dirty || unpublished || failed || publishing || savingDraft;
  const synced = !pending && !status;
  return <div className="cms-sticky-toolbar wm-savebar cms-publish-bar" aria-label="Publikasi">
    {visibility && <label className="wm-check"><input type="checkbox" checked={visibility.checked} disabled={busy} onChange={event => visibility.onChange(event.target.checked)} />Tampilkan di website</label>}
    <div className="cms-publish-bar-actions">
      {synced && <span className="cms-synced-pill">Semua perubahan tayang</span>}
      {status && <span role="status" className="wm-save-status">{status}</span>}
      {pending && statusHint && !failedAction && <button type="button" className="wm-publish-hint" onClick={onFix}>{statusHint}</button>}
      {onSaveDraft && (dirty || failedAction === 'save') && <button type="button" className="wm-button" disabled={busy || offline} onClick={onSaveDraft} aria-busy={savingDraft}>
        {savingDraft ? 'Menyimpan draft…' : failedAction === 'save' ? 'Coba simpan draf' : 'Simpan draf'}
      </button>}
      {pending && failedAction !== 'save' && <button type="button" className="wm-button wm-primary" disabled={busy || offline || !canPublish} onClick={onPublish} aria-busy={publishing}>
        <AdminActionLabel pending={publishing} idle={failedAction === 'publish' ? 'Coba terbitkan' : publishLabel} busy="Menyimpan…" icon={<Upload size={18} aria-hidden="true"/>}/>
      </button>}
    </div>
  </div>;
}
