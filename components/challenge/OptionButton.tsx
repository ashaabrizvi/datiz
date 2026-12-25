import { CheckIcon, CrossIcon } from '@/components/ui/Icons'

export type OptionState = 'idle' | 'selected' | 'checking' | 'correct' | 'wrong' | 'dim'

/**
 * One answer. Selected: accent outline. Correct: success outline and a check.
 * Wrong: error outline and a cross. Each has a word. Never color alone.
 */
export function OptionButton({ label, text, state, disabled, onClick }: {
  label: string
  text: string
  state: OptionState
  disabled?: boolean
  onClick: () => void
}) {
  const strong = state === 'correct' || state === 'checking' || state === 'selected' || state === 'wrong'
  const ring =
    state === 'correct' ? 'border-2 border-success'
    : state === 'checking' || state === 'selected' ? 'border-2 border-accent'
    : state === 'wrong' ? 'border-2 border-error'
    : 'border border-control enabled:hover:border-text'
  // Keep the text in place when the border grows from 1px to 2px.
  const pad = strong ? 'px-[15px] py-[11px]' : 'px-4 py-3'
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={`${label}. ${text.replace(/\.$/, "")}${state === 'correct' ? '. Correct answer' : state === 'wrong' ? '. Your answer, not correct' : state === 'selected' ? '. Your answer, not saved yet' : ''}`}
      className={`flex min-h-12 w-full items-start gap-3 rounded-control bg-card text-left text-[16px] disabled:cursor-default ${ring} ${pad} ${state === 'dim' ? 'text-muted' : 'text-text'}`}
    >
      <span aria-hidden="true" className="mt-px font-mono text-[14px] font-semibold text-muted">{label}.</span>
      <span aria-hidden="true" className="min-w-0 flex-1 [overflow-wrap:anywhere]">{text}</span>
      {state === 'checking' && <span aria-hidden="true" className="shrink-0 text-[13px] text-muted">Checking…</span>}
      {state === 'selected' && (
        <span aria-hidden="true" className="inline-flex shrink-0 items-center gap-1 text-[13px] font-semibold text-accent">
          <CheckIcon /> Your pick
        </span>
      )}
      {state === 'correct' && (
        <span aria-hidden="true" className="anim-fade-in inline-flex shrink-0 items-center gap-1 text-[13px] font-semibold text-success">
          <CheckIcon /> Correct
        </span>
      )}
      {state === 'wrong' && (
        <span aria-hidden="true" className="anim-fade-in inline-flex shrink-0 items-center gap-1 text-[13px] font-semibold text-error">
          <CrossIcon /> Not this
        </span>
      )}
    </button>
  )
}
