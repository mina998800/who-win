import React, { useEffect, useState } from 'react';
import { SECTIONS } from './questions';

const AUTO_MS = 10500;

const EMBERS = Array.from({ length: 16 }, (_, k) => ({
    left: (k * 61 + 7) % 100,
    delay: 2.1 + (k % 8) * 0.6,
    dur: 5.5 + (k % 5) * 1.4,
    size: 2 + (k % 3),
}));

export function Intro({ onEnter }: { onEnter: () => void }) {
    const [leaving, setLeaving] = useState(false);

    useEffect(() => {
        const t = window.setTimeout(() => go(), AUTO_MS);
        return () => window.clearTimeout(t);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const go = () => { if (leaving) return; setLeaving(true); window.setTimeout(onEnter, 600); };

    const words = ['من', 'سيربح', 'الملكوت؟'];

    return <div className={`kq-intro ${leaving ? 'is-leaving' : ''}`} role="dialog" aria-label="مقدمة المسابقة">
        <div className="kq-rays-layer" aria-hidden="true" />
        <div className="kq-frame" aria-hidden="true"><i className="ft" /><i className="fb" /><i className="fl" /><i className="fr" /></div>
        <div className="kq-embers" aria-hidden="true">
            {EMBERS.map((e, k) => <span key={k} style={{ insetInlineStart: `${e.left}%`, width: e.size, height: e.size, animationDelay: `${e.delay}s`, animationDuration: `${e.dur}s` }} />)}
        </div>
        <button type="button" className="kq-intro-skip" onClick={go}>تخطي</button>
        <div className="kq-intro-inner">
            <div className="kq-intro-cross">
                <svg width="180" height="180" viewBox="0 0 100 100" aria-hidden="true">
                    <circle className="kq-halo" cx="50" cy="50" r="30" fill="none" stroke="#f3d489" strokeWidth="1.2" />
                    <circle className="kq-ray r1" cx="50" cy="50" r="46" fill="none" stroke="#c9a24a" strokeWidth="0.8" strokeDasharray="2 5" />
                    <circle className="kq-ray r2" cx="50" cy="50" r="38" fill="none" stroke="#c9a24a" strokeWidth="0.5" strokeDasharray="1 4" />
                    <path className="kq-draw" d="M40 8h20v32h32v20H60v32H40V60H8V40h32z" fill="#7a1f2b" stroke="#c9a24a" strokeWidth="2.5" strokeLinejoin="round" />
                    <circle className="kq-ray r3" cx="50" cy="50" r="5" fill="#c9a24a" />
                </svg>
            </div>
            <h1 className="kq-intro-title">
                {words.map((w, idx) => <React.Fragment key={w}>{idx > 0 ? ' ' : ''}<span style={{ animationDelay: `${2.5 + idx * 0.3}s, ${3.3 + idx * 0.3}s` }}>{w}</span></React.Fragment>)}
            </h1>
            <p className="kq-intro-sub">مسابقة في الكتاب المقدس وتراث الكنيسة القبطية الأرثوذكسية</p>
            <div className="kq-intro-chips">
                {SECTIONS.map((s, idx) => <span key={s.id} className="kq-chip" style={{ animationDelay: `${4 + idx * 0.22}s` }}>{s.name}</span>)}
            </div>
            <button type="button" className="kq-btn kq-intro-enter" onClick={go}>ادخل المسابقة</button>
            <p className="kq-intro-hint">١٦٦ سؤالاً متراجعة على مصادرها، مع تفسير بعد كل إجابة</p>
        </div>
    </div>;
}
