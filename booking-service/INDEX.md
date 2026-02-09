# 🧭 Índice de Navegación - Booking Service

**Guía rápida para encontrar lo que necesitas**

---

## 🚀 Si quieres... entonces lee:

### Empezar rápidamente
➡️ **[QUICKSTART.md](QUICKSTART.md)** - Ejecutar el proyecto en 5 minutos

### Entender el proyecto completo
➡️ **[README.md](README.md)** - Documentación principal y referencia completa

### Ver puntuación y entregables
➡️ **[EXECUTIVE-SUMMARY.md](EXECUTIVE-SUMMARY.md)** - Resumen ejecutivo con checklist de evaluación

### Comparar antes y después
➡️ **[COMPARISON.md](COMPARISON.md)** - Diferencias REST vs GraphQL, MongoDB vs PostgreSQL

### Entender la arquitectura
➡️ **[SOLID-ARCHITECTURE.md](SOLID-ARCHITECTURE.md)** - Explicación detallada de principios SOLID
➡️ **[STRUCTURE.md](STRUCTURE.md)** - Estructura de archivos y organización

### Ejecutar pruebas
➡️ **[TESTING.md](TESTING.md)** - Guía completa de testing y troubleshooting
➡️ **[scripts/README.md](scripts/README.md)** - Uso de scripts automatizados

### Desplegar en producción
➡️ **[DEPLOYMENT.md](DEPLOYMENT.md)** - Build de Docker y despliegue en Kubernetes
➡️ **[k8s/README.md](k8s/README.md)** - Manifiestos de Kubernetes explicados

---

## 📚 Documentación por Tema

### 🏗️ Arquitectura
- [SOLID-ARCHITECTURE.md](SOLID-ARCHITECTURE.md) - Principios SOLID aplicados
- [STRUCTURE.md](STRUCTURE.md) - Estructura del proyecto
- [COMPARISON.md](COMPARISON.md) - Arquitectura antes/después

### 💻 Desarrollo
- [QUICKSTART.md](QUICKSTART.md) - Inicio rápido
- [README.md](README.md) - Documentación completa
- [.env.example](.env.example) - Variables de entorno

### 🧪 Testing
- [TESTING.md](TESTING.md) - Guía de pruebas
- [scripts/README.md](scripts/README.md) - Scripts de pruebas
- [jest.config.js](jest.config.js) - Configuración Jest

### 🚀 Despliegue
- [DEPLOYMENT.md](DEPLOYMENT.md) - Guía de despliegue
- [k8s/README.md](k8s/README.md) - Kubernetes
- [Dockerfile](Dockerfile) - Imagen de producción
- [docker-compose.dev.yml](docker-compose.dev.yml) - Desarrollo local

### 📊 Evaluación
- [EXECUTIVE-SUMMARY.md](EXECUTIVE-SUMMARY.md) - Resumen ejecutivo
- [COMPARISON.md](COMPARISON.md) - Evidencia de mejoras

---

## 🔍 Búsqueda Rápida por Pregunta

