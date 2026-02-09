# 📦 Instalación de Dependencias del Sistema

Guía para instalar todas las herramientas necesarias según tu sistema operativo.

---

## 🪟 Windows

### Node.js 18+

```powershell
# Opción 1: Descargar instalador oficial
# https://nodejs.org/en/download/

# Opción 2: Con Chocolatey
choco install nodejs-lts

# Verificar instalación
node --version
npm --version
```

### PostgreSQL 15+

```powershell
# Opción 1: Descargar instalador oficial
# https://www.postgresql.org/download/windows/

# Opción 2: Con Chocolatey
choco install postgresql

# Verificar instalación
psql --version

# Iniciar servicio
net start postgresql-x64-15
```

### Docker Desktop

```powershell
# Descargar de https://www.docker.com/products/docker-desktop

# Verificar instalación
docker --version
docker-compose --version
```

### kubectl (Opcional - para Kubernetes)

```powershell
# Con Chocolatey
choco install kubernetes-cli

# Verificar
kubectl version --client
```

---

## 🐧 Linux (Ubuntu/Debian)

### Node.js 18+

```bash
# Agregar repositorio NodeSource
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -

# Instalar Node.js
sudo apt-get install -y nodejs

# Verificar instalación
node --version
npm --version
```

### PostgreSQL 15+

```bash
# Agregar repositorio oficial
sudo sh -c 'echo "deb http://apt.postgresql.org/pub/repos/apt $(lsb_release -cs)-pgdg main" > /etc/apt/sources.list.d/pgdg.list'
wget --quiet -O - https://www.postgresql.org/media/keys/ACCC4CF8.asc | sudo apt-key add -

# Actualizar e instalar
sudo apt-get update
sudo apt-get -y install postgresql-15

# Iniciar servicio
sudo systemctl start postgresql
sudo systemctl enable postgresql

# Verificar
psql --version
```

### Docker

```bash
# Actualizar paquetes
sudo apt-get update

# Instalar dependencias
sudo apt-get install -y ca-certificates curl gnupg lsb-release

# Agregar GPG key de Docker
sudo mkdir -p /etc/apt/keyrings
curl -fsSL https://download.docker.com/linux/ubuntu/gpg | sudo gpg --dearmor -o /etc/apt/keyrings/docker.gpg

# Agregar repositorio
echo \
  "deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/docker.gpg] https://download.docker.com/linux/ubuntu \
  $(lsb_release -cs) stable" | sudo tee /etc/apt/sources.list.d/docker.list > /dev/null

# Instalar Docker
sudo apt-get update
sudo apt-get install -y docker-ce docker-ce-cli containerd.io docker-compose-plugin

# Agregar usuario al grupo docker
sudo usermod -aG docker $USER

# Verificar
docker --version
docker compose version
```

### kubectl

```bash
# Descargar binario
curl -LO "https://dl.k8s.io/release/$(curl -L -s https://dl.k8s.io/release/stable.txt)/bin/linux/amd64/kubectl"

# Hacer ejecutable
chmod +x kubectl

# Mover a PATH
sudo mv kubectl /usr/local/bin/

# Verificar
kubectl version --client
```

---

## 🍎 macOS

### Node.js 18+

```bash
# Con Homebrew
brew install node@18

# Verificar
node --version
npm --version
```

### PostgreSQL 15+

```bash
# Con Homebrew
brew install postgresql@15

# Iniciar servicio
brew services start postgresql@15

# Verificar
psql --version
```

### Docker Desktop

```bash
# Con Homebrew
brew install --cask docker

# O descargar de https://www.docker.com/products/docker-desktop

# Verificar
docker --version
docker-compose --version
```

### kubectl

```bash
# Con Homebrew
brew install kubectl

# Verificar
kubectl version --client
```

---

## 🔧 Configuración Post-Instalación

### PostgreSQL

#### Windows
```powershell
# Crear usuario y base de datos
psql -U postgres
CREATE USER booking_user WITH PASSWORD 'password';
CREATE DATABASE bookings_db OWNER booking_user;
\q
```

#### Linux/macOS
```bash
# Cambiar a usuario postgres
sudo -u postgres psql

# Crear usuario y base de datos
CREATE USER booking_user WITH PASSWORD 'password';
CREATE DATABASE bookings_db OWNER booking_user;
\q
```

