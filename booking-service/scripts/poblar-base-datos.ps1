# Script para poblar la base de datos con 5 reservas de prueba

$endpoint = "http://localhost:5000/graphql"

Write-Host "`nCreando 5 reservas de prueba...`n" -ForegroundColor Cyan

# Reserva 1
$body1 = '{"query":"mutation { createBooking(input: { fecha: \"2026-03-15T10:00:00\", servicio: \"Hotel Grand Palace - Suite Presidencial\" }) { id servicio fechaFormateada estado } }"}'
$r1 = Invoke-RestMethod -Uri $endpoint -Method Post -Body $body1 -ContentType "application/json"
Write-Host "1. " -NoNewline -ForegroundColor Green
Write-Host $r1.data.createBooking.servicio -ForegroundColor White
Write-Host "   ID: $($r1.data.createBooking.id)" -ForegroundColor Gray

# Reserva 2
$body2 = '{"query":"mutation { createBooking(input: { fecha: \"2026-04-20T14:30:00\", servicio: \"Resort Paradise Beach - Habitacion Doble\" }) { id servicio fechaFormateada estado } }"}'
$r2 = Invoke-RestMethod -Uri $endpoint -Method Post -Body $body2 -ContentType "application/json"
Write-Host "2. " -NoNewline -ForegroundColor Green
Write-Host $r2.data.createBooking.servicio -ForegroundColor White
Write-Host "   ID: $($r2.data.createBooking.id)" -ForegroundColor Gray

# Reserva 3
$body3 = '{"query":"mutation { createBooking(input: { fecha: \"2026-05-10T09:00:00\", servicio: \"Hotel Mountain View - Cabana Familiar\" }) { id servicio fechaFormateada estado } }"}'
$r3 = Invoke-RestMethod -Uri $endpoint -Method Post -Body $body3 -ContentType "application/json"
Write-Host "3. " -NoNewline -ForegroundColor Green
Write-Host $r3.data.createBooking.servicio -ForegroundColor White
Write-Host "   ID: $($r3.data.createBooking.id)" -ForegroundColor Gray

# Reserva 4
$body4 = '{"query":"mutation { createBooking(input: { fecha: \"2026-06-05T16:00:00\", servicio: \"Hostal Centro Historico - Habitacion Individual\" }) { id servicio fechaFormateada estado } }"}'
$r4 = Invoke-RestMethod -Uri $endpoint -Method Post -Body $body4 -ContentType "application/json"
Write-Host "4. " -NoNewline -ForegroundColor Green
Write-Host $r4.data.createBooking.servicio -ForegroundColor White
Write-Host "   ID: $($r4.data.createBooking.id)" -ForegroundColor Gray

# Reserva 5
$body5 = '{"query":"mutation { createBooking(input: { fecha: \"2026-07-22T11:30:00\", servicio: \"Hotel Business Center - Suite Ejecutiva\" }) { id servicio fechaFormateada estado } }"}'
$r5 = Invoke-RestMethod -Uri $endpoint -Method Post -Body $body5 -ContentType "application/json"
Write-Host "5. " -NoNewline -ForegroundColor Green
Write-Host $r5.data.createBooking.servicio -ForegroundColor White
Write-Host "   ID: $($r5.data.createBooking.id)" -ForegroundColor Gray

Write-Host "`nListo! 5 reservas creadas exitosamente`n" -ForegroundColor Green
Write-Host "Verifica en GraphQL Playground: http://localhost:5000/graphql" -ForegroundColor Yellow
