---
trigger: always_on
---

# Wordstash — Engineering & Product Guidelines
_(Agent / LLM Reference Document)_

This document defines **principles, constraints, and best practices** for building and extending Wordstash.  
It is intentionally future-proof: features may evolve, but these guidelines should remain valid.

---

## 1. Product Philosophy

### Core Purpose
Wordstash exists to help users:
**understand unfamiliar words in the moment and retain them over time.**

### Core Loop
Highlight → Understand → Save → Revisit

Any feature or change should clearly strengthen at least one step in this loop.

---

## 2. Scope Discipline (Timeless Principle)

- Build the smallest possible system that fully delivers the core loop
- Prefer clarity and speed over cleverness
- Defer complexity until user behavior demands it
- Avoid building features “just in case”

This applies at all stages, including future versions.

---

## 3. User Experience Principles

### Friction Is the Enemy
- Default actions must be one-tap or automatic
- Avoid modals, multi-step flows, and forced decisions
- Never require configuration before value is delivered

### Calm, Non-Intrusive Design
- UI elements should appear only when useful
- Auto-dismiss transient UI (e.g., tooltips) unless the user interacts
- Avoid persistent overlays or distractions

### Explicit Feedback
- Every user action should have immediate, clear feedback
- Success states should be visible but subtle
- Errors should be human-readable and non-technical

---

## 4. Tooltip Interaction Guidelines

These apply to any contextual UI triggered from reading or browsing.

- Tooltip content must be readable within a few seconds
- Tooltip lifetime should be time-bounded but interaction-aware
- Interaction (hover, click) should pause dismissal timers
- Tooltips should close on:
  - scroll
  - outside click
  - context change (e.g., new selection)

Avoid stacking or overlapping tooltips.

---

## 5. Language Output Guidelines (LLM / AI)

### Definitions
- Short and precise
- Dictionary-style, not explanatory
- Avoid jargon unless essential

### Examples
- Single sentence
- Natural, modern, neutral tone
- Avoid:
  - profanity
  - sexual content
  - hate or violence
  - illegal or unsafe instructions

### Determinism
- Favor predictable, repeatable outputs
- Use low creativity by default
- Cap output length strictly

### Safety
- Validate and filter generated content
- Regenerate once if unsafe
- Fallback to a neutral template if needed

---

## 6. Data Design Principles

### Minimalism
- Store only what directly supports the core loop
- Avoid collecting contextual or behavioral data unless clearly justified

### Evolvability
- Design schemas so new fields can be added without breaking existing data
- Prefer additive changes over destructive migrations

### User Control
- Data should be easy to inspect, export, and delete
- Avoid opaque or irreversible transformations

---

## 7. Privacy & Trust

### Default Stance
- Do not collect or store unnecessary personal data
- Do not store page content by default
- Do not track users without clear product value

### Transparency
- Data storage should be explainable in one sentence
- Avoid hidden telemetry or silent behavior

Privacy decisions should err on the side of user comfort.

---

## 8. Performance & Reliability

### Perceived Speed Matters
- UI feedback should appear quickly, even if data is loading
- Use skeletons or placeholders rather than spinners when possible

### Caching
- Cache deterministic outputs (e.g., definitions) aggressively
- Avoid recomputing identical results

### Resilience
- Handle API failures gracefully
- Never crash the extension or block page interaction
- Assume partial failure is normal

---

## 9. Architecture & Modularity

### Separation of Concerns
- UI logic, data access, and AI logic should be clearly separated
- Browser-specific code should not leak into shared logic
- Server logic should be stateless where possible

### Extensibility
- New features (auth, sync, collections, analytics) should be addable
  without rewriting core flows
- Avoid tightly coupling features to MVP assumptions

---

## 10. Authentication & Identity (Future-Safe Guidance)

- Do not assume authentication is always present
- Design APIs so they can operate with:
  - anonymous users
  - authenticated users
- Identity should be an abstraction, not a hard dependency

This allows gradual introduction of accounts, sync, or multi-device support.

---

## 11. Analytics & Measurement

### Principle
Measure behavior only when it informs product decisions.

### Best Practices
- Prefer event-based metrics over invasive tracking
- Minimize the number of analytics tools
- Avoid collecting anything that requires heavy consent management unless necessary

---

## 12. Code Quality Standards

- Use clear, descriptive naming
- Prefer readability over clever abstractions
- Handle errors explicitly
- Validate all inputs
- Avoid hardcoded secrets or environment-specific logic

Documentation is part of the product.

---

## 13. Testing Philosophy

- Test core logic that can break user trust:
  - word validation
  - save flows
  - rate limits
- Prefer a few meaningful tests over exhaustive coverage
- Avoid brittle UI snapshot tests for fast-moving MVPs

---

## 14. Definition of “Done”

A feature is complete when:
- It improves the core loop
- It behaves predictably under failure
- It does not introduce unnecessary complexity
- It can be explained simply to a non-technical user

---

## 15. Long-Term Direction (Open-Ended)

The system should be capable of evolving toward:
- cross-device sync
- richer review modes
- personalization
- deeper language insights

But **no future feature should compromise simplicity, speed, or trust**.

---

## Guiding Question (Always Ask)
> Does this make it easier for a user to understand and remember words?

If the answer is unclear, do not build it.
