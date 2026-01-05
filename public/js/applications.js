/* global request, checkAuth, logout */

document.addEventListener('DOMContentLoaded', () => {
    checkAuth();
    document.getElementById('btnLogout').onclick = logout;

    const tableBody = document.querySelector('#appsTable tbody');
    const urlParams = new URLSearchParams(window.location.search);
    const vacancyId = urlParams.get('vacancyId');
    const pageInput = document.getElementById('pageInput');
    const btnPrev = document.getElementById('btnPrev');
    const btnNext = document.getElementById('btnNext');

    let currentPage = 1;
    const limit = 10;

    function loadApplications(page = 1) {
        let url = `/applications`;
        const params = new URLSearchParams();
        if (vacancyId) {
            params.set('vacancyId', vacancyId);
        }
        params.set('page', page);
        params.set('limit', limit);

        request(`${url}?${params.toString()}`)
            .then(resp => {
                // Handle paginated response
                const paginationData = resp.data || {};
                const list = paginationData.data || [];
                renderTable(list);
                if (paginationData.meta) updatePagination(paginationData.meta);
            })
            .catch(err => {
                console.error(err);
                tableBody.innerHTML = `<tr><td colspan="5">Error: ${err.message} (Probablemente no tienes permisos de GESTOR/ADMIN)</td></tr>`;
            });
    }

    function renderTable(data) {
        tableBody.innerHTML = '';
        if (!data || data.length === 0) {
            tableBody.innerHTML = '<tr><td colspan="5">No hay postulaciones.</td></tr>';
            return;
        }
        data.forEach(app => {
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td>${app.vacancy ? app.vacancy.title : 'N/A'}</td>
                <td>${app.user ? app.user.name : 'Unknown'}</td>
                <td>${app.user ? app.user.email : 'Unknown'}</td>
                <td>${new Date(app.appliedAt).toLocaleString()}</td>
                <td>${app.id}</td>
            `;
            tableBody.appendChild(tr);
        });
    }

    function updatePagination(meta) {
        currentPage = meta.page;
        pageInput.value = currentPage;
        btnPrev.disabled = currentPage <= 1;
        btnNext.disabled = currentPage >= meta.lastPage;
    }

    btnPrev.onclick = () => loadApplications(currentPage - 1);
    btnNext.onclick = () => loadApplications(currentPage + 1);

    if (vacancyId) {
        document.getElementById('subtitle').textContent = `Filtrando por Vacante ID: ${vacancyId}`;
    }

    loadApplications();
});
