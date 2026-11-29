"use client";
export function WelcomeReplay() { return <button type="button" className="btn secondary" onClick={() => window.dispatchEvent(new Event("pooquest:open-welcome"))}>Ver tutorial de bienvenida</button>; }
