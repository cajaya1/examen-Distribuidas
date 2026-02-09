# 🔍 GUÍA DE VERIFICACIÓN PASO A PASO
## Examen: Migración de Booking-Service a GraphQL + PostgreSQL + Kubernetes

Esta guía te permitirá comprobar personalmente cada punto del examen.

---

## 📋 PREPARACIÓN INICIAL

### 1. Verificar que el servidor está corriendo

```powershell
# Debes estar en: C:\Users\cajh1\Documentos1\examenDistribuidas\app-reservas\booking-service

# Si no está corriendo, iniciarlo:
node src/index.js
```

**Salida esperada:**
```
✅ Conectado a PostgreSQL (Booking Service)
✅ Modelos sincronizados
🚀 Booking Service (GraphQL) corriendo en puerto 5000
📊 GraphQL endpoint: http://localhost:5000/graphql
```

### 2. Abrir GraphQL Playground

Abre tu navegador en: **http://localhost:5000/graphql**

### 3. **IMPORTANTE: Configurar Autenticación JWT**

El sistema requiere autenticación. Necesitas obtener un token JWT y configurarlo en GraphQL Playground.

#### Opción 1: Usar un token de prueba rápido

**En GraphQL Playground**, configura el header HTTP:

1. Haz clic en **"HTTP HEADERS"** en la parte inferior
2. Agrega este header (reemplaza con tu token real):

```json
{
  "Authorization": "Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOiJ0ZXN0MTIzIiwiaWF0IjoxNTE2MjM5MDIyfQ.SflKxwRJSMeKKF2QT4fwpMeJf36POk6yJV_adQssw5c"
}
```

#### Opción 2: Generar un token real desde auth-service

**Si tienes auth-service corriendo en puerto 4000:**

```powershell
# Login y obtener token
$response = Invoke-RestMethod -Uri http://localhost:4000/auth/login -Method Post -Body (@{email="usuario@test.com"; password="password123"} | ConvertTo-Json) -ContentType "application/json"
Write-Host "Tu token JWT: $($response.token)"
```

Luego copia el token y úsalo en el header de GraphQL Playground.

#### Opción 3: Crear un token manualmente para pruebas

```powershell
# Crear un token JWT simple para pruebas
$header = [Convert]::ToBase64String([Text.Encoding]::UTF8.GetBytes('{"alg":"HS256","typ":"JWT"}'))
$payload = [Convert]::ToBase64String([Text.Encoding]::UTF8.GetBytes('{"userId":"test-user-123","iat":1609459200}'))
Write-Host "Token de prueba (usa el JWT_SECRET de tu .env para firmarlo correctamente)"
```

**⚠️ NOTA:** Sin el header Authorization, obtendrás el error: `"No autenticado"`

---

## A. MIGRACIÓN A GRAPHQL + BD RELACIONAL (10 puntos)

### ✅ A.1 Schema GraphQL correcto (3 puntos)

#### Verificación 1: Types, Queries y Mutations

**Archivo a revisar:** `src/graphql/schema.js`

```powershell
# Ver el schema
code src/graphql/schema.js
```

**¿Qué buscar?**
- ✅ Type `Booking` con campos: id, userId, fecha, servicio, estado, etc.
- ✅ Enum `EstadoReserva` con valores: activo, cancelada
- ✅ 3 Queries: `bookings`, `upcomingBookings`, `booking`
- ✅ 3 Mutations: `createBooking`, `cancelBooking`, `deleteBooking`

#### Verificación 2: Respuestas coherentes

**IMPORTANTE:** Antes de ejecutar queries, configura el header de autenticación (ver sección de PREPARACIÓN INICIAL).

