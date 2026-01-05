/* global request, checkAuth, logout */

document.addEventListener('DOMContentLoaded', () => {
    checkAuth();

    const btnLogout = document.getElementById('btnLogout');
    if (btnLogout) btnLogout.onclick = logout;

    // Load available vacancies
    const vacanciesContainer = document.getElementById('vacancies');
    const filterTech = document.getElementById('filterTech');
    const filterSen = document.getElementById('filterSen');
    const btnList = document.getElementById('btnListVacancies');

    function loadVacancies() {
        const params = new URLSearchParams();
        if (filterTech && filterTech.value) params.set('technology', filterTech.value);
        if (filterSen && filterSen.value) params.set('seniority', filterSen.value);

        request(`/vacancies?${params.toString()}`)
            .then(resp => renderVacancies(resp.data))
            .catch(err => alert('Error cargando vacantes: ' + err.message));
    }

    function renderVacancies(items) {
        vacanciesContainer.innerHTML = '';
        if (!items || items.length === 0) {
            vacanciesContainer.innerHTML = '<p class="muted">(Sin resultados)</p>';
            return;
        }
        items.forEach(v => {
            const el = document.createElement('div');
            el.className = 'card vacancy-card';
            el.innerHTML = `
          <h3>${v.title} <span class="muted" style="font-size: 0.8em; float: right">${v.company} (${v.location})</span></h3>
          <p>${v.description}</p>
          <div class="tags">
            <span class="tag">${v.modality}</span>
            <span class="tag">${v.seniority}</span>
            <span class="tag">Cupo: ${v.maxApplicants}</span>
            <span class="tag" style="background: #e0f7fa; color: #006064;">$ ${v.salaryRange}</span>
            ${v.isActive ? '<span class="tag success">Activa</span>' : '<span class="tag danger">Inactiva</span>'}
          </div>
          <div class="actions" style="margin-top: 10px;">
             <!-- <a href="/vacancies-details.html?id=${v.id}">Ver detalles</a> -->
             <button onclick="applyToVacancy('${v.id}')">Postularme</button>
             <button onclick="viewApplications('${v.id}')" style="background:#444">Ver Postulaciones (Gestor)</button>
          </div>
        `;
            vacanciesContainer.appendChild(el);
        });
    }

    if (btnList) btnList.onclick = loadVacancies;

    if (btnList) btnList.onclick = loadVacancies;

    // Handle vacancy creation form
    if (btnCombineCreate) {
        btnCombineCreate.onclick = () => {
            request('/vacancies', {
                method: 'POST',
                body: JSON.stringify({
                    title: document.getElementById('vTitle').value,
                    description: document.getElementById('vDesc').value,
                    technologies: document.getElementById('vTech').value,
                    seniority: document.getElementById('vSeniority').value,
                    softSkills: document.getElementById('vSoft').value,
                    location: document.getElementById('vLocation').value,
                    modality: document.getElementById('vModality').value,
                    salaryRange: document.getElementById('vSalary').value,
                    company: document.getElementById('vCompany').value,
                    maxApplicants: Number(document.getElementById('vMax').value)
                })
            })
                .then(() => {
                    alert('Vacante creada!');
                    loadVacancies();
                })
                .catch(err => alert('Error creando vacante: ' + err.message));
        }
    }

    // Initial load
    loadVacancies();
});

/**
 * Sends application request for a vacancy.
 */
function applyToVacancy(id) {
    if (!confirm('¿Confirmas tu postulación?')) return;
    request(`/applications/${id}`, { method: 'POST' })
        .then(() => alert('Te has postulado exitosamente!'))
        .catch(err => alert('Error al postular: ' + err.message));
}

function viewApplications(id) {
    window.location.href = `/applications.html?vacancyId=${id}`;
}
