# CampusFlow

Proyecto final de **Desarrollo de Aplicaciones Web**. CampusFlow es una aplicación full stack para administrar eventos universitarios, participantes e inscripciones mediante React y una API REST con Express.

## Funcionalidades

- Dashboard con indicadores generales.
- CRUD de eventos: registrar, visualizar, buscar, actualizar y eliminar.
- CRUD de participantes.
- Inscripción de participantes en eventos.
- Consulta y cancelación de inscripciones.
- Validación de datos, capacidad máxima e inscripciones duplicadas.
- Estados de carga, mensajes de éxito, errores y pantallas sin resultados.
- Diseño responsive con Bootstrap.
- 6 pruebas automatizadas del frontend.
- 6 pruebas automatizadas del backend.
- Flujo CI en GitHub Actions.

## Tecnologías

### Frontend
- React
- React Router
- Axios
- Bootstrap
- Vite
- Vitest
- React Testing Library

### Backend
- Node.js
- Express
- Archivo JSON como almacenamiento
- Jest
- Supertest

## Instalación rápida en Windows

1. Extraer la carpeta `CampusFlow` dentro de:

```text
D:\U. Continental\V CICLO\Desarrollo de Aplicaciones Web\Proyecto Final
```

2. Abrir la carpeta `CampusFlow` en Visual Studio Code.
3. Ejecutar `01_INSTALAR.bat` una sola vez.
4. Ejecutar `02_EJECUTAR.bat` para iniciar frontend y backend.
5. Abrir en el navegador:

```text
http://localhost:5173
```

La API estará disponible en:

```text
http://localhost:3001/api
```

## Comandos manuales

Desde la carpeta raíz:

```bash
npm install
npm run install:all
npm run dev
```

Pruebas:

```bash
npm test
```

Build del frontend:

```bash
npm run build
```

## Endpoints principales

```text
GET    /api/events
GET    /api/events/:id
POST   /api/events
PUT    /api/events/:id
DELETE /api/events/:id
GET    /api/events/:id/participants

GET    /api/participants
POST   /api/participants
PUT    /api/participants/:id
DELETE /api/participants/:id

GET    /api/enrollments
POST   /api/enrollments
DELETE /api/enrollments/:id
```

## Estructura

```text
CampusFlow/
├── frontend/
├── backend/
├── documentacion/
├── .github/workflows/ci.yml
├── README.md
├── 01_INSTALAR.bat
├── 02_EJECUTAR.bat
├── 03_PRUEBAS.bat
└── 04_BUILD.bat
```

## Evidencias

La lista completa de capturas y los casos de prueba se encuentran en:

- `documentacion/GUIA_CAPTURAS.md`
- `documentacion/CASOS_DE_PRUEBA.md`
- `documentacion/ESTRUCTURA_INFORME.md`
