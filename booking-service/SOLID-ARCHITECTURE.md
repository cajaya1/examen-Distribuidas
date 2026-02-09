# Arquitectura SOLID - Booking Service

Este documento explica cómo se han aplicado los principios SOLID en el booking-service.

## Principios SOLID Implementados

### 1. Single Responsibility Principle (SRP)
**"Una clase debe tener una única razón para cambiar"**

#### Implementación

**BookingService** (`src/application/services/BookingService.js`)
- **Responsabilidad única:** Lógica de negocio de reservas
- **Qué hace:** Orquesta operaciones de negocio (crear, cancelar, listar)
- **Qué NO hace:** No accede directamente a la BD, no maneja HTTP, no maneja autenticación

```javascript
class BookingService {
  async createBooking(userId, fecha, servicio) { /* lógica de negocio */ }
  async cancelBooking(userId, bookingId) { /* lógica de negocio */ }
  // ... más métodos de negocio
}
```

**BookingRepository** (`src/domain/repositories/BookingRepository.js`)
- **Responsabilidad única:** Acceso a datos de reservas
- **Qué hace:** CRUD y queries a PostgreSQL
- **Qué NO hace:** No tiene lógica de negocio, no formatea datos para presentación

```javascript
class BookingRepository {
  async create(bookingData) { /* acceso a BD */ }
  async findByUserId(userId) { /* acceso a BD */ }
  async cancelBookingWithCleanup(userId, bookingId, transaction) { /* acceso a BD con transacción */ }
}
```

**UserServiceAdapter** (`src/infrastructure/adapters/UserServiceAdapter.js`)
- **Responsabilidad única:** Comunicación con user-service
- **Qué hace:** HTTP calls a user-service
- **Qué NO hace:** No tiene lógica de reservas, no accede a BD

```javascript
class UserServiceAdapter {
  async verifyUser(userId) { /* HTTP call */ }
  async getUserById(userId) { /* HTTP call */ }
}
```

**NotificationServiceAdapter** (`src/infrastructure/adapters/NotificationServiceAdapter.js`)
- **Responsabilidad única:** Comunicación con notification-service
- **Qué hace:** Envío de notificaciones por email
- **Qué NO hace:** No tiene lógica de reservas, no decide cuándo notificar

**Resolvers** (`src/graphql/resolvers/bookingResolvers.js`)
- **Responsabilidad única:** Manejo de peticiones GraphQL
- **Qué hace:** Validación de entrada, autenticación, llamadas a servicios
- **Qué NO hace:** No tiene lógica de negocio, delega a BookingService

---

### 2. Open/Closed Principle (OCP)
**"Abierto para extensión, cerrado para modificación"**

#### Implementación

**Extensibilidad de Adapters**

Si necesitas agregar un nuevo servicio externo (ej: PaymentService), no modificas código existente:

```javascript
// Nuevo adapter - NO modifica BookingService
class PaymentServiceAdapter {
  async processPayment(bookingId, amount) {
    // Lógica de pago
  }
}

// Extender BookingService sin modificar código existente
class BookingService {
  async createBookingWithPayment(userId, fecha, servicio, paymentData) {
    const booking = await this.createBooking(userId, fecha, servicio);
    await paymentAdapter.processPayment(booking.id, paymentData.amount);
    return booking;
  }
}
```

**Extensibilidad de Repositorios**

Agregar nuevos métodos de consulta sin modificar existentes:

```javascript
// BookingRepository.js
class BookingRepository {
  // Métodos existentes NO se modifican
  async findByUserId(userId) { /* ... */ }
  
  // Nuevos métodos se AGREGAN
  async findByUserIdAndDateRange(userId, startDate, endDate) {
    return await Booking.findAll({
      where: {
        userId,
        fecha: { [Op.between]: [startDate, endDate] }
      }
    });
  }
}
```

---

### 3. Liskov Substitution Principle (LSP)
**"Los objetos deben ser reemplazables por instancias de sus subtipos sin alterar el funcionamiento"**

#### Implementación

**Adapters intercambiables**

Todos los adapters siguen el mismo patrón de interfaz:

