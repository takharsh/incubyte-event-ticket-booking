import { Request, Response } from 'express';
import { getUserProfile, loginUser, registerUser } from '../services/authService';
import { UnauthorizedError } from '../utils/AppError';
import { asyncHandler } from '../utils/asyncHandler';

export const register = asyncHandler(async (req: Request, res: Response) => {
  const result = await registerUser(req.body);
  res.status(201).json({
    success: true,
    data: result
  });
});

export const login = asyncHandler(async (req: Request, res: Response) => {
  const result = await loginUser(req.body);
  res.status(200).json({
    success: true,
    data: result
  });
});

export const me = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) {
    throw new UnauthorizedError();
  }
  const user = await getUserProfile(req.user.id);
  res.status(200).json({
    success: true,
    data: { user }
  });
});
