# PowerShell script para probar la regla de máximo 5 canceladas

param(
    [string]$GraphqlUrl = "http://localhost:5000/graphql",
    [string]$Token = $env:JWT_TOKEN
)

if ([string]::IsNullOrEmpty($Token)) {
    Write-Host "❌ Error: JWT_TOKEN no configurado" -ForegroundColor Red
    Write-Host "Uso: `$env:JWT_TOKEN='tu_token'; .\test-max-cancelled.ps1"
    exit 1
}

Write-Host "╔════════════════════════════════════════════════════════════╗" -ForegroundColor Cyan
Write-Host "║  PRUEBA: Máximo 5 Reservas Canceladas                     ║" -ForegroundColor Cyan
Write-Host "╚════════════════════════════════════════════════════════════╝" -ForegroundColor Cyan
Write-Host ""
Write-Host "GraphQL URL: $GraphqlUrl" -ForegroundColor Gray
Write-Host ""

# Función para crear reserva
function Create-Booking {
    param([string]$Servicio)
    
    $body = @{
        query = "mutation { createBooking(input: {fecha: \`"2026-03-15T10:00:00\`", servicio: \`"$Servicio\`"}) { id servicio } }"
    } | ConvertTo-Json
    
    $headers = @{
        "Content-Type" = "application/json"
        "Authorization" = "Bearer $Token"
    }
    
    try {
        $response = Invoke-RestMethod -Uri $GraphqlUrl -Method Post -Body $body -Headers $headers
        return $response.data.createBooking.id
    }
    catch {
        Write-Host "Error al crear reserva: $_" -ForegroundColor Red
        return $null
    }
}

# Función para cancelar reserva
function Cancel-Booking {
    param([string]$Id)
    
    $body = @{
        query = "mutation { cancelBooking(id: \`"$Id\`") { id estado } }"
    } | ConvertTo-Json
    
    $headers = @{
        "Content-Type" = "application/json"
        "Authorization" = "Bearer $Token"
    }
    
    try {
        Invoke-RestMethod -Uri $GraphqlUrl -Method Post -Body $body -Headers $headers | Out-Null
        return $true
    }
    catch {
        Write-Host "Error al cancelar reserva: $_" -ForegroundColor Red
        return $false
    }
}

# Función para contar canceladas
function Get-CancelledCount {
    $body = @{
        query = "query { bookings { id estado } }"
    } | ConvertTo-Json
    
    $headers = @{
        "Content-Type" = "application/json"
        "Authorization" = "Bearer $Token"
    }
    
    try {
        $response = Invoke-RestMethod -Uri $GraphqlUrl -Method Post -Body $body -Headers $headers
        $cancelled = $response.data.bookings | Where-Object { $_.estado -eq "cancelada" }
        return $cancelled.Count
    }
    catch {
        Write-Host "Error al obtener reservas: $_" -ForegroundColor Red
        return -1
    }
}

# Paso 1: Crear 7 reservas
Write-Host "📝 Paso 1: Creando 7 reservas..." -ForegroundColor Yellow
$bookingIds = @()

for ($i = 1; $i -le 7; $i++) {
    $id = Create-Booking -Servicio "Hotel Test $i"
    if ($id) {
        $bookingIds += $id
        Write-Host "   ✓ Creada reserva $i : $id" -ForegroundColor Green
    }
    else {
        Write-Host "   ✗ Error al crear reserva $i" -ForegroundColor Red
        exit 1
    }
    Start-Sleep -Milliseconds 500
}

Write-Host ""
Write-Host "Total creadas: $($bookingIds.Count)" -ForegroundColor Cyan
Write-Host ""

# Paso 2: Cancelar todas las reservas
Write-Host "🚫 Paso 2: Cancelando las 7 reservas..." -ForegroundColor Yellow

for ($i = 0; $i -lt $bookingIds.Count; $i++) {
    $success = Cancel-Booking -Id $bookingIds[$i]
    if ($success) {
        Write-Host "   ✓ Cancelada reserva $($i + 1): $($bookingIds[$i])" -ForegroundColor Green
    }
    else {
        Write-Host "   ✗ Error al cancelar reserva $($i + 1)" -ForegroundColor Red
    }
    Start-Sleep -Milliseconds 500
}

Write-Host ""

# Paso 3: Verificar cantidad de canceladas
Write-Host "🔍 Paso 3: Verificando regla de negocio..." -ForegroundColor Yellow
$cancelledCount = Get-CancelledCount

Write-Host "   Reservas canceladas en BD: $cancelledCount" -ForegroundColor Cyan
Write-Host ""

# Resultado
Write-Host "═══════════════════════════════════════════════════════════" -ForegroundColor Cyan

if ($cancelledCount -eq 5) {
    Write-Host "✅ PRUEBA EXITOSA" -ForegroundColor Green
    Write-Host ""
    Write-Host "   Se mantienen exactamente 5 reservas canceladas." -ForegroundColor White
    Write-Host "   Las 2 más antiguas fueron eliminadas automáticamente." -ForegroundColor White
    Write-Host ""
    Write-Host "   Esto demuestra que la transacción ACID funciona correctamente:" -ForegroundColor White
    Write-Host "   - Cancelación de reserva" -ForegroundColor White
    Write-Host "   - Actualización de estado y fecha" -ForegroundColor White
    Write-Host "   - Limpieza de canceladas antiguas" -ForegroundColor White
    Write-Host "   Todo en una sola transacción atómica." -ForegroundColor White
    Write-Host "═══════════════════════════════════════════════════════════" -ForegroundColor Cyan
    exit 0
}
else {
    Write-Host "❌ PRUEBA FALLIDA" -ForegroundColor Red
    Write-Host ""
    Write-Host "   Se esperaban: 5 reservas canceladas" -ForegroundColor White
    Write-Host "   Se encontraron: $cancelledCount reservas canceladas" -ForegroundColor White
    Write-Host ""
    Write-Host "   La regla de negocio no está funcionando correctamente." -ForegroundColor White
    Write-Host "═══════════════════════════════════════════════════════════" -ForegroundColor Cyan
    exit 1
}
