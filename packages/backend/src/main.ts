import { env } from '@/config/env';
import { scheduleTasks } from '@/helpers/cron';
import { logger } from '@/helpers/logger';
import { createApp } from '@/http/app';

const { NODE_ENV, PORT } = env;

async function main(): Promise<void> {
  const app = createApp();

  if (NODE_ENV !== 'test') {
    app.listen(PORT, () => {
      logger.info(`Server is running at http://localhost:${PORT}`, {
        mode: NODE_ENV,
      });

      logger.info(
        `Swagger UI is available at http://localhost:${PORT}/api-docs`,
      );
    });

    // Uncaught synchronous errors
    process.on('uncaughtException', (err) => {
      const { message: error, stack } = err;

      logger.error('uncaughtException', { error, stack });
      process.exit(1);
    });

    // Rejected promises not fulfilled
    process.on('unhandledRejection', (reason) => {
      logger.error('unhandledRejection', { reason });
      process.exit(1);
    });

    // Graceful shutdown
    process.on('SIGTERM', () => {
      logger.info('SIGTERM received - closing server');
      process.exit(0);
    });

    process.on('SIGINT', () => {
      logger.info('SIGINT received - closing server');
      process.exit(0);
    });

    // Cron tasks
    scheduleTasks();
  }
}

void main();
