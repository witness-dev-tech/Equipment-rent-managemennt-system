import axios from 'axios';

const API = axios.create({ 
  baseURL: 'http://localhost:5000/api',
  withCredentials: true // CRITICAL: Allows the browser to send and receive cookies/session IDs
});

export default API;