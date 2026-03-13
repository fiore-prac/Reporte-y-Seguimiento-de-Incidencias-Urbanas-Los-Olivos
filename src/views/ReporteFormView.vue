<template>
  <div class="max-w-3xl mx-auto px-6 py-8 flex flex-col gap-6">
    <div class="flex items-center gap-4">
      <router-link :to="{ name: 'reportes-list' }">
        <Button icon="pi pi-arrow-left" severity="secondary" text rounded />
      </router-link>
      <div class="flex flex-col gap-1">
        <h1 class="text-2xl font-semibold text-surface-900 leading-tight">
          {{ isEdit ? 'Editar reporte' : 'Nuevo reporte' }}
        </h1>
        <p class="text-surface-500 leading-tight">
          {{ isEdit ? `Editando ${form.codigo}` : 'Registrar una nueva incidencia urbana' }}
        </p>
      </div>
    </div>

    <div class="bg-surface-0 rounded-2xl border border-surface-200 p-6 flex flex-col gap-6">
      <Fluid>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-5">
          <div class="flex flex-col gap-2">
            <label class="text-sm font-medium text-surface-700">Tipo de incidencia *</label>
            <Select
                v-model="form.tipoIncidencia"
                :options="tipoIncidenciaOptions"
                placeholder="Seleccionar"
                :invalid="!!errors.tipoIncidencia"
            />
            <small v-if="errors.tipoIncidencia" class="text-red-500">{{ errors.tipoIncidencia }}</small>
          </div>

          <div class="flex flex-col gap-2">
            <label class="text-sm font-medium text-surface-700">Prioridad *</label>
            <Select
                v-model="form.prioridad"
                :options="prioridadOptions"
                placeholder="Seleccionar"
                :invalid="!!errors.prioridad"
            />
            <small v-if="errors.prioridad" class="text-red-500">{{ errors.prioridad }}</small>
          </div>

          <div class="flex flex-col gap-2 md:col-span-2">
            <label class="text-sm font-medium text-surface-700">Descripción *</label>
            <Textarea
                v-model="form.descripcion"
                rows="3"
                placeholder="Describa la incidencia con detalle (mínimo 10 caracteres)"
                :invalid="!!errors.descripcion"
            />
            <small v-if="errors.descripcion" class="text-red-500">{{ errors.descripcion }}</small>
          </div>

          <div class="flex flex-col gap-2">
            <label class="text-sm font-medium text-surface-700">Ubicación *</label>
            <InputText
                v-model="form.ubicacion"
                placeholder="Dirección o punto de referencia"
                :invalid="!!errors.ubicacion"
            />
            <small v-if="errors.ubicacion" class="text-red-500">{{ errors.ubicacion }}</small>
          </div>

          <div class="flex flex-col gap-2">
            <label class="text-sm font-medium text-surface-700">Referencia</label>
            <InputText
                v-model="form.referencia"
                placeholder="Referencia adicional (opcional)"
                :maxlength="120"
            />
          </div>

          <div class="flex flex-col gap-2">
            <label class="text-sm font-medium text-surface-700">Fecha de registro *</label>
            <DatePicker
                v-model="form.fechaRegistro"
                dateFormat="dd/mm/yy"
                placeholder="Seleccionar fecha"
                :invalid="!!errors.fechaRegistro"
                showIcon
            />
            <small v-if="errors.fechaRegistro" class="text-red-500">{{ errors.fechaRegistro }}</small>
          </div>

          <div class="flex flex-col gap-2">
            <label class="text-sm font-medium text-surface-700">Estado *</label>
            <Select
                v-model="form.estadoActual"
                :options="estadoOptions"
                placeholder="Seleccionar"
                :invalid="!!errors.estadoActual"
            />
            <small v-if="errors.estadoActual" class="text-red-500">{{ errors.estadoActual }}</small>
          </div>

          <div class="flex flex-col gap-2">
            <label class="text-sm font-medium text-surface-700">Área responsable *</label>
            <Select
                v-model="form.areaResponsable"
                :options="areaOptions"
                placeholder="Seleccionar"
                :invalid="!!errors.areaResponsable"
            />
            <small v-if="errors.areaResponsable" class="text-red-500">{{ errors.areaResponsable }}</small>
          </div>

          <div class="flex flex-col gap-2">
            <label class="text-sm font-medium text-surface-700">Contacto del vecino</label>
            <InputText
                v-model="form.contactoVecino"
                placeholder="Nombre, teléfono o correo (opcional)"
                :maxlength="120"
            />
          </div>

          <div class="flex flex-col gap-2 md:col-span-2">
            <label class="text-sm font-medium text-surface-700">URL de evidencia</label>
            <InputText
                v-model="form.evidenciaUrl"
                placeholder="Enlace a foto (opcional)"
                :maxlength="200"
            />
          </div>
        </div>
      </Fluid>

      <div v-if="form.prioridad && form.fechaRegistro" class="flex items-center gap-3 p-4 bg-blue-50 rounded-xl border border-blue-200">
        <i class="pi pi-calendar-clock text-blue-600 text-lg!" />
        <div class="flex flex-col">
          <span class="text-sm font-medium text-blue-800">Fecha límite calculada</span>
          <span class="text-sm text-blue-600">{{ fechaLimitePreview }}</span>
        </div>
      </div>

      <div class="flex justify-end gap-3 pt-2 border-t border-surface-200">
        <router-link :to="{ name: 'reportes-list' }">
          <Button label="Cancelar" severity="secondary" outlined />
        </router-link>
        <Button :label="isEdit ? 'Actualizar' : 'Guardar'" icon="pi pi-check" :loading="saving" @click="handleSubmit" />
      </div>
    </div>
  </div>
