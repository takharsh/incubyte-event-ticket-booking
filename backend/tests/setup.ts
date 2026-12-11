import dotenv from 'dotenv';
import path from 'path';

process.env.NODE_ENV = 'test';
dotenv.config({ path: path.resolve(process.cwd(), '.env.test'), override: true });

import { prisma } from '../src/database/prisma';

afterAll(async () => {
  await prisma.$disconnect();
});