**En GraphQL Playground (http://localhost:5000/graphql):**

**Configurar header HTTP:**
```json
{
  "Authorization": "Bearer TU_TOKEN_JWT_AQUI"
}
```

**Luego ejecuta:**

```graphql
# Query 1: Listar todas las reservas
query {
  bookings {
    id
    userId
    fecha
    fechaFormateada
    servicio
    estado
  }
}
```

**Resultado esperado:** Lista de reservas con `fechaFormateada` en formato Ecuador

```graphql
# Query 2: Próximas reservas
query {
  upcomingBookings(limit: 5) {
    id
    servicio
    fecha
    estado
  }
}
```

**Resultado esperado:** Máximo 5 reservas activas futuras

---

### ✅ A.2 Persistencia relacional (3 puntos)

#### Verificación 1: Modelo Sequelize

```powershell
# Ver modelo
code src/domain/models/Booking.model.js
```

**¿Qué buscar?**
- ✅ UUID como primary key
- ✅ Campos: userId, fecha, servicio, estado (ENUM), canceladaEn
- ✅ Timestamps automáticos

#### Verificación 2: Repositorio

```powershell
# Ver repositorio
code src/domain/repositories/BookingRepository.js
```

**¿Qué buscar?**
- ✅ Métodos CRUD: create, findById, findByUserId, etc.
- ✅ Método especial: `cancelBookingWithCleanup()` con transacción

#### Verificación 3: Migraciones/DDL

```powershell
# Ver script de migración
code src/database/migrate.js

# Ver DDL SQL
code src/database/schema.sql
```

**¿Qué buscar en schema.sql?**
- ✅ CREATE TABLE bookings con todos los campos
- ✅ Índices en user_id, estado, fecha, cancelada_en
- ✅ Trigger para actualizar updated_at automáticamente

#### Verificación 4: Base de datos real

```powershell
# Conectar a PostgreSQL y verificar tabla
$pgPath = Get-ChildItem -Path "C:\Program Files\PostgreSQL" -Recurse -Filter "psql.exe" -ErrorAction SilentlyContinue | Select-Object -First 1
& $pgPath.FullName -U postgres -d bookings_db -c "\d bookings"
```

**Salida esperada:** Descripción de la tabla con todos los campos e índices

---

### ✅ A.3 ACID: Cancelación + Limpieza Transaccional (2 puntos)

#### Verificación 1: Código de la transacción

```powershell
# Ver método ACID
code src/domain/repositories/BookingRepository.js
# Buscar el método: cancelBookingWithCleanup
```

**¿Qué buscar?**
- ✅ Recibe parámetro `transaction`
- ✅ Todas las operaciones usan `{ transaction }`
- ✅ Busca reserva → Cancela → Consulta canceladas → Elimina si > 5
- ✅ Todo en una sola transacción atómica

#### Verificación 2: Commit/Rollback en Service

```powershell
code src/application/services/BookingService.js
# Buscar método: cancelBooking
```

**¿Qué buscar?**
- ✅ Crea transacción con `await bookingRepository.getTransaction()`
- ✅ try/catch con `transaction.commit()` y `transaction.rollback()`

#### Verificación 3: Prueba práctica

**En GraphQL Playground, ejecuta este test:**

```graphql
# Paso 1: Crear 7 reservas
mutation {
  r1: createBooking(input: {fecha: "2026-03-01T10:00:00", servicio: "Hotel 1"}) { id }
}
```

Repite cambiando r1 → r2, r3... hasta r7 y Hotel 1 → Hotel 2, 3...

```graphql
# Paso 2: Cancelar las 7 reservas (usa los IDs que obtuviste)
mutation {
  cancelBooking(id: "ID_AQUI") { id estado }
}
```

```graphql
# Paso 3: Verificar que solo quedan 5 canceladas
query {
  bookings {
    id
    servicio
    estado
    canceladaEn
  }
}
```

**Resultado esperado:** Solo 5 reservas con `estado: "cancelada"`, las 2 más antiguas fueron eliminadas automáticamente.

---

### ✅ A.4 SOLID: Separación de capas (2 puntos)

#### Verificación: Estructura de directorios

```powershell
# Ver estructura
tree /F src
```

**¿Qué buscar?**

```
src/
├── graphql/
│   ├── resolvers/           ← CAPA 1: Presentación (GraphQL)
│   ├── schema.js
│   └── context.js
├── application/
│   └── services/            ← CAPA 2: Lógica de negocio
│       └── BookingService.js
├── domain/
│   ├── models/              ← CAPA 3: Modelos de datos
│   │   └── Booking.model.js
│   └── repositories/        ← CAPA 3: Acceso a datos
│       └── BookingRepository.js
└── infrastructure/
    └── adapters/            ← CAPA 4: Integraciones externas
        ├── UserServiceAdapter.js
        └── NotificationServiceAdapter.js
```

#### Verificación de responsabilidades:

```powershell
# Ver cada capa
code src/graphql/resolvers/bookingResolvers.js      # Solo maneja GraphQL
code src/application/services/BookingService.js     # Solo lógica de negocio
code src/domain/repositories/BookingRepository.js   # Solo acceso a BD
code src/infrastructure/adapters/UserServiceAdapter.js  # Solo HTTP
```

**¿Qué buscar?**
- ✅ **Resolvers:** No tienen lógica de negocio, solo delegan a services
- ✅ **Services:** No conocen GraphQL ni PostgreSQL, solo lógica pura
- ✅ **Repositories:** Solo operaciones de BD, no lógica de negocio
- ✅ **Adapters:** Solo llamadas HTTP, aislados del resto

---

## B. DESPLIEGUE EN KUBERNETES (5 puntos)

### ✅ B.1 Manifiestos base correctos (2 puntos)

#### Verificación 1: Deployment

```powershell
code k8s/deployment.yaml
```

**¿Qué buscar?**
- ✅ `kind: Deployment`
- ✅ `replicas: 2`
- ✅ `image: booking-service:latest`
- ✅ `containerPort: 5000`
- ✅ Resources (requests/limits) configurados

#### Verificación 2: Service

```powershell
code k8s/service.yaml
```

**¿Qué buscar?**
- ✅ `kind: Service`
- ✅ `type: ClusterIP`
- ✅ `port: 5000 → targetPort: 5000`

#### Verificación 3: ConfigMap

```powershell
code k8s/configmap.yaml
```

**¿Qué buscar?**
- ✅ Variables no sensibles: PORT, DB_HOST, DB_PORT, DB_NAME, URLs

#### Verificación 4: Secret

```powershell
code k8s/secret.yaml
```

**¿Qué buscar?**
- ✅ Variables sensibles: JWT_SECRET, DB_USER, DB_PASSWORD

#### Verificación 5: Manifiestos válidos

**PRIMERO: Inicia el cluster de Kubernetes (si no está corriendo):**

```powershell
# Iniciar Minikube
minikube start --driver=docker

# Verificar que está corriendo
kubectl cluster-info
```

**Salida esperada:**
```
Kubernetes control plane is running at https://...
```

**LUEGO: Validar sintaxis YAML**

```powershell
# Validar manifiestos del booking-service
kubectl apply --dry-run=client -f k8s/deployment.yaml
kubectl apply --dry-run=client -f k8s/service.yaml
kubectl apply --dry-run=client -f k8s/configmap.yaml
kubectl apply --dry-run=client -f k8s/secret.yaml

# Validar manifiestos de PostgreSQL
kubectl apply --dry-run=client -f k8s/postgres-statefulset.yaml
kubectl apply --dry-run=client -f k8s/postgres-pvc.yaml
kubectl apply --dry-run=client -f k8s/postgres-config.yaml
```

**Resultado esperado:** 
```
deployment.apps/booking-service created (dry run)
service/booking-service created (dry run)
configmap/booking-service-config created (dry run)
secret/booking-service-secret created (dry run)
statefulset.apps/postgres created (dry run)
...
```

**Para detener Minikube después:**
```powershell
minikube stop
```

---

### ✅ B.2 DB operativa - StatefulSet + PVC (2 puntos)

#### Verificación 1: StatefulSet

```powershell
code k8s/postgres-statefulset.yaml
```

**¿Qué buscar?**
- ✅ `kind: StatefulSet`
- ✅ `serviceName: postgres-service`
- ✅ `image: postgres:15-alpine`
- ✅ volumeMounts a PVC
- ✅ Healthchecks con `pg_isready`

#### Verificación 2: PersistentVolumeClaim

```powershell
code k8s/postgres-pvc.yaml
```

**¿Qué buscar?**
- ✅ `kind: PersistentVolumeClaim`
- ✅ `storage: 5Gi`
- ✅ `accessModes: ReadWriteOnce`

#### Verificación 3: ConfigMap y Secret de PostgreSQL

```powershell
code k8s/postgres-config.yaml
```

**¿Qué buscar?**
- ✅ ConfigMap con POSTGRES_DB
- ✅ Secret con POSTGRES_USER y POSTGRES_PASSWORD

#### Verificación 4: Headless Service

```powershell
# Dentro de postgres-statefulset.yaml, buscar al final
```

**¿Qué buscar?**
- ✅ Service con `clusterIP: None` (headless para StatefulSet)

---

### ✅ B.3 Healthchecks + Variables de entorno (1 punto)

#### Verificación 1: Healthchecks en Deployment

```powershell
code k8s/deployment.yaml
# Buscar sección de probes
```

**¿Qué buscar?**

```yaml
livenessProbe:
  httpGet:
    path: /health
    port: 5000
  initialDelaySeconds: 30
  periodSeconds: 10

readinessProbe:
  httpGet:
    path: /ready
    port: 5000
  initialDelaySeconds: 15
  periodSeconds: 5
```

#### Verificación 2: Implementación de healthchecks

```powershell
code src/index.js
# Buscar líneas 15-26
```

**¿Qué buscar?**
- ✅ Endpoint `/health` que retorna status
- ✅ Endpoint `/ready` que verifica conexión a BD

#### Verificación 3: Probar healthchecks

**En otra terminal PowerShell:**

```powershell
# Health check
Invoke-RestMethod -Uri http://localhost:5000/health

# Readiness check
Invoke-RestMethod -Uri http://localhost:5000/ready
```

**Resultado esperado:**
```json
// /health
{"status": "healthy", "service": "booking-service"}

// /ready
{"status": "ready", "database": "connected"}
```

#### Verificación 4: Inyección de variables

```powershell
code k8s/deployment.yaml
# Buscar sección env:
```

**¿Qué buscar?**
- ✅ Cada variable tiene `valueFrom` → `configMapKeyRef` o `secretKeyRef`
- ✅ Variables inyectadas: PORT, DB_HOST, DB_USER, DB_PASSWORD, JWT_SECRET, etc.

---

## C. PRUEBAS DE FUNCIONAMIENTO (5 puntos)

### ✅ C.1 Pruebas de GraphQL (2 puntos)

#### Verificación 1: Archivo de tests

```powershell
code tests/services/BookingService.test.js
```

**¿Qué buscar?**
- ✅ Test de `createBooking`
- ✅ Test de `cancelBooking` con transacción
- ✅ Test de `cancelBooking` con rollback
- ✅ Test de `getBookingsByUserId`
- ✅ Test de `getUpcomingBookings`
- ✅ Test de `deleteBooking`

#### Verificación 2: Ejecutar tests

```powershell
npm test
```

**Resultado esperado:**
```
PASS  tests/services/BookingService.test.js
PASS  tests/repositories/BookingRepository.test.js

Test Suites: 2 passed, 2 total
Tests:       X passed, X total
```

#### Verificación 3: Configuración Jest

```powershell
code jest.config.js
code package.json
# Buscar script "test"
```

---

### ✅ C.2 Prueba de regla de negocio: máximo 5 canceladas (2 puntos)

#### Verificación 1: Test unitario

```powershell
code tests/repositories/BookingRepository.test.js
```

**¿Qué buscar?**
- ✅ Test: "debe cancelar reserva y limpiar canceladas en una transacción"
- ✅ Simula 6 reservas canceladas
- ✅ Verifica que `Booking.destroy` es llamado (elimina la más antigua)
- ✅ Test con 5 canceladas → verifica que NO elimina

#### Verificación 2: Script de prueba automática (PowerShell)

```powershell
code scripts/test-max-cancelled.ps1
```

**¿Qué buscar?**
- ✅ Crea múltiples reservas
- ✅ Cancela todas
- ✅ Verifica que solo quedan 5 canceladas

#### Verificación 3: Ejecutar script (requiere JWT)

**Primero, necesitas obtener un JWT token del auth-service:**

```powershell
# Si tienes auth-service corriendo en puerto 4000
$loginResponse = Invoke-RestMethod -Uri http://localhost:4000/auth/login -Method Post -Body (@{email="test@test.com"; password="password"} | ConvertTo-Json) -ContentType "application/json"
$env:JWT_TOKEN = $loginResponse.token

# Ejecutar script de prueba
.\scripts\test-max-cancelled.ps1
```

**Resultado esperado:**
```
╔════════════════════════════════════════════════════════════╗
║  PRUEBA: Máximo 5 Reservas Canceladas                     ║
╚════════════════════════════════════════════════════════════╝

✅ Creadas 7 reservas
✅ Canceladas 7 reservas
✅ TEST PASADO: Solo quedan 5 canceladas (esperado: 5, actual: 5)
```

#### Verificación 4: Prueba manual en GraphQL Playground

**Ejecuta esta secuencia:**

```graphql
# 1. Crear 7 reservas (ejecutar 7 veces cambiando el número)
mutation {
  createBooking(input: {
    fecha: "2026-12-01T10:00:00"
    servicio: "Hotel Test 1"
  }) {
    id
    servicio
  }
}
```

**Anota los 7 IDs que obtienes.**

```graphql
# 2. Cancelar las 7 reservas (ejecutar 7 veces con cada ID)
mutation {
  cancelBooking(id: "ID_AQUI") {
    id
    estado
    canceladaEn
  }
}
```

```graphql
# 3. Verificar cuántas canceladas existen
query {
  bookings {
    id
    servicio
    estado
    canceladaEn
  }
}
```

**Cuenta las reservas con `estado: "cancelada"`**

**Resultado esperado:** Exactamente 5 reservas canceladas. Las 2 más antiguas fueron eliminadas automáticamente.

---

## 📊 CHECKLIST FINAL

Marca cada punto que hayas verificado:

### A. GraphQL + BD Relacional (10 pts)
- [ ] A.1.1 - Schema GraphQL tiene types correctos
- [ ] A.1.2 - Schema tiene 3 queries y 3 mutations
- [ ] A.1.3 - Respuestas GraphQL son coherentes
- [ ] A.2.1 - Modelo Sequelize con UUID y campos correctos
- [ ] A.2.2 - Repositorio con CRUD completo
- [ ] A.2.3 - Migración/DDL con índices y triggers
- [ ] A.2.4 - Tabla creada en PostgreSQL
- [ ] A.3.1 - Método `cancelBookingWithCleanup` usa transacción
- [ ] A.3.2 - Service hace commit/rollback correcto
- [ ] A.3.3 - Prueba manual: 7 reservas → solo quedan 5 canceladas
- [ ] A.4.1 - Estructura de carpetas muestra 4 capas
- [ ] A.4.2 - Cada capa tiene responsabilidad única

### B. Kubernetes (5 pts)
- [ ] B.1.1 - Deployment con 2 replicas y resources
- [ ] B.1.2 - Service tipo ClusterIP
- [ ] B.1.3 - ConfigMap con variables no sensibles
- [ ] B.1.4 - Secret con variables sensibles
- [ ] B.1.5 - YAMLs válidos (kubectl dry-run)
- [ ] B.2.1 - StatefulSet con volumeMounts
- [ ] B.2.2 - PVC con 5Gi storage
- [ ] B.2.3 - ConfigMap/Secret de PostgreSQL
- [ ] B.2.4 - Headless Service
- [ ] B.3.1 - livenessProbe en /health
- [ ] B.3.2 - readinessProbe en /ready
- [ ] B.3.3 - Healthchecks responden correctamente
- [ ] B.3.4 - Variables inyectadas desde ConfigMap/Secret

### C. Pruebas (5 pts)
- [ ] C.1.1 - Tests de createBooking, cancelBooking, etc.
- [ ] C.1.2 - Tests pasan con `npm test`
- [ ] C.1.3 - Jest configurado correctamente
- [ ] C.2.1 - Test unitario de máximo 5 canceladas
- [ ] C.2.2 - Script PowerShell de prueba automática
- [ ] C.2.3 - Prueba manual exitosa en GraphQL Playground

---

## 🎯 PUNTUACIÓN ESPERADA

Si todos los checkboxes están marcados: **20/20 puntos** ✅

---

## 🆘 TROUBLESHOOTING

### Problema: GraphQL Playground no abre
**Solución:**
```powershell
# Verificar que el servidor esté corriendo
netstat -ano | findstr :5000

# Si no está corriendo:
cd C:\Users\cajh1\Documentos1\examenDistribuidas\app-reservas\booking-service
node src/index.js
```

### Problema: Error de autenticación en PostgreSQL
**Solución:**
```powershell
# Verificar contraseña en .env
code .env
# DB_PASSWORD debe ser: rootroot
```

### Problema: Tests fallan
**Solución:**
```powershell
# Reinstalar dependencias
rm -r node_modules
rm package-lock.json
npm install
npm test
```

### Problema: kubectl no reconocido
**Solución:**
```powershell
# Kubectl es opcional, solo para validar YAMLs
# Puedes revisar los archivos manualmente
code k8s/deployment.yaml
```

---

## 📚 ARCHIVOS DE REFERENCIA

- **Documentación completa:** [README.md](README.md)
- **Guía rápida:** [QUICKSTART.md](QUICKSTART.md)
- **Arquitectura SOLID:** [SOLID-ARCHITECTURE.md](SOLID-ARCHITECTURE.md)
- **Pruebas:** [TESTING.md](TESTING.md)
- **Despliegue K8s:** [DEPLOYMENT.md](DEPLOYMENT.md)

---

**¡Éxito en tu evaluación!** 🚀
