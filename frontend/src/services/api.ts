import axios from 'axios';

const api = axios.create({
    // Mudando de 4000 para 3001, que é onde seu backend está agora
    baseURL: 'http://localhost:3001',
});

export default api;