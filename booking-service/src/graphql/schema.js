const gql = require('graphql-tag');

const typeDefs = gql`
  type Booking {
    id: ID!
    userId: String!
    fecha: String!
    fechaFormateada: String!
    servicio: String!
    estado: EstadoReserva!
    canceladaEn: String
    createdAt: String!
    updatedAt: String!
  }

  enum EstadoReserva {
    activo
    cancelada
  }

  input CreateBookingInput {
    fecha: String!
    servicio: String!
  }

  type Query {
    """
    Obtiene todas las reservas del usuario autenticado
    """
    bookings: [Booking!]!
    
    """
    Obtiene las próximas reservas activas del usuario (máximo 5)
    """
    upcomingBookings(limit: Int): [Booking!]!
    
    """
    Obtiene una reserva específica por ID
    """
    booking(id: ID!): Booking
  }

  type Mutation {
    """
    Crea una nueva reserva para el usuario autenticado
    Envía notificación por email al usuario
    """
    createBooking(input: CreateBookingInput!): Booking!
    
    """
    Cancela una reserva existente
    Mantiene máximo 5 reservas canceladas, eliminando las más antiguas
    Envía notificación de cancelación por email
    """
    cancelBooking(id: ID!): Booking!
    
    """
    Elimina permanentemente una reserva
    """
    deleteBooking(id: ID!): Boolean!
  }
`;

module.exports = typeDefs;
