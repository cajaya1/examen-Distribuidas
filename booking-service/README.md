# Booking Service - GraphQL + PostgreSQL

Microservicio de reservas migrado de REST + MongoDB a **GraphQL + PostgreSQL** con arquitectura SOLID y despliegue en Kubernetes.

> 💡 **Nuevo aquí?** Empieza con [QUICKSTART.md](QUICKSTART.md) o navega con [INDEX.md](INDEX.md)

---

## 📚 Documentación Completa

| Documento | Descripción |
|-----------|-------------|
| **[INDEX.md](INDEX.md)** | 🧭 Navegación rápida - encuentra lo que necesitas |
| **[README.md](README.md)** | 👈 Esta guía - Inicio rápido y referencia general |
| **[QUICKSTART.md](QUICKSTART.md)** | 🚀 Ejecuta el proyecto en 5 minutos |
| **[EXECUTIVE-SUMMARY.md](EXECUTIVE-SUMMARY.md)** | 📊 Resumen ejecutivo de la migración (puntos obtenidos) |
| **[COMPARISON.md](COMPARISON.md)** | 🔍 Comparación detallada: Antes vs Después |
| **[SOLID-ARCHITECTURE.md](SOLID-ARCHITECTURE.md)** | 🏗️ Explicación de principios SOLID aplicados |
| **[STRUCTURE.md](STRUCTURE.md)** | 📂 Estructura del proyecto completa |
| **[TESTING.md](TESTING.md)** | 🧪 Guía completa de pruebas y testing |
| **[DEPLOYMENT.md](DEPLOYMENT.md)** | 🚀 Guía de build Docker y despliegue K8s |
| **[k8s/README.md](k8s/README.md)** | ☸️ Documentación de manifiestos Kubernetes |
| **[scripts/README.md](scripts/README.md)** | 📜 Uso de scripts de pruebas automatizadas |

---

## 📋 Tabla de Contenidos