### "¿Cómo ejecuto el proyecto?"
1. **Rápido**: [QUICKSTART.md](QUICKSTART.md)
2. **Detallado**: [README.md#ejecución-local](README.md#ejecución-local)

### "¿Cómo funciona GraphQL?"
1. **Schema**: [README.md#api-graphql](README.md#api-graphql)
2. **Ejemplos**: [examples/graphql-queries.json](examples/graphql-queries.json)
3. **Código**: [src/graphql/schema.js](src/graphql/schema.js)

### "¿Cómo se garantizan las transacciones ACID?"
1. **Explicación**: [COMPARISON.md#consistencia-de-datos](COMPARISON.md#consistencia-de-datos)
2. **Código**: [src/domain/repositories/BookingRepository.js](src/domain/repositories/BookingRepository.js)
3. **Pruebas**: [tests/repositories/BookingRepository.test.js](tests/repositories/BookingRepository.test.js)

### "¿Cómo se aplican principios SOLID?"
1. **Teoría**: [SOLID-ARCHITECTURE.md](SOLID-ARCHITECTURE.md)
2. **Código**: [STRUCTURE.md#organización-por-capas](STRUCTURE.md#organización-por-capas)

### "¿Cómo ejecuto las pruebas?"
1. **Unitarias**: `npm test`
2. **Regla de negocio**: [scripts/README.md](scripts/README.md)
3. **Guía completa**: [TESTING.md](TESTING.md)

### "¿Cómo despliego en Kubernetes?"
1. **Paso a paso**: [k8s/README.md](k8s/README.md)
2. **Build Docker**: [DEPLOYMENT.md](DEPLOYMENT.md)
3. **Manifiestos**: [k8s/deploy-all.yaml](k8s/deploy-all.yaml)

### "¿Cómo se integra con otros servicios?"
1. **User Service**: [README.md#integración-con-otros-servicios](README.md#integración-con-otros-servicios)
2. **Notification Service**: [README.md#integración-con-otros-servicios](README.md#integración-con-otros-servicios)
3. **Código Adapters**: [src/infrastructure/adapters/](src/infrastructure/adapters/)

### "¿Qué mejoró con la migración?"
1. **Comparación**: [COMPARISON.md](COMPARISON.md)
2. **Resumen**: [EXECUTIVE-SUMMARY.md#beneficios-de-la-migración](EXECUTIVE-SUMMARY.md#beneficios-de-la-migración)

---

## 📖 Lectura Sugerida por Perfil

### 👨‍💼 Evaluador / Profesor
1. **[EXECUTIVE-SUMMARY.md](EXECUTIVE-SUMMARY.md)** - Puntuación y entregables
2. **[COMPARISON.md](COMPARISON.md)** - Evidencia de mejoras
3. **[SOLID-ARCHITECTURE.md](SOLID-ARCHITECTURE.md)** - Principios aplicados

### 👨‍💻 Desarrollador
1. **[QUICKSTART.md](QUICKSTART.md)** - Ejecutar rápido
2. **[STRUCTURE.md](STRUCTURE.md)** - Entender organización
3. **[SOLID-ARCHITECTURE.md](SOLID-ARCHITECTURE.md)** - Arquitectura
4. **[README.md](README.md)** - Referencia completa

### 🧪 QA / Tester
1. **[TESTING.md](TESTING.md)** - Guía de pruebas
2. **[scripts/README.md](scripts/README.md)** - Scripts automatizados
3. **[examples/graphql-queries.json](examples/graphql-queries.json)** - Queries de ejemplo

### 🚀 DevOps
1. **[DEPLOYMENT.md](DEPLOYMENT.md)** - Build y despliegue
2. **[k8s/README.md](k8s/README.md)** - Kubernetes
3. **[Dockerfile](Dockerfile)** - Imagen de producción
4. **[docker-compose.dev.yml](docker-compose.dev.yml)** - Dev setup

---

## 🗂️ Archivos por Categoría

### 📄 Documentación (8 archivos)
- README.md
- QUICKSTART.md
- EXECUTIVE-SUMMARY.md
- COMPARISON.md
- SOLID-ARCHITECTURE.md
- TESTING.md
- DEPLOYMENT.md
- STRUCTURE.md
- INDEX.md (este archivo)

### 💻 Código Fuente (15 archivos)
- src/index.js
- src/config/database.js
- src/graphql/schema.js
- src/graphql/context.js
- src/graphql/resolvers/bookingResolvers.js
- src/application/services/BookingService.js
- src/domain/models/Booking.model.js
- src/domain/repositories/BookingRepository.js
- src/infrastructure/adapters/UserServiceAdapter.js
- src/infrastructure/adapters/NotificationServiceAdapter.js
- src/database/migrate.js
- src/database/schema.sql

### 🧪 Pruebas (2 archivos)
- tests/services/BookingService.test.js
- tests/repositories/BookingRepository.test.js

### ☸️ Kubernetes (9 archivos)
- k8s/deploy-all.yaml
- k8s/deployment.yaml
- k8s/service.yaml
- k8s/configmap.yaml
- k8s/secret.yaml
- k8s/postgres-config.yaml
- k8s/postgres-pvc.yaml
- k8s/postgres-statefulset.yaml
- k8s/README.md

### 📜 Scripts (3 archivos)
- scripts/test-max-cancelled.sh
- scripts/test-max-cancelled.ps1
- scripts/README.md

### 🐳 Docker (3 archivos)
- Dockerfile
- Dockerfile.dev
- docker-compose.dev.yml

### ⚙️ Configuración (6 archivos)
- package.json
- jest.config.js
- .env.example
- .gitignore
- .dockerignore

### 📖 Ejemplos (1 archivo)
- examples/graphql-queries.json

---

## 🎯 Objetivos de Evaluación → Dónde Encontrar

| Criterio | Archivo(s) |
|----------|-----------|
| **Schema GraphQL** | [src/graphql/schema.js](src/graphql/schema.js), [README.md#api-graphql](README.md#api-graphql) |
| **Persistencia relacional** | [src/domain/models/Booking.model.js](src/domain/models/Booking.model.js), [src/database/schema.sql](src/database/schema.sql) |
| **Transacciones ACID** | [src/domain/repositories/BookingRepository.js](src/domain/repositories/BookingRepository.js) línea 62-88 |
| **Arquitectura SOLID** | [SOLID-ARCHITECTURE.md](SOLID-ARCHITECTURE.md), [STRUCTURE.md](STRUCTURE.md) |
| **Manifiestos K8s** | [k8s/](k8s/) (9 archivos) |
| **Healthchecks** | [src/index.js](src/index.js) líneas 10-22, [k8s/deployment.yaml](k8s/deployment.yaml) líneas 59-74 |
| **Pruebas unitarias** | [tests/](tests/), `npm test` |
| **Prueba regla negocio** | [tests/repositories/BookingRepository.test.js](tests/repositories/BookingRepository.test.js), [scripts/](scripts/) |
| **Evidencia reproducible** | [TESTING.md](TESTING.md), [scripts/README.md](scripts/README.md), [examples/](examples/) |
| **Validación usuario** | [README.md#integración-con-otros-servicios](README.md#integración-con-otros-servicios), [src/infrastructure/adapters/UserServiceAdapter.js](src/infrastructure/adapters/UserServiceAdapter.js) |

---

## 🆘 ¿Perdido? Empieza aquí:

1. **Primera vez**: Lee [QUICKSTART.md](QUICKSTART.md)
2. **Necesitas detalles**: Lee [README.md](README.md)
3. **Para evaluación**: Lee [EXECUTIVE-SUMMARY.md](EXECUTIVE-SUMMARY.md)
4. **Tienes dudas**: Busca en este archivo (INDEX.md)

---

**Todos los archivos están interconectados y se referencian entre sí. ¡Navega libremente!**
