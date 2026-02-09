# Guía de Build y Despliegue

Esta guía explica cómo construir la imagen Docker y desplegarla en Kubernetes.

## 🐳 Construcción de la Imagen Docker

### Opción 1: Build local

```bash
# Desde el directorio booking-service/
docker build -t booking-service:latest .

# Verificar imagen creada
docker images | grep booking-service
```

### Opción 2: Build con etiqueta de versión

```bash
# Build con versión específica
docker build -t booking-service:v2.0.0 .
docker tag booking-service:v2.0.0 booking-service:latest
```

### Opción 3: Build multi-stage (producción optimizada)

El Dockerfile ya está optimizado para producción:
- Usa `node:18-alpine` (imagen ligera)
- Instala solo dependencias de producción (`npm ci --only=production`)
- Copia solo el código fuente necesario
- Incluye healthcheck

## 🧪 Probar Imagen Localmente

```bash
# Ejecutar contenedor
docker run -d \
  --name booking-test \
  -p 5000:5000 \
  -e DB_HOST=host.docker.internal \
  -e DB_PORT=5432 \
  -e DB_NAME=bookings_db \
  -e DB_USER=postgres \
  -e DB_PASSWORD=postgres \
  -e JWT_SECRET=test_secret \
  -e USER_SERVICE_URL=http://user-service:5001 \
  -e NOTIFICATION_SERVICE_URL=http://notification-service:5002 \
  booking-service:latest

# Ver logs
docker logs -f booking-test

# Probar healthcheck
curl http://localhost:5000/health
curl http://localhost:5000/ready

# Detener y eliminar
docker stop booking-test
docker rm booking-test
```

## 📤 Publicar en Registry

### Docker Hub

```bash
# Login
docker login

# Tag con tu usuario
docker tag booking-service:latest YOUR_USERNAME/booking-service:latest
docker tag booking-service:latest YOUR_USERNAME/booking-service:v2.0.0

# Push
docker push YOUR_USERNAME/booking-service:latest
docker push YOUR_USERNAME/booking-service:v2.0.0
```

### Registry Privado

```bash
# Tag con tu registry
docker tag booking-service:latest registry.example.com/booking-service:latest

# Login
docker login registry.example.com

# Push
docker push registry.example.com/booking-service:latest
```

### AWS ECR (Elastic Container Registry)

```bash
# Login a ECR
aws ecr get-login-password --region us-east-1 | \
  docker login --username AWS --password-stdin YOUR_ACCOUNT_ID.dkr.ecr.us-east-1.amazonaws.com

# Crear repositorio (primera vez)
aws ecr create-repository --repository-name booking-service --region us-east-1

# Tag
docker tag booking-service:latest \
  YOUR_ACCOUNT_ID.dkr.ecr.us-east-1.amazonaws.com/booking-service:latest

# Push
docker push YOUR_ACCOUNT_ID.dkr.ecr.us-east-1.amazonaws.com/booking-service:latest
```

## ☸️ Despliegue en Kubernetes

### Pre-requisitos

1. Tener un cluster Kubernetes funcionando
2. `kubectl` configurado
3. Imagen Docker disponible en registry

### Configurar Registry en Kubernetes

Si usas registry privado, crea un Secret:

```bash
kubectl create secret docker-registry regcred \
  --docker-server=registry.example.com \
  --docker-username=YOUR_USERNAME \
  --docker-password=YOUR_PASSWORD \
  --docker-email=your-email@example.com

# Agregar al deployment.yaml
# spec.template.spec.imagePullSecrets:
#   - name: regcred
```

### Actualizar imagen en manifiestos

Edita `k8s/deployment.yaml`:

```yaml
spec:
  template:
    spec:
      containers:
      - name: booking-service
        # Cambiar a tu imagen
        image: YOUR_USERNAME/booking-service:latest
        # O para producción, usar versión específica
        # image: YOUR_USERNAME/booking-service:v2.0.0
        imagePullPolicy: Always  # Para latest tag
        # imagePullPolicy: IfNotPresent  # Para versiones específicas
```

### Despliegue completo

```bash
# 1. Aplicar todos los manifiestos
kubectl apply -f k8s/deploy-all.yaml

# 2. Verificar despliegue
kubectl get all

# 3. Esperar a que pods estén listos
kubectl wait --for=condition=ready pod -l app=booking-service --timeout=120s

# 4. Ver logs
kubectl logs -l app=booking-service --tail=50 -f

# 5. Ejecutar migraciones
kubectl exec -it deployment/booking-service -- npm run migrate

# 6. Verificar salud
kubectl get pods -l app=booking-service
kubectl exec -it deployment/booking-service -- wget -qO- http://localhost:5000/health
```

### Actualizar imagen en deployment existente

```bash
# Opción 1: Actualizar imagen
kubectl set image deployment/booking-service \
  booking-service=YOUR_USERNAME/booking-service:v2.0.1

# Opción 2: Aplicar cambios en YAML
kubectl apply -f k8s/deployment.yaml

# Ver progreso del rollout
kubectl rollout status deployment/booking-service

# Ver historial
kubectl rollout history deployment/booking-service

# Rollback si es necesario
kubectl rollout undo deployment/booking-service
```

