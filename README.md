# Lior Finanzas · Gestión Integral de Tareas y Finanzas

Aplicación web dinámica (SPA) desarrollada como trabajo práctico final para el curso de Desarrollo Web con React (UTN). Permite gestionar finanzas personales/profesionales y organizar tareas o compromisos mediante operaciones CRUD completas, consumiendo APIs públicas gratuitas.

## Funcionalidades Principales

- **Informe Consolidado (`/`):** Visualización en tiempo real del Balance Neto, ingresos cobrados, egresos pagados, compromisos pendientes y cotización actualizada del Dólar Blue mediante API externa.
- **Gestión de Finanzas (`/movimientos`):** Operaciones CRUD (Crear, Leer, Editar y Eliminar) para ingresos y egresos por categoría, con filtros dinámicos y cambio rápido de estado (`Cobrado`/`Pagado` ↔ `Pendiente`).
- **Gestión de Tareas (`/tareas`):** Consumo inicial de tareas desde una API pública y gestión CRUD completa (agregar nuevas tareas, editarlas, marcarlas como completadas y eliminarlas).
- **Formulario de Contacto (`/contacto`):** Formulario con validaciones en tiempo real y envío real de correos electrónicos integrado con Web3Forms, con feedback visual de carga, éxito y error.

## Tecnologías Utilizadas

- **React 18** & **Vite**
- **JavaScript (ES6+)**
- **React Router DOM** (navegación SPA entre vistas)
- **Context API & Hooks** (`useState`, `useEffect`, `useContext`) para gestión de estado global
- **Fetch API** para consumo de servicios externos:
  - [DummyJSON Todos API](https://dummyjson.com/todos)
  - [DolarApi](https://dolarapi.com/)
  - [Web3Forms](https://web3forms.com/)
- **CSS3 & Tailwind CSS** (diseño responsive Mobile-First)

## Instrucciones para Ejecutar Localmente

1. Clonar este repositorio:
   ```bash
   git clone [https://github.com/TU_USUARIO/TU_REPOSITORIO.git](https://github.com/kinesiologarojoludmila-spec)