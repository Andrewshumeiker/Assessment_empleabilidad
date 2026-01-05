/* eslint-disable no-console */
const store = {
    baseUrl: localStorage.getItem('baseUrl') || 'http://localhost:3000',
    apiKey: localStorage.getItem('apiKey') || 'super-secret-api-key',
    token: localStorage.getItem('token') || ''
};

function saveConfig(baseUrl, apiKey) {
    store.baseUrl = baseUrl.trim();
    store.apiKey = apiKey.trim();
    localStorage.setItem('baseUrl', store.baseUrl);
    localStorage.setItem('apiKey', store.apiKey);
    alert('Configuración guardada!');
}

function authHeaders() {
    const headers = {
        'Content-Type': 'application/json',
        'x-api-key': store.apiKey
    };
    if (store.token) headers.Authorization = `Bearer ${store.token}`;
    return headers;
}

function request(path, options = {}) {
    return fetch(`${store.baseUrl}${path}`, {
        ...options,
        headers: { ...(options.headers || {}), ...authHeaders() }
    })
        .then(async (res) => {
            // Si es 204 No Content, no intentar parsear json
            if (res.status === 204) return {};

            const data = await res.json().catch(() => ({}));
            if (!res.ok) {
                const msg = data?.message || data?.error || res.statusText;
                if (res.status === 401) {
                    // Prevent redirect loop
                    if (!window.location.pathname.includes('login.html')) {
                        alert('Sesión expirada o inválida. Por favor, inicia sesión nuevamente.');
                        localStorage.removeItem('token');
                        window.location.href = '/login.html';
                    }
                }
                return Promise.reject({ status: res.status, message: msg, data });
            }
            return data;
        });
}

function logout() {
    localStorage.removeItem('token');
    window.location.href = '/login.html';
}

function checkAuth() {
    if (!store.token) {
        window.location.href = '/login.html';
    }
}
