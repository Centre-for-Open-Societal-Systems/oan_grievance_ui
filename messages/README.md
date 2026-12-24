# Translation status

`en.json` is the source of truth — every key here is authored copy, not translated.

`am.json` (Amharic) and `om.json` (Afaan Oromo) are **machine/AI-assisted draft
translations**, not reviewed by a native speaker. They cover only the strings
introduced by the RBAC PR (no-access page, registration's profile/success
steps, the grievance-detail message count) and the NGO / FPO organisation
onboarding screen (`organisation`, STG-450) — the rest of the app has no
translation coverage yet and still renders hardcoded English regardless of
the selected locale.

Before these ship to real users: have a native Amharic and a native Afaan
Oromo speaker review `am.json` / `om.json` for accuracy, register (especially
around consent/legal language), and terminology consistency with whatever the
backend or other Ethiopian government services already use for this domain.

## The `text` namespace

Copy that reaches the screen as a value (option labels held in lists, validation and error messages held in state, statuses) is translated with `useText()` (`src/i18n/useText.ts`). Each entry is keyed by the English sentence itself, as `textKey()` writes it. Add new entries to all three catalogs; text without an entry is shown unchanged.
