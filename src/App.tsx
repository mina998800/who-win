import React, { useMemo, useState } from 'react';
import { BANK, LEVELS, SECTIONS, TITLES, type Q, type SectionId } from './questions';
import { startMusic, stopMusic } from './music';
import { Intro } from './Intro';

const LINK = typeof window !== 'undefined' ? window.location.href.split('#')[0] : '';
const ROUND = 10;
const ar = (n: number) => n.toLocaleString('ar-EG');
const shuffle = <T,>(a: T[]): T[] => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };

type Item = { q: Q; options: string[] };
const makeRound = (section: SectionId, level: number): Item[] => shuffle(BANK[section][level]).slice(0, ROUND).map((q) => ({ q, options: shuffle([q.a, ...q.w]) }));

function Cross({ size = 72 }: { size?: number }) {
    const dot = (cx: number, cy: number) => <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r="2.2" fill="#c9a24a" />;
    return <svg width={size} height={size} viewBox="0 0 100 100" aria-hidden="true" className="kq-cross-svg">
        <path d="M40 8h20v32h32v20H60v32H40V60H8V40h32z" fill="#7a1f2b" stroke="#c9a24a" strokeWidth="2.5" strokeLinejoin="round" />
        {[dot(50, 14), dot(44, 14), dot(56, 14), dot(50, 86), dot(44, 86), dot(56, 86), dot(14, 50), dot(14, 44), dot(14, 56), dot(86, 50), dot(86, 44), dot(86, 56)]}
        <circle cx="50" cy="50" r="5" fill="#c9a24a" />
    </svg>;
}

function CopyBtn({ text, label }: { text: string; label: string }) {
    const [ok, setOk] = useState(false);
    const copy = async () => {
        try { await navigator.clipboard.writeText(text); }
        catch {
            const t = document.createElement('textarea');
            t.value = text; document.body.appendChild(t); t.select();
            try { document.execCommand('copy'); } catch { /* ignore */ }
            t.remove();
        }
        setOk(true); window.setTimeout(() => setOk(false), 2200);
    };
    return <button type="button" className="kq-btn kq-copy" onClick={copy}>{ok ? 'اتنسخت ✓' : label}</button>;
}

