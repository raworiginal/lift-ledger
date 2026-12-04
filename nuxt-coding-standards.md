# Nuxt and Vue Coding Standards

These standards apply to new and modified Nuxt, Vue, and TypeScript code in
Lift Ledger. Prefer the existing project structure and conventions where they
are more specific.

## Guiding principles

- Optimize for clear, human-readable code over cleverness or terseness.
- Keep each file and function focused on a cohesive responsibility.
- Prefer straightforward, functional code: pure functions for calculations and
  focused composables for reusable reactive behavior.
- Keep data flow and ownership explicit. Avoid abstractions that only add
  forwarding or indirection.
- Follow the repository's formatter, linter, TypeScript configuration, and test
  patterns.

## File and feature boundaries

- Organize code around the existing Nuxt structure and feature folders.
  Lift Ledger uses `app/` as its Nuxt source directory, an auth layer under
  `layers/auth/`, server code under `server/`, and shared app/server code under
  `shared/`.
- Keep files small and focused, but do not use line-count limits as a reason to
  split code. Extract a component, composable, or utility when it has a distinct
  responsibility or makes the caller meaningfully easier to understand.
- Keep closely related behavior together when splitting it would create
  unnecessary contracts, callbacks, or prop/event forwarding.
- Put reusable UI in components, reusable reactive workflows in composables,
  and pure calculations or transformations in plain functions.
- Keep project-specific code near its owning feature. Use shared locations only
  when the code genuinely has multiple consumers or crosses app/server
  boundaries.

## Components and data flow

- Use Vue 3's Composition API with `<script setup lang="ts">`.
- Prefer a responsibility-based container/presentational model:
  - Pages and feature roots coordinate data, composables, and feature behavior.
  - Presentational components render data from typed props and communicate
    user intent with typed events.
  - Presentational components may own local UI state, such as whether a
    disclosure is open. They should not take ownership of application data or
    perform unrelated data fetching.
- Do not require a separate container and view for every feature. Keep simple,
  cohesive UI together when an extra layer would only forward props and events.
- Use `v-model` for an intentional two-way value contract. Otherwise prefer
  props down and events up.
- Keep templates declarative. Move non-trivial branching and derivation into
  clearly named computed values or functions.
- Keep SFC sections in this order: `<script setup>`, `<template>`, `<style>`.
  Prefer scoped styles when styles belong to one component.
- Use accessible, semantic HTML and provide meaningful labels and alternative
  text where appropriate.

## Composables and state

- Name composables with the `use` prefix and keep each one focused on a
  coherent reactive workflow or capability.
- Keep simple, component-local behavior in the component. Use a plain function
  instead of a composable for logic that does not need Vue reactivity or
  lifecycle hooks.
- Keep one source of truth. Store the minimum state needed and derive the rest
  with `computed`.
- Use watchers for side effects, not for values that can be derived. Make
  watchers and asynchronous effects easy to follow and clean up effects when
  their owner is disposed.
- Keep DOM access and lifecycle-dependent behavior with the component or
  composable that owns that UI behavior.
- Return only the state and actions consumers need; keep implementation details
  private.

## Types and runtime validation

- Define runtime schemas with Zod when data needs runtime validation, especially
  at API, form, query-string, environment, or imported-data boundaries.
- Treat a schema as the source of truth for the validated shape. Infer types
  rather than manually repeating the schema's fields:

  ```ts
  import type { z } from "zod";
  import type { workoutSchema } from "../schemas/workout";

  export type WorkoutInput = z.input<typeof workoutSchema>;
  export type Workout = z.output<typeof workoutSchema>;
  ```

- `z.infer<typeof schema>` is equivalent to `z.output<typeof schema>`. Use
  `z.input` and `z.output` when transforms, coercion, or defaults mean that the
  incoming and parsed values have different types.
- Keep shared schemas and their exported inferred types in separate,
  feature-specific `schemas/` and `types/` files when that improves focus and
  readability. Use `import type` for schema references in type-only files.
  Follow existing feature patterns, such as `layers/auth/shared/auth/schemas/`
  and `layers/auth/shared/auth/types/`.
- Keep small, private types next to their only consumer. Do not create a
  separate type file for every interface or move a component's local prop and
  event contracts away from the component without a clear benefit.
- Use ordinary TypeScript types for compile-time-only contracts that do not
  need runtime validation, such as component props, events, and internal view
  state.
- Parse and validate untrusted input at the boundary, then pass the validated
  value inward. Do not rely on TypeScript types alone to validate runtime data.
- Compose schemas from reusable field schemas when doing so avoids duplicating
  validation rules. Keep validation messages and refinements close to the
  relevant schema.
- Avoid `any`. Prefer precise types, generics, `unknown` at untrusted
  boundaries, and schema parsing to narrow values safely.

## Nuxt conventions

- Use Nuxt's conventional directories and keep server-only code out of the
  client bundle. Shared code must be safe to run in both environments.
- Rely on Nuxt auto-imports for Vue/Nuxt framework APIs and registered
  components. Explicitly import project composables, utilities, schemas, and
  types so dependencies remain easy to find.
- Use `useFetch` or `useAsyncData` for data needed during page setup or
  server-side rendering. Use `$fetch` for user-triggered requests such as
  submitting a form or saving a change.
- Keep secrets in server-only runtime config. Never expose credentials or
  private server data through public runtime config or client code.
- Follow the existing Nuxt UI and Tailwind conventions when building UI. Prefer
  the project's established components and semantic theme tokens over
  one-off styling.

## Readability and naming

- Choose descriptive names that communicate a value's meaning and a function's
  effect. Avoid unexplained abbreviations and boolean names that obscure
  intent.
- Prefer early returns and simple control flow over deeply nested conditions.
- Keep functions focused, and make side effects apparent from the function's
  name or call site.
- Add comments to explain intent, constraints, or non-obvious decisions—not to
  restate what the code already says.
- Follow the repository's Prettier configuration: double quotes, semicolons,
  and trailing commas.

## Verification

- Add or update tests when behavior changes, using the existing test location
  and conventions.
- Run the most relevant checks for the change. The repository provides
  `pnpm lint`, `pnpm format:check`, `pnpm typecheck`, `pnpm test`, and
  `pnpm test:frontend`.
- Before finishing, check that types and schemas agree, data flow is explicit,
  and any new abstraction hides meaningful complexity rather than merely
  forwarding it.
