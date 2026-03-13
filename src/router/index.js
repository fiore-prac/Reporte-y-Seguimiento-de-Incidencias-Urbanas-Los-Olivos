import { createRouter, createWebHistory } from 'vue-router';

/**
 * Definición de rutas de la aplicación.
 * - /                      → Redirige a /reportes
 * - /reportes              → Listado de reportes (cards con filtros y búsqueda)
 * - /reportes/nuevo        → Formulario de creación de reporte
 * - /reportes/:id/editar   → Formulario de edición de reporte existente
 * - /reportes/:id          → Detalle del reporte con historial de actualizaciones
 */
const routes = [
    {
        path: '/',
        redirect: '/reportes',
    },
    {
        path: '/reportes',
        name: 'reportes-list',
        component: () => import('@/views/ReportesListView.vue'),
    },
    {
        path: '/reportes/nuevo',
        name: 'reporte-create',
        component: () => import('@/views/ReporteFormView.vue'),
    },
    {
        path: '/reportes/:id/editar',
        name: 'reporte-edit',
        component: () => import('@/views/ReporteFormView.vue'),
    },
    {
        path: '/reportes/:id',
        name: 'reporte-detail',
        component: () => import('@/views/ReporteDetailView.vue'),
    },
];

/**
 * Instancia del router de Vue con modo History (URLs limpias sin hash).
 */
const router = createRouter({
    history: createWebHistory(),
    routes,
});

export default router;