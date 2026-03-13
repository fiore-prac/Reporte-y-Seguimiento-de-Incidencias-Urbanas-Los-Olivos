import axios from 'axios';

/**
 * Instancia de Axios preconfigurada para comunicarse con la API REST de JSON Server.
 *
 * @example
 * import http from '@/api/http.js';
 * const response = await http.get('/reportes');
 */
const http = axios.create({
    baseURL: 'http://localhost:3000',
});

export default http;