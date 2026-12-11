import bcrypt from 'bcrypt';
import { Role } from '@prisma/client';
import { prisma } from '../../src/database/prisma';
import { signAuthToken } from '../../src/utils/jwt';

export interface SeededAuthUser {
  id: string;
  name: string;
  email: string;
  role: Role;
  token: string;
}

export const createTestUser = async (
  overrides: Partial<{ name: string; email: string; password: string; role: Role }> = {}
): Promise<SeededAuthUser> => {
  const role = overrides.role ?? Role.USER;
  const email =
    overrides.email ?? `${role.toLowerCase()}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}@example.com`;
  const passwordHash = await bcrypt.hash(overrides.password ?? 'Password123!', 10);

  const user = await prisma.user.create({
    data: {
      name: overrides.name ?? `Test ${role}`,
      email,
      password: passwordHash,
      role
    }
  });

  const token = signAuthToken({
    sub: user.id,
    email: user.email,
    role: user.role
  });

  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    token
  };
};
