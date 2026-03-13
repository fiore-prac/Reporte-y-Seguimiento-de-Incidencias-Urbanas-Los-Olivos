<template>
  <div class="max-w-7xl mx-auto px-6 py-8 flex flex-col gap-6">
    <div class="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
      <div class="flex flex-col gap-1">
        <h1 class="text-2xl font-semibold text-surface-900 leading-tight">Reportes de Incidencias</h1>
        <p class="text-surface-500 leading-tight">Gestión y seguimiento de incidencias urbanas</p>
      </div>
      <router-link :to="{ name: 'reporte-create' }">
        <Button label="Nuevo reporte" icon="pi pi-plus" />
      </router-link>
    </div>

    <div class="flex flex-col gap-4">
      <div class="flex flex-col md:flex-row md:items-center gap-3">
        <IconField class="w-full md:w-80">
          <InputIcon class="pi pi-search" />
          <InputText v-model="searchQuery" placeholder="Buscar por código o ubicación" class="w-full" />
        </IconField>
        <Button
            :label="showFilters ? 'Ocultar filtros' : 'Filtros'"
            :icon="showFilters ? 'pi pi-filter-slash' : 'pi pi-filter'"
            severity="secondary"
            outlined
            size="small"
            @click="showFilters = !showFilters"
        />
        <Button
            v-if="hasActiveFilters"
            label="Limpiar"
            icon="pi pi-times"
            severity="secondary"
            text
            size="small"
            @click="clearFilters"
        />
      </div>

      <div v-if="showFilters" class="bg-surface-0 rounded-2xl border border-surface-200 p-4">
        <div class="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-3">
          <Select
              v-model="filters.estadoActual"
              :options="estadoOptions"
              placeholder="Estado"
              showClear
              class="w-full"
          />
          <Select
              v-model="filters.prioridad"
              :options="prioridadOptions"
              placeholder="Prioridad"
              showClear
              class="w-full"
          />
          <Select
              v-model="filters.tipoIncidencia"
              :options="tipoIncidenciaOptions"
              placeholder="Tipo"
              showClear
              class="w-full"
          />
          <Select
              v-model="filters.areaResponsable"
              :options="areaOptions"
              placeholder="Área"
              showClear
              class="w-full"
          />
          <div class="flex gap-2">
            <DatePicker
                v-model="filters.fechaDesde"
                placeholder="Desde"
                dateFormat="dd/mm/yy"
                showIcon
                class="w-full"
            />
            <DatePicker
                v-model="filters.fechaHasta"
                placeholder="Hasta"
                dateFormat="dd/mm/yy"
                showIcon
                class="w-full"
            />
          </div>
        </div>
      </div>
    </div>

    <div v-if="loading" class="flex justify-center py-16">
      <ProgressSpinner />
    </div>

    <div v-else-if="filteredReportes.length === 0" class="bg-surface-0 rounded-2xl border border-surface-200 p-12 text-center text-surface-500">
      No se encontraron reportes.
    </div>

    <div v-else class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      <div
          v-for="reporte in paginatedReportes"
          :key="reporte.id"
          class="bg-surface-0 rounded-2xl border border-surface-200 overflow-hidden flex flex-col shadow-sm hover:shadow-md transition-shadow"
      >
        <div class="relative">
          <img
              v-if="reporte.evidenciaUrl"
              :src="reporte.evidenciaUrl"
              alt="Imagen de incidencia urbana"
              class="w-full h-48 object-cover"
          />
          <div
              v-else
              class="w-full h-48 bg-surface-100 flex items-center justify-center"
          >
            <i class="pi pi-image text-4xl! text-surface-300" />
          </div>

          <Tag
              v-if="isVencido(reporte)"
              value="Vencido"
              severity="danger"
              class="absolute top-3 left-3"
          />

          <div class="absolute top-3 right-3 flex gap-1">
            <router-link :to="{ name: 'reporte-detail', params: { id: reporte.id } }">
              <Button icon="pi pi-eye" severity="secondary" rounded size="small" class="bg-surface-0/80! backdrop-blur-sm" />
            </router-link>
            <router-link :to="{ name: 'reporte-edit', params: { id: reporte.id } }">
              <Button icon="pi pi-pencil" severity="secondary" rounded size="small" class="bg-surface-0/80! backdrop-blur-sm" />
            </router-link>
            <Button icon="pi pi-trash" severity="danger" rounded size="small" class="bg-surface-0/80! backdrop-blur-sm" @click="confirmDelete(reporte)" />
          </div>
        </div>

        <div class="p-5 flex flex-col gap-3 flex-1">
          <div class="flex items-center justify-between">
            <span class="text-primary font-semibold text-sm">{{ reporte.codigo }}</span>
            <Tag :value="reporte.tipoIncidencia" :severity="getTipoSeverity(reporte.tipoIncidencia)" class="text-xs!" />
          </div>

          <p class="text-surface-900 font-medium leading-snug line-clamp-2">{{ reporte.descripcion }}</p>

          <div class="flex flex-col gap-2 text-sm mt-auto">
            <div class="flex items-start gap-2">
              <span class="text-surface-500 font-medium shrink-0 w-20">Ubicación:</span>
              <span class="text-surface-700 line-clamp-1">{{ reporte.ubicacion }}</span>
            </div>
            <div class="flex items-center gap-2">
              <span class="text-surface-500 font-medium shrink-0 w-20">Prioridad:</span>
              <Tag :value="reporte.prioridad" :severity="getPrioridadSeverity(reporte.prioridad)" class="text-xs!" />
            </div>
            <div class="flex items-center gap-2">
              <span class="text-surface-500 font-medium shrink-0 w-20">Estado:</span>
              <Tag :value="reporte.estadoActual" :severity="getEstadoSeverity(reporte.estadoActual)" class="text-xs!" />
            </div>
            <div class="flex items-center gap-2">
              <span class="text-surface-500 font-medium shrink-0 w-20">Reporte:</span>
              <span class="text-surface-700">{{ formatDateLong(reporte.fechaRegistro) }}</span>
            </div>
            <div class="flex items-center gap-2">
              <span class="text-surface-500 font-medium shrink-0 w-20">Límite:</span>
              <span :class="isVencido(reporte) ? 'text-red-600 font-medium' : 'text-surface-700'">
                {{ formatDateLong(reporte.fechaLimite) }}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div v-if="filteredReportes.length > pageSize" class="flex justify-center">
      <Paginator
          :rows="pageSize"
          :totalRecords="filteredReportes.length"
          :first="first"
          @page="onPage"
          :rowsPerPageOptions="[6, 9, 12]"
      />
    </div>
  </div>
