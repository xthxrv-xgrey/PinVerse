import app from './app/app.js';
import connectDatabase from '#config/db.js';
import env from '#config/env.js';

import cloudinary from '#config/cloudinary.js';
console.log(await cloudinary.api.ping());

const startServer = async (): Promise<void> => {
  await connectDatabase();

  app.listen(env.PORT, () => {
    console.log(`🚀 Server running on port ${env.PORT}`);
  });
};

startServer();