```javascript
// Interfaz implícita (JavaScript no tiene interfaces, pero seguimos el patrón)
// Cualquier adapter HTTP debe tener métodos que retornen Promises

class UserServiceAdapter {
  async verifyUser(userId) { /* implementación */ }
}

class NotificationServiceAdapter {
  async notifyBookingCreated(email, nombre, servicio, fecha) { /* implementación */ }
}

// Mock para pruebas - mismo comportamiento, diferente implementación
class MockUserServiceAdapter {
  async verifyUser(userId) {
    return { id: userId, nombre: 'Test User' }; // Mock
  }
}

// Se puede sustituir sin romper nada
// const userAdapter = new UserServiceAdapter();
const userAdapter = new MockUserServiceAdapter(); // ✅ Funciona igual
```

**Repositorios sustituibles**

```javascript
// Repositorio real
class BookingRepository {
  async create(data) { /* Sequelize */ }
}

// Repositorio en memoria para tests
class InMemoryBookingRepository {
  constructor() { this.bookings = []; }
  async create(data) { 
    const booking = { id: Date.now(), ...data };
    this.bookings.push(booking);
    return booking;
  }
}

// BookingService no necesita cambiar
// funciona con ambos repositorios
```

---

### 4. Interface Segregation Principle (ISP)
**"Los clientes no deben depender de interfaces que no usan"**

#### Implementación

**Adapters con interfaces específicas**

En lugar de tener un único "ExternalServiceAdapter" gigante, tenemos adapters específicos:

```javascript
// ❌ MAL: Adapter genérico con métodos que no todos usan
class ExternalServiceAdapter {
  async verifyUser(userId) { /* ... */ }
  async sendEmail(email, message) { /* ... */ }
  async processPayment(amount) { /* ... */ }
  async generateReport(data) { /* ... */ }
  // BookingService no usa todos estos métodos
}

// ✅ BIEN: Adapters específicos
class UserServiceAdapter {
  async verifyUser(userId) { /* ... */ }
  async getUserById(userId) { /* ... */ }
  // Solo métodos relacionados con usuarios
}

class NotificationServiceAdapter {
  async notifyBookingCreated(email, nombre, servicio, fecha) { /* ... */ }
  async notifyBookingCancelled(email, nombre, servicio, fecha) { /* ... */ }
  // Solo métodos relacionados con notificaciones
}
```

**Resolvers GraphQL específicos**

Cada resolver tiene solo los métodos que necesita:

```javascript
// bookingResolvers.js - solo maneja operaciones de booking
const resolvers = {
  Query: {
    bookings: async (_, __, context) => { /* ... */ },
    upcomingBookings: async (_, { limit }, context) => { /* ... */ }
  },
  Mutation: {
    createBooking: async (_, { input }, context) => { /* ... */ },
    cancelBooking: async (_, { id }, context) => { /* ... */ }
  }
};

// Si necesitas operaciones de usuario, creas userResolvers.js
// No mezclas todo en un solo archivo gigante
```

---

### 5. Dependency Inversion Principle (DIP)
**"Depender de abstracciones, no de implementaciones concretas"**

#### Implementación

**BookingService depende de abstracciones**

```javascript
// BookingService NO depende directamente de Sequelize o PostgreSQL
// Depende de la abstracción "BookingRepository"

class BookingService {
  // ❌ MAL: Dependencia directa de implementación
  // async createBooking(userId, fecha, servicio) {
  //   const booking = await Booking.create({ ... }); // Sequelize directo
  // }

  // ✅ BIEN: Dependencia de abstracción (repositorio)
  async createBooking(userId, fecha, servicio) {
    const booking = await bookingRepository.create({ ... }); // Abstracción
  }
}

// Puedes cambiar PostgreSQL por MySQL, MongoDB, etc.
// sin modificar BookingService
```

**Resolvers dependen de servicios, no de repositorios**

```javascript
// ✅ BIEN: Resolver depende de BookingService (abstracción de negocio)
const resolvers = {
  Query: {
    bookings: async (_, __, context) => {
      return await bookingService.getBookingsByUserId(context.user.userId);
    }
  }
};

// ❌ MAL: Resolver dependiendo directamente del repositorio
// const resolvers = {
//   Query: {
//     bookings: async (_, __, context) => {
//       return await bookingRepository.findByUserId(context.user.userId); // ❌
//     }
//   }
// };
```

**Inyección de dependencias**

