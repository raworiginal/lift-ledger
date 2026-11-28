<script setup lang="ts">
const highlights = [
  {
    number: "01",
    title: "Log as you lift",
    description:
      "Keep each exercise, set, weight, and rep together in one focused place.",
  },
  {
    number: "02",
    title: "Pick up where you left off",
    description:
      "See your last session while you train, so your next set has context.",
  },
  {
    number: "03",
    title: "Notice your progress",
    description:
      "Review your training history and get a clear nudge when it is time to progress.",
  },
];

const sampleSets = [
  { number: "01", weight: "135 lb", reps: "8" },
  { number: "02", weight: "135 lb", reps: "8" },
  { number: "03", weight: "140 lb", reps: "6" },
];
</script>

<template>
  <div>
    <UContainer class="py-12 sm:py-16 lg:py-24">
      <section
        class="grid items-center gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(24rem,0.9fr)] lg:gap-16"
        aria-labelledby="landing-title"
      >
        <div class="space-y-7">
          <p
            class="ledger-accent-red text-xs font-semibold tracking-[0.18em] uppercase"
          >
            A quieter kind of workout tracker
          </p>
          <div class="space-y-5">
            <h1
              id="landing-title"
              class="ledger-heading ledger-ruled-heading max-w-2xl text-5xl leading-[1.04] font-semibold text-highlighted sm:text-6xl"
            >
              A training log for every lift.
            </h1>
            <p class="max-w-xl text-lg leading-8 text-toned">
              Record your sets, remember what you lifted last time, and build a
              training record you can actually use.
            </p>
          </div>
          <div class="flex flex-wrap items-center gap-3">
            <UButton
              to="/register"
              size="lg"
              trailing-icon="i-lucide-arrow-right"
            >
              Create your account
            </UButton>
            <UButton to="/login" size="lg" color="neutral" variant="ghost">
              Sign in
            </UButton>
          </div>
          <p class="text-sm text-muted">
            No noise. Just your training, kept in good order.
          </p>
        </div>

        <aside
          class="relative mx-auto w-full max-w-xl"
          aria-label="Example workout ledger"
        >
          <div
            class="ledger-paper-underlay absolute -inset-3 -rotate-2 bg-muted/60"
            aria-hidden="true"
          />
          <div
            class="ledger-table-frame relative space-y-6 p-5 shadow-sm sm:p-8"
          >
            <div
              class="flex items-start justify-between gap-4 border-b border-muted pb-5"
            >
              <div class="space-y-1">
                <p
                  class="ledger-accent-red text-xs font-semibold tracking-[0.16em] uppercase"
                >
                  Training record
                </p>
                <h2
                  class="ledger-heading text-2xl font-semibold text-highlighted"
                >
                  Push day
                </h2>
              </div>
              <time
                datetime="2026-05-14"
                class="pt-1 text-sm tabular-nums text-muted"
              >
                May 14
              </time>
            </div>

            <div class="space-y-5">
              <section aria-labelledby="sample-exercise">
                <div class="mb-2 flex items-baseline justify-between gap-3">
                  <h3
                    id="sample-exercise"
                    class="font-semibold text-highlighted"
                  >
                    Bench press
                  </h3>
                  <span class="text-xs tracking-wide text-muted uppercase">
                    Barbell
                  </span>
                </div>
                <div
                  class="ledger-record-grid ledger-record-grid--sample ledger-column-heading text-sm"
                >
                  <span class="ledger-record-col-set py-2"> Set </span>
                  <span class="ledger-record-col-weight py-2"> Weight </span>
                  <span class="ledger-record-col-reps py-2"> Reps </span>
                  <template v-for="set in sampleSets" :key="set.number">
                    <span
                      class="ledger-record-col-set border-t border-muted py-2.5 text-muted tabular-nums"
                    >
                      {{ set.number }}
                    </span>
                    <span
                      class="ledger-record-col-weight border-t border-muted py-2.5 font-medium text-highlighted tabular-nums"
                    >
                      {{ set.weight }}
                    </span>
                    <span
                      class="ledger-record-col-reps border-t border-muted py-2.5 font-medium text-highlighted tabular-nums"
                    >
                      {{ set.reps }}
                    </span>
                  </template>
                </div>
              </section>

              <div
                class="flex items-center justify-between gap-3 border-t border-muted pt-4 text-sm"
              >
                <span class="ledger-accent-ochre">Last time</span>
                <span class="font-medium text-highlighted tabular-nums">
                  135 lb · 8 reps
                </span>
              </div>
            </div>
            <p
              class="ledger-reference border-l-2 pl-3 text-sm leading-6 text-muted"
            >
              Your last session, right where you need it.
            </p>
          </div>
        </aside>
      </section>
    </UContainer>

    <section class="border-y border-muted bg-muted/30">
      <UContainer class="py-12 sm:py-16">
        <div class="mb-8 max-w-xl space-y-2">
          <p
            class="ledger-accent-red text-xs font-semibold tracking-[0.18em] uppercase"
          >
            Made for consistency
          </p>
          <h2
            class="ledger-heading text-3xl font-semibold text-highlighted sm:text-4xl"
          >
            Everything you need. Nothing in your way.
          </h2>
        </div>
        <ol class="grid gap-0 sm:grid-cols-3">
          <li
            v-for="highlight in highlights"
            :key="highlight.number"
            class="border-t border-muted py-5 sm:px-5 sm:first:pl-0 sm:last:pr-0 sm:not-first:border-l sm:not-first:border-t-0"
          >
            <p class="mb-3 font-mono text-sm text-primary">
              {{ highlight.number }}
            </p>
            <h3 class="mb-2 font-semibold text-highlighted">
              {{ highlight.title }}
            </h3>
            <p class="text-sm leading-6 text-muted">
              {{ highlight.description }}
            </p>
          </li>
        </ol>
      </UContainer>
    </section>

    <UContainer class="py-12 sm:py-16">
      <section
        class="flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-center"
      >
        <div class="space-y-2">
          <h2 class="ledger-heading text-3xl font-semibold text-highlighted">
            Start your next entry.
          </h2>
          <p class="text-muted">
            Make a little more room for progress, one set at a time.
          </p>
        </div>
        <UButton to="/register" size="lg" trailing-icon="i-lucide-arrow-right">
          Get started
        </UButton>
      </section>
      <footer
        class="mt-12 flex flex-wrap items-center justify-between gap-3 border-t border-muted pt-5 text-sm text-muted"
      >
        <span>Lift Ledger · Your training, in good order.</span>
        <NuxtLink to="/login" class="hover:text-highlighted">Sign in</NuxtLink>
      </footer>
    </UContainer>
  </div>
</template>