## 🌐 Exponer Servicio

### Port-forward para testing

```bash
# Acceso local al servicio
kubectl port-forward service/booking-service 5000:5000

# Ahora accede a http://localhost:5000/graphql
```

### Ingress (producción)

```yaml
# k8s/ingress.yaml
apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  name: booking-ingress
  annotations:
    nginx.ingress.kubernetes.io/rewrite-target: /
spec:
  rules:
  - host: api.example.com
    http:
      paths:
      - path: /booking
        pathType: Prefix
        backend:
          service:
            name: booking-service
            port:
              number: 5000
```

```bash
kubectl apply -f k8s/ingress.yaml
```

### LoadBalancer (Cloud)

Edita `k8s/service.yaml`:

```yaml
apiVersion: v1
kind: Service
metadata:
  name: booking-service
spec:
  type: LoadBalancer  # Cambiar de ClusterIP a LoadBalancer
  selector:
    app: booking-service
  ports:
  - port: 5000
    targetPort: 5000
```

```bash
kubectl apply -f k8s/service.yaml

# Obtener IP externa
kubectl get svc booking-service
```

## 🔧 Configuración de Producción

### Actualizar Secrets

```bash
# Crear Secret desde archivo
kubectl create secret generic booking-service-secret \
  --from-literal=JWT_SECRET=your_production_secret_here \
  --from-literal=DB_USER=postgres_prod \
  --from-literal=DB_PASSWORD=strong_password_here \
  --dry-run=client -o yaml | kubectl apply -f -
```

### Actualizar ConfigMap

```bash
# Editar ConfigMap
kubectl edit configmap booking-service-config

# O aplicar desde archivo modificado
kubectl apply -f k8s/configmap.yaml

# Reiniciar pods para aplicar cambios
kubectl rollout restart deployment/booking-service
```

## 📊 Monitoreo

### Ver logs

```bash
# Logs de todos los pods
kubectl logs -l app=booking-service --tail=100 -f

# Logs de un pod específico
kubectl logs booking-service-7d9f8c6b5d-abc12 -f

# Logs de contenedor anterior (si crasheó)
kubectl logs booking-service-7d9f8c6b5d-abc12 --previous
```

### Métricas

```bash
# Uso de recursos
kubectl top pods -l app=booking-service
kubectl top nodes

# Descripción detallada
kubectl describe pod -l app=booking-service
```

### Eventos

```bash
# Ver eventos del namespace
kubectl get events --sort-by='.lastTimestamp'

# Filtrar por booking-service
kubectl get events --field-selector involvedObject.name=booking-service
```

## 🚀 Escalado

### Escalado manual

```bash
# Escalar a 3 réplicas
kubectl scale deployment/booking-service --replicas=3

# Verificar
kubectl get pods -l app=booking-service
```

### Auto-escalado (HPA)

```yaml
# k8s/hpa.yaml
apiVersion: autoscaling/v2
kind: HorizontalPodAutoscaler
metadata:
  name: booking-service-hpa
spec:
  scaleTargetRef:
    apiVersion: apps/v1
    kind: Deployment
    name: booking-service
  minReplicas: 2
  maxReplicas: 10
  metrics:
  - type: Resource
    resource:
      name: cpu
      target:
        type: Utilization
        averageUtilization: 70
  - type: Resource
    resource:
      name: memory
      target:
        type: Utilization
        averageUtilization: 80
```

```bash
kubectl apply -f k8s/hpa.yaml
kubectl get hpa
```

## 🧹 Limpieza

```bash
# Eliminar todo
kubectl delete -f k8s/deploy-all.yaml

# O individualmente
kubectl delete deployment booking-service
kubectl delete service booking-service
kubectl delete configmap booking-service-config
kubectl delete secret booking-service-secret
kubectl delete statefulset postgres
kubectl delete service postgres-service
kubectl delete pvc postgres-pvc
```

## ✅ Checklist de Producción

- [ ] Imagen publicada en registry confiable
- [ ] Versiones específicas (no usar `latest` en prod)
- [ ] Secrets configurados correctamente
- [ ] ConfigMap con valores de producción
- [ ] Resources limits configurados
- [ ] Healthchecks funcionando
- [ ] Migraciones ejecutadas
- [ ] Logging configurado
- [ ] Monitoreo activo
- [ ] Backup de PostgreSQL configurado
- [ ] HPA configurado (opcional)
- [ ] Ingress/LoadBalancer configurado
- [ ] SSL/TLS configurado

## 📚 Recursos Adicionales

- [Kubernetes Documentation](https://kubernetes.io/docs/)
- [Docker Best Practices](https://docs.docker.com/develop/dev-best-practices/)
- [Apollo Server Deployment](https://www.apollographql.com/docs/apollo-server/deployment/kubernetes/)
- [PostgreSQL on Kubernetes](https://www.postgresql.org/docs/current/high-availability.html)
