import http from '@/api/http.js';

/**
 * Reporte de incidencia urbana.
 *
 * interface Reporte {
 *   id: number                                                                    // Identificador único (generado por JSON Server)
 *   codigo: string                                                                // Código autogenerado con formato R-YYYY-NNNN
 *   tipoIncidencia: 'Bache' | 'Alumbrado' | 'Basura' | 'Ruido' | 'Seguridad' | 'Otros'
 *   descripcion: string                                                           // Mínimo 10 caracteres
 *   ubicacion: string                                                             // Dirección o punto de referencia (mínimo 5 caracteres)
 *   referencia: string                                                            // Opcional, máximo 120 caracteres
 *   fechaRegistro: string                                                         // Formato YYYY-MM-DD
 *   prioridad: 'Baja' | 'Media' | 'Alta'
 *   estadoActual: 'Registrado' | 'Asignado' | 'En atencion' | 'Resuelto' | 'Cerrado'
 *   areaResponsable: 'Mantenimiento' | 'Obras' | 'Serenazgo' | 'Fiscalizacion' | 'Limpieza Publica'
 *   fechaLimite: string                                                           // Calculada según prioridad, formato YYYY-MM-DD
 *   contactoVecino: string                                                        // Opcional, máximo 120 caracteres
 *   evidenciaUrl: string                                                          // Opcional, máximo 200 caracteres
 * }
 */

const endpoint = '/reportes';

/**
 * Obtiene todos los reportes de incidencias.
 * @returns Lista de reportes desde la API
 */
const getAll = () => http.get(endpoint);

/**
 * Obtiene un reporte por su ID.
 * @param id - ID del reporte a buscar (number | string)
 * @returns Reporte encontrado
 */
const getById = (id) => http.get(`${endpoint}/${id}`);

/**
 * Crea un nuevo reporte de incidencia.
 * @param data - Datos del reporte sin el ID
 * @returns Reporte creado con ID asignado
 */
const create = (data) => http.post(endpoint, data);

/**
 * Actualiza completamente un reporte existente (PUT).
 * @param id - ID del reporte a actualizar
 * @param data - Datos completos del reporte
 * @returns Reporte actualizado
 */
const update = (id, data) => http.put(`${endpoint}/${id}`, data);

/**
 * Actualiza parcialmente un reporte existente (PATCH).
 * Se utiliza para actualizar solo estadoActual y/o areaResponsable tras una actualización.
 * @param id - ID del reporte a parchear
 * @param data - Campos parciales a actualizar
 * @returns Reporte parcheado
 */
const patch = (id, data) => http.patch(`${endpoint}/${id}`, data);

/**
 * Elimina un reporte por su ID.
 * @param id - ID del reporte a eliminar
 */
const remove = (id) => http.delete(`${endpoint}/${id}`);

/**
 * Genera automáticamente el código del próximo reporte con formato R-YYYY-NNNN.
 * Recorre todos los reportes existentes para encontrar el correlativo más alto del año actual
 * y le suma 1. Si no existen reportes del año actual, inicia en 0001.
 * @returns Código generado (ej: "R-2026-0013")
 *
 * @example
 * const codigo = await generateCodigo();
 * console.log(codigo); // "R-2026-0011"
 */
const generateCodigo = async () => {
    const currentYear = new Date().getFullYear();
    const response = await getAll();
    const reportes = response.data;

    let maxCorrelativo = 0;

    reportes.forEach((r) => {
        if (!r.codigo) return;
        const parts = r.codigo.split('-');
        const year = parseInt(parts[1]);
        const correlativo = parseInt(parts[2]);

        if (year === currentYear && correlativo > maxCorrelativo) {
            maxCorrelativo = correlativo;
        }
    });

    return `R-${currentYear}-${String(maxCorrelativo + 1).padStart(4, '0')}`;
};

/**
 * Calcula la fecha límite de atención según la prioridad del reporte.
 * - Alta: 2 días
 * - Media: 5 días
 * - Baja: 10 días
 * @param fechaRegistro - Fecha de registro en formato YYYY-MM-DD
 * @param prioridad - 'Alta' | 'Media' | 'Baja'
 * @returns Fecha límite calculada en formato YYYY-MM-DD
 *
 * @example
 * calcularFechaLimite('2026-03-01', 'Alta'); // "2026-03-03"
 * calcularFechaLimite('2026-03-01', 'Baja'); // "2026-03-11"
 */
const calcularFechaLimite = (fechaRegistro, prioridad) => {
    const dias = { Alta: 2, Media: 5, Baja: 10 };
    const fecha = new Date(fechaRegistro + 'T00:00:00');
    fecha.setDate(fecha.getDate() + (dias[prioridad] || 10));
    const y = fecha.getFullYear();
    const m = String(fecha.getMonth() + 1).padStart(2, '0');
    const d = String(fecha.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
};

/**
 * Verifica si ya existe un reporte duplicado con el mismo tipo de incidencia,
 * ubicación y fecha de registro. La comparación de ubicación es case-insensitive.
 * @param tipoIncidencia - Tipo de incidencia a verificar
 * @param ubicacion - Ubicación a verificar
 * @param fechaRegistro - Fecha de registro en formato YYYY-MM-DD
 * @param excludeId - ID del reporte a excluir (para edición), puede ser null
 * @returns true si existe un duplicado, false en caso contrario
 */
const checkDuplicado = async (tipoIncidencia, ubicacion, fechaRegistro, excludeId) => {
    const response = await getAll();
    return response.data.some(
        (r) =>
            r.tipoIncidencia === tipoIncidencia &&
            r.ubicacion.trim().toLowerCase() === ubicacion.trim().toLowerCase() &&
            r.fechaRegistro === fechaRegistro &&
            r.id !== excludeId
    );
};

export default {
    getAll,
    getById,
    create,
    update,
    patch,
    remove,
    generateCodigo,
    calcularFechaLimite,
    checkDuplicado,
};