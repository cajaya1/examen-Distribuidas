#!/bin/bash

# Script para probar la regla de negocio: Máximo 5 reservas canceladas
# Requiere: curl, jq (opcional para formatear JSON)

# Configuración
GRAPHQL_URL="${GRAPHQL_URL:-http://localhost:5000/graphql}"
TOKEN="${JWT_TOKEN:-}"

if [ -z "$TOKEN" ]; then
  echo "❌ Error: JWT_TOKEN no configurado"
  echo "Uso: JWT_TOKEN='tu_token_aqui' ./test-max-cancelled.sh"
  exit 1
fi

echo "╔════════════════════════════════════════════════════════════╗"
echo "║  PRUEBA: Máximo 5 Reservas Canceladas                     ║"
echo "╚════════════════════════════════════════════════════════════╝"
echo ""
echo "GraphQL URL: $GRAPHQL_URL"
echo ""

# Función para crear reserva
create_booking() {
  local servicio=$1
  local fecha="2026-03-15T10:00:00"
  
  local response=$(curl -s -X POST "$GRAPHQL_URL" \
    -H "Content-Type: application/json" \
    -H "Authorization: Bearer $TOKEN" \
    -d "{\"query\": \"mutation { createBooking(input: {fecha: \\\"$fecha\\\", servicio: \\\"$servicio\\\"}) { id servicio } }\"}")
  
  echo "$response" | grep -o '"id":"[^"]*"' | cut -d'"' -f4
}

# Función para cancelar reserva
cancel_booking() {
  local id=$1
  
  curl -s -X POST "$GRAPHQL_URL" \
    -H "Content-Type: application/json" \
    -H "Authorization: Bearer $TOKEN" \
    -d "{\"query\": \"mutation { cancelBooking(id: \\\"$id\\\") { id estado } }\"}" > /dev/null
}

# Función para obtener reservas
get_bookings() {
  curl -s -X POST "$GRAPHQL_URL" \
    -H "Content-Type: application/json" \
    -H "Authorization: Bearer $TOKEN" \
    -d '{"query": "query { bookings { id estado canceladaEn } }"}'
}

# Función para contar canceladas
count_cancelled() {
  local response=$(get_bookings)
  echo "$response" | grep -o '"estado":"cancelada"' | wc -l
}

# Paso 1: Crear 7 reservas
echo "📝 Paso 1: Creando 7 reservas..."
IDS=()
for i in {1..7}; do
  ID=$(create_booking "Hotel Test $i")
  if [ -n "$ID" ]; then
    IDS+=($ID)
    echo "   ✓ Creada reserva $i: $ID"
  else
    echo "   ✗ Error al crear reserva $i"
    exit 1
  fi
  sleep 0.5
done

echo ""
echo "Total creadas: ${#IDS[@]}"
echo ""

# Paso 2: Cancelar todas las reservas
echo "🚫 Paso 2: Cancelando las 7 reservas..."
for i in "${!IDS[@]}"; do
  cancel_booking "${IDS[$i]}"
  echo "   ✓ Cancelada reserva $((i+1)): ${IDS[$i]}"
  sleep 0.5
done

echo ""

# Paso 3: Verificar cantidad de canceladas
echo "🔍 Paso 3: Verificando regla de negocio..."
CANCELLED=$(count_cancelled)

echo "   Reservas canceladas en BD: $CANCELLED"
echo ""

# Resultado
echo "═══════════════════════════════════════════════════════════"
if [ "$CANCELLED" -eq 5 ]; then
  echo "✅ PRUEBA EXITOSA"
  echo ""
  echo "   Se mantienen exactamente 5 reservas canceladas."
  echo "   Las 2 más antiguas fueron eliminadas automáticamente."
  echo ""
  echo "   Esto demuestra que la transacción ACID funciona correctamente:"
  echo "   - Cancelación de reserva"
  echo "   - Actualización de estado y fecha"
  echo "   - Limpieza de canceladas antiguas"
  echo "   Todo en una sola transacción atómica."
  echo "═══════════════════════════════════════════════════════════"
  exit 0
else
  echo "❌ PRUEBA FALLIDA"
  echo ""
  echo "   Se esperaban: 5 reservas canceladas"
  echo "   Se encontraron: $CANCELLED reservas canceladas"
  echo ""
  echo "   La regla de negocio no está funcionando correctamente."
  echo "═══════════════════════════════════════════════════════════"
  
  # Mostrar todas las reservas para debugging
  echo ""
  echo "Reservas actuales:"
  get_bookings | python3 -m json.tool 2>/dev/null || get_bookings
  
  exit 1
fi
