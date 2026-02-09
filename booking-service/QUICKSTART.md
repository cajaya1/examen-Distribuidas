# 🚀 Quick Start Guide

Guía rápida para ejecutar el booking-service en 5 minutos.

## Opción 1: Docker Compose (Más Rápido)

```bash
# 1. Clonar repositorio (si no lo has hecho)
git clone <repository-url>
cd booking-service

# 2. Copiar variables de entorno
cp .env.example .env

# 3. Iniciar servicios
docker-compose -f docker-compose.dev.yml up -d

# 4. Ejecutar migraciones
docker-compose -f docker-compose.dev.yml exec booking-service npm run migrate

# 5. Ver logs
docker-compose -f docker-compose.dev.yml logs -f booking-service

# ✅ Listo! GraphQL disponible en http://localhost:5000/graphql
```

## Opción 2: Local (Node.js + PostgreSQL)

```bash
# 1. Instalar dependencias
npm install

# 2. Iniciar PostgreSQL
# Asegúrate de tener PostgreSQL ejecutándose

# 3. Crear base de datos
psql -U postgres -c "CREATE DATABASE bookings_db;"

# 4. Configurar .env
cp .env.example .env
# Edita .env con tus credenciales

# 5. Ejecutar migraciones
npm run migrate

# 6. Iniciar servicio
npm run dev

# ✅ Listo! GraphQL disponible en http://localhost:5000/graphql
```

## Opción 3: Kubernetes (Minikube)

```bash
# 1. Iniciar Minikube
minikube start

# 2. Construir imagen
eval $(minikube docker-env)
docker build -t booking-service:latest .

# 3. Desplegar
kubectl apply -f k8s/deploy-all.yaml

# 4. Esperar a que esté listo
kubectl wait --for=condition=ready pod -l app=booking-service --timeout=120s

# 5. Ejecutar migraciones
kubectl exec -it deployment/booking-service -- npm run migrate

# 6. Port-forward
kubectl port-forward service/booking-service 5000:5000

# ✅ Listo! GraphQL disponible en http://localhost:5000/graphql
```

## Primera Prueba GraphQL

### 1. Obtener token JWT

Primero necesitas autenticarte en auth-service (puerto 3000):

```bash
curl -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "password123"
  }'

# Copia el token de la respuesta
```

### 2. Abrir GraphQL Playground

Abre tu navegador en: http://localhost:5000/graphql

### 3. Configurar headers

En la sección de headers (parte inferior izquierda):

```json
{
  "Authorization": "Bearer YOUR_TOKEN_HERE"
}
```

### 4. Crear una reserva

```graphql
mutation {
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

### 5. Listar tus reservas

```graphql
query {
  bookings {
    id
    fechaFormateada
    servicio
    estado
  }
}
```

### 6. Ver próximas reservas

```graphql
query {
  upcomingBookings(limit: 5) {
    id
    fechaFormateada
    servicio
  }
}
```

## Verificar que funciona

### Health checks

```bash
# Verificar salud del servicio
curl http://localhost:5000/health

# Verificar conexión a BD
curl http://localhost:5000/ready
```

### Ver logs

```bash
# Docker Compose
docker-compose -f docker-compose.dev.yml logs -f booking-service

# Kubernetes
kubectl logs -l app=booking-service -f

# Local
# Los logs aparecen en la consola donde ejecutaste npm run dev
```

## Troubleshooting

### Error: "No autenticado"

❌ Problema: No enviaste el token JWT

✅ Solución: Agrega header `Authorization: Bearer <token>`

### Error: "Error al conectar a PostgreSQL"

❌ Problema: PostgreSQL no está ejecutándose

✅ Solución:
```bash
# Docker Compose
docker-compose -f docker-compose.dev.yml up -d postgres

# Local
# Inicia PostgreSQL manualmente
# Windows: Servicios > PostgreSQL
# Linux: sudo systemctl start postgresql
# Mac: brew services start postgresql
```

### Error: "Usuario no válido"

❌ Problema: user-service no está ejecutándose o el usuario no existe

✅ Solución: Asegúrate de que user-service esté corriendo en puerto 5001

### No se envían notificaciones

❌ Problema: notification-service no está ejecutándose

✅ Solución: Inicia notification-service en puerto 5002

**Nota:** Las notificaciones no bloquean las operaciones. Las reservas se crean/cancelan correctamente aunque falle la notificación.

## Próximos pasos

1. ✅ **Ejecutar pruebas**: `npm test`
2. ✅ **Probar regla de negocio**: `./scripts/test-max-cancelled.sh`
3. ✅ **Leer documentación completa**: [README.md](README.md)
4. ✅ **Entender arquitectura SOLID**: [SOLID-ARCHITECTURE.md](SOLID-ARCHITECTURE.md)
5. ✅ **Desplegar en Kubernetes**: [DEPLOYMENT.md](DEPLOYMENT.md)

## Comandos útiles

```bash
# Detener servicios
docker-compose -f docker-compose.dev.yml down

# Limpiar base de datos
docker-compose -f docker-compose.dev.yml down -v

# Reconstruir imagen
docker-compose -f docker-compose.dev.yml build --no-cache

# Ver todos los contenedores
docker ps -a

# Entrar a PostgreSQL
docker-compose -f docker-compose.dev.yml exec postgres psql -U postgres -d bookings_db

# Ver todas las reservas en BD
docker-compose -f docker-compose.dev.yml exec postgres \
  psql -U postgres -d bookings_db -c "SELECT * FROM bookings;"
```

## ¿Necesitas ayuda?

- 📖 Lee [README.md](README.md) para documentación completa
- 🧪 Lee [TESTING.md](TESTING.md) para guía de pruebas
- 🏗️ Lee [SOLID-ARCHITECTURE.md](SOLID-ARCHITECTURE.md) para entender la arquitectura
- 🚀 Lee [DEPLOYMENT.md](DEPLOYMENT.md) para despliegue en producción
