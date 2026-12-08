import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { isReservedEmail } from "@/lib/email-rules";

const experience = z.enum(["redness", "botox_information", "skin_journey", "onboarding", "routine"]);
const refCode = z.string().regex(/^[A-Za-z0-9]{6,16}$/);

export const EVENTS = [
  "product_scan_started",
  "product_scan_completed",
  "analysis_started",
  "analysis_completed",
  "email_gate_viewed",
  "email_submitted",
  "results_viewed",
  "skin_journey_cta_viewed",
  "skin_journey_started",
  "skin_journey_photo_mode_selected",
  "skin_journey_private_mode_selected",
  "skin_journey_generated",
  "share_card_created",
  "share_clicked",
  "skin_journey_shared",
  "skin_journey_saved",
  "referral_link_created",
  "referral_visit",
  "referral_link_clicked",
  "auth_started",
  "auth_completed",
  "referral_signup",
  "referred_user_signed_up",
  "referral_first_checkin",
  "referred_user_completed_first_checkin",
  "onboarding_started",
  "goal_selected",
  "redness_branch_started",
  "wrinkle_branch_started",
  "botox_branch_started",
  "dryness_branch_started",
  "treatment_history_completed",
  "reflection_screen_viewed",
  "baseline_photo_started",
  "baseline_photo_uploaded",
  "baseline_photo_analysis_completed",
  "skin_profile_created",
  "onboarding_completed",
  "timeline_viewed",
  "second_checkin_completed",
  "third_checkin_completed",
  "questionnaire_started",
  "questionnaire_completed",
  "result_generated",
  "product_recommended",
  "product_alternative_viewed",
  "shop_clicked",
  "affiliate_clicked",
  "routine_saved",
  "results_emailed",
  "paywall_a_assigned",
  "paywall_b_viewed",
  "paywall_b_monthly_clicked",
  "paywall_b_yearly_clicked",
  "paywall_b_onetime_clicked",
  "paywall_b_dismissed",
  "paywall_a_results_completed",
  "offer_to_results_completed",
  "paywall_a_d7_return",
  "paywall_b_d7_return",
  "pricing_low_offer_viewed",
  "pricing_premium_offer_viewed",
  "pricing_low_monthly_selected",
  "pricing_low_yearly_selected",
  "pricing_premium_monthly_selected",
  "pricing_premium_yearly_selected",
  "pricing_low_checkout_started",
  "pricing_premium_checkout_started",
  "pricing_low_paid",
  "pricing_premium_paid",
  "pricing_low_full_results_viewed",
  "pricing_premium_full_results_viewed",
  "pricing_low_d7_return",
  "pricing_premium_d7_return",
] as const;

export const trackEvent = createServerFn({ method: "POST" })
  .inputValidator((d) =>
    z
      .object({
        event: z.enum(EVENTS),
        experience,
        sessionId: z.string().regex(/^[a-zA-Z0-9-]{8,64}$/),
        // Analytics must never crash the app: silently drop malformed codes.
        referralCode: z
          .string()
          .optional()
          .catch(undefined)
          .transform((v) => (v && /^[A-Za-z0-9]{6,16}$/.test(v) ? v : undefined)),
      })
      .parse(d),
  )
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin.from("experiment_events").insert({
      event_name: data.event,
      experience_type: data.experience,
      session_id: data.sessionId,
      referral_code: data.referralCode ?? null,
    } as never);
    if (error) console.error("trackEvent failed", error.message);
    return { ok: !error };
  });

export const submitEmail = createServerFn({ method: "POST" })
  .inputValidator((d) =>
    z
      .object({
        email: z.string().trim().toLowerCase().email().max(255).refine((e) => !isReservedEmail(e), "reserved"),
        experience: z.enum(["redness", "botox_information", "routine"]),
        referredBy: refCode.optional(),
        lang: z.enum(["en", "de"]).optional(),
        results: z
          .object({
            score: z.number().min(0).max(100).optional(),
            summary: z.string().max(600).optional(),
            points: z.array(z.string().max(300)).max(6).optional(),
          })
          .optional(),
      })
      .parse(d),
  )
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin.from("email_leads").insert({
      email: data.email,
      experience_type: data.experience,
      referred_by: data.referredBy ?? null,
    } as never);
    if (error) {
      console.error("submitEmail failed", error.message);
      return { ok: false };
    }
    if (data.results) {
      try {
        const { sendTemplateEmail } = await import("@/lib/email-templates/send-email");
        await sendTemplateEmail("results-ready", data.email, {
          templateData: { lang: data.lang ?? "en", kind: data.experience, ...data.results },
          idempotencyKey: `results-${data.experience}-${data.email}-${Date.now()}`,
        });
      } catch (e) {
        console.error("results email failed", e);
      }
    }
    return { ok: true };
  });
