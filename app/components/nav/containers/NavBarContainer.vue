<script setup lang="ts">
const { ready, loggedIn, user } = useUserSession();
const { loading: logoutLoading, submit: logout } = useLogout();
</script>

<template>
  <UHeader
    class="ledger-nav-border border-b bg-elevated/90 shadow-none backdrop-blur"
  >
    <template #left>
      <NuxtLink
        :to="ready && loggedIn ? '/app' : '/'"
        class="flex min-h-11 items-center gap-2 rounded-sm text-highlighted transition-opacity hover:opacity-75 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
        aria-label="Lift Ledger home"
      >
        <svg
          viewBox="0 0 512 512"
          class="size-9 shrink-0 text-highlighted"
          aria-hidden="true"
        >
          <g fill="currentColor">
            <rect x="56" y="244" width="400" height="24" />
            <rect
              x="136"
              y="168"
              width="40"
              height="176"
              class="ledger-plate-inner"
            />
            <rect
              x="336"
              y="168"
              width="40"
              height="176"
              class="ledger-plate-inner"
            />
            <rect
              x="96"
              y="168"
              width="40"
              height="176"
              class="ledger-plate-outer"
            />
            <rect
              x="376"
              y="168"
              width="40"
              height="176"
              class="ledger-plate-outer"
            />
            <rect
              x="56"
              y="168"
              width="40"
              height="176"
              class="ledger-plate-blue"
            />
            <rect
              x="416"
              y="168"
              width="40"
              height="176"
              class="ledger-plate-blue"
            />
          </g>
        </svg>
        <span class="ledger-heading text-xl font-semibold">Lift Ledger</span>
      </NuxtLink>
    </template>

    <NavMenu v-if="ready" :logged-in="loggedIn" horizontal />

    <template #right>
      <UColorModeButton />
      <NavUserMenu
        v-if="ready && loggedIn"
        :user="user"
        :logout-loading="logoutLoading"
        @logout="logout"
      />
    </template>

    <template #body>
      <NavMenu v-if="ready" :logged-in="loggedIn" />
    </template>
  </UHeader>
</template>
