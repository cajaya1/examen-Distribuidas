# Guía de Pruebas - Booking Service GraphQL

Este documento describe cómo ejecutar pruebas completas del booking-service GraphQL.

## Requisitos previos

1. Tener el servicio corriendo (local o en Kubernetes)
2. Tener un token JWT válido del auth-service
3. Instalar un cliente GraphQL (Insomnia, Postman, o Apollo Studio)

## Obtener token JWT

Primero necesitas autenticarte en el auth-service:

```bash
# Registro (si es necesario)
curl -X POST http://localhost:3000/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "password123",
    "nombre": "Usuario Test"
  }'

# Login
curl -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "password123"
  }'

# Guardar el token retornado
```

## Pruebas con cURL

### 1. Health Check

```bash
curl http://localhost:5000/health
curl http://localhost:5000/ready
```

### 2. Crear reserva

```bash
curl -X POST http://localhost:5000/graphql \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -d '{
    "query": "mutation CreateBooking($input: CreateBookingInput!) { createBooking(input: $input) { id userId fechaFormateada servicio estado } }",
    "variables": {
      "input": {
        "fecha": "2026-03-15T10:00:00",
        "servicio": "Hotel Paradise - Suite Deluxe"
      }
    }
  }'
```

### 3. Listar reservas

```bash
curl -X POST http://localhost:5000/graphql \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -d '{
    "query": "query GetBookings { bookings { id fechaFormateada servicio estado canceladaEn } }"
  }'
```

### 4. Próximas reservas

```bash
curl -X POST http://localhost:5000/graphql \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -d '{
    "query": "query GetUpcoming { upcomingBookings(limit: 5) { id fechaFormateada servicio estado } }"
  }'
```

### 5. Cancelar reserva

```bash
curl -X POST http://localhost:5000/graphql \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -d '{
    "query": "mutation CancelBooking($id: ID!) { cancelBooking(id: $id) { id estado canceladaEn fechaFormateada } }",
    "variables": {
      "id": "BOOKING_ID_HERE"
    }
  }'
```

### 6. Eliminar reserva

```bash
curl -X POST http://localhost:5000/graphql \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -d '{
    "query": "mutation DeleteBooking($id: ID!) { deleteBooking(id: $id) }",
    "variables": {
      "id": "BOOKING_ID_HERE"
    }
  }'
```

## Prueba de regla de negocio: Máximo 5 canceladas

Esta prueba verifica que el sistema mantiene máximo 5 reservas canceladas por usuario.

### Script de prueba automático

```bash
#!/bin/bash

TOKEN="YOUR_JWT_TOKEN_HERE"
GRAPHQL_URL="http://localhost:5000/graphql"

echo "=== Prueba: Máximo 5 reservas canceladas ==="
echo ""

# Función para crear reserva
create_booking() {
  local servicio=$1
  curl -s -X POST $GRAPHQL_URL \
    -H "Content-Type: application/json" \
    -H "Authorization: Bearer $TOKEN" \
    -d "{\"query\": \"mutation { createBooking(input: {fecha: \\\"2026-03-15T10:00:00\\\", servicio: \\\"$servicio\\\"}) { id servicio } }\"}" \
    | grep -o '"id":"[^"]*"' | cut -d'"' -f4
}

# Función para cancelar reserva
cancel_booking() {
  local id=$1
  curl -s -X POST $GRAPHQL_URL \
    -H "Content-Type: application/json" \
    -H "Authorization: Bearer $TOKEN" \
    -d "{\"query\": \"mutation { cancelBooking(id: \\\"$id\\\") { id estado } }\"}"
}

# Función para contar canceladas
count_cancelled() {
  curl -s -X POST $GRAPHQL_URL \
    -H "Content-Type: application/json" \
    -H "Authorization: Bearer $TOKEN" \
    -d '{"query": "query { bookings { id estado } }"}' \
    | grep -o '"estado":"cancelada"' | wc -l
}

echo "1. Creando 7 reservas..."
IDS=()
for i in {1..7}; do
  ID=$(create_booking "Hotel Test $i")
  IDS+=($ID)
  echo "   Creada reserva $i: $ID"
  sleep 1
done

echo ""
echo "2. Cancelando las 7 reservas..."
for i in "${!IDS[@]}"; do
  cancel_booking "${IDS[$i]}"
  echo "   Cancelada reserva $((i+1))"
  sleep 1
done

echo ""
echo "3. Verificando cantidad de canceladas..."
CANCELLED=$(count_cancelled)
echo "   Canceladas en BD: $CANCELLED"

echo ""
if [ "$CANCELLED" -eq 5 ]; then
  echo "✅ PRUEBA EXITOSA: Se mantienen exactamente 5 canceladas"
else
  echo "❌ PRUEBA FALLIDA: Se esperaban 5 canceladas, se encontraron $CANCELLED"
fi
```

