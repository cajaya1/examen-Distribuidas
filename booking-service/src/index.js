require('dotenv').config();
const { ApolloServer } = require('@apollo/server');
const { expressMiddleware } = require('@apollo/server/express4');
const express = require('express');
const cors = require('cors');
const sequelize = require('./config/database');
const typeDefs = require('./graphql/schema');
const resolvers = require('./graphql/resolvers/bookingResolvers');
const { getUser } = require('./graphql/context');

const app = express();
const PORT = process.env.PORT || 5000;

// Healthcheck endpoints
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'healthy', service: 'booking-service' });
});

app.get('/ready', async (req, res) => {
  try {
    await sequelize.authenticate();
    res.status(200).json({ status: 'ready', database: 'connected' });
  } catch (error) {
    res.status(503).json({ status: 'not ready', database: 'disconnected', error: error.message });
  }
});

async function startServer() {
  // Crear servidor Apollo
  const server = new ApolloServer({
    typeDefs,
    resolvers,
    formatError: (error) => {
      console.error('GraphQL Error:', error);
      return error;
    }
  });

  await server.start();

  // Middlewares
  app.use(cors());
  app.use(express.json());

  // GraphQL endpoint
  app.use(
    '/graphql',
    expressMiddleware(server, {
      context: async ({ req }) => {
        const user = getUser(req);
        return { user };
      }
    })
  );

  // Conectar a la base de datos
  try {
    await sequelize.authenticate();
    console.log('✅ Conectado a PostgreSQL (Booking Service)');
    
    // Sincronizar modelos en desarrollo
    if (process.env.NODE_ENV === 'development') {
      await sequelize.sync({ alter: true });
      console.log('✅ Modelos sincronizados');
    }

    app.listen(PORT, () => {
      console.log(`🚀 Booking Service (GraphQL) corriendo en puerto ${PORT}`);
      console.log(`📊 GraphQL endpoint: http://localhost:${PORT}/graphql`);
    });
  } catch (error) {
    console.error('❌ Error al conectar a PostgreSQL:', error);
    process.exit(1);
  }
}

startServer().catch(error => {
  console.error('Error al iniciar servidor:', error);
  process.exit(1);
});

module.exports = app;
