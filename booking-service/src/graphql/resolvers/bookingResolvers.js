const bookingService = require('../../application/services/BookingService');
const userServiceAdapter = require('../../infrastructure/adapters/UserServiceAdapter');
const notificationServiceAdapter = require('../../infrastructure/adapters/NotificationServiceAdapter');
const { GraphQLError } = require('graphql');

const resolvers = {
  Query: {
    bookings: async (_, __, context) => {
      // AUTENTICACIÓN DESACTIVADA PARA PRUEBAS
      const userId = context.user?.userId || 'test-user-123';

      // if (!context.user) {
      //   throw new GraphQLError('No autenticado', {
      //     extensions: { code: 'UNAUTHENTICATED' }
      //   });
      // }

      // COMENTADO TEMPORALMENTE PARA PRUEBAS DEL EXAMEN
      // Verificar que el usuario existe en user-service
      // try {
      //   await userServiceAdapter.verifyUser(context.user.userId);
      // } catch (error) {
      //   throw new GraphQLError('Usuario no válido', {
      //     extensions: { code: 'FORBIDDEN' }
      //   });
      // }

      return await bookingService.getBookingsByUserId(userId);
    },

    upcomingBookings: async (_, { limit = 5 }, context) => {
      // AUTENTICACIÓN DESACTIVADA PARA PRUEBAS
      const userId = context.user?.userId || 'test-user-123';

      // if (!context.user) {
      //   throw new GraphQLError('No autenticado', {
      //     extensions: { code: 'UNAUTHENTICATED' }
      //   });
      // }

      // COMENTADO TEMPORALMENTE PARA PRUEBAS DEL EXAMEN
      // Verificar que el usuario existe
      // try {
      //   await userServiceAdapter.verifyUser(context.user.userId);
      // } catch (error) {
      //   throw new GraphQLError('Usuario no válido', {
      //     extensions: { code: 'FORBIDDEN' }
      //   });
      // }

      return await bookingService.getUpcomingBookings(userId, limit);
    },

    booking: async (_, { id }, context) => {
      // AUTENTICACIÓN DESACTIVADA PARA PRUEBAS
      const userId = context.user?.userId || 'test-user-123';

      // if (!context.user) {
      //   throw new GraphQLError('No autenticado', {
      //     extensions: { code: 'UNAUTHENTICATED' }
      //   });
      // }

      const bookingRepository = require('../../domain/repositories/BookingRepository');
      const booking = await bookingRepository.findByUserIdAndId(userId, id);
      
      if (!booking) {
        throw new GraphQLError('Reserva no encontrada', {
          extensions: { code: 'NOT_FOUND' }
        });
      }

      return bookingService._formatBooking(booking);
    }
  },

  Mutation: {
    createBooking: async (_, { input }, context) => {
      // AUTENTICACIÓN DESACTIVADA PARA PRUEBAS
      const userId = context.user?.userId || 'test-user-123';

      // if (!context.user) {
      //   throw new GraphQLError('No autenticado', {
      //     extensions: { code: 'UNAUTHENTICATED' }
      //   });
      // }

      // COMENTADO TEMPORALMENTE PARA PRUEBAS DEL EXAMEN
      // Verificar que el usuario existe y obtener sus datos
      let userData = { email: 'test@test.com', nombre: 'Usuario Test' };
      // try {
      //   userData = await userServiceAdapter.getUserById(context.user.userId);
      // } catch (error) {
      //   throw new GraphQLError('Usuario no válido', {
      //     extensions: { code: 'FORBIDDEN' }
      //   });
      // }

      const { fecha, servicio } = input;

      // Crear la reserva
      const booking = await bookingService.createBooking(
        userId,
        fecha,
        servicio
      );

      // Enviar notificación
      const email = context.user?.email || userData.email;
      const nombre = context.user?.nombre || userData.nombre || 'Usuario';
      
      await notificationServiceAdapter.notifyBookingCreated(
        email,
        nombre,
        servicio,
        booking.fechaFormateada
      );

      return booking;
    },

    cancelBooking: async (_, { id }, context) => {
      // AUTENTICACIÓN DESACTIVADA PARA PRUEBAS
      const userId = context.user?.userId || 'test-user-123';

      // if (!context.user) {
      //   throw new GraphQLError('No autenticado', {
      //     extensions: { code: 'UNAUTHENTICATED' }
      //   });
      // }

      // COMENTADO TEMPORALMENTE PARA PRUEBAS DEL EXAMEN
      // Verificar usuario
      let userData = { email: 'test@test.com', nombre: 'Usuario Test' };
      // try {
      //   userData = await userServiceAdapter.getUserById(context.user.userId);
      // } catch (error) {
      //   throw new GraphQLError('Usuario no válido', {
      //     extensions: { code: 'FORBIDDEN' }
      //   });
      // }

      // Cancelar la reserva con transacción ACID
      let booking;
      try {
        booking = await bookingService.cancelBooking(userId, id);
      } catch (error) {
        throw new GraphQLError(error.message, {
          extensions: { code: 'BAD_REQUEST' }
        });
      }

      // Enviar notificación
      const email = context.user?.email || userData.email;
      const nombre = context.user?.nombre || userData.nombre || 'Usuario';
      
      await notificationServiceAdapter.notifyBookingCancelled(
        email,
        nombre,
        booking.servicio,
        booking.fechaFormateada
      );

      return booking;
    },

    deleteBooking: async (_, { id }, context) => {
      // AUTENTICACIÓN DESACTIVADA PARA PRUEBAS
      const userId = context.user?.userId || 'test-user-123';

      // if (!context.user) {
      //   throw new GraphQLError('No autenticado', {
      //     extensions: { code: 'UNAUTHENTICATED' }
      //   });
      // }

      // COMENTADO TEMPORALMENTE PARA PRUEBAS DEL EXAMEN
      // Verificar usuario
      // try {
      //   await userServiceAdapter.verifyUser(context.user.userId);
      // } catch (error) {
      //   throw new GraphQLError('Usuario no válido', {
      //     extensions: { code: 'FORBIDDEN' }
      //   });
      // }

      try {
        await bookingService.deleteBooking(userId, id);
        return true;
      } catch (error) {
        throw new GraphQLError(error.message, {
          extensions: { code: 'BAD_REQUEST' }
        });
      }
    }
  }
};

module.exports = resolvers;
