import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Textarea } from "@/components/ui/textarea"
import type { Alert } from "@/data/types"

const REASONS = [
  { value: "Already handled", hint: "A ticket or planned work covers it" },
  { value: "Expected", hint: "Planned work, a test or a known condition" },
  { value: "False alarm", hint: "Camera or robot error. Nothing is wrong" },
  { value: "Something else", hint: "Tell us in the note" },
]

/** Where Heatline raises a dismissed thermal finding again: about 7 °C above today's peak. */
const reraiseAt = (a: Alert) => (a.trend ? Math.round((a.trend.peak + 7) / 5) * 5 : null)

interface Props {
  alert: Alert | null
  onClose: () => void
  onDismiss: (reason: string, note: string) => void
}

export function DismissDialog({ alert, onClose, onDismiss }: Props) {
  const [reason, setReason] = useState("")
  const [note, setNote] = useState("")
  const needsNote = reason === "Something else" && !note.trim()

  const reset = () => {
    setReason("")
    setNote("")
  }
  const close = () => {
    reset()
    onClose()
  }

  const limit = alert ? reraiseAt(alert) : null
  return (
    <Dialog open={!!alert} onOpenChange={(o) => !o && close()}>
      <DialogContent className="gap-4 rounded-3xl bg-white p-6 sm:max-w-[520px]">
        {alert && (
          <form
            className="flex flex-col gap-4"
            onSubmit={(e) => {
              e.preventDefault()
              if (!reason || needsNote) return
              onDismiss(reason, note.trim())
              reset()
            }}
          >
            <div className="flex flex-col gap-1 pr-8">
              <span className="font-mono text-[12px] text-day-muted">
                {alert.id} · {alert.severity === "critical" ? "Critical" : "Can wait"}
              </span>
              <DialogTitle className="text-[20px] leading-tight font-semibold">Dismiss this finding?</DialogTitle>
              <p className="m-0 text-[14px] text-day-ink-2">{alert.title}</p>
              <DialogDescription className="sr-only">Pick a reason. It goes back to Heatline so it learns.</DialogDescription>
            </div>

            <fieldset className="m-0 flex flex-col gap-2 border-0 p-0">
              <legend className="mb-2 text-[14px] font-semibold">Why?</legend>
              <RadioGroup value={reason} onValueChange={setReason} aria-label="Reason" className="gap-2">
                {REASONS.map((r) => {
                  const id = `why-${r.value.replace(/\s+/g, "-").toLowerCase()}`
                  return (
                    <Label
                      key={r.value}
                      htmlFor={id}
                      className="grid cursor-pointer grid-cols-[18px_minmax(0,1fr)] items-start gap-3 rounded-xl px-3.5 py-3 font-normal shadow-[inset_0_0_0_1px_var(--color-day-line-2)] has-data-checked:bg-day-panel has-data-checked:shadow-[inset_0_0_0_1.5px_var(--color-day-ink)]"
                    >
                      <RadioGroupItem
                        id={id}
                        value={r.value}
                        className="mt-0.5 size-[18px] border-[1.5px] border-day-ink data-checked:border-day-ink data-checked:bg-day-ink [&_[data-slot=radio-group-indicator]_span]:bg-white"
                      />
                      <span className="text-[14px] leading-snug">
                        <span className="font-semibold">{r.value}</span>
                        <br />
                        <span className="text-[13px] text-day-muted">{r.hint}</span>
                      </span>
                    </Label>
                  )
                })}
              </RadioGroup>
            </fieldset>

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="dismiss-note" className="text-[13px] font-medium">
                Note <span className="font-normal text-day-muted">{reason === "Something else" ? "required" : "optional"}</span>
              </Label>
              <Textarea
                id="dismiss-note"
                rows={2}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="For example: covered by MT-88390"
                className="min-h-16 rounded-xl border-day-line-2 bg-white px-3 py-2.5 text-[14px] text-day-ink focus-visible:border-day-ink focus-visible:ring-0"
              />
            </div>

            <p className="m-0 flex gap-2.5 rounded-xl bg-day-panel px-3.5 py-3 text-[13px] text-[#2a3846]">
              <span aria-hidden className="font-bold text-day-ink">
                i
              </span>
              <span>
                We'll keep watching {alert.asset} and alert you again {limit ? `if it passes ${limit} °C` : "if it gets worse"}.
              </span>
            </p>

            <div className="flex flex-wrap justify-end gap-2.5">
              <Button type="button" variant="pill" size="pill" onClick={close}>
                Keep it
              </Button>
              <Button type="submit" variant="ink" size="pill" disabled={!reason || needsNote}>
                Dismiss finding
              </Button>
            </div>
          </form>
        )}
      </DialogContent>
    </Dialog>
  )
}
