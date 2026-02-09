# Scripts de Pruebas

Este directorio contiene scripts para probar el booking-service.

## Scripts disponibles

### test-max-cancelled.sh (Linux/Mac)

Script Bash para probar la regla de negocio de máximo 5 reservas canceladas.

**Uso:**

```bash
# Dar permisos de ejecución
chmod +x test-max-cancelled.sh

# Ejecutar con token JWT
JWT_TOKEN='your_token_here' ./test-max-cancelled.sh

# O exportar la variable primero
export JWT_TOKEN='your_token_here'
./test-max-cancelled.sh

# Usar URL personalizada
GRAPHQL_URL='http://custom-url/graphql' JWT_TOKEN='token' ./test-max-cancelled.sh
```

### test-max-cancelled.ps1 (Windows PowerShell)

Script PowerShell para probar la regla de negocio de máximo 5 reservas canceladas.

**Uso:**

```powershell
# Configurar token
$env:JWT_TOKEN = 'your_token_here'

# Ejecutar script
.\test-max-cancelled.ps1

# O pasar token como parámetro
.\test-max-cancelled.ps1 -Token 'your_token_here'

# URL personalizada
.\test-max-cancelled.ps1 -GraphqlUrl 'http://custom-url/graphql' -Token 'your_token'
```

## ¿Qué prueban estos scripts?

1. **Creación de reservas**: Crea 7 reservas de prueba
2. **Cancelación masiva**: Cancela las 7 reservas
3. **Verificación ACID**: Verifica que solo quedan 5 canceladas
4. **Limpieza automática**: Confirma que las 2 más antiguas fueron eliminadas

## Resultado esperado

```
✅ PRUEBA EXITOSA

   Se mantienen exactamente 5 reservas canceladas.
   Las 2 más antiguas fueron eliminadas automáticamente.

   Esto demuestra que la transacción ACID funciona correctamente:
   - Cancelación de reserva
   - Actualización de estado y fecha
   - Limpieza de canceladas antiguas
   Todo en una sola transacción atómica.
```

## Obtener token JWT

Primero debes autenticarte en el auth-service:

```bash
# Login
curl -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email": "test@example.com", "password": "password123"}'

# Copiar el token de la respuesta
```

## Troubleshooting

### Error: "No autenticado"
- Verifica que el token JWT sea válido
- Verifica que el token no haya expirado

### Error: "Usuario no válido"
- Verifica que user-service esté ejecutándose
- Verifica que el usuario del token exista en user-service

### No se eliminan las canceladas
- Verifica los logs del booking-service
- Verifica que la transacción no esté fallando
- Ejecuta las pruebas unitarias: `npm test`
