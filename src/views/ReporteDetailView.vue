<template>
  <div class="max-w-4xl mx-auto px-6 py-8 flex flex-col gap-6">
    <div class="flex items-center gap-4">
      <router-link :to="{ name: 'reportes-list' }">
        <Button icon="pi pi-arrow-left" severity="secondary" text rounded />
      </router-link>
      <div class="flex flex-col gap-1 flex-1">
        <div class="flex items-center gap-3">
          <h1 class="text-2xl font-semibold text-surface-900 leading-tight">{{ reporte.codigo }}</h1>
          <Tag :value="reporte.estadoActual" :severity="getEstadoSeverity(reporte.estadoActual)" />
          <Tag :value="reporte.prioridad" :severity="getPrioridadSeverity(reporte.prioridad)" />
          <Tag v-if="isVencido" value="Vencido" severity="danger" />
        </div>
        <p class="text-surface-500 leading-tight">Detalle del reporte de incidencia</p>
      </div>
      <div class="flex gap-2">
        <router-link :to="{ name: 'reporte-edit', params: { id: reporte.id } }">
          <Button label="Editar" icon="pi pi-pencil" severity="secondary" outlined size="small" />
        </router-link>
      </div>
    </div>

    <div v-if="loadingReporte" class="flex justify-center py-16">
      <ProgressSpinner />
    </div>

    <template v-else>
      <div class="bg-surface-0 rounded-2xl border border-surface-200 p-6">
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <div class="flex flex-col gap-1">
            <span class="text-xs font-medium text-surface-400 uppercase tracking-wide">Tipo</span>
            <span class="text-sm text-surface-900 font-medium">{{ reporte.tipoIncidencia }}</span>
          </div>
          <div class="flex flex-col gap-1">
            <span class="text-xs font-medium text-surface-400 uppercase tracking-wide">Área responsable</span>
            <span class="text-sm text-surface-900 font-medium">{{ reporte.areaResponsable }}</span>
          </div>
          <div class="flex flex-col gap-1">
            <span class="text-xs font-medium text-surface-400 uppercase tracking-wide">Fecha registro</span>
            <span class="text-sm text-surface-900">{{ formatDate(reporte.fechaRegistro) }}</span>
          </div>
          <div class="flex flex-col gap-1">
            <span class="text-xs font-medium text-surface-400 uppercase tracking-wide">Fecha límite</span>
            <span class="text-sm text-surface-900">{{ formatDate(reporte.fechaLimite) }}</span>
          </div>
          <div class="flex flex-col gap-1">
            <span class="text-xs font-medium text-surface-400 uppercase tracking-wide">Ubicación</span>
            <span class="text-sm text-surface-900">{{ reporte.ubicacion }}</span>
          </div>
          <div v-if="reporte.referencia" class="flex flex-col gap-1">
            <span class="text-xs font-medium text-surface-400 uppercase tracking-wide">Referencia</span>
            <span class="text-sm text-surface-900">{{ reporte.referencia }}</span>
          </div>
          <div class="flex flex-col gap-1 md:col-span-2 lg:col-span-3">
            <span class="text-xs font-medium text-surface-400 uppercase tracking-wide">Descripción</span>
            <span class="text-sm text-surface-900">{{ reporte.descripcion }}</span>
          </div>
          <div v-if="reporte.contactoVecino" class="flex flex-col gap-1">
            <span class="text-xs font-medium text-surface-400 uppercase tracking-wide">Contacto vecino</span>
            <span class="text-sm text-surface-900">{{ reporte.contactoVecino }}</span>
          </div>
          <div v-if="reporte.evidenciaUrl" class="flex flex-col gap-1">
            <span class="text-xs font-medium text-surface-400 uppercase tracking-wide">Evidencia</span>
            <a :href="reporte.evidenciaUrl" target="_blank" class="text-sm text-primary underline">Ver evidencia</a>
          </div>
        </div>
      </div>

      <div class="flex items-center justify-between">
        <h2 class="text-xl font-semibold text-surface-900">Historial de actualizaciones</h2>
        <Button label="Registrar actualización" icon="pi pi-plus" size="small" @click="openActualizacionForm" />
      </div>

      <div v-if="loadingActualizaciones" class="flex justify-center py-8">
        <ProgressSpinner />
      </div>

      <div v-else-if="actualizaciones.length === 0" class="bg-surface-0 rounded-2xl border border-surface-200 p-8 text-center text-surface-500">
        No hay actualizaciones registradas.
      </div>

      <div v-else class="flex flex-col gap-4">
        <div
            v-for="act in actualizaciones"
            :key="act.id"
            class="bg-surface-0 rounded-2xl border border-surface-200 p-5 flex gap-4"
        >
          <div class="flex flex-col items-center">
            <div :class="getAccionIconBg(act.accion)" class="flex justify-center items-center h-10 w-10 rounded-full shrink-0">
              <i :class="getAccionIcon(act.accion)" class="text-surface-0 text-base!" />
            </div>
          </div>
          <div class="flex flex-col gap-2 flex-1">
            <div class="flex items-center gap-3 flex-wrap">
              <span class="font-medium text-surface-900">{{ act.accion }}</span>
              <Tag v-if="act.nuevoEstado" :value="act.nuevoEstado" :severity="getEstadoSeverity(act.nuevoEstado)" class="text-xs!" />
              <span class="text-sm text-surface-400 ml-auto">{{ formatDate(act.fecha) }}</span>
            </div>
            <div v-if="act.accion === 'Asignacion'" class="text-sm text-surface-600">
              <span class="font-medium">{{ act.areaOrigen }}</span>
              <i class="pi pi-arrow-right mx-2 text-xs!" />
              <span class="font-medium">{{ act.areaDestino }}</span>
            </div>
            <div v-else class="text-sm text-surface-600">
              <span>{{ act.areaOrigen }}</span>
            </div>
            <p v-if="act.comentario" class="text-sm text-surface-700">{{ act.comentario }}</p>
            <a v-if="act.evidenciaUrl" :href="act.evidenciaUrl" target="_blank" class="text-sm text-primary underline">Ver evidencia</a>
          </div>
        </div>
      </div>
    </template>

    <ActualizacionForm ref="actualizacionFormRef" :reporte="reporte" @saved="onActualizacionSaved" />
  </div>
