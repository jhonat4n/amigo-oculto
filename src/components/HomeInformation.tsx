"use client";

import { useRef } from "react";
import { Info, X } from "lucide-react";
import { EventInformation } from "./EventInformation";

export function HomeInformation({ triggerOnly = false }: { triggerOnly?: boolean }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const opener = useRef<HTMLButtonElement>(null);
  if (!triggerOnly) return <div className="home-information home-information-desktop"><EventInformation home /></div>;
  return <div className="home-information-mobile">
    <button ref={opener} type="button" className="information-trigger" aria-label="Informações importantes" aria-haspopup="dialog" onClick={() => dialog.current?.showModal()}><Info size={18} aria-hidden="true" /></button>
    <dialog ref={dialog} className="information-sheet" aria-label="Informações importantes" onClose={() => opener.current?.focus()} onKeyDown={event => {
      if (event.key === "Escape") { event.preventDefault(); dialog.current?.close(); }
      if (event.key === "Tab") {
        const controls = Array.from(event.currentTarget.querySelectorAll<HTMLElement>('button, a[href], input, textarea, select, [tabindex="0"]')).filter(element => !element.hasAttribute("disabled"));
        const first = controls[0], last = controls[controls.length - 1];
        if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus(); }
        else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus(); }
      }
    }} onClick={event => {
      if (event.target === event.currentTarget) {
        const rect = event.currentTarget.getBoundingClientRect();
        if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) dialog.current?.close();
      }
    }}>
      <button type="button" className="sheet-close" aria-label="Fechar informações" onClick={() => dialog.current?.close()} autoFocus><X size={20} aria-hidden="true" /></button>
      <EventInformation home />
    </dialog>
  </div>;
}
