<template>
  <Dialog
      v-model:visible="visible"
      header="Registrar actualización"
      :modal="true"
      :style="{ width: '32rem' }"
      @hide="onHide"
  >
    <div class="flex flex-col gap-5 pt-2">
      <Fluid>
        <div class="flex flex-col gap-4">
          <div class="flex flex-col gap-2">
            <label class="text-sm font-medium text-surface-700">Acción *</label>
            <Select
                v-model="form.accion"
                :options="accionOptions"
                placeholder="Seleccionar acción"
                :invalid="!!errors.accion"
                @change="onAccionChange"
            />
            <small v-if="errors.accion" class="text-red-500">{{ errors.accion }}</small>
          </div>

          <div class="flex flex-col gap-2">
            <label class="text-sm font-medium text-surface-700">Fecha *</label>
            <DatePicker
                v-model="form.fecha"
                dateFormat="dd/mm/yy"
                placeholder="Seleccionar fecha"
                :invalid="!!errors.fecha"
                showIcon
            />
            <small v-if="errors.fecha" class="text-red-500">{{ errors.fecha }}</small>
          </div>

          <div class="flex flex-col gap-2">
            <label class="text-sm font-medium text-surface-700">Área origen *</label>
            <Select
                v-model="form.areaOrigen"
                :options="areaOptions"
                placeholder="Seleccionar"
            />
          </div>

          <div v-if="form.accion === 'Asignacion'" class="flex flex-col gap-2">
            <label class="text-sm font-medium text-surface-700">Área destino *</label>
            <Select
                v-model="form.areaDestino"
                :options="areaOptions"
                placeholder="Seleccionar área destino"
                :invalid="!!errors.areaDestino"
            />
            <small v-if="errors.areaDestino" class="text-red-500">{{ errors.areaDestino }}</small>
          </div>

          <div v-if="showNuevoEstado" class="flex flex-col gap-2">
            <label class="text-sm font-medium text-surface-700">Nuevo estado</label>
            <Select
                v-model="form.nuevoEstado"
                :options="estadoOptions"
                placeholder="Seleccionar estado"
            />
          </div>

          <div class="flex flex-col gap-2">
            <label class="text-sm font-medium text-surface-700">
              Comentario {{ form.accion === 'Cierre' ? '*' : '' }}
            </label>
            <Textarea
                v-model="form.comentario"
                rows="3"
                :placeholder="form.accion === 'Cierre' ? 'Obligatorio al cerrar (mín. 10 caracteres)' : 'Observaciones (opcional)'"
                :invalid="!!errors.comentario"
                :maxlength="200"
            />
            <div class="flex justify-between">
              <small v-if="errors.comentario" class="text-red-500">{{ errors.comentario }}</small>
              <small class="text-surface-400 ml-auto">{{ form.comentario.length }}/200</small>
            </div>
          </div>

          <div class="flex flex-col gap-2">
            <label class="text-sm font-medium text-surface-700">URL de evidencia</label>
            <InputText
                v-model="form.evidenciaUrl"
                placeholder="Enlace a foto o acta (opcional)"
                :maxlength="200"
            />
          </div>
        </div>
      </Fluid>
    </div>

    <template #footer>
      <Button label="Cancelar" severity="secondary" outlined @click="visible = false" />
      <Button label="Guardar" icon="pi pi-check" :loading="saving" @click="handleSubmit" />
    </template>
  </Dialog>
</template>

<script setup>
/**
 * @component ActualizacionForm
 * Componente de diálogo modal para registrar actualizaciones en el historial de un reporte.
 * Soporta las acciones: Asignación, Visita técnica, Cambio de estado y Cierre.
 * Al guardar, crea la actualización y aplica PATCH al reporte para reflejar cambios de estado/área.
 *
 * Props:
 *   reporte - Reporte al que se le registra la actualización
 * Emits:
 *   saved - Se emite cuando la actualización se guarda exitosamente
 * Exposes:
 *   open() - Método público para abrir el diálogo desde el componente padre
 */

import { ref, reactive, computed, watch } from 'vue';
import { useToast } from 'primevue/usetoast';
import actualizacionesService from '@/services/actualizaciones.service.js';
import reportesService from '@/services/reportes.service.js';

const props = defineProps({
  reporte: { type: Object, required: true },
});

const emit = defineEmits(['saved']);

const toast = useToast();

const visible = ref(false);
const saving = ref(false);

const accionOptions = ['Asignacion', 'Visita tecnica', 'Cambio de estado', 'Cierre'];
const areaOptions = ['Atencion al Vecino', 'Mantenimiento', 'Obras', 'Serenazgo', 'Fiscalizacion', 'Limpieza Publica'];
const estadoOptions = ['Registrado', 'Asignado', 'En atencion', 'Resuelto', 'Cerrado'];

