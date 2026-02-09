const axios = require('axios');

class UserServiceAdapter {
  constructor() {
    this.baseURL = process.env.USER_SERVICE_URL || 'http://user-service:5001';
  }

  /**
   * Verifica si un usuario existe y es válido
   * @param {string} userId - ID del usuario
   * @returns {Promise<Object>} Datos del usuario
   */
  async verifyUser(userId) {
    try {
      const response = await axios.get(`${this.baseURL}/users/${userId}`);
      return response.data;
    } catch (error) {
      if (error.response?.status === 404) {
        throw new Error('Usuario no encontrado');
      }
      throw new Error(`Error al verificar usuario: ${error.message}`);
    }
  }

  /**
   * Obtiene información del usuario por ID
   * @param {string} userId - ID del usuario
   * @returns {Promise<Object>} Información del usuario
   */
  async getUserById(userId) {
    try {
      const response = await axios.get(`${this.baseURL}/users/${userId}`);
      return response.data;
    } catch (error) {
      console.error('Error al obtener usuario:', error.message);
      throw new Error('Error al obtener información del usuario');
    }
  }
}

module.exports = new UserServiceAdapter();