Guarda este script como `test-max-cancelled.sh` y ejecútalo:

```bash
chmod +x test-max-cancelled.sh
./test-max-cancelled.sh
```

## Pruebas con Insomnia/Postman

Importa el archivo `examples/graphql-queries.json` en Insomnia o Postman.

### Configuración en Insomnia

1. Crear nuevo Request Collection
2. Importar `examples/graphql-queries.json`
3. Configurar variable de entorno `TOKEN` con tu JWT
4. Ejecutar cada query/mutation

## Pruebas unitarias

```bash
# Ejecutar todas las pruebas
npm test

# Con cobertura
npm test -- --coverage

# Salida esperada:
# ✓ BookingService - createBooking (debe crear una reserva correctamente)
# ✓ BookingService - cancelBooking (debe cancelar reserva y mantener máximo 5 canceladas)
# ✓ BookingRepository - cancelBookingWithCleanup (debe cancelar y limpiar en transacción)
# ✓ BookingRepository - máximo 5 canceladas (no debe eliminar si hay 5 o menos)
```

## Verificación de integración con user-service

### Prueba con usuario válido

```bash
# Con token JWT válido (usuario existe en user-service)
curl -X POST http://localhost:5000/graphql \
  -H "Authorization: Bearer VALID_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"query": "query { bookings { id } }"}'

# Respuesta esperada: 200 OK con datos
```

### Prueba con usuario inválido

```bash
# Con token JWT de usuario que no existe
curl -X POST http://localhost:5000/graphql \
  -H "Authorization: Bearer TOKEN_OF_NONEXISTENT_USER" \
  -H "Content-Type: application/json" \
  -d '{"query": "query { bookings { id } }"}'

# Respuesta esperada: Error FORBIDDEN
```

### Prueba sin token

```bash
# Sin header Authorization
curl -X POST http://localhost:5000/graphql \
  -H "Content-Type: application/json" \
  -d '{"query": "query { bookings { id } }"}'

# Respuesta esperada: Error UNAUTHENTICATED
```

## Verificación de notificaciones

Al crear o cancelar una reserva, verifica los logs del notification-service:

```bash
# En Docker Compose
docker-compose logs -f notification-service

# En Kubernetes
kubectl logs -l app=notification-service -f

# Deberías ver:
# "Notificación de creación enviada" o
# "Notificación de cancelación enviada"
```

## Resultados esperados

### ✅ Crear reserva
- Estado: 200 OK
- Retorna: ID, userId, fechaFormateada, servicio, estado: "activo"
- Se envía email de notificación

### ✅ Listar reservas
- Estado: 200 OK
- Retorna: Array de reservas del usuario autenticado
- Cada reserva incluye `fechaFormateada` en zona horaria America/Guayaquil

### ✅ Próximas reservas
- Estado: 200 OK
- Retorna: Máximo 5 reservas activas con fecha >= hoy
- Ordenadas por fecha ascendente

### ✅ Cancelar reserva
- Estado: 200 OK
- Retorna: Reserva con estado "cancelada" y canceladaEn
- Se mantienen máximo 5 canceladas (elimina las más antiguas)
- Operación en transacción ACID
- Se envía email de cancelación

### ✅ Eliminar reserva
- Estado: 200 OK
- Retorna: true
- Solo si la reserva pertenece al usuario autenticado

## Troubleshooting

### Error: "Usuario no válido"
- Verifica que user-service esté ejecutándose
- Verifica que el userId del token exista en user-service

### Error: "No autenticado"
- Verifica que envías header `Authorization: Bearer <token>`
- Verifica que el token JWT sea válido

### Error: "Error al conectar a PostgreSQL"
- Verifica que PostgreSQL esté ejecutándose
- Verifica las credenciales en .env

### No se envían notificaciones
- Verifica que notification-service esté ejecutándose
- Verifica la URL en NOTIFICATION_SERVICE_URL
- Los errores de notificación NO bloquean las operaciones principales