/** Estado reactivo del formulario de actualización. */
const form = reactive({
  accion: '',
  fecha: null,
  areaOrigen: '',
  areaDestino: '',
  nuevoEstado: '',
  comentario: '',
  evidenciaUrl: '',
});

/** Mensajes de error de validación por campo. */
const errors = reactive({
  accion: '',
  fecha: '',
  areaDestino: '',
  comentario: '',
});

/**
 * Determina si el campo "Nuevo estado" debe mostrarse.
 * Solo visible para acciones de tipo "Visita técnica" o "Cambio de estado".
 */
const showNuevoEstado = computed(() =>
    form.accion === 'Visita tecnica' || form.accion === 'Cambio de estado'
);

/**
 * Manejador del cambio de acción. Resetea campos dependientes
 * y preestablece el nuevo estado según la acción seleccionada.
 */
const onAccionChange = () => {
  form.areaDestino = '';
  form.nuevoEstado = '';
  errors.areaDestino = '';
  errors.comentario = '';

  if (form.accion === 'Asignacion') {
    form.nuevoEstado = 'Asignado';
  } else if (form.accion === 'Cierre') {
    form.nuevoEstado = 'Cerrado';
  }
};

/** Limpia todos los mensajes de error del formulario. */
const clearErrors = () => {
  Object.keys(errors).forEach((key) => (errors[key] = ''));
};

/**
 * Valida los campos del formulario según reglas condicionales.
 * - Acción y fecha son siempre obligatorios
 * - Si acción es "Asignación", areaDestino es obligatorio y debe diferir de areaOrigen
 * - Si acción es "Cierre", comentario es obligatorio con mínimo 10 caracteres
 * @returns true si el formulario es válido
 */
const validate = () => {
  clearErrors();
  let valid = true;

  if (!form.accion) {
    errors.accion = 'Seleccione una acción';
    valid = false;
  }

  if (!form.fecha) {
    errors.fecha = 'Seleccione la fecha';
    valid = false;
  }

  if (form.accion === 'Asignacion') {
    if (!form.areaDestino) {
      errors.areaDestino = 'Seleccione el área destino';
      valid = false;
    } else if (form.areaDestino === form.areaOrigen) {
      errors.areaDestino = 'El área destino debe ser distinta al área origen';
      valid = false;
    }
  }

  if (form.accion === 'Cierre' && (!form.comentario || form.comentario.trim().length < 10)) {
    errors.comentario = 'El comentario es obligatorio al cerrar (mínimo 10 caracteres)';
    valid = false;
  }

  return valid;
};

/**
 * Convierte un objeto Date a string con formato YYYY-MM-DD.
 * @param date - Fecha a convertir (Date | null)
 * @returns Fecha formateada o cadena vacía si es null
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
 * Procesa el envío del formulario. Crea la actualización en la API
 * y aplica PATCH al reporte para reflejar cambios de estadoActual y/o areaResponsable.
 */
const handleSubmit = async () => {
  if (!validate()) return;

  saving.value = true;

  try {
    const payload = {
      reporteId: props.reporte.id,
      fecha: formatDateToString(form.fecha),
      accion: form.accion,
      areaOrigen: form.areaOrigen,
      areaDestino: form.areaDestino,
      nuevoEstado: form.nuevoEstado,
      comentario: form.comentario.trim(),
      evidenciaUrl: form.evidenciaUrl.trim(),
    };

    await actualizacionesService.create(payload);

    const patchData = {};

    if (form.accion === 'Asignacion') {
      patchData.areaResponsable = form.areaDestino;
      patchData.estadoActual = 'Asignado';
    } else if (form.accion === 'Cierre') {
      patchData.estadoActual = 'Cerrado';
    } else if (form.nuevoEstado) {
      patchData.estadoActual = form.nuevoEstado;
    }

    if (Object.keys(patchData).length > 0) {
      await reportesService.patch(props.reporte.id, patchData);
    }

    toast.add({ severity: 'success', summary: 'Registrado', detail: 'Actualización registrada', life: 3000 });
    visible.value = false;
    emit('saved');
  } catch {
    toast.add({ severity: 'error', summary: 'Error', detail: 'No se pudo registrar la actualización', life: 3000 });
  } finally {
    saving.value = false;
  }
};

/**
 * Abre el diálogo e inicializa el formulario con valores por defecto.
 * El área de origen se preestablece con el areaResponsable actual del reporte.
 */
const open = () => {
  form.accion = '';
  form.fecha = new Date();
  form.areaOrigen = props.reporte.areaResponsable || '';
  form.areaDestino = '';
  form.nuevoEstado = '';
  form.comentario = '';
  form.evidenciaUrl = '';
  clearErrors();
  visible.value = true;
};

/** Callback ejecutado al ocultar el diálogo. Limpia los errores de validación. */
const onHide = () => {
  clearErrors();
};

defineExpose({ open });
</script>