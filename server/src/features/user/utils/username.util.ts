import { randomInt } from 'node:crypto';
import mongoose from 'mongoose';

const adjectives = [
  'quiet',
  'bright',
  'lucky',
  'calm',
  'bold',
  'mellow',
  'swift',
  'cosmic',
  'golden',
  'misty',
];
const nouns = [
  'otter',
  'maple',
  'comet',
  'falcon',
  'river',
  'pixel',
  'willow',
  'panda',
  'ember',
  'cloud',
];

const pick = (words: string[]) => words[randomInt(words.length)]!;

export const generateUsername = () =>
  `${pick(adjectives)}_${pick(nouns)}_${randomInt(1000, 10000)}`;

const isUsernameTaken = (error: unknown) =>
  error instanceof mongoose.mongo.MongoServerError &&
  error.code === 11000 &&
  Boolean(error.keyPattern?.username);

export const withUniqueUsername = async <T>(save: (username: string) => Promise<T>) => {
  for (let attempt = 1; ; attempt++) {
    try {
      return await save(generateUsername());
    } catch (error) {
      if (!isUsernameTaken(error) || attempt === 5) throw error;
    }
  }
};