</template>

<script setup>
/**
 * @component ReporteDetailView
 * @description Vista de detalle de un reporte de incidencia urbana.
 * Muestra el resumen completo del reporte en una tarjeta y el historial
 * de actualizaciones con iconos por tipo de acción.
 * Permite registrar nuevas actualizaciones mediante el componente ActualizacionForm.
 * @route /reportes/:id
 */

import { ref, computed, onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useToast } from 'primevue/usetoast';
import reportesService from '@/services/reportes.service.js';
import actualizacionesService from '@/services/actualizaciones.service.js';
import ActualizacionForm from '@/components/ActualizacionForm.vue';

const route = useRoute();
const router = useRouter();
const toast = useToast();

const reporte = ref({});

const actualizaciones = ref([]);

const loadingReporte = ref(true);

const loadingActualizaciones = ref(true);

const actualizacionFormRef = ref(null);

/**
 * Determina si el reporte está vencido comparando la fecha límite con la fecha actual.
 * Un reporte se considera vencido si la fecha de hoy es posterior a la fecha límite
 * y el estado no es "Resuelto" ni "Cerrado".
 */
const isVencido = computed(() => {
  if (!reporte.value.fechaLimite) return false;
  if (reporte.value.estadoActual === 'Resuelto' || reporte.value.estadoActual === 'Cerrado') return false;
  const hoy = new Date();
  hoy.setHours(0, 0, 0, 0);
  const limite = new Date(reporte.value.fechaLimite + 'T00:00:00');
  return hoy > limite;
});

/**
 * Obtiene los datos del reporte desde la API por su ID de ruta.
 * Redirige al listado si no se encuentra el reporte.
 * @returns {Promise<void>}
 */
const fetchReporte = async () => {
  loadingReporte.value = true;
  try {
    const response = await reportesService.getById(route.params.id);
    reporte.value = response.data;
  } catch {
    toast.add({ severity: 'error', summary: 'Error', detail: 'No se pudo cargar el reporte', life: 3000 });
    router.push({ name: 'reportes-list' });
  } finally {
    loadingReporte.value = false;
  }
};

/**
 * Obtiene el historial de actualizaciones del reporte, ordenadas por ID descendente.
 * @returns {Promise<void>}
 */
const fetchActualizaciones = async () => {
  loadingActualizaciones.value = true;
  try {
    const response = await actualizacionesService.getByReporteId(route.params.id);
    actualizaciones.value = response.data;
  } catch {
    toast.add({ severity: 'error', summary: 'Error', detail: 'No se pudieron cargar las actualizaciones', life: 3000 });
  } finally {
    loadingActualizaciones.value = false;
  }
};

/**
 * Abre el diálogo de ActualizacionForm para registrar una nueva actualización.
 */
const openActualizacionForm = () => {
  actualizacionFormRef.value.open();
};

/**
 * Callback ejecutado cuando se guarda una actualización exitosamente.
 * Refresca tanto el reporte como el historial de actualizaciones.
 */
const onActualizacionSaved = () => {
  fetchReporte();
  fetchActualizaciones();
};

/**
 * Retorna la severidad del Tag de PrimeVue según el estado del reporte.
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
 * Retorna la severidad del Tag según la prioridad.
 * @param prioridad - Prioridad del reporte
 * @returns Severidad para el componente Tag
 */
const getPrioridadSeverity = (prioridad) => {
  const map = { Baja: 'info', Media: 'warn', Alta: 'danger' };
  return map[prioridad] || 'secondary';
};

/**
 * Retorna la clase de ícono PrimeIcons según el tipo de acción.
 * @param accion - Tipo de acción de la actualización
 * @returns Clase CSS del ícono de PrimeIcons
 */
const getAccionIcon = (accion) => {
  const map = {
    Registro: 'pi pi-file-plus',
    Asignacion: 'pi pi-users',
    'Visita tecnica': 'pi pi-wrench',
    'Cambio de estado': 'pi pi-sync',
    Cierre: 'pi pi-check-circle',
  };
  return map[accion] || 'pi pi-circle';
};

/**
 * Retorna la clase CSS de color de fondo para el ícono de la acción.
 * @param accion - Tipo de acción de la actualización
 * @returns Clase Tailwind de background-color
 */
const getAccionIconBg = (accion) => {
  const map = {
    Registro: 'bg-blue-500',
    Asignacion: 'bg-orange-500',
    'Visita tecnica': 'bg-cyan-500',
    'Cambio de estado': 'bg-violet-500',
    Cierre: 'bg-green-500',
  };
  return map[accion] || 'bg-slate-500';
};

/**
 * Formatea una fecha de YYYY-MM-DD a DD/MM/YYYY para mostrar en la UI.
 * @param dateStr - Fecha en formato YYYY-MM-DD
 * @returns Fecha formateada como DD/MM/YYYY o cadena vacía
 */
const formatDate = (dateStr) => {
  if (!dateStr) return '';
  const [year, month, day] = dateStr.split('-');
  return `${day}/${month}/${year}`;
};

onMounted(() => {
  fetchReporte();
  fetchActualizaciones();
});
</script>