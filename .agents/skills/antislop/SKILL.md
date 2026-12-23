---
name: antislop
description: >-
  Eliminate generic AI UI/UX and copywriting slop. Enforces clean typography,
  intentional whitespace, restrained color palettes, concise human-friendly copy,
  and purposeful components without decorative clutter.
---

# Anti-Slop Design & Code Principles

Apply these rules whenever designing or building UI components, layouts, and copy:

1. **No Decorative Clutter or Badge Spam**
   - Avoid stacking multiple pills, pulsing dots, or status badges in one card header. Keep at most 1–2 high-signal indicators per card.
   - Never add glowing blobs, fake glassmorphism layers, or loud multi-stop gradients unless they serve a clear focal hierarchy.

2. **Restrained, Intentional Color Palette**
   - Use a calm neutral canvas (`#F8FAFC` / `#FFFFFF`), crisp hairline borders (`border-slate-200/80`), and 1 primary accent color.
   - Reserve bright semantic colors (emerald, amber, rose) strictly for meaningful states (open/success, in-progress, closed/error).

3. **Concise, Natural Copywriting**
   - Write short, direct labels that real users expect (no robotic filler sentences, no repetitive explanations under every heading).
   - Keep button labels action-oriented and under 4 words where possible.

4. **Clean Card & Border Discipline**
   - Never double-wrap cards inside bordered boxes inside bordered boxes. Flatten unnecessary nesting so content breathes.
   - Maintain consistent spacing (`gap-4`/`gap-6`, `p-5`/`p-6`) and alignment across grids.
