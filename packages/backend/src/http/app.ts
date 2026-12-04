import express, { type Application } from 'express';
import cookieParser from 'cookie-parser';
import cors from 'cors';
import swaggerUi from 'swagger-ui-express';

import { env } from '@/config/env';

import { generateOpenAPISpec } from '@/http/openapi';
import '@/http/openapi/paths';
import '@/http/openapi/schemas';
import {
  errorHandler,
  notFoundHandler,
  requestLogger,
  runWithContext,
} from '@/http/middlewares';
import { registerRoutes } from '@/http/routes';

const { CORS_HEADERS, CORS_METHODS, CORS_ORIGINS } = env;

export function createApp(): Application {
  const app = express();

  app.use(express.static('public'));

  // Cors
  app.use(
    cors({
      // Dynamically validate the origin
      origin: (origin, callback) => {
        // Allow requests without origin (e.g., Postman, curl, server-to-server)
        if (!origin) {
          return callback(null, true);
        }

        if (CORS_ORIGINS.includes(origin)) {
          callback(null, true);
        } else {
          callback(new Error(`CORS blocked: origin not allowed: ${origin}`));
        }
      },

      // REQUIRED for cross-domain cookies
      // Allows the browser to send and receive cookies in cross-origin requests
      credentials: true,

      // Allowed methods
      methods: CORS_METHODS,

      // Allowed headers
      allowedHeaders: CORS_HEADERS,

      // Preflight OPTIONS cache for 10 minutes
      maxAge: 10 * 60,
    }),
  );

  // External middlewares
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));
  app.use(cookieParser());

  // Swagger UI
  // Generate the spec once on startup (not on every request)
  const openApiSpec = generateOpenAPISpec();

  // Serve raw JSON specs (useful for importing in Postman, Insomnia, etc.)
  app.get('/api-docs.json', (_req, res) => res.json(openApiSpec));

  // Serve Interactive Swagger UI
  app.use(
    '/api-docs',
    swaggerUi.serve,
    swaggerUi.setup(openApiSpec, {
      customSiteTitle: 'audiophile API | Docs',
      customfavIcon: '/favicon.svg',
      customCssUrl: '/css/swagger-ui.css',
      swaggerOptions: {
        persistAuthorization: true, // Keep the token between page reloads
        filter: true, // endpoint search bar
        displayRequestDuration: true, // shows response time in tests.
      },
    }),
  );

  // Async context
  app.use(runWithContext);

  // Request logger
  app.use(requestLogger);

  // API routes
  registerRoutes(app);

  // Not found handler
  app.use(notFoundHandler);

  // Global error handler
  app.use(errorHandler);

  return app;
}
