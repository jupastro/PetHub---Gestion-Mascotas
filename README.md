
# 🐾 PetCare Hub - Plataforma Integral de Gestión Veterinaria

PetCare Hub es una aplicación web avanzada de "Soft UI" diseñada para centralizar el cuidado, la salud y el bienestar de las mascotas. Integra servicios de geolocalización para prevención de riesgos y un motor de generación de informes evolutivos profesionales.

## 🚀 Tecnologías Core

- **Frontend:** React 19 (Hooks, Context API).
- **Estilos:** Tailwind CSS (Diseño responsivo, Gradientes, Glassmorphism).
- **Informes:** Motor de reglas determinista (Análisis de tendencias clínicas).
- **IA:** @google/genai (Asistente conversacional Gemini 2.5 Flash).
- **Mapas:** Leaflet.js (Geolocalización y zonas de riesgo).
- **Gráficos:** Recharts (Evolución de peso y nutrición).
- **Persistencia:** LocalStorage (Simulación de base de datos offline-first).

---

## 🏗️ Estructura del Proyecto

El código está organizado de forma modular por **features** para facilitar la escalabilidad:

```text
/
├── components/           # Componentes atómicos de UI (Buttons, Cards, Modals)
├── features/             # Módulos de lógica de negocio
│   ├── dashboard/        # Dashboard e Informes de Evolución
│   ├── pet-profile/      # Gestión de perfiles y consejos por raza
│   ├── health-vet/       # Historial clínico y analíticas avanzadas
│   ├── nutrition/        # Diario calórico y control de peso
│   ├── activity-walks/   # Tracker GPS y rutinas diarias
│   ├── risk-prevention/  # Mapas de calor y alertas geolocalizadas
│   └── knowledge-ai/     # Asistente conversacional IA
├── services/             # Integraciones externas (Gemini, Geolocation)
├── utils/                # Helpers de persistencia y Generador de Informes
├── types.ts              # Definiciones de TypeScript (Interfaces globales)
└── App.tsx               # Orquestador principal y Context API
```

---

## 🛠️ Cómo Editar Apartados Clave

### 1. Sistema de Informes (Reglas de Evolución)
La lógica de los informes ya no es estocástica (IA), sino determinista. Se encuentra en `utils/reportGenerator.ts`.
- **Modificar Reglas**: Si quieres cambiar cómo se calcula la tendencia de peso o qué se considera una "vacuna pendiente", edita la función `generateReportData`.
- **Diseño del PDF**: El informe utiliza el sistema de impresión nativo. Los estilos de impresión se definen en `index.html` bajo el media query `@media print`.

### 2. Cambiar el Diseño Visual
La estética se basa en el archivo `components/Button.tsx`, `Card.tsx` y `Sidebar.tsx`.
- Para cambiar la paleta de colores global, busca las clases `violet-600` (color primario) y reemplázalas.
- Los componentes de UI están diseñados para ser reutilizables; cualquier cambio en `components/Card.tsx` afectará a toda la aplicación.

### 3. Asistente IA
El comportamiento conversacional reside en `features/knowledge-ai/AIAssistant.tsx` y `services/geminiService.ts`. Utiliza Gemini para responder dudas generales sobre el cuidado animal basado en el contexto de la mascota seleccionada.

---

## 🧠 Lógica de Datos (Entendiendo la App)

### El Estado Global (`App.tsx`)
Utilizamos **React Context API** (`PetContext`) para gestionar:
- `pets`: Lista de todas las mascotas registradas.
- `selectedPet`: Mascota activa.
- `healthRecords`, `nutritionLogs`, `walkEntries`: Arrays de datos relacionados por `petId`.

### Persistencia
La app utiliza un patrón de "Sincronización Silenciosa" con LocalStorage mediante `useEffect` en `App.tsx`. Los datos se guardan automáticamente tras cada cambio.

---

## 📉 Flujo de Generación de Informes
1. El Dashboard activa `handleGenerateReport`.
2. `reportGenerator.ts` cruza datos de peso (citas + perfil), salud (fechas de vacunas), actividad (últimos 7 días) y nutrición.
3. Se genera un objeto `ReportSummary` que rellena el componente de previsualización.
4. El usuario puede pulsar "Descargar PDF", lo que activa `window.print()` con un layout optimizado para documentos médicos.

---

## ⚠️ Notas de Desarrollo
- **API Key:** Solo necesaria para el chat de IA.
- **Rendimiento:** Uso intensivo de `useMemo` para evitar cálculos pesados en el dashboard al filtrar historiales.
- **Geolocalización:** Requiere permisos de navegador para el mapa de riesgos.