</template>

<script setup>
/**
 * @component ReporteFormView
 * @description Formulario compartido para crear y editar reportes de incidencias urbanas.
 * En modo creación: genera código automático R-YYYY-NNNN, calcula fechaLimite según prioridad,
 * valida duplicados y crea una actualización inicial de tipo "Registro".
 * En modo edición: carga datos existentes y permite modificar campos base.
 * @route /reportes/nuevo (crear) | /reportes/:id/editar (editar)
 */

import { ref, reactive, computed, onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useToast } from 'primevue/usetoast';
import reportesService from '@/services/reportes.service.js';
import actualizacionesService from '@/services/actualizaciones.service.js';

const route = useRoute();
const router = useRouter();
const toast = useToast();

/**
 * Determina si el formulario está en modo edición basándose en la presencia del parámetro :id.
 */
const isEdit = computed(() => !!route.params.id);

const saving = ref(false);

const tipoIncidenciaOptions = ['Bache', 'Alumbrado', 'Basura', 'Ruido', 'Seguridad', 'Otros'];

const prioridadOptions = ['Baja', 'Media', 'Alta'];

const estadoOptions = ['Registrado', 'Asignado', 'En atencion', 'Resuelto', 'Cerrado'];

const areaOptions = ['Mantenimiento', 'Obras', 'Serenazgo', 'Fiscalizacion', 'Limpieza Publica'];

/**
 * Estado reactivo del formulario de reporte.
 */
const form = reactive({
  codigo: '',
  tipoIncidencia: '',
  descripcion: '',
  ubicacion: '',
  referencia: '',
  fechaRegistro: null,
  prioridad: '',
  estadoActual: '',
  areaResponsable: '',
  fechaLimite: '',
  contactoVecino: '',
  evidenciaUrl: '',
});

/**
 * Mensajes de error de validación por campo.
 */
const errors = reactive({
  tipoIncidencia: '',
  descripcion: '',
  ubicacion: '',
  fechaRegistro: '',
  prioridad: '',
  estadoActual: '',
  areaResponsable: '',
});

/**
 * Previsualización de la fecha límite calculada dinámicamente
 * según la prioridad y fecha de registro seleccionadas.
 */
const fechaLimitePreview = computed(() => {
  if (!form.prioridad || !form.fechaRegistro) return '';
  const fechaStr = formatDateToString(form.fechaRegistro);
  const limite = reportesService.calcularFechaLimite(fechaStr, form.prioridad);
  const [y, m, d] = limite.split('-');
  return `${d}/${m}/${y}`;
});

/**
 * Limpia todos los mensajes de error del formulario.
 */
const clearErrors = () => {
  Object.keys(errors).forEach((key) => (errors[key] = ''));
};

/**
 * Valida los campos obligatorios del formulario de reporte.
 * @returns true si todos los campos son válidos
 */
const validate = () => {
  clearErrors();
  let valid = true;

  if (!form.tipoIncidencia) {
    errors.tipoIncidencia = 'Seleccione un tipo de incidencia';
    valid = false;
  }

  if (!form.descripcion || form.descripcion.trim().length < 10) {
    errors.descripcion = 'La descripción debe tener al menos 10 caracteres';
    valid = false;
  }

  if (!form.ubicacion || form.ubicacion.trim().length < 5) {
    errors.ubicacion = 'La ubicación debe tener al menos 5 caracteres';
    valid = false;
  }

  if (!form.fechaRegistro) {
    errors.fechaRegistro = 'Seleccione la fecha de registro';
    valid = false;
  }

  if (!form.prioridad) {
    errors.prioridad = 'Seleccione una prioridad';
    valid = false;
  }

  if (!form.estadoActual) {
    errors.estadoActual = 'Seleccione un estado';
    valid = false;
  }

  if (!form.areaResponsable) {
    errors.areaResponsable = 'Seleccione un área responsable';
    valid = false;
  }

  return valid;
};

