"use client";
import { useState } from "react";
import { IconCopy } from "./Icons";
export default function CopyEmail({ email, label, done }: { email: string; label: string; done: string }) {
  const [ok, setOk] = useState(false);
  return (
    <button type="button" className="btn" aria-live="polite" onClick={() => navigator.clipboard?.writeText(email).then(() => { setOk(true); setTimeout(() => setOk(false), 1800); })}>
      <IconCopy /> {ok ? done : label}
    </button>
  );
}
