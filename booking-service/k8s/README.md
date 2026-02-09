# Despliegue de Booking Service en Kubernetes

Este directorio contiene los manifiestos de Kubernetes para desplegar el booking-service con GraphQL y PostgreSQL.

## Estructura de archivos

- `postgres-config.yaml` - ConfigMap y Secret para PostgreSQL
- `postgres-pvc.yaml` - PersistentVolumeClaim para almacenamiento de PostgreSQL
- `postgres-statefulset.yaml` - StatefulSet y Service para PostgreSQL
- `configmap.yaml` - ConfigMap con variables de entorno del booking-service
- `secret.yaml` - Secret con credenciales sensibles
- `deployment.yaml` - Deployment del booking-service
- `service.yaml` - Service para exponer el booking-service
- `deploy-all.yaml` - Archivo consolidado con todos los recursos

## Orden de despliegue

### Opción 1: Despliegue individual (recomendado para debugging)

```bash
# 1. Configurar PostgreSQL
kubectl apply -f postgres-config.yaml
kubectl apply -f postgres-pvc.yaml
kubectl apply -f postgres-statefulset.yaml

# Esperar a que PostgreSQL esté listo
kubectl wait --for=condition=ready pod -l app=postgres --timeout=120s

# 2. Configurar Booking Service
kubectl apply -f configmap.yaml
kubectl apply -f secret.yaml

# 3. Desplegar Booking Service
kubectl apply -f deployment.yaml
kubectl apply -f service.yaml

# Esperar a que el servicio esté listo
kubectl wait --for=condition=ready pod -l app=booking-service --timeout=120s
```

### Opción 2: Despliegue completo

```bash
kubectl apply -f deploy-all.yaml
```

## Verificar el despliegue

```bash
# Ver todos los recursos
kubectl get all

# Ver logs de PostgreSQL
kubectl logs -l app=postgres

# Ver logs del booking-service
kubectl logs -l app=booking-service

# Verificar salud del servicio
kubectl get pods -l app=booking-service
kubectl exec -it deployment/booking-service -- wget -qO- http://localhost:5000/health
```

## Ejecutar migraciones

```bash
# Conectarse al pod del booking-service
kubectl exec -it deployment/booking-service -- npm run migrate
```

## Probar GraphQL

```bash
# Port-forward para acceder localmente
kubectl port-forward service/booking-service 5000:5000

# Acceder a GraphQL Playground
# http://localhost:5000/graphql
```

## Escalar el servicio

```bash
# Escalar a 3 réplicas
kubectl scale deployment booking-service --replicas=3

# Ver estado de réplicas
kubectl get deployment booking-service
```

## Actualizar configuración

```bash
# Editar ConfigMap
kubectl edit configmap booking-service-config

# Editar Secret
kubectl edit secret booking-service-secret

# Reiniciar pods para aplicar cambios
kubectl rollout restart deployment booking-service
```

## Eliminar todos los recursos

```bash
kubectl delete -f deploy-all.yaml
# O individualmente
kubectl delete -f service.yaml
kubectl delete -f deployment.yaml
kubectl delete -f configmap.yaml
kubectl delete -f secret.yaml
kubectl delete -f postgres-statefulset.yaml
kubectl delete -f postgres-pvc.yaml
kubectl delete -f postgres-config.yaml
```

## Troubleshooting

### PostgreSQL no inicia
```bash
kubectl describe pod -l app=postgres
kubectl logs -l app=postgres
```

### Booking service no puede conectarse a PostgreSQL
```bash
# Verificar que el servicio postgres-service existe
kubectl get svc postgres-service

# Verificar variables de entorno
kubectl exec -it deployment/booking-service -- env | grep DB_
```

### Ver eventos del cluster
```bash
kubectl get events --sort-by='.lastTimestamp'
```
