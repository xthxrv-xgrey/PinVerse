import mongoose from 'mongoose';
import { UserModel } from '#features/user/models/user.model.js';
import { withUniqueUsername } from '#features/user/utils/username.util.js';
import env from '#config/env.js';
import logger from '#config/logger.js';

await mongoose.connect(env.MONGODB_URI!); // use your .env variable name
await UserModel.init(); // make sure the unique index exists

const users = await UserModel.find({ username: { $exists: false } }).select('_id');

for (const user of users) {
  await withUniqueUsername((username) =>
    UserModel.updateOne({ _id: user._id }, { $set: { username } })
  );
}

logger.info({ count: users.length }, 'Updated users');
await mongoose.disconnect();
