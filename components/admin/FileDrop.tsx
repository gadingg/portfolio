'use client';
import { useId, useRef, useState } from 'react';
import { Upload, Images, Video, X, Check } from 'lucide-react';
import { AdminSkeleton } from './AdminSkeleton';
import {useAdminToast} from './AdminToasts';
import {workThumbnail} from '@/lib/work-images';
import { captureVideoCover, uploadCover, uploadPortfolioVideo } from '@/lib/video-upload';
export const videoFormats = 'video/mp4,video/webm';
export type MediaReference = {url: string; title: string; cover?: string};
type LibraryMedia = {id: string; url: string; name: string; type: string; created_at?: string; originalName?: string};
export type UploadedMedia = { url: string; filename: string; type: string; cover?:string };
function UploadFeedback({label,percent}:{label:string;percent:number|null}) {
  return <div className="cms-upload-feedback" role="status" aria-live="polite">
    <span>{label}</span>
    {percent === null ? <div className="cms-upload-skeleton" aria-hidden="true"><span/></div> :
      <progress max="100" value={percent} aria-label="Progress upload video"/>}
  </div>;
}
export function FileDrop({
  folder = 'works',
  multiple = false,
  accept = 'image/jpeg,image/png,image/webp,image/gif',
  onUploaded,
  onBatchUploaded,
  prominent = false,
  references = [],
  disabled = false,
  onBusyChange,
  uploadLabel,
  previewSrc,
  previewAlt = 'Preview gambar',
  picker = false,
  thumbnail = false,
  fileLink,
  onFileLink,
}: {
  folder?: string;
  multiple?: boolean;
  accept?: string;
  onBatchUploaded?: (files: UploadedMedia[], isBatch: boolean) => void;
  prominent?: boolean;
  references?: MediaReference[];
  onUploaded: (files: UploadedMedia[]) => void;
  disabled?: boolean;
  onBusyChange?: (busy: boolean) => void;
  uploadLabel?: string;
  previewSrc?: string;
  previewAlt?: string;
  picker?: boolean;
  thumbnail?: boolean;
  fileLink?: string;
  onFileLink?: (url: string) => void;
}) {
  const titleId = useId();
  const notify=useAdminToast();
  const isVideoPicker = accept.startsWith('video/');
  const [search, setSearch] = useState('');
  const [replacement, setReplacement] = useState<number | null>(null);
  const [preview, setPreview] = useState<LibraryMedia | null>(null);
  const [invalid, setInvalid] = useState<{name:string; message:string}[]>([]);
  const pickerTrigger = useRef<HTMLButtonElement>(null);
  const batchRun = useRef(false);
  const [uploadPercent,setUploadPercent]=useState<number|null>(null),[pickerOpen,setPickerOpen]=useState(false);
  const [link, setLink] = useState(''), [linkError, setLinkError] = useState('');
  const uploadLock = useRef(false);
  const input = useRef<HTMLInputElement>(null),
    dialog = useRef<HTMLDialogElement>(null);
  const [busy, setBusy] = useState(false),
    [error, setError] = useState(''),
    [progress, setProgress] = useState(''),
    [failed, setFailed] = useState<File[]>([]),
    [over, setOver] = useState(false);
  const [media, setMedia] = useState<
      LibraryMedia[]
    >([]),
    [selected, setSelected] = useState<string[]>([]),
    [offset, setOffset] = useState(0),
    [hasMore, setHasMore] = useState(false),
    [libraryError, setLibraryError] = useState(''),
    [listing, setListing] = useState(false);
  async function upload(files: File[], retry = false) {
    if (busy || disabled || uploadLock.current || !files.length) return;
    uploadLock.current = true;
    setBusy(true);
    onBusyChange?.(true);
    setError('');
    if (!retry && replacement !== null) setInvalid(previous => previous.filter((_, index) => index !== replacement));
    if (!retry) setReplacement(null);
    const rejected: {name:string; message:string}[] = [];
    const successes: UploadedMedia[] = [],
      failures: File[] = [];
    const messages:string[]=[];
    const batch = multiple ? files : files.slice(0, 1);
    if (!retry) batchRun.current = batch.length > 1;
    for (let i = 0; i < batch.length; i++) {
      const file = batch[i];
      setProgress(`Mengunggah ${i + 1}/${batch.length}`);
      setUploadPercent(null);
      const format = isVideoPicker ? 'MP4 atau WebM' : accept.startsWith('image/') ? 'JPG, PNG, WebP atau GIF' : 'PDF';
      const limit = isVideoPicker ? 40 : 4;
      if (!accept.split(',').includes(file.type) || file.size > limit * 1024 * 1024) {
        rejected.push({name:file.name, message:`Pilih ${format} hingga ${limit} MB.`});
        continue;
      }
      try {
        const isVideo = videoFormats.split(',').includes(file.type);
        if (isVideo) {
          const uploaded=await uploadPortfolioVideo(file,percent=>{setUploadPercent(percent);setProgress(`Mengunggah ${i+1}/${batch.length} · ${percent}%`);});
          setUploadPercent(null);setProgress('Menyiapkan thumbnail…');
          try { uploaded.cover=await uploadCover(await captureVideoCover(file)); }
          catch {const message=`${file.name}: video tersimpan, pilih cover sendiri.`;messages.push(message);setError(previous=>`${previous}${previous?' · ':''}${message}`);}
          successes.push(uploaded);
          continue;
        }
        const form = new FormData();
        form.append('file', file);
        form.append('folder', folder);
        const res = await fetch('/api/admin/media', {
          method: 'POST',
          body: form,
          signal: AbortSignal.timeout(60000),
        });
        const data = await res.json();
        if (!res.ok) throw Error(data.error || 'Upload gagal. Coba lagi.');
        successes.push(data);
      } catch (e) {
        failures.push(file);
        messages.push(`${file.name}: ${e instanceof Error ? e.message : 'Upload gagal'}`);
        setError(
          (previous) =>
            `${previous}${previous ? ' · ' : ''}${file.name}: ${e instanceof Error ? e.message : 'Upload gagal'}`,
        );
      }
    }
    try {
      if (onBatchUploaded && (successes.length || batchRun.current)) onBatchUploaded(successes, batchRun.current);
      else if (successes.length) onUploaded(successes);
    }
    catch {
      const message = 'File terunggah, tetapi belum masuk ke form. Pilih dari koleksi media.';
      messages.push(message);
      setError(message);
    }
    if (successes.length && !messages.length && !rejected.length && picker) dialog.current?.close();
    setFailed(failures);
    if (rejected.length) setInvalid(previous => [...previous, ...rejected]);
    setBusy(false);
    uploadLock.current = false;
    onBusyChange?.(false);
    setProgress('');
    setUploadPercent(null);
    if (!picker && successes.length) notify(`${successes.length} file berhasil diunggah.`);
    if (input.current) input.current.value = '';
  }
  async function loadLibrary(nextOffset = 0) {
    setListing(true);
    setLibraryError('');
    try {
      const res = await fetch(
        `/api/admin/media?folder=${folder === 'cv' ? 'cv' : 'all'}&offset=${nextOffset}`,
        { cache: 'no-store' },
      );
      const data = await res.json();
      if (!res.ok) throw Error(data.error);
      const available = data.uploads.filter((item: { type: string }) =>
        accept.split(',').includes(item.type),
      );
      setMedia((old) => (nextOffset ? [...old, ...available] : available));
      setOffset(data.nextOffset);
      setHasMore(data.hasMore);
    } catch (e) {
      setLibraryError(
        e instanceof Error ? e.message : 'Media belum bisa dimuat.',
      );
    } finally {
      setListing(false);
    }
  }
  const mediaLink = onFileLink && <details className="cms-picker-link">
    <summary>Tempel link file</summary>
    <label>Link MP4 atau WebM<input type="url" value={link} placeholder={fileLink || 'https://…'} onChange={event => {setLink(event.target.value); setLinkError('');}} aria-invalid={!!linkError}/></label>
    {linkError && <p role="alert">{linkError}</p>}
    <button type="button" className="wm-button" disabled={busy || disabled || !link.trim()} onClick={() => {
      const text = link.trim();
      try {
        const url = new URL(text, window.location.origin);
        if (!(text.startsWith('/') && !text.startsWith('//') || url.protocol === 'https:') || url.username || url.password || !/\.(mp4|webm)$/i.test(url.pathname)) throw Error();
        onFileLink(text);
        setLink('');
        setLinkError('');
      } catch {setLinkError('Gunakan link MP4 atau WebM yang valid.');}
    }}>Gunakan link</button>
  </details>;
  function openPicker() {
    setSelected([]); setSearch(''); setPreview(null); setLinkError('');
    dialog.current?.showModal();setPickerOpen(true); void loadLibrary();
  }
  const reference = (item: LibraryMedia) => references.find(entry => entry.url === item.url);
  const displayName = (item: LibraryMedia) => reference(item)?.title || item.originalName || (/^\d{10,}-[\da-f-]+\.\w+$/i.test(item.name) && item.created_at
    ? `Video · ${new Intl.DateTimeFormat('id-ID', {dateStyle:'medium', timeStyle:'short'}).format(new Date(item.created_at))}`
    : item.name);
  const visibleMedia = media.filter(item => `${displayName(item)} ${item.originalName || ''} ${item.name}`.toLocaleLowerCase().includes(search.trim().toLocaleLowerCase()));
  const invalidFiles = invalid.length > 0 && <ul className="cms-upload-invalid" aria-label="File ditolak">
    {invalid.map((file, index) => <li key={`${file.name}-${index}`}>
      <span><strong>{file.name}</strong><small>{file.message}</small></span>
      <button type="button" className={`wm-button ${prominent ? 'wm-primary' : ''}`} disabled={busy || disabled} onClick={() => {setReplacement(index); input.current?.click();}}>Ganti file</button>
      <button type="button" className="wm-button" onClick={() => setInvalid(previous => previous.filter((_, at) => at !== index))}>Keluarkan</button>
    </li>)}
  </ul>;
  return (
    <div className={`cms-upload ${prominent ? 'cms-upload--primary' : ''}`}>
      <div
        className={`cms-drop ${picker ? 'cms-drop--picker' : ''} ${thumbnail ? 'cms-drop--thumbnail' : ''} ${over ? 'is-over' : ''}`}
        role="group"
        aria-label={uploadLabel || 'Upload atau pilih media'}
        aria-busy={busy}
        onDragOver={(e) => {
          e.preventDefault();
          if (!disabled && !busy) setOver(true);
        }}
        onDragLeave={() => setOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          e.stopPropagation();
          setOver(false);
          upload(Array.from(e.dataTransfer.files));
        }}
      >
        {previewSrc && <img className="cms-drop-preview" {...workThumbnail(previewSrc)} sizes={thumbnail ? '80px' : '(max-width: 760px) 85vw, 720px'} alt={previewAlt} draggable={false} loading="lazy" decoding="async"/>}
        {picker ? <div className="cms-picker-action">
          <div className="cms-picker-buttons">
            <button type="button" className="wm-button" disabled={busy || disabled} onClick={() => input.current?.click()}>
              {busy ? <span className="admin-spinner" aria-hidden="true"/> : <Upload size={18} aria-hidden="true"/>}
              {uploadLabel || 'Upload file'}
            </button>
            <button ref={pickerTrigger} type="button" className="wm-button" disabled={busy || disabled} onClick={openPicker}>
              <Images size={18} aria-hidden="true"/>{prominent ? 'Buka koleksi' : 'Pilih dari koleksi'}
            </button>
          </div>
          <small>{isVideoPicker ? 'MP4 atau WebM' : accept.startsWith('image/') ? 'JPG, PNG, WebP atau GIF' : 'PDF'} · maks. {isVideoPicker ? 40 : 4} MB per file</small>
        </div> : <>
        <button
          type="button"
          className="wm-button"
          disabled={busy || disabled}
          onClick={() => input.current?.click()}
        >
          {busy ? <span className="admin-spinner" aria-hidden="true"/> : <Upload size={18} aria-hidden="true" />}
          {uploadLabel || (accept.startsWith('video/') ? 'Upload video' : accept.startsWith('image/') ? previewSrc ? 'Ganti gambar' : 'Upload gambar' : 'Upload file')}
        </button>
        <span className="cms-drop-hint">Tarik file ke sini · maks. {accept.startsWith('video/')?40:4} MB</span>
        <button
          type="button"
          ref={pickerTrigger}
          className="wm-button admin-icon-action"
          aria-label="Pilih dari koleksi"
          title="Pilih dari koleksi"
          disabled={busy || disabled}
          onClick={openPicker}
        >
          <Images size={18} aria-hidden="true" />
        </button>
        </>}
        <input
          ref={input}
          type="file"
          accept={accept}
          multiple={multiple}
          aria-label="Pilih file untuk upload"
          hidden
          onChange={(e) => upload(Array.from(e.target.files || []))}
        />
      </div>
      {mediaLink}
      {!pickerOpen && invalidFiles}
      {busy && !pickerOpen && <UploadFeedback label={progress} percent={uploadPercent}/>}
      {error && !pickerOpen && (
        <div role="alert" className="cms-error">
          {error}
          {failed.length > 0 && (
            <button
              type="button"
              className="wm-button"
              disabled={busy}
              onClick={() => upload(failed, true)}
            >
              Coba lagi
            </button>
          )}
        </div>
      )}
      <dialog
        ref={dialog}
        className="cms-media-dialog cms-media-picker"
        aria-labelledby={titleId}
        onClose={() => {setPickerOpen(false); setPreview(null); pickerTrigger.current?.focus();}}
        onDragOver={event => {if (!busy && !disabled) event.preventDefault();}}
        onDrop={event => {event.preventDefault(); event.stopPropagation(); if (!busy && !disabled) void upload(Array.from(event.dataTransfer.files));}}
        onClick={(e) => {
          if (e.target === dialog.current) dialog.current.close();
        }}
      >
        <div className="cms-panel-heading">
          <h2 id={titleId}>{isVideoPicker ? 'Pilih video' : 'Koleksi media'}</h2>
          <button
            className="wm-button"
            type="button"
            onClick={() => dialog.current?.close()}
            aria-label="Tutup media"
          >
            <X size={20} aria-hidden="true"/>
          </button>
        </div>
        {pickerOpen && invalidFiles}
        {busy && pickerOpen && <UploadFeedback label={progress} percent={uploadPercent}/>}
        {error && <div className="cms-error" role="alert">{error}
          {!!failed.length && <button type="button" className="wm-button" disabled={busy || disabled} onClick={() => upload(failed, true)}>Coba lagi</button>}
        </div>}
        {libraryError && (
          <p role="alert">
            {libraryError}
            <button
              type="button"
              className="wm-button"
              onClick={() => loadLibrary()}
            >
              Coba lagi
            </button>
          </p>
        )}
        <label className="cms-library-search">{hasMore ? 'Cari di halaman yang dimuat' : isVideoPicker ? 'Cari video' : 'Cari media'}<input type="search" value={search} onChange={event => setSearch(event.target.value)}/></label>
        {preview && <div className="cms-library-preview"><video key={preview.id} src={preview.url} controls playsInline preload="metadata" aria-label={displayName(preview)}/><button type="button" className="wm-button" onClick={() => setPreview(null)}>Tutup pratinjau</button></div>}
        <div className="cms-media-grid">
          {visibleMedia.map((item) => (
            <div className="cms-library-item" key={item.id}>
            <button
              key={item.id}
              type="button"
              className="cms-media-choice"
              title={item.name}
              aria-pressed={selected.includes(item.id)}
              onClick={() =>
                setSelected((ids) =>
                  ids.includes(item.id)
                    ? ids.filter((id) => id !== item.id)
                    : multiple
                      ? [...ids, item.id]
                      : [item.id],
                )
              }
            >
              {item.type.startsWith('image/') ? (
                <img {...workThumbnail(item.url)} sizes="160px" alt={item.name} loading="lazy" decoding="async" />
              ) : item.type.startsWith('video/') ? (
                reference(item)?.cover ? <img {...workThumbnail(reference(item)!.cover!)} sizes="160px" alt="" loading="lazy" decoding="async"/> : <span className="cms-media-type"><Video size={26} aria-hidden="true"/>Video</span>
              ) : (
                <span>PDF</span>
              )}
              <span>{displayName(item)}{selected.includes(item.id) && <Check size={16} aria-hidden="true"/>}</span>
            </button>
            {item.type.startsWith('video/') && <button className="wm-button" type="button" onClick={() => setPreview(item)} aria-label={`Pratinjau ${displayName(item)}`}>Pratinjau</button>}
            </div>
          ))}
        </div>
        {!!search && !visibleMedia.length && !listing && <p>Tidak ada file yang cocok.</p>}
        {listing && !media.length ? (
          <AdminSkeleton variant="list" />
        ) : listing ? (
          <span className="admin-spinner" role="status" aria-label="Memuat media berikutnya"/>
        ) : !media.length && !libraryError ? (
          <p>Belum ada file.</p>
        ) : null}
        <div className="cms-media-footer">
          {hasMore && (
            <button
              type="button"
              className="wm-button"
              disabled={listing}
              onClick={() => loadLibrary(offset)}
            >
              Muat berikutnya
            </button>
          )}
          <button
            type="button"
            className="wm-button wm-primary"
            disabled={busy || disabled || !selected.length}
            onClick={() => {
              const files = selected.map((id) => {
                  const item = media.find((value) => value.id === id)!;
                  return {
                    url: item.url,
                    filename: reference(item)?.title || item.name,
                    cover: reference(item)?.cover,
                    type: item.type,
                  };
                });
              if (onBatchUploaded) onBatchUploaded(files, files.length > 1);
              else onUploaded(files);
              dialog.current?.close();
            }}
          >
            {selected.length > 1 ? `Gunakan ${selected.length} file` : isVideoPicker ? 'Gunakan video ini' : 'Gunakan file'}
          </button>
        </div>
      </dialog>
    </div>
  );
}
