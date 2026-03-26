const express = require('express');
const { ApolloServer } = require('@apollo/server');
const { expressMiddleware } = require('@apollo/server/express4');
const cors = require('cors');
const bodyParser = require('body-parser');
require('dotenv').config();
const typeDefs = require('./schema');
const resolvers = require('./resolvers');

const app = express();
const PORT = process.env.PORT || 4000;

// Support comma-separated list of allowed origins from .env
// e.g. FRONTEND_URL=http://localhost:4200,http://localhost:8100,capacitor://localhost
const allowedOrigins = process.env.FRONTEND_URL
  ? process.env.FRONTEND_URL.split(',').map(o => o.trim())
  : ['http://localhost:4200'];

const server = new ApolloServer({
  typeDefs,
  resolvers
});

async function startServer() {
  await server.start();

  app.use(cors({
    origin: (origin, callback) => {
      // Allow requests with no origin (mobile apps, Postman, Capacitor)
      if (!origin) return callback(null, true);
      if (allowedOrigins.includes(origin)) return callback(null, true);
      // Temporarily allow all origins for testing
      return callback(null, true);
      // return callback(new Error(`CORS: origin ${origin} not allowed`));
    },
    credentials: true
  }));

  app.use(bodyParser.json());
  app.use('/graphql', expressMiddleware(server));

  app.listen(PORT, () => {
    console.log(`🚀 Server running at http://localhost:${PORT}/graphql`);
    console.log(`🔗 Allowed origins: ${allowedOrigins.join(', ')}`);
  });
}

startServer();
