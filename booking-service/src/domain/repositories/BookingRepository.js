const Booking = require('../models/Booking.model');
const { Op } = require('sequelize');
const sequelize = require('../../config/database');

class BookingRepository {
  async findById(id) {
    return await Booking.findByPk(id);
  }

  async findByUserIdAndId(userId, id) {
    return await Booking.findOne({
      where: { id, userId }
    });
  }

  async findByUserId(userId) {
    return await Booking.findAll({
      where: { userId },
      order: [['fecha', 'DESC']]
    });
  }

  async findUpcomingByUserId(userId, limit = 5) {
    const today = new Date();
    return await Booking.findAll({
      where: {
        userId,
        estado: 'activo',
        fecha: { [Op.gte]: today }
      },
      order: [['fecha', 'ASC']],
      limit
    });
  }

  async findCancelledByUserId(userId) {
    return await Booking.findAll({
      where: {
        userId,
        estado: 'cancelada'
      },
      order: [['canceladaEn', 'ASC']]
    });
  }

  async create(bookingData) {
    return await Booking.create(bookingData);
  }

  async update(booking) {
    return await booking.save();
  }

  async delete(id) {
    return await Booking.destroy({
      where: { id }
    });
  }

  async deleteMany(ids) {
    return await Booking.destroy({
      where: {
        id: { [Op.in]: ids }
      }
    });
  }

  async cancelBookingWithCleanup(userId, bookingId, transaction) {
    // Obtener la reserva
    const booking = await Booking.findOne({
      where: { id: bookingId, userId },
      transaction
    });

    if (!booking) {
      return null;
    }

    // Cancelar la reserva
    booking.estado = 'cancelada';
    booking.canceladaEn = new Date();
    await booking.save({ transaction });

    // Obtener todas las reservas canceladas del usuario
    const cancelledBookings = await Booking.findAll({
      where: {
        userId,
        estado: 'cancelada'
      },
      order: [['canceladaEn', 'ASC']],
      transaction
    });

    // Si hay más de 5, eliminar las más antiguas
    if (cancelledBookings.length > 5) {
      const toDelete = cancelledBookings.slice(0, cancelledBookings.length - 5);
      const idsToDelete = toDelete.map(b => b.id);
      await Booking.destroy({
        where: { id: { [Op.in]: idsToDelete } },
        transaction
      });
    }

    return booking;
  }

  getTransaction() {
    return sequelize.transaction();
  }
}

module.exports = new BookingRepository();
