// A drop-down (Bella. 17 Dec): one line until you want it. so the scene shows and
// the page is short. Everything inside stays on the page.
import type { ReactNode } from "react";

export function Drawer({ title, name, open, children }: { title: string; name: string; open?: boolean; children: ReactNode }) {
  return (
    <details data-drawer={name} open={open} className="drawer w-full">
      <summary>{title}</summary>
      <div className="drawer-body">{children}</div>
    </details>
  );
}
