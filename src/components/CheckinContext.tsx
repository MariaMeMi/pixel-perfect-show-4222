import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useI18n } from "@/lib/i18n";
import type { TriggerKey } from "@/lib/types";

const TRIGGERS: TriggerKey[] = [
  "sun", "heat", "cold", "stress", "exercise", "alcohol", "spicy",
  "hotDrinks", "newSkincare", "makeup", "cycle", "poorSleep", "other",
];

export function CheckinContext({ comment, onCommentChange, triggers, onTriggersChange }: {
  comment: string;
  onCommentChange: (value: string) => void;
  triggers: TriggerKey[];
  onTriggersChange: (value: TriggerKey[]) => void;
}) {
  const { t } = useI18n();
  return (
    <div className="space-y-5">
      <fieldset>
        <legend className="text-lg font-semibold text-foreground">{t("checkin.affect")}</legend>
        <p className="mt-1 text-xs text-muted-foreground">{t("checkin.multi")}</p>
        <div className="mt-3 flex flex-wrap gap-2">
          {TRIGGERS.map((trigger) => (
            <Button key={trigger} type="button" variant="outline" aria-pressed={triggers.includes(trigger)}
              className={`h-auto whitespace-normal rounded-full px-4 py-2 ${triggers.includes(trigger) ? "border-primary/40 bg-accent text-accent-foreground" : "border-border text-muted-foreground"}`}
              onClick={() => onTriggersChange(triggers.includes(trigger) ? triggers.filter((item) => item !== trigger) : [...triggers, trigger])}>
              {t(`trigger.${trigger}`)}
            </Button>
          ))}
        </div>
      </fieldset>
      <div className="space-y-2">
        <label htmlFor="selfie-comment" className="block text-sm font-semibold text-foreground">{t("checkin.comment")}</label>
        <Textarea id="selfie-comment" value={comment} onChange={(event) => onCommentChange(event.target.value)}
          placeholder={t("checkin.commentPlaceholder")} className="min-h-28 resize-y bg-card text-foreground" />
      </div>
    </div>
  );
}