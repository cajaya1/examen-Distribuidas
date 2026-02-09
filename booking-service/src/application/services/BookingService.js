const bookingRepository = require('../../domain/repositories/BookingRepository');
const { DateTime } = require('luxon');
const { formatInTimeZone } = require('date-fns-tz');

class BookingService {
  async createBooking(userId, fecha, servicio) {
    // Convertir fecha a Date object
    const fechaObj = DateTime.fromISO(fecha, { zone: 'America/Guayaquil' }).toJSDate();

    const booking = await bookingRepository.create({
      userId,
      fecha: fechaObj,
      servicio,
      estado: 'activo'
    });

    return this._formatBooking(booking);
  }

  async getBookingsByUserId(userId) {
    const bookings = await bookingRepository.findByUserId(userId);
    return bookings.map(booking => this._formatBooking(booking));
  }

  async getUpcomingBookings(userId, limit = 5) {
    const bookings = await bookingRepository.findUpcomingByUserId(userId, limit);
    return bookings.map(booking => this._formatBooking(booking));
  }

  async cancelBooking(userId, bookingId) {
    // Usar transacción ACID para asegurar consistencia
    const transaction = await bookingRepository.getTransaction();
    
    try {
      const booking = await bookingRepository.cancelBookingWithCleanup(
        userId,
        bookingId,
        transaction
      );

      if (!booking) {
        await transaction.rollback();
        throw new Error('Reserva no encontrada');
      }

      await transaction.commit();
      return this._formatBooking(booking);
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }

  async deleteBooking(userId, bookingId) {
    const booking = await bookingRepository.findByUserIdAndId(userId, bookingId);
    
    if (!booking) {
      throw new Error('Reserva no encontrada');
    }

    await bookingRepository.delete(bookingId);
    return this._formatBooking(booking);
  }

  _formatBooking(booking) {
    const bookingObj = booking.toJSON ? booking.toJSON() : booking;
    
    // Agregar fecha formateada en zona horaria de Ecuador
    bookingObj.fechaFormateada = formatInTimeZone(
      bookingObj.fecha,
      'America/Guayaquil',
      'dd/MM/yyyy HH:mm:ss'
    );

    return bookingObj;
  }
}

module.exports = new BookingService();