/**
 * Convierte un objeto Date a string con formato YYYY-MM-DD.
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

/**
 * Convierte un string YYYY-MM-DD a un objeto Date para el DatePicker.
 * @param dateStr - Fecha en formato YYYY-MM-DD
 * @returns Objeto Date o null
 */
const parseDateFromString = (dateStr) => {
  if (!dateStr) return null;
  const [year, month, day] = dateStr.split('-').map(Number);
  return new Date(year, month - 1, day);
};

/**
 * Procesa el envío del formulario. En modo creación: genera código, calcula fecha límite,
 * verifica duplicados, crea el reporte y registra la actualización inicial.
 * En modo edición: actualiza los datos base del reporte.
 * @returns {Promise<void>}
 */
const handleSubmit = async () => {
  if (!validate()) return;

  saving.value = true;

  try {
    const fechaStr = formatDateToString(form.fechaRegistro);
    const fechaLimite = reportesService.calcularFechaLimite(fechaStr, form.prioridad);

    const excludeId = isEdit.value ? Number(route.params.id) : null;
    const isDuplicado = await reportesService.checkDuplicado(
        form.tipoIncidencia,
        form.ubicacion,
        fechaStr,
        excludeId
    );

    if (isDuplicado) {
      toast.add({
        severity: 'error',
        summary: 'Duplicado',
        detail: 'Ya existe un reporte con el mismo tipo, ubicación y fecha',
        life: 4000,
      });
      saving.value = false;
      return;
    }

    const payload = {
      tipoIncidencia: form.tipoIncidencia,
      descripcion: form.descripcion.trim(),
      ubicacion: form.ubicacion.trim(),
      referencia: form.referencia.trim(),
      fechaRegistro: fechaStr,
      prioridad: form.prioridad,
      estadoActual: form.estadoActual,
      areaResponsable: form.areaResponsable,
      fechaLimite: fechaLimite,
      contactoVecino: form.contactoVecino.trim(),
      evidenciaUrl: form.evidenciaUrl.trim(),
    };

    if (isEdit.value) {
      payload.codigo = form.codigo;
      await reportesService.update(route.params.id, payload);
      toast.add({ severity: 'success', summary: 'Actualizado', detail: `Reporte ${form.codigo} actualizado`, life: 3000 });
    } else {
      payload.codigo = await reportesService.generateCodigo();
      const response = await reportesService.create(payload);

      await actualizacionesService.create({
        reporteId: response.data.id,
        fecha: fechaStr,
        accion: 'Registro',
        areaOrigen: 'Atencion al Vecino',
        areaDestino: '',
        nuevoEstado: 'Registrado',
        comentario: 'Reporte registrado por mesa de partes',
        evidenciaUrl: '',
      });

      toast.add({ severity: 'success', summary: 'Registrado', detail: `Reporte ${payload.codigo} registrado`, life: 3000 });
    }

    router.push({ name: 'reportes-list' });
  } catch {
    toast.add({ severity: 'error', summary: 'Error', detail: 'Ocurrió un error al guardar el reporte', life: 3000 });
  } finally {
    saving.value = false;
  }
};

/**
 * Carga los datos de un reporte existente para edición.
 * Solo se ejecuta si el formulario está en modo edición (route.params.id presente).
 * Redirige al listado si el reporte no se encuentra.
 * @returns {Promise<void>}
 */
const loadReporte = async () => {
  if (!isEdit.value) return;

  try {
    const response = await reportesService.getById(route.params.id);
    const data = response.data;
    form.codigo = data.codigo;
    form.tipoIncidencia = data.tipoIncidencia;
    form.descripcion = data.descripcion;
    form.ubicacion = data.ubicacion;
    form.referencia = data.referencia || '';
    form.fechaRegistro = parseDateFromString(data.fechaRegistro);
    form.prioridad = data.prioridad;
    form.estadoActual = data.estadoActual;
    form.areaResponsable = data.areaResponsable;
    form.fechaLimite = data.fechaLimite;
    form.contactoVecino = data.contactoVecino || '';
    form.evidenciaUrl = data.evidenciaUrl || '';
  } catch {
    toast.add({ severity: 'error', summary: 'Error', detail: 'No se pudo cargar el reporte', life: 3000 });
    router.push({ name: 'reportes-list' });
  }
};

onMounted(() => {
  loadReporte();
});
</script>