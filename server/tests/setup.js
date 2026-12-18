const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');

process.env.JWT_SECRET = 'test_secret';

let mongo;

exports.connect = async () => {
  mongo = await MongoMemoryServer.create();
  await mongoose.connect(mongo.getUri());
};

exports.clear = async () => {
  const { collections } = mongoose.connection;
  for (const key in collections) await collections[key].deleteMany({});
};

exports.close = async () => {
  await mongoose.disconnect();
  await mongo.stop();
};
