import type { Application } from 'express';

import { authRoute } from './auth.route';
import { cartRoute } from './cart.route';
import { categoriesRoute } from './categories.route';
import { ordersRoute } from './orders.route';
import { productsRoute } from './products.route';
import { usersRoute } from './users.route';

export function registerRoutes(app: Application) {
  app.use('/api/v1/auth', authRoute);
  app.use('/api/v1/cart', cartRoute);
  app.use('/api/v1/categories', categoriesRoute);
  app.use('/api/v1/orders', ordersRoute);
  app.use('/api/v1/products', productsRoute);
  app.use('/api/v1/users', usersRoute);

  app.get('/api/v1/health', (_, res) => {
    res.status(200).json({
      uptime: process.uptime(),
      timestamp: new Date().toISOString(),
    });
  });
}
