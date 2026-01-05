# Riwi Empleabilidad API

API REST para la gestión de procesos de selección y empleabilidad, desarrollada con **NestJS**, **TypeORM** y **PostgreSQL**. Incluye un frontend básico (Multi-page) para interactuar con los recursos.

## 📋 Requisitos y Stack

- **Node.js**: v18+
- **Docker**: Para base de datos PostgreSQL
- **NestJS**: Framework backend
- **TypeORM**: ORM
- **PostgreSQL**: Base de datos

## 🚀 Setup y Ejecución

### 1. Variables de Entorno
Crea un archivo `.env` en la raíz (basado en `.env.example`):
```bash
DB_HOST=localhost
DB_PORT=5434
DB_USER=postgres
DB_PASS=postgres
DB_NAME=riwi_db
JWT_SECRET=superSecretKeyTarget
PORT=3000
```
> **Nota**: `DB_HOST` debe ser `localhost` si corres la app localmente y la DB en Docker. Si usas Docker Compose para todo, usa `postgres` como host.

### 2. Levantar Base de Datos
```bash
docker compose up -d
```

### 3. Instalar Dependencias
```bash
npm install
```

### 4. Ejecutar Seed (Datos Iniciales)
Puebla la base de datos con usuarios por defecto:
```bash
npm run seed
```
**Credenciales generadas:**
- **Admin**: `admin@riwi.local` / `1234`
- **Gestor**: `gestor@riwi.local` / `1234`
- **Coder**: Crea uno nuevo en el registro.

### 5. Iniciar Servidor
```bash
npm run start:dev
```
La API correrá en `http://localhost:3000`.

## 📚 Documentación (Swagger)
Accede a la documentación interactiva en:
[http://localhost:3000/docs](http://localhost:3000/docs)

Para autenticarte en Swagger:
1. Haz login en `/auth/login` y copia el `accessToken`.
2. Haz click en **Authorize**.
3. Pega el token en el campo `Bearer`.
4. Pega la API Key en el campo `x-api-key` (Valor por defecto en guards: `super-secret-api-key`).

## 🖥️ Frontend
El proyecto incluye un cliente web básico (HTML/JS/CSS) sin frameworks.
Accede a:
- [Login / Registro](http://localhost:3000/login.html)
- [Vacantes](http://localhost:3000/vacancies.html)
- [Postulaciones](http://localhost:3000/applications.html)

**Características:**
- Manejo de Token JWT en `localStorage`.
- Navegación entre páginas.
- Filtrado de vacantes.
- Creación de vacantes (Solo Gestor/Admin).
- Postulación a vacantes (Solo Coder).

## 🧪 Testing
Ejecutar pruebas unitarias:
```bash
npm test
```
Ver cobertura:
```bash
npm run test:cov
```

## 🛠️ Endpoints Principales

### Auth
- `POST /auth/register`: Registrar Coder.
- `POST /auth/login`: Obtener Token.

### Vacancies
- `GET /vacancies`: Listar (filtros: technology, seniority, isActive).
- `POST /vacancies`: Crear (Admin/Gestor).
- `GET /vacancies/:id/applications`: Ver postulantes de una vacante.

### Applications
- `POST /applications/:vacancyId`: Postularse (Coder).
- `GET /applications`: Listar postulaciones (Admin/Gestor).

## 🐛 Troubleshooting
- **Error conexión DB**: Verifica que el puerto `5434` no esté ocupado o ajusta `docker-compose.yml` y `.env`.
- **Error Seed**: Asegúrate de tener `ts-node` y las variables de entorno cargadas.
- **Path Aliases**: Si tienes errores de `@/`, asegúrate de usar `npm run start:dev` que incluye `tsconfig-paths`.

---
**Autor**: Andres covaleda (Assessment Riwi)
