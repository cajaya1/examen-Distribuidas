const axios = require('axios');

class NotificationServiceAdapter {
  constructor() {
    this.baseURL = process.env.NOTIFICATION_SERVICE_URL || 'http://notification-service:5002';
  }

  /**
   * Notifica la creación de una reserva
   * @param {string} email - Email del usuario
   * @param {string} nombre - Nombre del usuario
   * @param {string} servicio - Servicio reservado
   * @param {string} fecha - Fecha formateada de la reserva
   */
  async notifyBookingCreated(email, nombre, servicio, fecha) {
    try {
      await axios.post(`${this.baseURL}/notify/reserva`, {
        email,
        nombre,
        servicio,
        fecha
      });
      console.log('Notificación de creación enviada');
    } catch (error) {
      console.error('Error al enviar notificación de creación:', error.message);
      // No lanzamos error para no bloquear la creación de la reserva
    }
  }

  /**
   * Notifica la cancelación de una reserva
   * @param {string} email - Email del usuario
   * @param {string} nombre - Nombre del usuario
   * @param {string} servicio - Servicio cancelado
   * @param {string} fecha - Fecha formateada de la reserva
   */
  async notifyBookingCancelled(email, nombre, servicio, fecha) {
    try {
      await axios.post(`${this.baseURL}/notify/cancelacion`, {
        email,
        nombre,
        servicio,
        fecha
      });
      console.log('Notificación de cancelación enviada');
    } catch (error) {
      console.error('Error al enviar notificación de cancelación:', error.message);
      // No lanzamos error para no bloquear la cancelación
    }
  }
}

module.exports = new NotificationServiceAdapter();
