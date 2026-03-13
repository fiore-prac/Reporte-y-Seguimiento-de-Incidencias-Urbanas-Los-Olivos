<template>
  <div class="min-h-screen bg-surface-50">
    <div class="bg-surface-0 border-b border-surface-200">
      <div class="max-w-7xl mx-auto px-6 py-4 flex items-center gap-4">
        <div class="flex items-center gap-3">
          <div class="flex justify-center items-center h-10 w-10 bg-primary rounded-lg">
            <i class="pi pi-map-marker text-surface-0 text-xl! leading-none!" />
          </div>
          <div class="flex flex-col">
            <span class="text-lg font-semibold text-surface-900 leading-tight">Incidencias Urbanas</span>
            <span class="text-xs text-surface-500 leading-tight">Municipalidad de Los Olivos</span>
          </div>
        </div>
        <div class="ml-auto">
          <router-link :to="{ name: 'reportes-list' }">
            <Button label="Reportes" icon="pi pi-list" text size="small" />
          </router-link>
        </div>
      </div>
    </div>
    <Toast />
    <ConfirmDialog />
    <router-view />
  </div>
</template>

<script setup>
</script>