# INSTRUCCIONES PARA PROBAR GRAPHQL CON Y SIN AUTENTICACIÓN

## 🔐 OPCIÓN 1: MODO PRUEBA (SIN AUTENTICACIÓN) - TEMPORAL

Para facilitar la verificación del examen, puedes usar un userId de prueba sin autenticación:

### Modificación temporal en el código:

En GraphQL Playground, agrega este header HTTP:

```json
{
  "x-user-id": "test-user-123"
}
```

Y modifica temporalmente `src/graphql/context.js` para aceptar este header:

```javascript
// Al inicio del archivo, después de la función getUser, agrega:
if (!user && req.headers['x-user-id']) {
  user = { userId: req.headers['x-user-id'] };
}
```

---

## 🔑 OPCIÓN 2: USAR TOKEN JWT REAL (RECOMENDADO)

### Paso 1: Obtener token del auth-service

Si tienes auth-service corriendo en puerto 4000:

```powershell
# Registrar un usuario
$register = Invoke-RestMethod -Uri http://localhost:4000/auth/register `
  -Method Post `
  -Body (@{
    name="Usuario Prueba"
    email="test@example.com"
    password="password123"
  } | ConvertTo-Json) `
  -ContentType "application/json"

# Login para obtener el token
$login = Invoke-RestMethod -Uri http://localhost:4000/auth/login `
  -Method Post `
  -Body (@{
    email="test@example.com"
    password="password123"
  } | ConvertTo-Json) `
  -ContentType "application/json"

# Mostrar el token
Write-Host "Token JWT: $($login.token)"
Write-Host ""
Write-Host "User ID: $($login.user.id)"
```

### Paso 2: Usar el token en GraphQL Playground

En **HTTP HEADERS** (parte inferior de GraphQL Playground):

```json
{
  "Authorization": "Bearer AQUI_VA_EL_TOKEN_QUE_OBTUVISTE"
}
```

---

## 🚀 OPCIÓN 3: MODO DESARROLLO - Token Hardcodeado

### Crear un token de desarrollo fijo:

1. Abre el archivo `.env` y verifica tu `JWT_SECRET`

2. Ejecuta este código Node.js para generar un token:

```powershell
node -e "const jwt = require('jsonwebtoken'); const token = jwt.sign({ userId: 'test-user-123' }, 'your_jwt_secret_key_here', { expiresIn: '24h' }); console.log('Token:', token);"
```

(Reemplaza `'your_jwt_secret_key_here'` con el valor de JWT_SECRET de tu `.env`)

3. Copia el token generado y úsalo en GraphQL Playground

---

## ✅ VERIFICAR QUE FUNCIONA

Después de configurar el header, ejecuta esta query:

```graphql
query {
  bookings {
    id
    userId
    servicio
    estado
  }
}
```

**Resultado esperado:**
- Si está vacío: `{ "data": { "bookings": [] } }` ✅
- Si hay reservas: Lista de reservas ✅
- Si falla: Error de autenticación ❌ (revisa el token)

---

## 🔧 SOLUCIÓN MÁS SIMPLE PARA EL EXAMEN

Si solo quieres verificar que el código funciona sin preocuparte por auth-service:

### Script PowerShell completo:

```powershell
# Generar token JWT manualmente
$userId = "test-user-123"
$secret = "your_jwt_secret_key_here"  # Del .env

# Instalar jsonwebtoken si no lo tienes
npm install -g jsonwebtoken-cli

# O usar Node.js directamente
$token = node -p "require('jsonwebtoken').sign({userId:'$userId'}, '$secret', {expiresIn:'24h'})"

Write-Host "═══════════════════════════════════════════"
Write-Host "Token generado:" -ForegroundColor Green
Write-Host $token
Write-Host ""
Write-Host "Copia esto en GraphQL Playground HTTP HEADERS:"
Write-Host '{"Authorization": "Bearer ' + $token + '"}'
Write-Host "═══════════════════════════════════════════"
```

---

## 📝 NOTAS IMPORTANTES

1. **Para el examen**: La autenticación demuestra integración con user-service ✅
2. **Para pruebas rápidas**: Usa la Opción 1 (header x-user-id)
3. **Para demostración completa**: Usa la Opción 2 (auth-service real)
4. **Los tests unitarios**: NO requieren autenticación real (usan mocks)

---

## 🆘 SI NADA FUNCIONA

Ejecuta esto para crear un token válido rápidamente:

```powershell
cd C:\Users\cajh1\Documentos1\examenDistribuidas\app-reservas\booking-service

# Crear token con Node.js (sin dependencias extra)
$jwtSecret = (Get-Content .env | Where-Object { $_ -match "JWT_SECRET" }) -replace "JWT_SECRET=", ""
$command = "const jwt = require('jsonwebtoken'); console.log(jwt.sign({ userId: 'test-user-123' }, '$jwtSecret', { expiresIn: '1d' }));"
$token = node -e $command

Write-Host "TOKEN JWT:" -ForegroundColor Cyan
Write-Host $token -ForegroundColor Green
Write-Host ""
Write-Host "USA ESTO EN GRAPHQL PLAYGROUND HTTP HEADERS:" -ForegroundColor Yellow
Write-Host "{`"Authorization`": `"Bearer $token`"}"
```

Copia el resultado y pégalo en GraphQL Playground.
