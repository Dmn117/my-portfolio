import { siteContent } from "@/content/site";

export function TerminalBlock() {
  const { philosophy, ui } = siteContent;

  return (
    <div
      data-reveal
      data-dinosaur-obstacle="box"
      className="mt-14 rounded-lg border border-border bg-surface p-5 font-mono text-sm"
    >
      <div aria-hidden="true" className="mb-4 flex gap-2">
        <span className="terminal-dot terminal-dot-red" />
        <span className="terminal-dot terminal-dot-yellow" />
        <span className="terminal-dot terminal-dot-green" />
      </div>
      <p className="flex gap-2 text-muted">
        <span className="text-species">{ui.terminalPrompt}</span>
        {philosophy.terminal.command}
      </p>
      <p className="mt-2 break-words font-semibold leading-relaxed">
        {philosophy.terminal.output}
      </p>
    </div>
  );
}
