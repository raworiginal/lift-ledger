<script setup lang="ts">
const { $pwa } = useNuxtApp();
const dismissed = ref(false);
</script>

<template>
  <div
    v-if="$pwa?.needRefresh && !dismissed"
    class="fixed inset-x-4 bottom-4 z-50 mx-auto flex max-w-lg items-center justify-between gap-4 rounded-lg border border-default bg-default p-4 shadow-lg"
    role="status"
    aria-live="polite"
  >
    <p class="text-sm text-highlighted">An update is ready to install.</p>
    <div class="flex shrink-0 gap-2">
      <UButton size="sm" @click="$pwa?.updateServiceWorker()"> Update </UButton>
      <UButton
        size="sm"
        color="neutral"
        variant="ghost"
        @click="dismissed = true"
      >
        Later
      </UButton>
    </div>
  </div>
</template>
