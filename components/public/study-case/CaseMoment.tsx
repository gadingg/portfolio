'use client';
import Image from 'next/image';
import { Minus, Pause, Play, Plus, RotateCcw, Shuffle } from 'lucide-react';
import { useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import { clock, participants, shuffled, teams, type CaseMoment as Moment, type MomentKind } from '@/lib/case-moment';

const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp = (value: number, limit: number) => Math.min(limit, Math.max(-limit, value));

/** The photo moves while the frame stays put, as in the editor guests used. */
function FrameDemo() {
  const start = { x: 0, y: 0, zoom: 1.2 };
  const [photo, setPhoto] = useState(start);
  const drag = useRef<{ x: number; y: number } | null>(null);
  const move = (dx: number, dy: number, zoom = photo.zoom) => setPhoto(now => {
    const limit = (zoom - 1) * 50;
    return { zoom, x: clamp(now.x + dx, limit), y: clamp(now.y + dy, limit) };
  });
  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (!drag.current) return;
    const { width, height } = event.currentTarget.getBoundingClientRect();
    move((event.clientX - drag.current.x) / width * 100, (event.clientY - drag.current.y) / height * 100);
    drag.current = { x: event.clientX, y: event.clientY };
  };
  const onKeyDown = (event: KeyboardEvent) => {
    const step = { ArrowLeft: [-2, 0], ArrowRight: [2, 0], ArrowUp: [0, -2], ArrowDown: [0, 2] }[event.key];
    if (!step) return;
    event.preventDefault();
    move(step[0], step[1]);
  };
  const release = () => { drag.current = null; };
  return <div className="moment-frame">
    <div className="moment-frame-stage" role="group" aria-label="Foto di balik bingkai. Geser foto, atau pakai tombol panah." tabIndex={0} onKeyDown={onKeyDown}
      onPointerDown={event => { event.currentTarget.setPointerCapture(event.pointerId); drag.current = { x: event.clientX, y: event.clientY }; }}
      onPointerMove={onPointerMove} onPointerUp={release} onPointerCancel={release}>
      <Image src="/assets/work/twibbon/portrait.webp" alt="Ilustrasi potret peserta" width={574} height={1022} unoptimized draggable={false}
        style={{ transform: `translate(${photo.x}%, ${photo.y}%) scale(${photo.zoom})` }} />
      <Image className="moment-frame-overlay" src="/assets/work/twibbon/frame.webp" alt="Bingkai Still Standing, Still Blessed" width={720} height={1280} unoptimized draggable={false} />
    </div>
    <div className="moment-controls">
      <label>Ukuran foto<input type="range" min="1" max="2" step=".02" value={photo.zoom} onChange={event => move(0, 0, Number(event.target.value))} /></label>
      <label>Posisi naik turun<input type="range" min="-50" max="50" value={photo.zoom > 1 ? Math.round(photo.y / (photo.zoom - 1)) : 0} disabled={photo.zoom === 1}
        onChange={event => setPhoto(now => ({ ...now, y: Number(event.target.value) * (now.zoom - 1) }))} /></label>
      <button type="button" className="button button-outline" onClick={() => setPhoto(start)}><RotateCcw className="icon" aria-hidden="true" />Reset</button>
    </div>
  </div>;
}

const shirts = [
  ['krem', 'Krem', '#eee3cb'], ['putih', 'Putih', '#ffffff'], ['abu-abu', 'Abu-abu', '#a2a2a2'], ['hitam', 'Hitam', '#252525'],
  ['dongker', 'Dongker', '#233b54'], ['hijau', 'Hijau', '#284b36'], ['marun', 'Marun', '#78333e'], ['cokelat', 'Cokelat', '#795b46'],
];

function ShirtDemo() {
  const [color, setColor] = useState('krem');
  return <div className="moment-shirts">
    <div className="moment-shirts-stage">
      {shirts.map(([id, name]) => <Image key={id} src={`/assets/work/mockup-colors/${id}.webp`} width={1440} height={810} unoptimized
        alt={id === color ? `Kaos ${name.toLowerCase()} tampak depan dan belakang` : ''} data-shown={id === color} />)}
    </div>
    <div className="moment-swatches" role="group" aria-label="Warna kaos">
      {shirts.map(([id, name, hex]) => <button type="button" key={id} aria-pressed={id === color} onClick={() => setColor(id)}>
        <span style={{ background: hex }} aria-hidden="true" />{name}
      </button>)}
    </div>
  </div>;
}