</template>

<script setup>
/**
 * @component ReportesListView
 * @description Vista principal de listado de reportes en formato cards con imagen.
 * Incluye búsqueda por código/ubicación, filtros combinados (estado, prioridad, tipo,
 * área, rango de fechas), paginación, indicador de vencido y acciones (ver, editar, eliminar).
 * @route /reportes
 */

import { ref, reactive, computed, onMounted } from 'vue';
import { useConfirm } from 'primevue/useconfirm';
import { useToast } from 'primevue/usetoast';
import reportesService from '@/services/reportes.service.js';

const confirm = useConfirm();
const toast = useToast();

const reportes = ref([]);

const searchQuery = ref('');

const loading = ref(false);

const showFilters = ref(false);

const first = ref(0);

const pageSize = ref(6);

/**
 * Estado reactivo de los filtros combinados del listado.
 */
const filters = reactive({
  estadoActual: null,
  prioridad: null,
  tipoIncidencia: null,
  areaResponsable: null,
  fechaDesde: null,
  fechaHasta: null,
});

const estadoOptions = ['Registrado', 'Asignado', 'En atencion', 'Resuelto', 'Cerrado'];

const prioridadOptions = ['Baja', 'Media', 'Alta'];

const tipoIncidenciaOptions = ['Bache', 'Alumbrado', 'Basura', 'Ruido', 'Seguridad', 'Otros'];

const areaOptions = ['Mantenimiento', 'Obras', 'Serenazgo', 'Fiscalizacion', 'Limpieza Publica'];

/**
 * Indica si hay al menos un filtro activo para mostrar el botón "Limpiar".
 */
const hasActiveFilters = computed(() =>
    filters.estadoActual || filters.prioridad || filters.tipoIncidencia ||
    filters.areaResponsable || filters.fechaDesde || filters.fechaHasta
);

/**
 * Resetea todos los filtros a su valor por defecto (null).
 */
const clearFilters = () => {
  filters.estadoActual = null;
  filters.prioridad = null;
  filters.tipoIncidencia = null;
  filters.areaResponsable = null;
  filters.fechaDesde = null;
  filters.fechaHasta = null;
};

/**
 * Lista de reportes filtrada por búsqueda de texto y filtros combinados.
 * La búsqueda opera sobre código y ubicación (case-insensitive).
 */
const filteredReportes = computed(() => {
  let result = reportes.value;

  const query = searchQuery.value.trim().toLowerCase();
  if (query) {
    result = result.filter(
        (r) =>
            r.codigo.toLowerCase().includes(query) ||
            r.ubicacion.toLowerCase().includes(query)
    );
  }

  if (filters.estadoActual) {
    result = result.filter((r) => r.estadoActual === filters.estadoActual);
  }
  if (filters.prioridad) {
    result = result.filter((r) => r.prioridad === filters.prioridad);
  }
  if (filters.tipoIncidencia) {
    result = result.filter((r) => r.tipoIncidencia === filters.tipoIncidencia);
  }
  if (filters.areaResponsable) {
    result = result.filter((r) => r.areaResponsable === filters.areaResponsable);
  }
  if (filters.fechaDesde) {
    const desde = formatDateToString(filters.fechaDesde);
    result = result.filter((r) => r.fechaRegistro >= desde);
  }
  if (filters.fechaHasta) {
    const hasta = formatDateToString(filters.fechaHasta);
    result = result.filter((r) => r.fechaRegistro <= hasta);
  }

  return result;
});

