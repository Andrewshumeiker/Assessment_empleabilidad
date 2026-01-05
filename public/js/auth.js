/* global request, store, saveConfig */

document.addEventListener('DOMContentLoaded', () => {
    // Config elements
    const baseUrlInput = document.getElementById('baseUrl');
    const apiKeyInput = document.getElementById('apiKey');
    const btnSaveConfig = document.getElementById('btnSaveConfig');

    if (baseUrlInput) baseUrlInput.value = store.baseUrl;
    if (apiKeyInput) apiKeyInput.value = store.apiKey;

    if (btnSaveConfig) {
        btnSaveConfig.onclick = () => saveConfig(baseUrlInput.value, apiKeyInput.value);
    }

    // Login logic
    const loginEmail = document.getElementById('loginEmail');
    const loginPass = document.getElementById('loginPass');
    const btnLogin = document.getElementById('btnLogin');

    if (btnLogin) {
        btnLogin.onclick = () => {
            const email = loginEmail.value.trim();
            const password = loginPass.value.trim();

            request('/auth/login', {
                method: 'POST',
                body: JSON.stringify({ email, password })
            })
                .then((resp) => {
                    store.token = resp.data.accessToken;
                    localStorage.setItem('token', store.token);
                    // Store user info if available
                    if (resp.data.user) {
                        localStorage.setItem('user', JSON.stringify(resp.data.user));
                    }
                    window.location.href = '/vacancies.html';
                })
                .catch(err => alert('Login falló: ' + err.message));
        };
    }

    // Registration logic
    const regName = document.getElementById('regName');
    const regEmail = document.getElementById('regEmail');
    const regPass = document.getElementById('regPass');
    const btnRegister = document.getElementById('btnRegister');

    if (btnRegister) {
        btnRegister.onclick = () => {
            request('/auth/register', {
                method: 'POST',
                body: JSON.stringify({
                    name: regName.value,
                    email: regEmail.value,
                    password: regPass.value
                })
            })
                .then(() => {
                    alert('Registro exitoso! Ahora inicia sesión.');
                    // Clear fields
                    regName.value = '';
                    regEmail.value = '';
                    regPass.value = '';
                })
                .catch(err => alert('Registro falló: ' + err.message));
        };
    }
});