- [Características](#características)
- [Arquitectura](#arquitectura)
- [Requisitos](#requisitos)
- [Instalación](#instalación)
- [Configuración](#configuración)
- [Ejecución Local](#ejecución-local)
- [Despliegue en Kubernetes](#despliegue-en-kubernetes)
- [API GraphQL](#api-graphql)
- [Pruebas](#pruebas)
- [Integración con otros servicios](#integración-con-otros-servicios)

## ✨ Características

- ✅ **GraphQL API** con Apollo Server
- ✅ **PostgreSQL** como base de datos relacional
- ✅ **Transacciones ACID** para operaciones críticas
- ✅ **Arquitectura SOLID** (capas separadas: resolvers, services, repositories, adapters)
- ✅ **Integración con microservicios** (user-service y notification-service)
- ✅ **Autenticación JWT**
- ✅ **Healthchecks** (liveness y readiness)
- ✅ **Despliegue en Kubernetes** con manifiestos completos
- ✅ **Pruebas unitarias** con Jest

## 🏗️ Arquitectura

```
booking-service/
├── src/
│   ├── application/
│   │   └── services/           # Lógica de negocio
│   │       └── BookingService.js
│   ├── domain/
│   │   ├── models/             # Modelos de datos (Sequelize)
│   │   │   └── Booking.model.js
│   │   └── repositories/       # Acceso a datos
│   │       └── BookingRepository.js
│   ├── infrastructure/
│   │   └── adapters/           # Adaptadores HTTP para servicios externos
│   │       ├── UserServiceAdapter.js
│   │       └── NotificationServiceAdapter.js
│   ├── graphql/
│   │   ├── schema.js           # Schema GraphQL (types, queries, mutations)
│   │   ├── resolvers/          # Resolvers GraphQL
│   │   │   └── bookingResolvers.js
│   │   └── context.js          # Contexto (autenticación)
│   ├── config/
│   │   └── database.js         # Configuración de Sequelize
│   ├── database/
│   │   ├── migrate.js          # Script de migración
│   │   └── schema.sql          # DDL de PostgreSQL
│   └── index.js                # Punto de entrada
├── k8s/                        # Manifiestos de Kubernetes
├── tests/                      # Pruebas unitarias
└── examples/                   # Ejemplos de queries GraphQL
```

### Principios SOLID aplicados

1. **Single Responsibility**: Cada clase tiene una única responsabilidad
   - `BookingService`: Lógica de negocio
   - `BookingRepository`: Acceso a datos
   - `UserServiceAdapter`: Comunicación con user-service
   - `NotificationServiceAdapter`: Comunicación con notification-service

2. **Open/Closed**: Abierto a extensión, cerrado a modificación
   - Fácil agregar nuevos servicios o repositorios sin modificar existentes

3. **Liskov Substitution**: Los adapters implementan interfaces consistentes

4. **Interface Segregation**: Interfaces específicas para cada adaptador

5. **Dependency Inversion**: Dependencias sobre abstracciones, no implementaciones

## 📦 Requisitos

- Node.js 18+
- PostgreSQL 15+
- Docker y Docker Compose (para desarrollo local)
- kubectl y un cluster Kubernetes (para despliegue)

## 🚀 Instalación

```bash
# Clonar el repositorio
git clone <repository-url>
cd booking-service

# Instalar dependencias
npm install
```

## ⚙️ Configuración

### Variables de entorno

Crea un archivo `.env` basado en `.env.example`:

```bash
# Servicio
PORT=5000
NODE_ENV=development

# Base de datos PostgreSQL
DB_HOST=localhost
DB_PORT=5432
DB_NAME=bookings_db
DB_USER=postgres
DB_PASSWORD=postgres

# JWT (debe ser el mismo que auth-service)
JWT_SECRET=your_jwt_secret_key_here

# URLs de otros microservicios
USER_SERVICE_URL=http://user-service:5001
NOTIFICATION_SERVICE_URL=http://notification-service:5002
```

## 💻 Ejecución Local

### Opción 1: Con Docker Compose (Recomendado)

Crea un `docker-compose.dev.yml`:

```yaml
version: '3.8'

services:
  postgres:
    image: postgres:15-alpine
    environment:
      POSTGRES_DB: bookings_db
      POSTGRES_USER: postgres
      POSTGRES_PASSWORD: postgres
    ports:
      - "5432:5432"
    volumes:
      - postgres_data:/var/lib/postgresql/data

  booking-service:
    build: .
    ports:
      - "5000:5000"
    environment:
      PORT: 5000
      NODE_ENV: development
      DB_HOST: postgres
      DB_PORT: 5432
      DB_NAME: bookings_db
      DB_USER: postgres
      DB_PASSWORD: postgres
      JWT_SECRET: your_jwt_secret_key_here
      USER_SERVICE_URL: http://user-service:5001
      NOTIFICATION_SERVICE_URL: http://notification-service:5002
    depends_on:
      - postgres
    command: npm run dev

volumes:
  postgres_data:
```

```bash
# Iniciar servicios
docker-compose -f docker-compose.dev.yml up -d

# Ver logs
docker-compose -f docker-compose.dev.yml logs -f booking-service

# Ejecutar migraciones
docker-compose -f docker-compose.dev.yml exec booking-service npm run migrate
```

### Opción 2: Local sin Docker

```bash
# 1. Asegúrate de tener PostgreSQL ejecutándose

# 2. Crear base de datos
psql -U postgres -c "CREATE DATABASE bookings_db;"

# 3. Ejecutar migraciones
npm run migrate

# 4. Iniciar servicio en modo desarrollo
npm run dev
```

El servicio estará disponible en:
- GraphQL Playground: http://localhost:5000/graphql
- Health check: http://localhost:5000/health
- Readiness check: http://localhost:5000/ready

## ☸️ Despliegue en Kubernetes

### Construcción de la imagen Docker

```bash
# Construir imagen
docker build -t booking-service:latest .

# (Opcional) Subir a registry
docker tag booking-service:latest your-registry/booking-service:latest
docker push your-registry/booking-service:latest
```

### Desplegar en Kubernetes

```bash
# Opción 1: Despliegue completo
kubectl apply -f k8s/deploy-all.yaml

# Opción 2: Despliegue paso a paso
kubectl apply -f k8s/postgres-config.yaml
kubectl apply -f k8s/postgres-pvc.yaml
kubectl apply -f k8s/postgres-statefulset.yaml
kubectl apply -f k8s/configmap.yaml
kubectl apply -f k8s/secret.yaml
kubectl apply -f k8s/deployment.yaml
kubectl apply -f k8s/service.yaml

# Verificar despliegue
kubectl get all
kubectl get pods -l app=booking-service

# Ver logs
kubectl logs -l app=booking-service --tail=100 -f

# Ejecutar migraciones
kubectl exec -it deployment/booking-service -- npm run migrate
```

### Acceder al servicio

```bash
# Port-forward para acceso local
kubectl port-forward service/booking-service 5000:5000

# Ahora accede a http://localhost:5000/graphql
```

Ver más detalles en [k8s/README.md](k8s/README.md)

## 📊 API GraphQL

### Schema

```graphql
type Booking {
  id: ID!
  userId: String!
  fecha: String!
  fechaFormateada: String!
  servicio: String!
  estado: EstadoReserva!
  canceladaEn: String
  createdAt: String!
  updatedAt: String!
}

enum EstadoReserva {
  activo
  cancelada
}

type Query {
  bookings: [Booking!]!
  upcomingBookings(limit: Int): [Booking!]!
  booking(id: ID!): Booking
}

type Mutation {
  createBooking(input: CreateBookingInput!): Booking!
  cancelBooking(id: ID!): Booking!
  deleteBooking(id: ID!): Boolean!
}
```

### Ejemplos de Operaciones

#### 1. Crear una reserva

```graphql
mutation CreateBooking {
  createBooking(input: {
    fecha: "2026-03-15T10:00:00"
    servicio: "Hotel Paradise - Suite Deluxe"
  }) {
    id
    userId
    fechaFormateada
    servicio
    estado
  }
}
```

**Headers requeridos:**
```json
{
  "Authorization": "Bearer YOUR_JWT_TOKEN"
}
```

#### 2. Listar todas las reservas

```graphql
query GetBookings {
  bookings {
    id
    fechaFormateada
    servicio
    estado
    canceladaEn
  }
}
```

#### 3. Obtener próximas reservas

```graphql
query GetUpcoming {
  upcomingBookings(limit: 5) {
    id
    fechaFormateada
    servicio
    estado
  }
}
```

#### 4. Cancelar una reserva

```graphql
mutation CancelBooking {
  cancelBooking(id: "123e4567-e89b-12d3-a456-426614174000") {
    id
    estado
    canceladaEn
    fechaFormateada
  }
}
```

**Nota:** Esta operación usa **transacciones ACID** para:
- Cambiar estado a "cancelada"
- Registrar fecha de cancelación
- Mantener máximo 5 reservas canceladas (elimina las más antiguas)

#### 5. Eliminar una reserva

```graphql
mutation DeleteBooking {
  deleteBooking(id: "123e4567-e89b-12d3-a456-426614174000")
}
```

Ver más ejemplos en [examples/graphql-queries.json](examples/graphql-queries.json)

## 🧪 Pruebas

```bash
# Ejecutar todas las pruebas
npm test

# Ejecutar con cobertura
npm test -- --coverage

# Ejecutar pruebas en modo watch
npm test -- --watch

# Ejecutar solo pruebas de servicios
npm test -- tests/services

# Ejecutar solo pruebas de repositorios
npm test -- tests/repositories
```

### Pruebas incluidas

1. **BookingService.test.js**
   - Crear reserva
   - Listar reservas
   - Obtener próximas reservas
   - Cancelar reserva
   - Eliminar reserva

2. **BookingRepository.test.js**
   - Transacción ACID para cancelación + limpieza
   - Verificación de máximo 5 canceladas
   - CRUD operations

### Evidencia de la regla de negocio (máximo 5 canceladas)

La prueba `BookingRepository.test.js` verifica que:
- Al cancelar una reserva, si hay más de 5 canceladas, se eliminan las más antiguas
- La operación completa se ejecuta en una transacción ACID
- Si hay 5 o menos, no se elimina ninguna

## 🔗 Integración con otros servicios

### Validación de usuario con user-service

Antes de ejecutar cualquier operación (crear, cancelar, listar, eliminar reservas), el sistema verifica que el usuario sea válido consultando al `user-service`:

```javascript
// En bookingResolvers.js
const userData = await userServiceAdapter.getUserById(context.user.userId);
```

**Flujo de validación:**
1. El cliente envía JWT en header `Authorization: Bearer <token>`
2. El context extrae y verifica el JWT
3. Los resolvers obtienen `userId` del token
4. Se consulta a `user-service` para verificar que el usuario existe
5. Si el usuario no existe, se retorna error `FORBIDDEN`
6. Si el usuario existe, se ejecuta la operación

### Notificaciones con notification-service

El sistema envía notificaciones automáticas en dos casos:

**1. Al crear una reserva:**
```javascript
await notificationServiceAdapter.notifyBookingCreated(
  email,
  nombre,
  servicio,
  fechaFormateada
);
```

**2. Al cancelar una reserva:**
```javascript
await notificationServiceAdapter.notifyBookingCancelled(
  email,
  nombre,
  servicio,
  fechaFormateada
);
```

**Nota:** Las notificaciones son asíncronas y no bloquean la operación principal. Si falla el envío, se registra en logs pero no se revierten las operaciones de base de datos.

## 🗄️ Base de Datos

### Modelo de datos

```sql
CREATE TABLE bookings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id VARCHAR(255) NOT NULL,
  fecha TIMESTAMP NOT NULL,
  servicio VARCHAR(255) NOT NULL,
  estado VARCHAR(20) NOT NULL DEFAULT 'activo' CHECK (estado IN ('activo', 'cancelada')),
  cancelada_en TIMESTAMP NULL,
  created_at TIMESTAMP NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMP NOT NULL DEFAULT NOW()
);
```

### Índices para rendimiento

- `idx_bookings_user_id` - Búsquedas por usuario
- `idx_bookings_estado` - Filtrado por estado
- `idx_bookings_fecha` - Ordenamiento por fecha
- `idx_bookings_cancelada_en` - Limpieza de canceladas

## 📝 Licencia

MIT

## 👥 Autor

Sistema de Reservas EC - Examen Aplicaciones Distribuidas
