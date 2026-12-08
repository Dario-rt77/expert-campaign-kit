import { z } from "zod";

/* ---------- Input from the form ---------- */

export const CREDENTIALS = ["PhD", "MD", "Master's", "Professional license", "Language fluency"] as const;
export const GEOGRAPHIES = [
  "United States",
  "Canada",
  "United Kingdom",
  "European Union",
  "LATAM",
  "India",
  "Remote — worldwide",
] as const;
export const LANGUAGES = ["English", "Spanish", "Portuguese", "French", "German", "Hindi", "Japanese", "Mandarin"] as const;

export const InputSchema = z
  .object({
    domain: z.string().trim().min(2).max(160),
    credential: z.enum(CREDENTIALS),
    rateMin: z.number().int().min(1).max(2000),
    rateMax: z.number().int().min(1).max(2000),
    geographies: z.array(z.string().trim().min(1).max(80)).min(1).max(15),
    language: z.string().trim().min(2).max(40),
  })
  .refine((v) => v.rateMin <= v.rateMax, { message: "Minimum rate must be ≤ maximum rate", path: ["rateMin"] });

export type CampaignInput = z.infer<typeof InputSchema>;

/* ---------- Model output ---------- */

const Facet = z.object({ facet: z.string(), values: z.array(z.string()) });
// Plain strings keep the structured-output grammar small; the prompt states allowed values.
const AngleId = z.string();
const ValueProp = z.string();

export const KitSchema = z.object({
  audience: z.object({
    summary: z.string(),
    // category: "Association" | "Journal" | "Conference" | "Community"
    places: z.array(z.object({ category: z.string(), name: z.string(), note: z.string() })),
    upcomingEvents: z.array(
      z.object({ name: z.string(), dates: z.string(), location: z.string(), whyItMatters: z.string(), sourceUrl: z.string() }),
    ),
    jobTitles: z.array(z.string()),
    searchTerms: z.array(z.string()),
    motivations: z.array(z.string()),
  }),
  angles: z.array(
    z.object({
      id: AngleId,
      name: z.string(),
      headline: z.string(),
      rationale: z.string(),
      leadValueProp: ValueProp,
      supportingValueProps: z.array(ValueProp),
    }),
  ),
  landingPage: z.object({
    title: z.string(),
    html: z.string(),
  }),
  // channel: "LinkedIn" | "Search" | "Display". LinkedIn: headline + body (intro text). Search/Display: headline + body (description).
  ads: z.array(z.object({ channel: z.string(), angle: AngleId, headline: z.string(), body: z.string() })),
  targeting: z.object({
    linkedin: z.array(Facet),
    searchKeywords: z.array(z.object({ keyword: z.string(), matchType: z.string() })),
    negativeKeywords: z.array(z.string()),
    display: z.array(Facet),
  }),
});

export type CampaignKit = z.infer<typeof KitSchema>;

/** What the UI renders: the model output plus the brief it was made from. */
export type KitPackage = {
  input: CampaignInput;
  kit: CampaignKit;
  meta: { model: string; seconds: number; generatedAt: string; cached?: boolean };
};

/* ---------- Platform limits (used by prompt + UI) ---------- */

export const LIMITS = {
  linkedin: { introText: 150, headline: 70 },
  search: { headline: 30, description: 90 },
  display: { headline: 30, description: 90 },
} as const;
