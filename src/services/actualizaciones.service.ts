import http from '@/api/http.js';

/**
 * Actualización del historial de un reporte de incidencia.
 *
 * interface Actualizacion {
 *   id: number                                                                    // Identificador único (generado por JSON Server)
 *   reporteId: number                                                             // Clave foránea hacia el Reporte asociado
 *   fecha: string                                                                 // Formato YYYY-MM-DD
 *   accion: 'Registro' | 'Asignacion' | 'Visita tecnica' | 'Cambio de estado' | 'Cierre'
 *   areaOrigen: string                                                            // Área que origina la actualización
 *   areaDestino: string                                                           // Área destino (obligatorio en Asignación)
 *   nuevoEstado: string                                                           // Nuevo estado del reporte tras la actualización
 *   comentario: string                                                            // Obligatorio en Cierre, máximo 200 caracteres
 *   evidenciaUrl: string                                                          // URL de foto o acta adjunta (opcional, máximo 200 caracteres)
 * }
 */

const endpoint = '/actualizaciones';

/**
 * Obtiene todas las actualizaciones de un reporte específico, ordenadas por ID descendente.
 * @param reporteId - ID del reporte asociado
 * @returns Lista de actualizaciones del reporte
 */
const getByReporteId = (reporteId) =>
    http.get(`${endpoint}?reporteId=${reporteId}&_sort=id&_order=desc`);

/**
 * Crea una nueva actualización en el historial de un reporte.
 * @param data - Datos de la actualización sin el ID
 * @returns Actualización creada con ID asignado
 */
const create = (data) => http.post(endpoint, data);

/**
 * Elimina una actualización por su ID.
 * @param id - ID de la actualización a eliminar
 */
const remove = (id) => http.delete(`${endpoint}/${id}`);

export default {
    getByReporteId,
    create,
    remove,
};