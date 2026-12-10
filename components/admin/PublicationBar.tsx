'use client';
import { AdminActionLabel } from './AdminActionLabel';
import { Upload } from 'lucide-react';

export function PublicationBar({dirty, unpublished, busy, publishing, savingDraft = false, offline, failed, visibility, publishLabel, onPublish, onSaveDraft}: {
  dirty: boolean;
  unpublished: boolean;
  busy: boolean;
  publishing: boolean;
  savingDraft?: boolean;
  offline: boolean;
  failed: boolean;
  visibility?: { checked: boolean; onChange: (checked: boolean) => void };
  publishLabel: string;
  onPublish: () => void;
  onSaveDraft?: () => void;
}) {
  const status = offline ? 'Tidak ada koneksi' : failed ? 'Gagal menyimpan' : !dirty && unpublished ? 'Draft belum terbit' : '';
  const pending = dirty || unpublished || failed || publishing || savingDraft;
  const synced = !pending && !status;
  return <div className="cms-sticky-toolbar wm-savebar cms-publish-bar" aria-label="Publikasi">
    {visibility && <label className="wm-check"><input type="checkbox" checked={visibility.checked} disabled={busy} onChange={event => visibility.onChange(event.target.checked)} />Tampilkan di website</label>}
    <div className="cms-publish-bar-actions">
      {synced && <span className="cms-synced-pill">Semua perubahan tayang</span>}
      {status && <span role="status" className="wm-save-status">{status}</span>}
      {onSaveDraft && dirty && <button type="button" className="wm-button" disabled={busy || offline} onClick={onSaveDraft} aria-busy={savingDraft}>
        {savingDraft ? 'Menyimpan draft…' : 'Simpan draft'}
      </button>}
      {pending && <button type="button" className="wm-button wm-primary" disabled={busy || offline} onClick={onPublish} aria-busy={publishing}>
        <AdminActionLabel pending={publishing} idle={failed ? 'Coba lagi' : publishLabel} busy="Menyimpan…" icon={<Upload size={18} aria-hidden="true"/>}/>
      </button>}
    </div>
  </div>;
}
