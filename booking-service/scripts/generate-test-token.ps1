# Script para generar un JWT token de prueba para GraphQL
# Usa el mismo JWT_SECRET que está en tu .env

param(
    [string]$UserId = "test-user-123",
    [string]$JwtSecret = $env:JWT_SECRET
)

# Si no se proporciona JWT_SECRET, leerlo del .env
if ([string]::IsNullOrEmpty($JwtSecret)) {
    if (Test-Path ".env") {
        $envContent = Get-Content ".env"
        $secretLine = $envContent | Where-Object { $_ -match "^JWT_SECRET=" }
        if ($secretLine) {
            $JwtSecret = ($secretLine -split "=", 2)[1].Trim()
        }
    }
}

if ([string]::IsNullOrEmpty($JwtSecret)) {
    $JwtSecret = "your_jwt_secret_key_here"
}

Write-Host "════════════════════════════════════════════════════════" -ForegroundColor Cyan
Write-Host "   GENERADOR DE JWT TOKEN PARA GRAPHQL PLAYGROUND" -ForegroundColor Cyan
Write-Host "════════════════════════════════════════════════════════" -ForegroundColor Cyan
Write-Host ""

# Instalar módulo si no existe
if (-not (Get-Module -ListAvailable -Name "JWT")) {
    Write-Host "⚠️  El módulo JWT no está disponible en PowerShell" -ForegroundColor Yellow
    Write-Host ""
    Write-Host "📝 SOLUCIÓN ALTERNATIVA - Usa este token de prueba:" -ForegroundColor Green
    Write-Host ""
    
    # Token de ejemplo (deberás crear uno real con el auth-service)
    $exampleToken = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOiJ0ZXN0LXVzZXItMTIzIiwiaWF0IjoxNjA5NDU5MjAwfQ.placeholder"
    
    Write-Host "1️⃣  OPCIÓN RÁPIDA: Token de ejemplo (puede no funcionar)" -ForegroundColor Cyan
    Write-Host "   Copia esto en GraphQL Playground HTTP HEADERS:" -ForegroundColor Gray
    Write-Host ""
    Write-Host "   {" -ForegroundColor White
    Write-Host "     `"Authorization`": `"Bearer $exampleToken`"" -ForegroundColor White
    Write-Host "   }" -ForegroundColor White
    Write-Host ""
    
    Write-Host "2️⃣  OPCIÓN RECOMENDADA: Usar auth-service" -ForegroundColor Cyan
    Write-Host "   Si tienes auth-service corriendo:" -ForegroundColor Gray
    Write-Host ""
    Write-Host "   # Registrar usuario" -ForegroundColor Green
    Write-Host '   $register = Invoke-RestMethod -Uri http://localhost:4000/auth/register -Method Post -Body (@{name="Test User"; email="test@test.com"; password="password123"} | ConvertTo-Json) -ContentType "application/json"' -ForegroundColor White
    Write-Host ""
    Write-Host "   # Login y obtener token" -ForegroundColor Green
    Write-Host '   $login = Invoke-RestMethod -Uri http://localhost:4000/auth/login -Method Post -Body (@{email="test@test.com"; password="password123"} | ConvertTo-Json) -ContentType "application/json"' -ForegroundColor White
    Write-Host '   Write-Host "Token: $($login.token)"' -ForegroundColor White
    Write-Host ""
    
    Write-Host "3️⃣  OPCIÓN MANUAL: Sin autenticación (solo para verificar código)" -ForegroundColor Cyan
    Write-Host "   Puedes modificar temporalmente los resolvers para deshabilitar auth" -ForegroundColor Gray
    Write-Host "   (NO recomendado para producción)" -ForegroundColor Yellow
    Write-Host ""
    
    Write-Host "════════════════════════════════════════════════════════" -ForegroundColor Cyan
    
    exit 0
}

# Si llegamos aquí, podemos generar un token
Write-Host "✅ Generando token JWT..." -ForegroundColor Green
Write-Host "   User ID: $UserId" -ForegroundColor Gray
Write-Host "   Secret: $($JwtSecret.Substring(0, [Math]::Min(10, $JwtSecret.Length)))..." -ForegroundColor Gray
Write-Host ""

# Aquí iría la lógica de generación de JWT si el módulo estuviera disponible
# Por ahora, proporcionamos las opciones alternativas arriba

Write-Host "💡 INSTRUCCIONES PARA GRAPHQL PLAYGROUND:" -ForegroundColor Yellow
Write-Host ""
Write-Host "1. Abre http://localhost:5000/graphql" -ForegroundColor White
Write-Host "2. Haz clic en 'HTTP HEADERS' (abajo a la izquierda)" -ForegroundColor White
Write-Host "3. Pega el siguiente JSON:" -ForegroundColor White
Write-Host ""
Write-Host "   {" -ForegroundColor Cyan
Write-Host '     "Authorization": "Bearer TU_TOKEN_AQUI"' -ForegroundColor Cyan
Write-Host "   }" -ForegroundColor Cyan
Write-Host ""
Write-Host "4. Ejecuta tu query GraphQL" -ForegroundColor White
Write-Host ""
Write-Host "════════════════════════════════════════════════════════" -ForegroundColor Cyan
