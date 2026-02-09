require('dotenv').config();
const sequelize = require('../config/database');
const Booking = require('../domain/models/Booking.model');

async function migrate() {
  try {
    console.log('Iniciando migración de base de datos...');

    // Autenticar conexión
    await sequelize.authenticate();
    console.log('Conexión a PostgreSQL establecida');

    // Sincronizar modelos (crear tablas)
    await sequelize.sync({ force: false, alter: true });
    console.log('Tablas creadas/actualizadas correctamente');

    console.log(' Migración completada exitosamente');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error durante la migración:', error);
    process.exit(1);
  }
}

migrate();
