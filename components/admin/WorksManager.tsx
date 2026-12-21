'use client';
import { workReadiness } from '@/lib/work-readiness';
import {useRouter} from 'next/navigation';
import { incompletePublishedIds } from '@/lib/admin-overview';
import { homepageWorks, setHomepageFeatured } from '@/lib/homepage-works';
import { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  Plus,
  Trash2,
  ExternalLink,
  Eye,
  Undo2,
  Settings2,
  FileText,
  MoreHorizontal,
  X,
  ChevronDown,
  Search,
  ListOrdered,
  Check,
  Star,
} from 'lucide-react';
import {
  workKinds,
  workLabels,
  setCaseStudyEnabled,
  setWorkKind,
  WorksDraftSchema,
  WorksSchema,
  type WorkItem,
  type WorkKind,
} from '@/lib/works';
import { SortableList } from './SortableList';
import { type UploadedMedia } from './FileDrop';
import { useConfirm } from './ConfirmDialog';
import { usePublishReview } from './PublishReview';
import { collectionPublication } from '@/lib/work-publication';
import { summarizeWorks } from '@/lib/publish-summary';
import './works-manager.css';
import { PublicationBar } from './PublicationBar';
import { draftSaveMessage, sameDraftContent } from '@/lib/draft-backup';
import { useManualSave } from './useManualSave';
import { workThumbnail } from '@/lib/work-images';
import { AdminSkeleton } from './AdminSkeleton';
import {useAdminToast, useToastMessage} from './AdminToasts';
import {trashExpired, trashTimeLeft, type TrashedWork} from '@/lib/work-trash';
import {WorkEditor} from './WorkEditor';
import {workEditorErrors, focusWorkError, openStudyPreview, type WorkEditorErrors} from '@/lib/work-editor';
function mediaTitle(file: UploadedMedia) {
  return file.filename.replace(/\.(mp4|webm|jpe?g|png|webp|gif)$/i, '').replace(/[_-]+/g, ' ').trim().slice(0, 140) || 'Tanpa judul';
}
type InitialWorks = {items: WorkItem[]; published: WorkItem[]; revision: number; trash?: TrashedWork[]};
export function WorksManager({initial, selection}: {initial?: InitialWorks; selection?: {kind?: string; work?: string; status?: string; add?: string}} = {}) {
  const router=useRouter();
  const notify = useAdminToast();
  const workspace = useRef<HTMLDivElement>(null), previewDialog = useRef<HTMLDialogElement>(null);
  const backButton = useRef<HTMLButtonElement>(null);
  const addButton = useRef<HTMLButtonElement>(null);
  const returnPoint = useRef<{ id?: string; trigger?: HTMLElement; page: number; panel: number } | null>(null);
  const freshItems = useRef(new Map<string, WorkItem>());
  const [showFeatured, setShowFeatured] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<WorkEditorErrors>({});
  const [trash, setTrash] = useState<TrashedWork[]>(initial?.trash || []);
  const [showTrash, setShowTrash] = useState(false);
  const [trashBusyId, setTrashBusyId] = useState<string | null>(null);
  const [, tickTrashClock] = useState(0);
  useEffect(() => {const timer = setInterval(() => tickTrashClock(value => value + 1), 60000); return () => clearInterval(timer);}, []);
  const {ask,confirmation}=useConfirm();
  const {review,publicationReview}=usePublishReview();
  const [items, setItems] = useState<WorkItem[]>(initial?.items || []),
    [saved, setSaved] = useState<WorkItem[]>(initial?.items || []),
    [published, setPublished] = useState<WorkItem[]>(initial?.published || []),
    [revision, setRevision] = useState<number | null>(initial?.revision ?? null);
  const revisionRef = useRef<number | null>(initial?.revision ?? null);
  const mutationLock = useRef(false);
  const pendingMutation = useRef<Promise<void> | null>(null);
  const finishMutation = useRef<(() => void) | null>(null);
  const uploadBusy = useRef(false);
  const savedRef = useRef(saved);
  function mediaBusy(value: boolean) { uploadBusy.current = value; setBusy(value); }
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'incomplete' | 'live' | 'hidden'>(
    selection?.status === 'incomplete' || selection?.status === 'live' || selection?.status === 'hidden' ? selection.status : 'all',
  );
  const incompleteOnly = statusFilter === 'incomplete';
  const incompleteIds = incompletePublishedIds(published);
  const incompleteItems = items.filter(item => incompleteIds.has(item.id));
  const [batch, setBatch] = useState<{ files: (UploadedMedia & { id: string })[]; grouped: boolean } | null>(null);
  const [reorderMode,setReorderMode]=useState(false);
  const initialWork = initial?.items.find(item => item.id === selection?.work) || (selection?.status === 'incomplete' && !selection?.kind ? incompleteItems[0] : undefined);
  const [kind, setKind] = useState<WorkKind>(initialWork?.kind || (workKinds.includes(selection?.kind as WorkKind) ? selection?.kind as WorkKind : 'webapp')),
    [editing, setEditing] = useState<string | null>(selection?.work ? initialWork?.id || null : null),
    [busy, setBusy] = useState(false),
    [error, setError] = useState(''),
    [notice, setNotice] = useState('');
  const [operation, setOperation] = useState<'save' | 'publish' | null>(null);
  useToastMessage(notice);
  const [conflict, setConflict] = useState(false);
  const [comparing, setComparing] = useState(false);
  const [failedAction, setFailedAction] = useState<'save' | 'publish' | null>(null);
  const dirty = !sameDraftContent(JSON.stringify(items), JSON.stringify(saved)),
    unpublished = !sameDraftContent(JSON.stringify(items), JSON.stringify(published));
  const itemsRef = useRef(items);
  itemsRef.current = items;
  const meaningfulChanges = items.filter(value => !sameDraftContent(JSON.stringify(value), JSON.stringify(freshItems.current.get(value.id) || null)));
  const autosave = useManualSave({ value: JSON.stringify(meaningfulChanges), baseline: JSON.stringify(saved), revision,
    error, busy, saving: operation === 'save', save: () => save('save') });
  function adopt(data: any, snapshot?: string, workId?: string, retainLocal = false) {
    const submitted: WorkItem[] = snapshot ? JSON.parse(snapshot) : [];
    setItems(current => {
      if (retainLocal) return current;
      if (!workId) return snapshot && JSON.stringify(current) !== snapshot ? current : data.items;
      const sent = submitted.find(item => item.id === workId);
      const canonical = data.items.find((item: WorkItem) => item.id === workId);
      return current.map(item => item.id === workId && sameDraftContent(JSON.stringify(item), JSON.stringify(sent)) ? canonical || item : item);
    });
    setSaved(data.items);
    savedRef.current = data.items;
    setPublished(data.published || []);
    setTrash(data.trash || []);
    setRevision(data.revision);
    revisionRef.current = data.revision;
  }
  async function load() {
    setBusy(true);
    setError('');
    setConflict(false);
    try {
      const r = await fetch('/api/admin/works', { cache: 'no-store', signal: AbortSignal.timeout(15000) });
      const data = await r.json();
      if (!r.ok) throw Error(data.error);
      adopt(data);
      const selected = new URLSearchParams(window.location.search).get('work');
      const work = data.items.find((item: WorkItem) => item.id === selected);
      if (work) { setKind(work.kind); setEditing(work.id); }
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Portofolio belum bisa dimuat.');
    } finally {
      setBusy(false);
    }
  }
  const initialAdd = useRef(false);
  useEffect(() => {
    if (selection?.add === '1' && revision !== null && !initialAdd.current) {
      initialAdd.current = true;
      add();
    }
  // The add query opens the editor once for this visit.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [revision, selection?.add]);
  const loadRef = useRef(load);
  loadRef.current = load;
  useEffect(() => {
    if (initial) return;
    const selectedKind=new URLSearchParams(window.location.search).get('kind');
    if(workKinds.includes(selectedKind as WorkKind))setKind(selectedKind as WorkKind);
    loadRef.current();
  }, [initial]);
  useEffect(() => {
    const panel = document.querySelector('.admin-main');
    const previous = returnPoint.current;
    if (editing) {
      window.scrollTo(0, 0);
      panel?.scrollTo(0, 0);
    }
    const frame = requestAnimationFrame(() => {
      if (editing) backButton.current?.focus({preventScroll:true});
      else if (previous) {
        panel?.scrollTo(0, previous.panel);
        window.scrollTo(0, previous.page);
        const row = previous.id ? document.getElementById('work-row-' + previous.id) : null;
        const target = row || (previous.trigger?.isConnected ? previous.trigger : addButton.current);
        target?.focus({preventScroll:true});
        returnPoint.current = null;
      }
    });
    return () => cancelAnimationFrame(frame);
  }, [editing]);
  useEffect(() => {
    if (revision === null) return;
    const url = new URL(window.location.href);
    url.searchParams.set('kind', kind);
    url.searchParams.delete('add');
    if (editing) url.searchParams.set('work', editing);
    else url.searchParams.delete('work');
    if (statusFilter !== 'all') url.searchParams.set('status', statusFilter);
    else url.searchParams.delete('status');
    window.history.replaceState(null, '', url);
  }, [kind, editing, revision, statusFilter]);
  useEffect(() => {
    const close = (event: PointerEvent | KeyboardEvent) => {
      if (event instanceof KeyboardEvent && event.key !== 'Escape') return;
      document.querySelectorAll<HTMLDetailsElement>('.wm-action-menu[open]').forEach(menu => {
        if (event instanceof KeyboardEvent || !menu.contains(event.target as Node)) {
          menu.open = false;
          if (event instanceof KeyboardEvent) menu.querySelector<HTMLElement>('summary')?.focus();
        }
      });
    };
    document.addEventListener('pointerdown', close);
    document.addEventListener('keydown', close);
    return () => { document.removeEventListener('pointerdown', close); document.removeEventListener('keydown', close); };
  }, []);
  async function send(
    action: 'save' | 'publish',
    content = items,
    workId?: string,
    append = false,
  ) {
    const r = await fetch('/api/admin/works', {
      method: 'PUT',
      signal: AbortSignal.timeout(15000),
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action,
        workId,
        append,
        revision: revisionRef.current,
        items: content,
      }),
    });
    const data = await r.json();
    if (r.status === 409) setConflict(true);
    if (!r.ok) throw Error(data.error);
    setConflict(false);
    revisionRef.current = data.revision;
    return data;
  }
  async function save(action: 'save' | 'publish', automatic = false, hide = false, additions?: WorkItem[]) {
    if (mutationLock.current || uploadBusy.current || revisionRef.current === null) return false;
    const snapshot = itemsRef.current;
    const workId = additions ? undefined : editing || undefined;
    const current = snapshot.find(value => value.id === workId);
    const selected = current && action === 'publish' ? {...current, published: !hide}
      : current && !published.some(value => value.id === current.id) ? {...current, published:false}
      : current;
    const submitted = additions || (selected ? [selected] : snapshot);
    if (action === 'publish' && selected) {
      const errors = workEditorErrors(selected);
      setFieldErrors(errors);
      if (Object.keys(errors).length) {
        setError('Lengkapi kolom yang ditandai.');
        requestAnimationFrame(() => focusWorkError(errors, workspace.current));
        return false;
      }
    }
    const validation = action === 'publish'
      ? WorksSchema.safeParse({ items: workId ? submitted : collectionPublication(submitted, published) })
      : WorksDraftSchema.safeParse({ items: submitted });
    if (!validation.success) {
      setError(validation.error.issues[0].message);
      if (selected) setFieldErrors(workEditorErrors({...selected, published: false}));
      return false;
    }
    mutationLock.current = true;
    pendingMutation.current = new Promise(resolve => { finishMutation.current = resolve; });
    setOperation(action); setBusy(true); setError('');
    if (!automatic) setNotice('');
    try {
      if (action === 'publish' && !workId && !await review(summarizeWorks(collectionPublication(snapshot, published), published))) return false;
      setFailedAction(null);
      const response = await send(action, submitted, workId, !!additions);
      adopt(response, JSON.stringify(snapshot), workId, !!additions);
      if (additions) {
        const ids = new Set(additions.map(value => value.id));
        setItems(local => [...local.filter(value => value.id !== editing && !ids.has(value.id)), ...response.items.filter((value: WorkItem) => ids.has(value.id))]);
        setBatch(null);
        if (editing) freshItems.current.delete(editing);
        setEditing(null);
        setQuery('');
        setStatusFilter('all');
        setNotice(`${additions.length} draf tersimpan.`);
      } else if (!automatic) setNotice(action === 'publish' ? selected ? hide ? `${selected.title} disembunyikan dari website.` : `${selected.title} sudah tayang.` : 'Semua perubahan sudah diterbitkan.' : 'Draf tersimpan.');
      else notify('Draft tersimpan.', {id:'autosave', duration:2500});
      return true;
    } catch (e) {
      setFailedAction(hide ? null : action);
      setError(draftSaveMessage(e));
      return false;
    }
    finally { mutationLock.current = false; setOperation(null); setBusy(false); finishMutation.current?.(); pendingMutation.current = null; }
  }
  async function changeTrash(action: 'move' | 'restore', id: string) {
    if (uploadBusy.current) return;
    if (pendingMutation.current) await pendingMutation.current;
    if (mutationLock.current || revisionRef.current === null) return;
    mutationLock.current = true; setBusy(true); setTrashBusyId(id);
    pendingMutation.current = new Promise(resolve => {finishMutation.current = resolve;});
    const snapshot = itemsRef.current;
    try {
      const response = await fetch('/api/admin/works/trash', {method:'POST', signal:AbortSignal.timeout(15000),
        headers:{'Content-Type':'application/json'}, body:JSON.stringify({action,id,revision:revisionRef.current,
          ...(action === 'move' ? {item:snapshot.find(work => work.id === id)} : {})})});
      const data = await response.json();
      if (!response.ok) throw Error(data.error || 'Perubahan belum tersimpan.');
      setItems(current => {
        const next = current.filter(work => work.id !== id);
        if (action === 'restore') {
          const restored = data.items.find((work: WorkItem) => work.id === id);
          if (restored) next.splice(Math.min(data.items.findIndex((work: WorkItem) => work.id === id), next.length), 0, restored);
        }
        return next;
      });
      setSaved(data.items); savedRef.current = data.items; setPublished(data.published);
      setTrash(data.trash); setRevision(data.revision); revisionRef.current = data.revision;
      if (editing === id) setEditing(null);
      setError(''); setNotice('');
    } catch (error) {notify(error instanceof Error ? error.message : 'Coba lagi.', {tone:'error'});}
    finally {mutationLock.current = false; setBusy(false); setTrashBusyId(null); finishMutation.current?.(); pendingMutation.current = null;}
  }
  async function compareServerVersion() {
    setComparing(true);
    try {
      const response = await fetch('/api/admin/works', {cache:'no-store', signal:AbortSignal.timeout(15000)});
      if (!response.ok) throw Error('Versi server belum bisa dibuka.');
      const remote: InitialWorks = await response.json();
      const local = itemsRef.current.filter(value => value.title.trim());
      const summary = summarizeWorks(remote.items, local);
      await review({
        ...summary,
        scope: 'Versi server dibandingkan edit Anda',
      }, {readOnly:true});
    } catch (error) {
      setError(draftSaveMessage(error));
    } finally {
      setComparing(false);
    }
  }
  function order(next: WorkItem[]) {
    if (busy || mutationLock.current || query) return;
    const positions = items
      .map((item, i) => (item.kind === kind ? i : -1))
      .filter((i) => i >= 0);
    const ordered = [...items];
    positions.forEach((position, i) => (ordered[position] = next[i]));
    setItems(ordered);
    setError('');
    setNotice('');
  }
  function update(id: string, patch: Partial<WorkItem>) {
    setFieldErrors(current => Object.keys(current).length ? workEditorErrors({...itemsRef.current.find(work => work.id === id)!,...patch}) : {}); setError('');
    setItems((current) =>
      current.map((item) => (item.id === id ? { ...item, ...patch } : item)),
    );
    setNotice('');
  }
  function enterEditor(id: string, trigger?: HTMLElement) {
    returnPoint.current = { id, trigger, page: window.scrollY, panel: document.querySelector('.admin-main')?.scrollTop || 0 };
    setFailedAction(null);
    setFieldErrors({});
    setError('');
    setEditing(id);
  }
  function add(trigger?: HTMLElement) {
    const base: WorkItem = {
      id: crypto.randomUUID(),
      kind,
      title: '',
      description: '',
      image: '',
      imageAlt: '',
      url: '',
      published: true,
      demo: false,
      artwork: 'sample',
      ...(kind === 'video' ? {videoSource:'file' as const} : {}),
    };
    const item = kind === 'webapp' ? setCaseStudyEnabled(base,true) : base;
    freshItems.current.set(item.id, item);
    setItems((current) => [...current, item]);
    enterEditor(item.id, trigger);
  }
  function stageMedia(files: UploadedMedia[], isBatch: boolean) {
    if (!item) return;
    if (!batch && !isBatch && files.length === 1) {
      const [file] = files;
      update(item.id, {title: item.title || mediaTitle(file), ...(item.kind === 'video'
        ? {videoSource:'file', videoFile:file.url, image:item.image || file.cover || ''}
        : {image:file.url})});
      return;
    }
    setBatch(previous => ({
      grouped: previous?.grouped ?? kind === 'design',
      files: [...previous?.files || [], ...files.filter(file => !previous?.files.some(entry => entry.url === file.url)).map(file => ({...file, id:crypto.randomUUID()}))],
    }));
  }
  function saveBatch() {
    if (!batch?.files.length || !item) return;
    if (item.kind === 'design' && batch.grouped) {
      const [cover, ...gallery] = batch.files;
      void save('save', false, false, [{
        ...item, id:cover.id, title:item.title || mediaTitle(cover), image:cover.url, published:false,
        designImages:gallery.map(file => ({url:file.url, alt:mediaTitle(file)})),
      }]);
      return;
    }
    void save('save', false, false, batch.files.map(file => ({
      ...item, id:file.id, title:mediaTitle(file), published:false,
      ...(item.kind === 'video' ? {videoSource:'file', videoFile:file.url, image:file.cover || ''} : {image:file.url}),
    })));
  }
  const addLabel = kind === 'video' ? 'Tambah video' : kind === 'design' ? 'Tambah desain' : 'Tambah aplikasi';
  function closeMenu(target: HTMLElement) {
    const menu = target.closest('details');
    if (menu) { menu.open = false; menu.querySelector<HTMLElement>('summary')?.focus(); }
  }
  const featuredIds = new Set(homepageWorks(items).map(value => value.id));
  const matchesStatus = (value: WorkItem) =>
    statusFilter === 'incomplete' ? incompleteIds.has(value.id)
      : statusFilter === 'live' ? published.some(live => live.id === value.id && live.published && !workReadiness(live))
      : statusFilter === 'hidden' ? published.some(live => live.id === value.id && !live.published)
      : true;
  const filteredByStatus = items.filter(matchesStatus);
  const item = items.find((value) => value.id === editing),
    visible = items.filter((value) => value.kind === kind && matchesStatus(value) && value.title.toLocaleLowerCase().includes(query.toLocaleLowerCase()));
  const pendingSummary = !item && (dirty || unpublished) ? summarizeWorks(collectionPublication(items, published), published) : null;
  const draftOnlyCount = items.filter(value => !value.published && !published.some(live => live.id === value.id)).length;
  const pendingByKind = workKinds.map(value => ({kind:value, count:pendingSummary?.entries.filter(entry => entry.kind === value).length || 0})).filter(value => value.count);
  const publishedById = new Map(published.map(value => [value.id, value]));
  const publicItem = published.find(value => value.id === editing && value.published);
  async function openVisual() {
    if (!item || uploadBusy.current) return;
    if (pendingMutation.current) await pendingMutation.current;
    if (!sameDraftContent(JSON.stringify(item), JSON.stringify(savedRef.current.find(value => value.id === item.id) || null)) && !(await save('save'))) return;
    router.push(`/admintgadink/dashboard/editor/${item.id}`);
  }
  async function openPreview() {
    if (!item || uploadBusy.current) return;
    if (item.caseStudy) {
      try {await openStudyPreview(item.id, async () => {
        if (pendingMutation.current) await pendingMutation.current;
        if (!sameDraftContent(JSON.stringify(item), JSON.stringify(savedRef.current.find(value => value.id === item.id) || null)) && !await save('save',true)) return null;
        return revisionRef.current;
      });} catch (error) {setError(draftSaveMessage(error));}
      return;
    }
    previewDialog.current?.showModal();
  }
  const publishIssue = item ? Object.values(workEditorErrors({...item, published:true}))[0] : undefined;
  const selectedUnpublished = item ? !publicItem || !sameDraftContent(JSON.stringify(item), JSON.stringify(publicItem)) : unpublished;
  const selectedDirty = item ? !!item.title.trim() && !sameDraftContent(JSON.stringify(item), JSON.stringify(saved.find(value => value.id === item.id) || null)) : dirty;
  const editingLocked = busy && operation !== 'save';
  const freshItem = item && freshItems.current.has(item.id) && !saved.some(value => value.id === item.id);
  async function leaveEditor() {
    if (!item) return;
    const savedItem = savedRef.current.find(value => value.id === item.id);
    const baseline = savedItem || freshItems.current.get(item.id);
    if ((batch?.files.length || !sameDraftContent(JSON.stringify(item), JSON.stringify(baseline || null))) &&
      !await ask('Perubahan yang belum disimpan akan hilang.', 'Buang perubahan', false, 'Buang perubahan?')) return;
    setBatch(null);
    setFailedAction(null);
    setError('');
    setItems(current => current.flatMap(value => value.id === item.id ? savedItem ? [savedItem] : [] : [value]));
    freshItems.current.delete(item.id);
    if (savedItem) setKind(savedItem.kind);
    setEditing(null);
  }
  return (
    <div ref={workspace} className={`works-manager cms-manager wm-workspace ${item ? 'wm-editor-screen' : ''}`}>
      {confirmation}
      {publicationReview}
      <div className="wm-heading">
        <div>
          {editing && (
            <button
              ref={backButton}
              type="button"
              className="wm-button"
              disabled={busy}
              onClick={leaveEditor}
            >
              <ArrowLeft size={18} />
              Semua portofolio
            </button>
          )}
          <h1>{item ? batch ? `Tambah ${batch.files.length} ${item.kind === 'video' ? 'video' : 'gambar'}` : freshItem ? addLabel : item.title : 'Portofolio'}</h1>
        </div>
        {item ? <div className="wm-editor-heading-actions">
          {!batch && item.title.trim() && (item.image || item.url || item.videoFile) && <button type="button" className="wm-button" disabled={busy} onClick={openPreview}><Eye size={18}/>{item.caseStudy && selectedDirty ? 'Simpan draf & lihat' : 'Pratinjau'}</button>}
          {publicItem && !batch && <details className="wm-action-menu wm-row-menu">
            <summary className="wm-button" aria-label="Tindakan publikasi"><MoreHorizontal size={20}/></summary>
            <div className="wm-menu-panel">
              <a href={publicItem.caseStudy ? `/work/${publicItem.caseStudy.slug}` : `/${kind}`} target="_blank" rel="noopener noreferrer">Lihat di website <ExternalLink size={16}/></a>
              <button type="button" disabled={busy || !autosave.online} onClick={async event => {
                closeMenu(event.currentTarget);
                if (await ask(`“${publicItem.title}” akan turun dari website.`, 'Sembunyikan dari website')) await save('publish', false, true);
              }}>Sembunyikan dari website</button>
            </div>
          </details>}
        </div> : revision !== null && !showTrash ? <button ref={addButton} type="button" className="wm-button wm-primary" aria-label={addLabel} disabled={busy} onClick={event => add(event.currentTarget)}><Plus size={18} aria-hidden="true"/>{addLabel}</button> : null}
      </div>
      {error && (
        <div className="wm-message wm-error" role="alert">
          {error}
          {conflict && <button className="wm-button" type="button" disabled={busy || comparing} onClick={compareServerVersion}>{comparing ? 'Memuat versi server…' : 'Bandingkan dengan server'}</button>}
          <button
            className="wm-button"
            type="button"
            disabled={busy}
            onClick={async () => {
              if (!dirty || await ask('Muat ulang dan lepaskan perubahan lokal?', 'Muat ulang'))
                load();
            }}
          >
            Muat ulang
          </button>
        </div>
      )}
      {revision === null && !error && <AdminSkeleton variant="list" />}
      {revision !== null && !item && (
        <>
          <div className="wm-tabs" role="group" aria-label="Tampilan portofolio">
            {workKinds.map((value) => (
              <button
                key={value}
                type="button"
                className="wm-button"
                aria-pressed={!showTrash && kind === value}
                aria-label={`${workLabels[value]} ${filteredByStatus.filter(work => work.kind === value).length}`}
                disabled={busy}
                onClick={() => { setShowTrash(false); setKind(value); setQuery(''); setShowFeatured(false); setReorderMode(false); }}
              >
                <span className="wm-tab-label">{workLabels[value]}</span>
                <span className="wm-tab-short" aria-hidden="true">{{webapp:'Web / Apps',design:'Desain',video:'Video'}[value]}</span>
                <span className="wm-tab-count">
                  {filteredByStatus.filter(item => item.kind === value).length}
                </span>
              </button>
            ))}
            <button type="button" className="wm-button wm-trash-tab" aria-pressed={showTrash} disabled={busy}
              onClick={() => { setShowTrash(true); setShowFeatured(false); setReorderMode(false); }}>
              <Trash2 size={18} aria-hidden="true"/>Sampah <span>{trash.length}</span>
            </button>
          </div>
          {showTrash ? <section className="wm-trash-list" aria-label="Sampah portofolio">
            <div className="wm-heading"><h2>Sampah</h2><button type="button" className="wm-button" onClick={() => setShowTrash(false)}>Kembali ke koleksi</button></div>
            {trash.length ? trash.map(entry => {
              const work = entry.draft || entry.published!;
              return <div className="cms-work-row" key={entry.id}>
                <span className="wm-thumb">{work.image ? <img {...workThumbnail(work.image)} sizes="100px" width={100} height={75} alt="" loading="lazy"/> : <Trash2 size={22}/>}</span>
                <div className="wm-summary"><strong>{work.title}</strong><span>{trashTimeLeft(entry)}</span><span>Kembali sebagai {entry.published?.published ? 'tayang' : entry.published ? 'disembunyikan' : 'draft'}</span></div>
                <button type="button" className="wm-button" aria-busy={trashBusyId === entry.id} disabled={busy || trashExpired(entry)} onClick={() => changeTrash('restore', entry.id)}>{trashBusyId === entry.id ? <span className="admin-spinner" aria-hidden="true"/> : <Undo2 size={18}/>}{entry.published?.published ? 'Pulihkan & tayangkan' : 'Pulihkan'}</button>
              </div>;
            }) : <div className="wm-empty"><Trash2 size={28} aria-hidden="true"/><p>Sampah kosong</p></div>}
          </section> : <>

          {statusFilter !== 'all' && <div className="wm-filter-status"><span>{{incomplete:'Belum lengkap',live:'Tayang di website',hidden:'Disembunyikan'}[statusFilter]} · {visible.length} portofolio</span><button type="button" className="wm-button" onClick={() => {setStatusFilter('all');setReorderMode(false);}}>Lihat semua</button></div>}
          <div className="wm-toolbar">
            <label className="wm-search"><span className="wm-sr-only">Cari portofolio</span><Search size={18} aria-hidden="true"/><input type="search" value={query} onChange={event=>setQuery(event.target.value)} placeholder="Cari judul…" /></label>
            {reorderMode ? <button type="button" className="wm-button" disabled={busy} onClick={() => setReorderMode(false)}><Check size={16}/>Selesai urut</button> : <details className="wm-action-menu wm-collection-menu">
              <summary className="wm-button"><Settings2 size={16} aria-hidden="true"/>Atur koleksi<ChevronDown size={14} aria-hidden="true"/></summary>
              <div className="wm-menu-panel">
                {kind === 'webapp' && <button type="button" disabled={busy} onClick={event => {closeMenu(event.currentTarget); setShowFeatured(value => !value);}}><Star size={16}/>Pilihan homepage ({featuredIds.size}/3)</button>}
                <button type="button" disabled={busy} onClick={event => {
                  closeMenu(event.currentTarget); setQuery(''); setStatusFilter('all'); setShowFeatured(false); setReorderMode(true);
                }}><ListOrdered size={16}/>{query || statusFilter !== 'all' ? 'Hapus filter & urutkan' : 'Atur urutan'}</button>
                <a className="wm-public-link" href={`/${kind}`} target="_blank" rel="noopener noreferrer">Lihat website <ExternalLink size={16}/></a>
              </div>
            </details>}
          </div>
          {showFeatured && kind === 'webapp' && <section className="wm-import-panel" aria-label="Pilihan homepage">
            <div className="cms-panel-heading"><h2>Pilihan homepage</h2><button type="button" className="wm-button" onClick={() => setShowFeatured(false)}>Tutup</button></div>
            <p className="wm-editor-note">Pilih hingga 3 proyek. Urutannya mengikuti koleksi.</p>
            <div className="wm-featured-options">
              {items.filter(work => work.kind === 'webapp' && work.published && !workReadiness(work)).map(work => {
                const selected = homepageWorks(items).some(value => value.id === work.id);
                return <label className="wm-check" key={work.id}>
                  <input type="checkbox" checked={selected} disabled={busy || (!selected && homepageWorks(items).length >= 3)}
                    onChange={event => setItems(current => setHomepageFeatured(current, work.id, event.target.checked))}/>
                  <span>{work.title}</span>
                </label>;
              })}
            </div>

          </section>}
          <SortableList items={visible} reorderable={reorderMode} disabled={busy || !!query || incompleteOnly} onChange={order}>
            {(work, index, handle) => (
              <div className="cms-work-row">
                {handle}
                <button
                  type="button"
                  className="cms-work-open"
                  disabled={busy||reorderMode}
                  id={`work-row-${work.id}`}
                  onClick={event => enterEditor(work.id, event.currentTarget)}
                >
                  <span className="wm-thumb">
                    {work.image ? (
                      <img {...workThumbnail(work.image)} sizes="100px" width={100} height={75} loading="lazy" decoding="async" alt="" />
                    ) : (
                      <span>{workLabels[work.kind]}</span>
                    )}
                  </span>
                  <span className="wm-summary">
                    <strong>{work.title}</strong>
                    <span className="wm-row-badges">
                      {publishedById.get(work.id)?.published && !workReadiness(publishedById.get(work.id)!) ? <span className="wm-pill wm-pill-live">Tayang</span>
                        : publishedById.has(work.id) ? <span className="wm-pill">{publishedById.get(work.id)?.published ? 'Belum lengkap' : 'Disembunyikan'}</span>
                        : <span className="wm-pill wm-pill-draft">Draf baru</span>}
                      {publishedById.has(work.id) && !sameDraftContent(JSON.stringify(work), JSON.stringify(publishedById.get(work.id))) && <span className="wm-pill wm-pill-draft">Ada revisi</span>}
                      {featuredIds.has(work.id) && <span className="wm-pill wm-pill-featured"><Star size={12} aria-hidden="true"/>Homepage</span>}
                      {work.caseStudy && <span className="wm-pill">Studi kasus</span>}
                    </span>
                  </span>
                  <span className="wm-edit" aria-hidden="true"><FileText size={18}/></span>
                </button>
                <details className="wm-action-menu wm-row-menu" hidden={reorderMode}>
                <summary className="wm-button" aria-label={`Tindakan ${work.title}`}><MoreHorizontal size={20} aria-hidden="true"/></summary>
                <div className="wm-menu-panel">
                <button type="button" disabled={busy} onClick={event => {closeMenu(event.currentTarget);enterEditor(work.id);}}>Edit portofolio</button>
                <button
                  type="button"
                  className="wm-menu-delete"
                  disabled={busy}
                  aria-label={`Hapus ${work.title}`}
                  onClick={async (event) => {
                    closeMenu(event.currentTarget);
                    const live = published.some(item => item.id === work.id && item.published && !workReadiness(item));
                    const message = live ? `“${work.title}” langsung turun dari website. Bisa dipulihkan dalam 72 jam.` : `“${work.title}” bisa dipulihkan dalam 72 jam.`;
                    if (!await ask(message, 'Pindahkan ke Sampah', true)) return;
                    await changeTrash('move', work.id);
                  }}
                >
                  <Trash2 size={18} />
                  Pindahkan ke Sampah
                </button>
                </div></details>
              </div>
            )}
          </SortableList>
          {!visible.length && <p className="wm-empty">{query?'Tidak ada judul yang cocok.':incompleteOnly?'Tidak ada portofolio yang belum lengkap di kategori ini.':'Belum ada portofolio.'}</p>}
          {(dirty || unpublished) && <section id="collection-changes" className="wm-collection-review" aria-label="Perubahan koleksi">
            <span>{dirty ? 'Perubahan belum disimpan' : pendingByKind.length
              ? pendingByKind.map(entry => `${entry.count} revisi di ${workLabels[entry.kind]}`).join(' · ')
              : draftOnlyCount ? `${draftOnlyCount} draf privat` : 'Draf koleksi'}</span>
            <div>
              {dirty && <button type="button" className="wm-button" disabled={busy || !autosave.online} onClick={() => void save('save')}>{failedAction === 'save' ? 'Coba simpan draf' : 'Simpan draf'}</button>}
              {!dirty && !!pendingSummary?.entries.length && <button type="button" className="wm-button" disabled={busy || !autosave.online} onClick={() => void save('publish')}>Tinjau semua perubahan</button>}
            </div>
          </section>}
          </>}
        </>
      )}
      {item && <WorkEditor key={item.id} item={item} items={items} disabled={editingLocked} errors={fieldErrors}
        onChange={patch => update(item.id,patch)} onBusyChange={mediaBusy} onOpenVisual={openVisual}
        onNewMedia={freshItem && item.kind !== 'webapp' ? stageMedia : undefined} batchActive={!!batch}
        onKindChange={async value => {
          if (value === item.kind) return;
          if (!await ask('Ganti jenis portofolio? Cerita studi kasus tetap tersimpan jika jenisnya berubah.', 'Ganti jenis')) return;
          update(item.id,setWorkKind(item,value)); setKind(value);
        }}/>}
      {item && batch && <section className="wm-batch" aria-label="Draf dari file">
        <h2>{batch.files.length} file siap disimpan</h2>
        {item.kind === 'design' && batch.files.length > 1 && <fieldset className="video-source-choice" disabled={busy}>
          <legend>Cara menyimpan gambar</legend>
          <label><input type="radio" name="image-mode" checked={batch.grouped} onChange={() => setBatch({...batch,grouped:true})}/>Satu galeri</label>
          <label><input type="radio" name="image-mode" checked={!batch.grouped} onChange={() => setBatch({...batch,grouped:false})}/>Proyek terpisah</label>
        </fieldset>}
        <ol>
          {batch.files.map((file, index) => <li key={file.id}>
            {(file.cover || item.kind === 'design') && <img {...workThumbnail(file.cover || file.url)} alt="" width={64} height={48}/>}
            <span><strong>{mediaTitle(file)}</strong><small>{item.kind === 'video' ? file.cover ? 'Sampul siap' : 'Belum ada sampul' : batch.grouped && index === 0 ? 'Sampul galeri' : ''}</small></span>
            {item.kind === 'design' && batch.grouped && index > 1 && <button type="button" className="wm-button" disabled={busy} aria-label={`Naikkan ${mediaTitle(file)}`} onClick={() => {
              const files = [...batch.files];
              [files[index - 1], files[index]] = [files[index], files[index - 1]];
              setBatch({...batch, files});
            }}>Naikkan</button>}
            {item.kind === 'design' && batch.grouped && index > 0 && <button type="button" className="wm-button" disabled={busy} onClick={() => setBatch({...batch,files:[file,...batch.files.filter(entry => entry.id !== file.id)]})}>Jadikan sampul</button>}
            <button type="button" className="wm-button" aria-label={`Keluarkan ${mediaTitle(file)}`} disabled={busy} onClick={() => setBatch({...batch,files:batch.files.filter(entry => entry.id !== file.id)})}>Keluarkan</button>
          </li>)}
        </ol>
        <div className="wm-batch-actions">
          <button type="button" className="wm-button" disabled={busy} onClick={async () => {
            if (!batch.files.length || await ask('File dalam antrean akan dilepas dari proyek ini.', 'Kosongkan antrean')) setBatch(null);
          }}>Kembali ke satu proyek</button>
          <button type="button" className="wm-button wm-primary" disabled={busy || !autosave.online || !batch.files.length || (batch.grouped && batch.files.length > 21)} onClick={saveBatch}>
            {failedAction === 'save' ? 'Coba simpan draf' : batch.grouped ? 'Simpan draf galeri' : `Simpan ${batch.files.length} draf`}
          </button>
        </div>
        {batch.grouped && batch.files.length > 21 && <p role="alert">Satu galeri memuat hingga 21 gambar termasuk sampul.</p>}
      </section>}
      {item && !batch && <PublicationBar dirty={selectedDirty} unpublished={selectedUnpublished} busy={busy}
        publishing={operation === 'publish'} savingDraft={operation === 'save'} failedAction={failedAction} isDraftSaved={saved.some(value => value.id === item.id)} canPublish={!publishIssue} statusHint={publishIssue} onFix={publishIssue ? () => {
          const errors = workEditorErrors({...item,published:true});
          setFieldErrors(errors);
          requestAnimationFrame(() => focusWorkError(errors, workspace.current));
        } : undefined}
        onSaveDraft={() => void save('save')}
        publishLabel={publicItem ? 'Terbitkan revisi' : item.kind === 'video' ? 'Terbitkan video' : item.kind === 'design' ? 'Terbitkan desain' : 'Terbitkan proyek'}
        offline={!autosave.online} failed={autosave.failed} onPublish={() => void save('publish')}/>}
      {item && <dialog ref={previewDialog} className="wm-editor-preview-dialog" aria-labelledby="work-preview-title" onClick={event => {if(event.target===previewDialog.current)previewDialog.current.close();}}>
        <div className="cms-panel-heading"><h2 id="work-preview-title">{item.caseStudy ? 'Preview studi kasus' : 'Preview kartu'}</h2><button type="button" className="wm-button" aria-label="Tutup preview" onClick={() => previewDialog.current?.close()}><X size={18}/></button></div>
        {item.image && <img {...workThumbnail(item.image)} sizes="500px" alt={item.imageAlt || item.title}/>}
        <h3>{item.title}</h3>{item.description && <p>{item.description}</p>}
      </dialog>}
    </div>
  );
}
