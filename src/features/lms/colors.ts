import type { LessonKind } from "@/lib/lms/constants";

/**
 * Colour tokens for the LMS screens. The look is deliberately restrained: flat
 * surfaces, hairline borders and a single accent, the brand blue the landing
 * page already uses. Tune the palette here, not in components.
 */

const ACCENT_SOFT = "at-blue tint";

/** Primary call-to-action. */
export const CTA = "bg-ink text-paper hover:opacity-90";

/** Level pill: accent-tinted. (Kept as a function so a level-specific palette can return later.) */
export const levelStyle = () => ACCENT_SOFT;

/** Category pill: quiet and neutral so the level reads first. */
export const CATEGORY_STYLE = "border-border bg-muted/50 text-muted-foreground";
export const DISCOUNT_STYLE = "border-transparent bg-ink text-paper";
export const PREVIEW_STYLE = ACCENT_SOFT;

/** Lesson-kind icon and its soft chip: one accent for every kind. */
const KIND = { icon: "text-data", chip: "bg-accent-wash" };
export const KIND_STYLE: Record<LessonKind, { icon: string; chip: string }> = {
  video: KIND,
  text: KIND,
  problem: KIND,
  quiz: KIND,
};

/** Progress bar: accent track and fill. */
export const PROGRESS_STYLE = "bg-sunken [&_[data-slot=progress-indicator]]:bg-accent";

/** Flat tinted placeholder for courses without a thumbnail. */
export const PLACEHOLDER_BG = "bg-sunken";