```javascript
// BookingService puede recibir dependencias externas
class BookingService {
  constructor(
    repository = bookingRepository,
    userAdapter = userServiceAdapter,
    notificationAdapter = notificationServiceAdapter
  ) {
    this.repository = repository;
    this.userAdapter = userAdapter;
    this.notificationAdapter = notificationAdapter;
  }

  async createBooking(userId, fecha, servicio) {
    // Usa las dependencias inyectadas, no hardcodeadas
    const booking = await this.repository.create({ userId, fecha, servicio });
    return booking;
  }
}

// Facilita testing con mocks
const mockRepo = new MockBookingRepository();
const testService = new BookingService(mockRepo);
```

---

## Diagrama de capas

```
┌─────────────────────────────────────────────────┐
│          GraphQL Resolvers (Presentation)       │
│  - bookingResolvers.js                          │
│  - Manejo de requests/responses                 │
│  - Validación de autenticación                  │
└───────────────────┬─────────────────────────────┘
                    │ depende de
                    ▼
┌─────────────────────────────────────────────────┐
│       Application Services (Business Logic)     │
│  - BookingService.js                            │
│  - Lógica de negocio                            │
│  - Orquestación de operaciones                  │
└───────────────────┬─────────────────────────────┘
                    │ depende de
        ┌───────────┴───────────┐
        ▼                       ▼
┌──────────────────┐   ┌──────────────────────────┐
│   Domain Layer   │   │  Infrastructure Layer    │
│  - Repository    │   │  - UserServiceAdapter    │
│  - Models        │   │  - NotificationAdapter   │
│  - Acceso a BD   │   │  - HTTP Clients          │
└──────────────────┘   └──────────────────────────┘
        │
        ▼
┌──────────────────┐
│   PostgreSQL     │
└──────────────────┘
```

---

## Beneficios de esta arquitectura

### 1. **Testabilidad**
- Cada capa se puede testear independientemente
- Fácil crear mocks para dependencias externas
- Pruebas unitarias sin necesidad de BD real

### 2. **Mantenibilidad**
- Cambios en una capa no afectan otras
- Código organizado y fácil de entender
- Responsabilidades claras

### 3. **Escalabilidad**
- Fácil agregar nuevas funcionalidades
- Reutilización de código
- Bajo acoplamiento entre componentes

### 4. **Flexibilidad**
- Cambiar PostgreSQL por otra BD sin tocar lógica de negocio
- Cambiar GraphQL por REST sin modificar servicios
- Agregar nuevos servicios externos sin modificar existentes

### 5. **Separación de concerns**
- Presentación (GraphQL) separada de negocio
- Negocio separado de infraestructura
- Fácil entender qué hace cada parte

---

## Ejemplo de flujo completo

```
1. Cliente → GraphQL Mutation (createBooking)
   ↓
2. bookingResolvers.createBooking
   - Extrae usuario del JWT (context)
   - Valida autenticación
   ↓
3. UserServiceAdapter.getUserById()
   - Verifica que usuario existe
   ↓
4. BookingService.createBooking()
   - Aplica lógica de negocio
   - Formatea fecha
   ↓
5. BookingRepository.create()
   - Guarda en PostgreSQL
   ↓
6. NotificationServiceAdapter.notifyBookingCreated()
   - Envía email
   ↓
7. Retorna a Resolver → Cliente
```

**Cada componente tiene una responsabilidad clara y no depende de implementaciones concretas de otros componentes.**

---

## Testing según SOLID

```javascript
// Test de BookingService (sin necesidad de BD real)
const mockRepository = {
  create: jest.fn().mockResolvedValue({ id: '123', ... })
};

const service = new BookingService(mockRepository);
await service.createBooking('user1', '2026-03-15', 'Hotel');

// ✅ No necesitas PostgreSQL ejecutándose
// ✅ No necesitas user-service ejecutándose
// ✅ Solo testas la lógica de negocio
```

---

## Conclusión

La arquitectura del booking-service sigue estrictamente los principios SOLID, lo que resulta en:

- ✅ Código mantenible y escalable
- ✅ Alta testabilidad
- ✅ Bajo acoplamiento
- ✅ Alta cohesión
- ✅ Fácil de extender sin modificar código existente
- ✅ Cada clase tiene una única responsabilidad clara