export function App() {
    const [showIntro, setShowIntro] = useState(() => {
        try { return !window.sessionStorage.getItem('kq-intro-seen'); } catch { return true; }
    });
    const [screen, setScreen] = useState<'welcome' | 'section' | 'level' | 'quiz' | 'result'>('welcome');
    const [name, setName] = useState('');
    const [music, setMusic] = useState(false);
    const [section, setSection] = useState<SectionId>('gospel');
    const [level, setLevel] = useState(1);
    const [items, setItems] = useState<Item[]>([]);
    const [i, setI] = useState(0);
    const [picked, setPicked] = useState<string | null>(null);
    const [score, setScore] = useState(0);
    const [streak, setStreak] = useState(0);
    const [best, setBest] = useState(0);
    const [hidden, setHidden] = useState<string[]>([]);
    const [lifeUsed, setLifeUsed] = useState(false);
    const [wrongs, setWrongs] = useState<Q[]>([]);

    const sectionName = SECTIONS.find((s) => s.id === section)?.name ?? '';
    const toggleMusic = () => { if (music) { stopMusic(); setMusic(false); } else { setMusic(startMusic()); } };
    const enterSite = () => {
        try { window.sessionStorage.setItem('kq-intro-seen', '1'); } catch { /* ignore */ }
        if (!music) setMusic(startMusic());
        setShowIntro(false);
    };
    const begin = () => { if (!name.trim()) return; if (!music) setMusic(startMusic()); setScreen('section'); };
    const pickSection = (s: SectionId) => { setSection(s); setScreen('level'); };
    const startLevel = (l: number) => { setLevel(l); setItems(makeRound(section, l)); setI(0); setPicked(null); setScore(0); setStreak(0); setBest(0); setHidden([]); setLifeUsed(false); setWrongs([]); setScreen('quiz'); };
    const answer = (opt: string) => {
        if (picked) return;
        const it = items[i];
        setPicked(opt);
        if (opt === it.q.a) { setScore((s) => s + 1); setStreak((s) => { const n = s + 1; setBest((b) => Math.max(b, n)); return n; }); }
        else { setStreak(0); setWrongs((w) => [...w, it.q]); }
    };
    const next = () => { if (i + 1 >= items.length) { setScreen('result'); return; } setI(i + 1); setPicked(null); setHidden([]); };
    const fifty = () => { if (lifeUsed || picked) return; const it = items[i]; const wr = shuffle(it.options.filter((o) => o !== it.q.a)).slice(0, 2); setHidden(wr); setLifeUsed(true); };

    const title = useMemo(() => [...TITLES].reverse().find((t) => score >= t.min) ?? TITLES[0], [score]);
    const it = items[i];
    const shareText = `جربت مسابقة «من سيربح الملكوت؟» قسم ${sectionName} وجبت ${ar(score)} من ${ar(items.length)} (${title.name}). جرّب إنت كمان: ${LINK}`;

    if (showIntro) return <Intro onEnter={enterSite} />;

    return <div className="kq-app">
        <div className="kq-root">
            <button type="button" className="kq-music" onClick={toggleMusic} aria-pressed={music}>{music ? 'إيقاف اللحن' : 'تشغيل اللحن'}</button>

            {screen === 'welcome' && <div className="kq-pane" key="welcome">
                <Cross size={88} />
                <h1 className="kq-title">من سيربح الملكوت؟</h1>
                <p className="kq-sub">مسابقة في الكتاب المقدس وتراث الكنيسة القبطية الأرثوذكسية</p>
                <div className="kq-ornament" aria-hidden="true"><span /><i /><span /></div>
                <label className="kq-label" htmlFor="kq-name">اكتب اسمك</label>
                <input id="kq-name" className="kq-input" type="text" value={name} maxLength={24} placeholder="مثال: مينا" onChange={(e) => setName(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') begin(); }} />
                <button type="button" className="kq-btn" disabled={!name.trim()} onClick={begin}>ابدأ المسابقة</button>
                <p className="kq-hint">بعد كل سؤال هتقرأ تفسيراً قصيراً مع المصدر، فتتعلم وإنت بتلعب.</p>
            </div>}

            {screen === 'section' && <div className="kq-pane" key="section">
                <Cross size={56} />
                <h2 className="kq-h2">أهلاً يا {name.trim()}</h2>
                <p className="kq-sub">اختر القسم الذي تريد أن تتسابق فيه.</p>
                <div className="kq-levels">
                    {SECTIONS.map((s, idx) => <button type="button" key={s.id} className="kq-level kq-stagger" style={{ animationDelay: `${idx * 90}ms` }} onClick={() => pickSection(s.id)}>
                        <span className="kq-lnum">{ar(idx + 1)}</span>
                        <span className="kq-ltxt"><strong>{s.name}</strong><small>{s.sub}</small></span>
                    </button>)}
                </div>
            </div>}

            {screen === 'level' && <div className="kq-pane" key="level">
                <Cross size={56} />
                <h2 className="kq-h2">قسم {sectionName}</h2>
                <p className="kq-sub">اختر المستوى. كل جولة {ar(ROUND)} أسئلة، والأسئلة تتغير كل مرة.</p>
                <div className="kq-levels">
                    {LEVELS.map((l, idx) => <button type="button" key={l.id} className="kq-level kq-stagger" style={{ animationDelay: `${idx * 90}ms` }} onClick={() => startLevel(l.id)}>
                        <span className="kq-lnum">{ar(l.id)}</span>
                        <span className="kq-ltxt"><strong>{l.name}</strong><small>{l.sub}</small></span>
                    </button>)}
                </div>
                <button type="button" className="kq-ghost" onClick={() => setScreen('section')}>اختر قسماً آخر</button>
            </div>}

            {screen === 'quiz' && it && <div className="kq-pane kq-quiz" key="quiz">
                <div className="kq-bar"><span>{sectionName} · المستوى {ar(level)} · السؤال {ar(i + 1)} من {ar(items.length)}</span><span>النقاط: {ar(score)}</span><span className={streak >= 2 ? 'kq-streak' : ''}>{streak >= 2 ? `سلسلة ${ar(streak)} متتالية` : ' '}</span></div>
                <div className="kq-track"><div className="kq-fill" style={{ width: `${((i + (picked ? 1 : 0)) / items.length) * 100}%` }} /></div>
                <h2 className="kq-q" key={`q-${i}`}>{it.q.q}</h2>
                <div className="kq-opts" key={`opts-${i}`}>
                    {it.options.map((o, idx) => {
                        const gone = hidden.includes(o);
                        const cls = ['kq-opt'];
                        if (picked) { if (o === it.q.a) cls.push('is-right'); else if (o === picked) cls.push('is-wrong'); else cls.push('is-dim'); }
                        return <button type="button" key={o} className={cls.join(' ')} style={{ animationDelay: `${idx * 70}ms`, ...(gone ? { visibility: 'hidden' as const } : {}) }} disabled={!!picked || gone} onClick={() => answer(o)}>{o}</button>;
                    })}
                </div>
                {!picked && <button type="button" className="kq-ghost" disabled={lifeUsed} onClick={fifty}>{lifeUsed ? 'استخدمت حذف إجابتين' : 'حذف إجابتين (مرة واحدة)'}</button>}
                {picked && <div className={`kq-note ${picked === it.q.a ? 'ok' : 'no'}`}>
                    <strong>{picked === it.q.a ? 'إجابة صحيحة. ' : `الإجابة الصحيحة: ${it.q.a}. `}</strong>
                    <p>{it.q.note}</p>
                    <small>المصدر: {it.q.src}</small>
                    <button type="button" className="kq-btn" onClick={next}>{i + 1 >= items.length ? 'شوف النتيجة' : 'السؤال التالي'}</button>
                </div>}
            </div>}

            {screen === 'result' && <div className="kq-pane" key="result">
                {score >= 8 && <div className="kq-confetti" aria-hidden="true">{Array.from({ length: 14 }, (_, k) => <span key={k} style={{ insetInlineStart: `${(k * 37) % 100}%`, animationDelay: `${(k % 7) * 0.35}s`, animationDuration: `${2.4 + (k % 4) * 0.5}s` }} />)}</div>}
                <Cross size={72} />
                <h2 className="kq-h2">{name.trim()}، لقبك: {title.name}</h2>
                <div className="kq-score kq-pop">{ar(score)}<small> / {ar(items.length)}</small></div>
                <p className="kq-sub">{title.msg}</p>
                <p className="kq-hint">قسم {sectionName}، المستوى {ar(level)}. أطول سلسلة إجابات صحيحة: {ar(best)}</p>
                {wrongs.length > 0 && <div className="kq-review"><strong>راجع هذه المعلومات:</strong><ul>{wrongs.map((w) => <li key={w.q}>{w.q} <b>{w.a}</b></li>)}</ul></div>}
                <button type="button" className="kq-btn" onClick={() => startLevel(level)}>جولة جديدة في نفس المستوى</button>
                <button type="button" className="kq-ghost" onClick={() => setScreen('level')}>اختر مستوى آخر في {sectionName}</button>
                <button type="button" className="kq-ghost" onClick={() => setScreen('section')}>اختر قسماً آخر</button>
                <div className="kq-share"><p className="kq-hint">شارك المسابقة مع أصحابك:</p><CopyBtn text={shareText} label="انسخ رسالة المشاركة" /></div>
            </div>}
        </div>
    </div>;
}