### Docker (solo Linux)

```bash
# Reiniciar para aplicar permisos de grupo
newgrp docker

# O cerrar sesión y volver a iniciar
```

---

## ✅ Verificar Instalación Completa

Ejecuta este script para verificar que todo está instalado:

### Windows (PowerShell)
```powershell
Write-Host "=== Verificando instalaciones ===" -ForegroundColor Cyan
Write-Host ""

Write-Host "Node.js:" -NoNewline
if (Get-Command node -ErrorAction SilentlyContinue) {
    Write-Host " ✓" -ForegroundColor Green
    node --version
} else {
    Write-Host " ✗" -ForegroundColor Red
}

Write-Host "npm:" -NoNewline
if (Get-Command npm -ErrorAction SilentlyContinue) {
    Write-Host " ✓" -ForegroundColor Green
    npm --version
} else {
    Write-Host " ✗" -ForegroundColor Red
}

Write-Host "PostgreSQL:" -NoNewline
if (Get-Command psql -ErrorAction SilentlyContinue) {
    Write-Host " ✓" -ForegroundColor Green
    psql --version
} else {
    Write-Host " ✗" -ForegroundColor Red
}

Write-Host "Docker:" -NoNewline
if (Get-Command docker -ErrorAction SilentlyContinue) {
    Write-Host " ✓" -ForegroundColor Green
    docker --version
} else {
    Write-Host " ✗" -ForegroundColor Red
}

Write-Host "Docker Compose:" -NoNewline
if (Get-Command docker-compose -ErrorAction SilentlyContinue) {
    Write-Host " ✓" -ForegroundColor Green
    docker-compose --version
} else {
    Write-Host " ✗" -ForegroundColor Red
}

Write-Host "kubectl:" -NoNewline
if (Get-Command kubectl -ErrorAction SilentlyContinue) {
    Write-Host " ✓ (opcional)" -ForegroundColor Yellow
    kubectl version --client --short
} else {
    Write-Host " ✗ (opcional)" -ForegroundColor Yellow
}
```

### Linux/macOS (Bash)
```bash
#!/bin/bash

echo "=== Verificando instalaciones ==="
echo ""

check_command() {
    if command -v $1 &> /dev/null; then
        echo "✓ $1 instalado"
        $1 --version | head -n1
    else
        echo "✗ $1 NO instalado"
    fi
}

check_command node
check_command npm
check_command psql
check_command docker
check_command docker-compose || docker compose version
check_command kubectl
```

---

## 🚀 Siguiente Paso

Una vez instaladas todas las dependencias:

1. **Ejecutar el proyecto**: [QUICKSTART.md](QUICKSTART.md)
2. **Configurar variables de entorno**: Copiar `.env.example` a `.env`
3. **Instalar dependencias de Node.js**: `npm install`

---

## 🆘 Troubleshooting

### Error: "command not found" después de instalar

**Solución**: Reinicia tu terminal o agrega el comando al PATH.

Windows:
```powershell
$env:Path = [System.Environment]::GetEnvironmentVariable("Path","Machine") + ";" + [System.Environment]::GetEnvironmentVariable("Path","User")
```

Linux/macOS:
```bash
source ~/.bashrc  # o ~/.zshrc
```

### PostgreSQL no inicia

Windows:
```powershell
# Verificar servicio
Get-Service postgresql*

# Iniciar manualmente
net start postgresql-x64-15
```

Linux:
```bash
# Verificar estado
sudo systemctl status postgresql

# Iniciar
sudo systemctl start postgresql
```

macOS:
```bash
# Verificar servicios de Homebrew
brew services list

# Iniciar
brew services start postgresql@15
```

### Docker requiere permisos de administrador

**Windows**: Docker Desktop requiere ejecutarse como administrador la primera vez.

**Linux**: Asegúrate de estar en el grupo `docker`:
```bash
sudo usermod -aG docker $USER
newgrp docker
```

**macOS**: Docker Desktop maneja los permisos automáticamente.

---

## 📚 Recursos Adicionales

- [Node.js Downloads](https://nodejs.org/en/download/)
- [PostgreSQL Downloads](https://www.postgresql.org/download/)
- [Docker Get Started](https://docs.docker.com/get-started/)
- [kubectl Install](https://kubernetes.io/docs/tasks/tools/)