function TeamDemo() {
  const [order, setOrder] = useState(participants);
  const [draws, setDraws] = useState(0);
  const root = useRef<HTMLDivElement>(null);
  const before = useRef(new Map<string, DOMRect>());
  const names = () => Array.from(root.current?.querySelectorAll<HTMLElement>('[data-name]') || []);
  const draw = () => {
    before.current = new Map(names().map(node => [node.dataset.name!, node.getBoundingClientRect()]));
    setOrder(now => shuffled(now));
    setDraws(count => count + 1);
  };
  // Each name travels from its old team to the new one, so the draw can be followed by eye.
  useLayoutEffect(() => {
    if (!draws || reducedMotion()) return;
    names().forEach((node, index) => {
      const from = before.current.get(node.dataset.name!), to = node.getBoundingClientRect();
      if (from) node.animate([{ transform: `translate(${from.left - to.left}px, ${from.top - to.top}px)` }, { transform: 'none' }],
        { duration: 520, delay: index * 18, easing: 'cubic-bezier(.16, 1, .3, 1)', fill: 'backwards' });
    });
  }, [draws]);
  return <div className="moment-teams" ref={root}>
    <div className="moment-teams-grid">
      {teams.map((team, index) => <section key={team.name} aria-label={`Tim ${team.name}`}>
        <h3><span style={{ background: team.color }} aria-hidden="true" />Tim {team.name}</h3>
        <ul>{order.filter((_, place) => place % teams.length === index).map(name => <li key={name}><span data-name={name}>{name}</span></li>)}</ul>
      </section>)}
    </div>
    <button type="button" className="button button-primary" onClick={draw}><Shuffle className="icon" aria-hidden="true" />Acak tim</button>
    <p className="sr-only" role="status">{draws ? `Tim sudah diacak ${draws} kali.` : ''}</p>
  </div>;
}

const sides = ['Biru', 'Putih'] as const;
const MATCH_SECONDS = 7 * 60;

function MatchDemo() {
  const [score, setScore] = useState([1, 0]);
  const [left, setLeft] = useState(MATCH_SECONDS);
  const [running, setRunning] = useState(false);
  const [touched, setTouched] = useState(false);
  useEffect(() => {
    if (!running) return;
    const end = Date.now() + left * 1000;
    const timer = setInterval(() => {
      const rest = Math.max(0, Math.round((end - Date.now()) / 1000));
      setLeft(rest);
      if (!rest) setRunning(false);
    }, 250);
    return () => clearInterval(timer);
    // `left` is only the starting point of a run; reading it again would restart the clock every tick.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [running]);
  const screens = useRef<(HTMLElement | null)[]>([]);
  // Marks the phone that received the change, which is the point of the feature.
  const act = (phone: number, change: () => void) => {
    change();
    setTouched(true);
    if (!reducedMotion()) screens.current[1 - phone]?.animate([{ borderColor: 'var(--accent)', boxShadow: '0 0 0 3px var(--accent)' }, { boxShadow: '0 0 0 3px transparent' }], { duration: 800, easing: 'ease-out' });
  };
  const add = (team: number, amount: number) => setScore(now => now.map((points, index) => index === team ? Math.max(0, points + amount) : points));
  return <div className="moment-match">
    <div className="moment-phones">
      {['Host', 'Operator kedua'].map((phone, index) => <section key={phone} aria-label={`HP ${phone}`} ref={node => { screens.current[index] = node; }}>
        <h3>{phone}</h3>
        <p className="moment-clock">{clock(left)}</p>
        <div className="moment-score">
          {sides.map((side, team) => <div key={side}>
            <p>Tim {side}<b>{score[team]}</b></p>
            <button type="button" aria-label={`Kurangi skor Tim ${side} dari HP ${phone}`} aria-disabled={!score[team]} onClick={() => { if (score[team]) act(index, () => add(team, -1)); }}><Minus className="icon" aria-hidden="true" /></button>
            <button type="button" aria-label={`Tambah skor Tim ${side} dari HP ${phone}`} onClick={() => act(index, () => add(team, 1))}><Plus className="icon" aria-hidden="true" /></button>
          </div>)}
        </div>
        <button type="button" className="moment-run" onClick={() => act(index, () => { if (!left) setLeft(MATCH_SECONDS); setRunning(!running); })}>
          {running ? <Pause className="icon" aria-hidden="true" /> : <Play className="icon" aria-hidden="true" />}{running ? 'Jeda' : 'Mulai'}
        </button>
      </section>)}
    </div>
    <p className="sr-only" role="status">{touched ? `Kedua HP menampilkan skor ${score[0]} lawan ${score[1]}, waktu ${running ? 'berjalan' : 'berhenti'}.` : ''}</p>
  </div>;
}

const demos: Record<MomentKind, { Demo: () => React.JSX.Element; hint: string }> = {
  frame: { Demo: FrameDemo, hint: 'Coba geser fotonya. Bingkai asli acara, foto ilustrasi.' },
  shirts: { Demo: ShirtDemo, hint: 'Pilih warna kaosnya. Gambar dibuat dengan Mockup Studio, desain sablon ilustrasi.' },
  teams: { Demo: TeamDemo, hint: 'Simulasi pembagian tim dengan nama peserta ilustrasi.' },
  match: { Demo: MatchDemo, hint: 'Ubah skor di satu HP, lihat HP satunya. Simulasi dengan data ilustrasi.' },
};

export function CaseMoment({ moment }: { moment: Moment }) {
  const { Demo, hint } = demos[moment.kind];
  return <section className={`case-moment case-moment-${moment.kind}`} aria-labelledby="case-moment-title">
    <div className="case-moment-copy">
      <h2 id="case-moment-title">{moment.title}</h2>
      <p lang="id">{moment.body}</p>
    </div>
    <div className="case-moment-demo" lang="id">
      <Demo />
      <p className="case-moment-hint">{hint}</p>
    </div>
  </section>;
}
