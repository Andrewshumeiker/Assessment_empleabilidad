# Endpoints & Payload Test Guide

## Headers Requeridos
Todas las peticiones protegidas requieren:
- `x-api-key`: `super-secret-api-key` (o la que definas en Guards)
- `Authorization`: `Bearer <TOKEN>` (obtenido en login)

---

## 1. Auth (Autenticación)

### Register (Nuevo Coder)
```bash
curl -X POST http://localhost:3000/auth/register \
  -H "Content-Type: application/json" \
  -H "x-api-key: super-secret-api-key" \
  -d '{
    "name": "Coder Test",
    "email": "coder@test.com",
    "password": "password123"
}'
```

### Login (Obtener Token)
> Usar para **Admin** (`admin@riwi.local`), **Gestor** (`gestor@riwi.local`) o el **Coder** registrado.
```bash
curl -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -H "x-api-key: super-secret-api-key" \
  -d '{
    "email": "admin@riwi.local",
    "password": "1234"
}'
```

---

## 2. Vacancies (Vacantes)

### Listar Vacantes (Público/Privado)
```bash
# Sin filtros
curl -X GET http://localhost:3000/vacancies \
  -H "x-api-key: super-secret-api-key"

# Con filtros
curl -X GET "http://localhost:3000/vacancies?technology=Nest&seniority=Junior" \
  -H "x-api-key: super-secret-api-key"
```

### Crear Vacante (Solo ADMIN / GESTOR)
```bash
curl -X POST http://localhost:3000/vacancies \
  -H "Content-Type: application/json" \
  -H "x-api-key: super-secret-api-key" \
  -H "Authorization: Bearer <TOKEN_GESTOR>" \
  -d '{
    "title": "Backend Developer Node.js",
    "description": "Desarrollador para mantener API REST en NestJS",
    "technologies": "Node,NestJS,TypeORM,Postgres",
    "seniority": "Junior",
    "softSkills": "Comunicación efectiva, Proactividad",
    "location": "Medellín",
    "modality": "híbrido",
    "salaryRange": "3.000.000 - 4.500.000 COP",
    "company": "Tech Solutions",
    "maxApplicants": 5
}'
```

### Actualizar Cupo Máximo (Solo ADMIN / GESTOR)
```bash
curl -X PATCH http://localhost:3000/vacancies/<ID_VACANTE>/max-applicants \
  -H "Content-Type: application/json" \
  -H "x-api-key: super-secret-api-key" \
  -H "Authorization: Bearer <TOKEN_GESTOR>" \
  -d '{
    "maxApplicants": 10
}'
```

### Activar/Desactivar Vacante (Solo ADMIN / GESTOR)
```bash
curl -X PATCH http://localhost:3000/vacancies/<ID_VACANTE>/active \
  -H "Content-Type: application/json" \
  -H "x-api-key: super-secret-api-key" \
  -H "Authorization: Bearer <TOKEN_GESTOR>" \
  -d '{
    "isActive": false
}'
```

---

## 3. Applications (Postulaciones)

### Postularse a una Vacante (Solo CODER)
```bash
curl -X POST http://localhost:3000/applications/<ID_VACANTE> \
  -H "Content-Type: application/json" \
  -H "x-api-key: super-secret-api-key" \
  -H "Authorization: Bearer <TOKEN_CODER>" \
  -d '{}'
```

### Listar Postulaciones (Solo ADMIN / GESTOR)
> Soporta paginación y filtros
```bash
# Listar todas (paginado)
curl -X GET "http://localhost:3000/applications?page=1&limit=5" \
  -H "x-api-key: super-secret-api-key" \
  -H "Authorization: Bearer <TOKEN_GESTOR>"

# Filtrar por Vacante Específica
curl -X GET "http://localhost:3000/applications?vacancyId=<ID_VACANTE>" \
  -H "x-api-key: super-secret-api-key" \
  -H "Authorization: Bearer <TOKEN_GESTOR>"
```

### Ver Postulaciones de una Vacante (Endpoint Específico)
> Alternativa directa desde el recurso Vacancy
```bash
curl -X GET "http://localhost:3000/vacancies/<ID_VACANTE>/applications" \
  -H "x-api-key: super-secret-api-key" \
  -H "Authorization: Bearer <TOKEN_GESTOR>"
```
