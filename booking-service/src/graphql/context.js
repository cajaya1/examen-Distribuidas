const jwt = require('jsonwebtoken');

/**
 * Middleware para extraer y verificar el token JWT del contexto de GraphQL
 * @param {Object} req - Request object de Express
 * @returns {Object|null} Usuario decodificado o null si no hay token válido
 */
const getUser = (req) => {
  const token = req.headers.authorization?.split(' ')[1];
  
  if (!token) {
    return null;
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'secret');
    return decoded;
  } catch (error) {
    console.error('Error al verificar token:', error.message);
    return null;
  }
};

module.exports = { getUser };
