// Zor kelimelerin yanındaki "?" (20 Aralık; 12 Aralık tasarım planının son maddesi).
// Dokununca kelimenin altında 1-2 cümlelik açıklama açılır; tekrar dokununca, dışarı dokununca, Esc'e basınca
// kapanır; sayfa kayınca açıklama kelimeyle birlikte kayar. Dokunma alanı 44 px (görünen daire küçük). Metin web/src/lib/glossary.json'dan;
// site de aynı dosyayı kullanır. Uygulama ve panel ortak kullanır.
import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import { createPortal } from "react-dom";
import data from "../lib/glossary.json";
import { isEn } from "../lib/i18n";
import "./term.css";

export type TermKey = keyof typeof data.terms;

export function termText(k: TermKey): { title: string; body: string } {
  const [title, body] = data.terms[k][isEn() ? "en" : "tr"];
  return { title, body };
}

/** Açık olan tek "?" (biri açılınca öbürü kapanır). */
let closeOpen: (() => void) | null = null;

export function Term({ k, className }: { k: TermKey; className?: string }) {
  const { title, body } = termText(k);
  const [open, setOpen] = useState(false);
  const [pos, setPos] = useState<CSSProperties>({});
  const [up, setUp] = useState(false);
  const btn = useRef<HTMLButtonElement>(null);
  const tip = useRef<HTMLDivElement>(null);
  const id = useId();
  const close = useCallback(() => setOpen(false), []);

  const place = useCallback(() => {
    const b = btn.current, t = tip.current;
    if (!b || !t) return;
    const r = b.getBoundingClientRect();
    const vw = document.documentElement.clientWidth, vh = window.innerHeight, gap = 6, m = 12;
    const w = Math.min(300, vw - 2 * m);
    t.style.width = `${w}px`; // yüksekliği son genişlikte ölç
    const h = t.offsetHeight;
    const left = Math.max(m, Math.min(r.left + r.width / 2 - w / 2, vw - m - w));
    const below = r.bottom - 8 + gap; // görünen daire düğmenin ortasında; 44 px alanın altına değil daireye yakın aç
    const flip = below + h > vh - m && r.top + 8 - gap - h > m;
    const top = flip ? r.top + 8 - gap - h : below;
    const arrow = Math.max(14, Math.min(r.left + r.width / 2 - left, w - 14));
    setUp(flip);
    setPos({ left, top, width: w, ["--arrow" as string]: `${arrow}px` });
  }, []);

  useLayoutEffect(() => { if (open) place(); }, [open, place]);

  useEffect(() => {
    if (!open) return;
    if (closeOpen && closeOpen !== close) closeOpen();
    closeOpen = close;
    const down = (e: PointerEvent) => {
      const n = e.target as Node;
      if (btn.current?.contains(n) || tip.current?.contains(n)) return;
      setOpen(false);
    };
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") { setOpen(false); btn.current?.focus(); } };
    const away = () => setOpen(false);
    document.addEventListener("pointerdown", down, true);
    document.addEventListener("keydown", key);
    window.addEventListener("scroll", place, true); // kayınca kelimeyle birlikte kayar
    window.addEventListener("resize", away);
    return () => {
      if (closeOpen === close) closeOpen = null;
      document.removeEventListener("pointerdown", down, true);
      document.removeEventListener("keydown", key);
      window.removeEventListener("scroll", place, true);
      window.removeEventListener("resize", away);
    };
  }, [open, close, place]);

  return (
    <>
      <button
        ref={btn}
        type="button"
        className={`term-q${open ? " on" : ""}${className ? ` ${className}` : ""}`}
        aria-expanded={open}
        aria-controls={open ? id : undefined}
        aria-describedby={open ? id : undefined}
        aria-label={isEn() ? `What does “${title}” mean?` : `“${title}” ne demek?`}
        onClick={(e) => { e.preventDefault(); e.stopPropagation(); setOpen((o) => !o); }}
      >
        <span aria-hidden="true">?</span>
      </button>
      {open && createPortal(
        <div ref={tip} id={id} className={`term-tip${up ? " up" : ""}`} role="status" style={pos}>
          <b>{title}</b> {body}
        </div>,
        document.body,
      )}
    </>
  );
}
