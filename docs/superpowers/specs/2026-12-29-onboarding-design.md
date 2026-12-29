# First-run welcome modal for Gitdeck

Date: 2026-12-29
Status: Approved design, implementation pending

## Problem

Gitdeck has no first-run guidance. A user who enables it on a fresh vault sees a
ribbon icon and a settings tab but no explanation of what to configure or where
the panel lives. Other plugins show a welcome message the first time they load,
and the user asked for the same.

## Scope

Show one welcome modal the first time the plugin loads in a vault, explaining
the three setup steps and offering a shortcut to the Gitdeck settings tab. Do
not run a scan, probe AI providers, touch vault notes, or use the network on
this path. The only persisted change is a flag in `data.json`.

## Trigger and state

- Add `onboardingSeen: boolean` to `PluginSettings`, default `false`.
- `loadSettings` coerces it with `loaded?.onboardingSeen === true`, so a missing
  or non-boolean value reads as not seen. Existing installs see the modal once.
- After settings load and all registration steps succeed, schedule the check on
  `app.workspace.onLayoutReady`. Do not show it while the workspace is still
  starting.
- Show only when `shouldShowWelcome(settings)` is true.
- Mark seen when the modal closes by any path: the primary button, Later, the
  close icon, Escape, or a click outside. Save through the existing
  `saveSettings()` write chain.
- If saving fails, catch it and report once with a Notice. Do not retry the
  modal during the same session.

## UI

- `WelcomeModal extends Modal` in `src/onboarding-modal.ts`.
- Title: `Welcome to Gitdeck`.
- One sentence: Gitdeck scans local git repositories and keeps a ranked
  dashboard note of what you are working on.
- Three numbered steps:
  1. Choose which folders to scan in Gitdeck settings.
  2. Open the panel from the ribbon icon or the Open panel command.
  3. Optionally enable weekly notes and AI summaries.
- Buttons in `modal-button-container`: `Open settings` (`mod-cta`) and `Later`.
- `Open settings` closes the modal and opens the Gitdeck settings tab.
- `Later` closes the modal with no other action.
- Use Obsidian's built-in modal styles. No new CSS unless the list needs minor
  spacing, in which case use a `gd-` prefixed class.

## Opening settings

Obsidian does not expose settings navigation in its public types. Use a small
typed adapter that reads the optional `app.setting` object:

- Call `setting.open()` then `setting.openTabById(manifest.id)`.
- If the object or method is missing, close the modal and show one Notice:
  `Gitdeck: open Settings and select Gitdeck.`

No scan is triggered by either button.

## Architecture

- `src/onboarding.ts`: pure module with `shouldShowWelcome(settings)` and the
  welcome copy (title, sentence, steps). No Obsidian imports, so `node --test`
  can load it.
- `src/onboarding-modal.ts`: the `Modal` subclass, importing `Modal`, `App`, and
  `Notice` from `obsidian`. Takes an `openSettings` callback and an `onDismiss`
  callback so the plugin owns persistence.
- `src/main.ts`: adds the setting to defaults and load coercion, registers the
  layout-ready check inside the existing per-step guard style, opens the modal
  with callbacks, and owns the settings-open adapter.

## Error handling

- Scheduling or constructing the modal runs inside a guard step so a throw
  cannot abort `onload`.
- A settings-save failure after dismissal is notified once, then ignored;
  `onboardingSeen` stays true in memory for the session.
- A missing settings API falls back to a Notice pointing at the settings tab.

## Testing

- `src/onboarding.test.ts`: fresh settings shows, `onboardingSeen: true` hides,
  missing or non-boolean reads as not seen through the pure helper.
- Typecheck, lint, full test suite, and production build must pass.
- The modal itself requires Obsidian. Verify manually in the test vault:
  first load shows it once, `Later` marks it seen, `Open settings` lands on the
  Gitdeck tab, and reloading does not show it again. Record the result in the
  manual QA table in `SUBMISSION.md`.

## Out of scope

- Running a scan or probing providers on first run.
- A welcome note in the vault, a multi-page wizard, or settings controls inside
  the modal.
- Remembering dismissal across devices.
