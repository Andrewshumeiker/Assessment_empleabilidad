# Riwi Empleabilidad API

> **Assessment Técnico de Backend - Riwi**  
> **Desarrollado por:** Andres Covaleda

Este proyecto es una API RESTful robusta diseñada para gestionar procesos de selección y empleabilidad. Backend construido con **NestJS** y **PostgreSQL**, incluye un cliente Frontend básico para interactuar con todos los recursos del sistema.

---

## Tabla de Contenidos

1. [Requisitos Previos](#requisitos-previos)
2. [Instalación y Configuración](#instalación-y-configuración)
3. [Base de Datos (Docker)](#base-de-datos-docker)
4. [Ejecución del Proyecto](#ejecución-del-proyecto)
5. [Datos de Prueba (Seed)](#datos-de-prueba-seed)
6. [Uso de la Aplicación (Frontend)](#uso-de-la-aplicación-frontend)
7. [Documentación API (Swagger)](#documentación-api-swagger)
8. [Pruebas (Testing)](#pruebas-testing)
9. [Estructura del Proyecto](#estructura-del-proyecto)
10. [Solución de Problemas](#solución-de-problemas)

---

## Requisitos Previos

Antes de comenzar, asegúrate de tener instalado lo siguiente en tu sistema:

*   **Node.js** (Versión 18 o superior): [Descargar aquí](https://nodejs.org/)
*   **Docker Desktop** (Opcional, pero recomendado para la Base de Datos): [Descargar aquí](https://www.docker.com/products/docker-desktop/)
*   **Git**: Para clonar el repositorio.

---

## Instalación y Configuración

Sigue estos pasos para configurar el proyecto localmente:

### 1. Clonar el repositorio
```bash
git clone https://github.com/Andrewshumeiker/Assessment_empleabilidad.git
cd riwi-empleabilidad-api
```

### 2. Instalar dependencias
Instala todas las librerías necesarias ejecutando:
```bash
npm install
```

### 3. Configurar Variables de Entorno
Crea un archivo llamado `.env` en la carpeta raíz del proyecto y copia el siguiente contenido (puedes basarte en `.env.example`):

```ini
# Configuración de Base de Datos
DB_HOST=localhost
DB_PORT=5434
DB_USER=postgres
DB_PASS=postgres
DB_NAME=riwi_db

# Seguridad
JWT_SECRET=superSecretKeyTarget # Cambia esto por una clave segura en producción
API_KEY=super-secret-api-key    # Clave para proteger endpoints sensibles

# Servidor
PORT=3000
```
> **Nota:** El puerto `5434` se usa para evitar conflictos con instalaciones locales de Postgres que usualmente ocupan el `5432`.

---

## Base de Datos (Docker)

La forma más rápida de tener la base de datos lista es usando Docker. El proyecto incluye un archivo `docker-compose.yml` preconfigurado.

1.  Asegúrate de que Docker esté corriendo.
2.  Ejecuta el siguiente comando en la terminal:

```bash
docker compose up -d
```

Esto levantará un contenedor de PostgreSQL en el puerto `5434` listo para usar.

---

## Datos de Prueba (Seed)

Para no iniciar con la base de datos vacía, hemos creado un script que inserta usuarios y roles automáticamente.

Ejecútalo **después** de levantar la base de datos:

```bash
npm run seed
```

**Usuarios Creados por Defecto:**

| Rol | Email | Contraseña | Permisos |
| :--- | :--- | :--- | :--- |
| **Admin** | `admin@riwi.local` | `1234` | Control total del sistema. |
| **Gestor** | `gestor@riwi.local` | `1234` | Crear y gestionar vacantes. |
| **Coder** | *(Debes registrarte)* | | Postularse a vacantes. |

---

## Ejecución del Proyecto

### Modo Desarrollo (Recomendado)
Este modo recarga el servidor automáticamente si haces cambios en el código.
```bash
npm run start:dev
```

### Modo Producción
```bash
npm run build
npm run start:prod
```

La API estará disponible en: `http://localhost:3000`

---

## Uso de la Aplicación (Frontend)

El proyecto incluye una interfaz web simple para probar el flujo completo.

1.  **Login / Registro**: Ve a `http://localhost:3000/login.html`
    *   Inicia sesión con las credenciales de Admin/Gestor (ver sección Seed) o regístrate como un nuevo usuario (Coder).
2.  **Vacantes**: Ve a `http://localhost:3000/vacancies.html`
    *   Verás el listado de vacantes disponibles.
    *   Si eres **Coder**, puedes postularte a una vacante.
    *   Si eres **Gestor/Admin**, verás opciones para cambiar el estado de la vacante.
3.  **Postulaciones**: Ve a `http://localhost:3000/applications.html`
    *   (Solo Admin/Gestor) Aquí puedes ver quiénes se han postulado a cada vacante.

---

## Documentación API (Swagger)

Para ver todos los endpoints disponibles, probarlos y ver los esquemas de datos, visita la documentación interactiva:

**[http://localhost:3000/docs](http://localhost:3000/docs)**

**Cómo autenticarse en Swagger:**
1.  Haz login en el endpoint `/auth/login` y copia el `accessToken` de la respuesta.
2.  En Swagger, haz clic en el botón **Authorize**.
3.  Pega el token en el campo `Bearer`.
4.  En el campo `x-api-key`, pon el valor de tu variable `API_KEY` (por defecto: `super-secret-api-key`).

---

## Pruebas (Testing)

El proyecto cuenta con una suite de pruebas unitarias robusta que cubre Servicios y Controladores.

**Ejecutar todas las pruebas:**
```bash
npm test
```

**Ver reporte de cobertura (Coverage):**
```bash
npm run test:cov
```
*Actualmente la cobertura supera el 54% en Statements.*

---

## Estructura del Proyecto

```text
src/
├── app.module.ts          # Módulo raíz
├── main.ts                # Punto de entrada
├── auth/                  # Autenticación y Guards
├── users/                 # Gestión de Usuarios
├── vacancies/             # Gestión de Vacantes
├── applications/          # Gestión de Postulaciones
├── common/                # Decoradores, Filtros y Utilidades
└── seeds/                 # Scripts de población de datos
public/                    # Archivos estáticos del Frontend
test/                      # Pruebas Unitarias y E2E
```

---

## Solución de Problemas

1.  **Error: `connect ECONNREFUSED 127.0.0.1:5434`**
    *   Significa que la base de datos no está corriendo. Ejecuta `docker compose up -d`.

2.  **Error en Login (401 Unauthorized)**
    *   Verifica que ya ejecutaste `npm run seed`.
    *   Asegúrate de que la `API_KEY` en el `.env` coincide con la del frontend (`public/js/utils.js`).

3.  **Error de TypeScript / Path Aliases (`@/...`)**
    *   Asegúrate de correr el proyecto con `npm run start:dev`. No uses `node dist/main` directamente sin haber compilado antes.

---
© 2026 Andres Covaleda - Todos los derechos reservados.
