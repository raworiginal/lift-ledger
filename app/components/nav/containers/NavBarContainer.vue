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
            <rect x="60" y="244" width="392" height="24" />
            <rect x="130" y="218" width="12" height="76" />
            <rect x="370" y="218" width="12" height="76" />
            <rect
              x="142"
              y="144"
              width="52"
              height="224"
              class="ledger-plate-inner"
            />
            <rect
              x="318"
              y="144"
              width="52"
              height="224"
              class="ledger-plate-inner"
            />
            <rect
              x="94"
              y="190"
              width="36"
              height="132"
              class="ledger-plate-outer"
            />
            <rect
              x="382"
              y="190"
              width="36"
              height="132"
              class="ledger-plate-outer"
            />
            <rect
              x="64"
              y="212"
              width="30"
              height="88"
              class="ledger-plate-blue"
            />
            <rect
              x="418"
              y="212"
              width="30"
              height="88"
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
