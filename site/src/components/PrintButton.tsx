"use client";
import { IconPrint } from "./Icons";
export default function PrintButton({ label }: { label: string }) {
  return <button type="button" className="btn btn-solid" onClick={() => window.print()}><IconPrint /> {label}</button>;
}