/**
 * Subconjunto de reportes filtrados según la página actual del Paginator.
 */
const paginatedReportes = computed(() => {
  const start = first.value;
  return filteredReportes.value.slice(start, start + pageSize.value);
});

/**
 * Manejador del evento de cambio de página del Paginator.
 * @param event - Evento de paginación de PrimeVue
 */
const onPage = (event) => {
  first.value = event.first;
  pageSize.value = event.rows;
};

/**
 * Obtiene todos los reportes desde la API y los almacena en el estado reactivo.
 * @returns {Promise<void>}
 */
const fetchReportes = async () => {
  loading.value = true;
  try {
    const response = await reportesService.getAll();
    reportes.value = response.data;
  } catch {
    toast.add({ severity: 'error', summary: 'Error', detail: 'No se pudieron cargar los reportes', life: 3000 });
  } finally {
    loading.value = false;
  }
};

/**
 * Muestra un diálogo de confirmación antes de eliminar un reporte.
 * Si se confirma, elimina el reporte y refresca la lista.
 * @param reporte - Reporte a eliminar
 */
const confirmDelete = (reporte) => {
  confirm.require({
    message: `¿Está seguro de eliminar el reporte ${reporte.codigo}?`,
    header: 'Confirmar eliminación',
    icon: 'pi pi-exclamation-triangle',
    rejectLabel: 'Cancelar',
    acceptLabel: 'Eliminar',
    rejectClass: 'p-button-secondary p-button-outlined',
    acceptClass: 'p-button-danger',
    accept: async () => {
      try {
        await reportesService.remove(reporte.id);
        toast.add({ severity: 'success', summary: 'Eliminado', detail: `Reporte ${reporte.codigo} eliminado`, life: 3000 });
        await fetchReportes();
      } catch {
        toast.add({ severity: 'error', summary: 'Error', detail: 'No se pudo eliminar el reporte', life: 3000 });
      }
    },
  });
};

/**
 * Determina si un reporte está vencido (fecha límite superada y no resuelto/cerrado).
 * @param reporte - Reporte a evaluar
 * @returns true si el reporte está vencido
 */
const isVencido = (reporte) => {
  if (reporte.estadoActual === 'Resuelto' || reporte.estadoActual === 'Cerrado') return false;
  const hoy = new Date();
  hoy.setHours(0, 0, 0, 0);
  const limite = new Date(reporte.fechaLimite + 'T00:00:00');
  return hoy > limite;
};

/**
 * Retorna la severidad del Tag según el tipo de incidencia.
 * @param tipo - Tipo de incidencia
 * @returns Severidad para el componente Tag de PrimeVue
 */
const getTipoSeverity = (tipo) => {
  const map = {
    Bache: 'warn',
    Alumbrado: 'info',
    Basura: 'secondary',
    Ruido: 'contrast',
    Seguridad: 'danger',
    Otros: 'secondary',
  };
  return map[tipo] || 'secondary';
};

/**
 * Retorna la severidad del Tag según la prioridad.
 * @param prioridad - Prioridad del reporte
 * @returns Severidad para el componente Tag
 */
const getPrioridadSeverity = (prioridad) => {
  const map = { Baja: 'info', Media: 'warn', Alta: 'danger' };
  return map[prioridad] || 'secondary';
};

/**
 * Retorna la severidad del Tag según el estado actual.
 * @param estado - Estado del reporte
 * @returns Severidad para el componente Tag
 */
const getEstadoSeverity = (estado) => {
  const map = {
    Registrado: 'info',
    Asignado: 'warn',
    'En atencion': 'warn',
    Resuelto: 'success',
    Cerrado: 'secondary',
  };
  return map[estado] || 'secondary';
};

/**
 * Formatea una fecha YYYY-MM-DD a formato legible en español peruano (ej: "01 feb 2026").
 * @param dateStr - Fecha en formato YYYY-MM-DD
 * @returns Fecha formateada o cadena vacía
 */
const formatDateLong = (dateStr) => {
  if (!dateStr) return '';
  const [year, month, day] = dateStr.split('-').map(Number);
  const date = new Date(year, month - 1, day);
  return date.toLocaleDateString('es-PE', { day: '2-digit', month: 'short', year: 'numeric' });
};

/**
 * Convierte un objeto Date a string YYYY-MM-DD para comparación con filtros.
 * @param date - Fecha a convertir
 * @returns Fecha formateada o cadena vacía
 */
const formatDateToString = (date) => {
  if (!date) return '';
  const d = new Date(date);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
};

onMounted(() => {
  fetchReportes();
});
</script>