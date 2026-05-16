# ColTrade Platform - Frontend

El panel de control interactivo e interfaz de usuario de la plataforma **ColTrade**. Una experiencia web robusta, rápida y visualmente impactante para la gestión del comercio internacional y la logística.

## 🚀 Tecnologías Principales

- **Framework**: [Next.js](https://nextjs.com/) (App Router, React)
- **Estilos**: Vanilla CSS Modules (Sistema de Diseño Dinámico) & Tailwind CSS
- **Gestión de Datos Remotos**: [React Query](https://tanstack.com/query/latest) & Axios
- **Autenticación**: [NextAuth.js](https://next-auth.js.org/) (Auth.js) conectado al backend de ColTrade.
- **Iconografía**: [Lucide React](https://lucide.dev/)

## 🎨 Arquitectura de UI y Diseño

El frontend fue diseñado con un fuerte enfoque en **Aesthetics** y **User Experience (UX)**. 
- Utiliza **Glassmorphism**, paletas de colores armónicas (Dark Mode por defecto) y micro-animaciones dinámicas para una experiencia premium.
- La comunicación de red está completamente separada de los componentes visuales: Las llamadas asíncronas viven en la carpeta `src/services`, que a su vez es envuelta por *Custom Hooks* de React Query en `src/hooks`. Esto previene el código espagueti y protege la UI ante caídas de red o errores de servidor (`AxiosError`).

## 📦 Módulos Principales

- **Dashboard Principal**: Gráficas y visión general de las operaciones.
- **Calculadora Aduanera**: Flujo interactivo (Wizard) para proyectar costos de importación/exportación.
- **Clasificador NANDINA**: Interfaz potenciada por IA para predecir códigos arancelarios.
- **Gestión Documental**: Repositorio seguro para subir y visualizar PDFs logísticos (integrado con compresión y Supabase Storage).
- **Cumplimiento (SARLAFT)**: Motor de búsqueda en listas restrictivas (OpenSanctions/OFAC).
- **Academia**: Cursos y lecciones para la certificación de operadores comerciales.

## 🛠 Instalación y Configuración

1. **Instalar dependencias**:
   ```bash
   npm install
   ```

2. **Configurar entorno local**:
   Crea o modifica el archivo `.env.local` en la raíz de la carpeta `coltrade-frontend` con el siguiente formato base:
   ```env
   NEXT_PUBLIC_API_URL=http://localhost:3000/api/v1
   NEXTAUTH_URL=http://localhost:3001
   AUTH_SECRET=tu-secreto-seguro
   NEXT_PUBLIC_SUPABASE_URL=tu_url_de_supabase
   NEXT_PUBLIC_SUPABASE_ANON_KEY=tu_llave_publica_de_supabase
   ```

## 🚦 Ejecución

```bash
# Iniciar servidor de desarrollo en http://localhost:3001
npm run dev

# Compilar para producción
npm run build

# Iniciar servidor de producción (requiere build previo)
npm run start
```

## 🔒 Estándares de Código

Este proyecto utiliza comprobación rigurosa de TypeScript y `eslint` para prevenir deuda técnica. Las peticiones y mutaciones a la API están estrictamente tipadas.
