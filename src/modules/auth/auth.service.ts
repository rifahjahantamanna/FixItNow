import bcrypt from "bcrypt";
import { prisma } from "../../lib/prisma";
import { signToken } from "../../utils/jwt";
import { ApiError } from "../../utils/ApiError";
import { RegisterInput, LoginInput, UpdateMeInput, ChangePasswordInput } from "../../validators/auth.validator";

export const registerUser = async (input: RegisterInput) => {
  const existingUser = await prisma.user.findUnique({
    where: { email: input.email },
  });

  if (existingUser) {
    throw new ApiError(409, "Email already registered");
  }

  const hashedPassword = await bcrypt.hash(input.password, 10);

  const user = await prisma.user.create({
    data: {
      name: input.name,
      email: input.email,
      password: hashedPassword,
      role: input.role,
    },
  });

  // If registering as a technician, auto-create a blank profile they can fill in later
  if (input.role === "TECHNICIAN") {
    await prisma.technicianProfile.create({
      data: {
        userId: user.id,
        skills: [],
        experience: 0,
        hourlyRate: 0,
      },
    });
  }

  const token = signToken({ userId: user.id, role: user.role });

  return {
    token,
    user: { id: user.id, name: user.name, email: user.email, role: user.role },
  };
};

export const loginUser = async (input: LoginInput) => {
  const user = await prisma.user.findUnique({ where: { email: input.email } });

  if (!user) {
    throw new ApiError(401, "Invalid email or password");
  }

  if (user.isBanned) {
    throw new ApiError(403, "This account has been banned");
  }

  const passwordMatches = await bcrypt.compare(input.password, user.password);
  if (!passwordMatches) {
    throw new ApiError(401, "Invalid email or password");
  }

  const token = signToken({ userId: user.id, role: user.role });

  return {
    token,
    user: { id: user.id, name: user.name, email: user.email, role: user.role },
  };
};

export const getCurrentUser = async (userId: string) => {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      isBanned: true,
      createdAt: true,
    },
  });

  if (!user) {
    throw new ApiError(404, "User not found");
  }

  return user;
};
export const updateMe = async (userId: string, input: UpdateMeInput) => {
  const user = await prisma.user.update({
    where: { id: userId },
    data: input,
    select: { id: true, name: true, email: true, role: true, isBanned: true, createdAt: true },
  });
  return user;
};

export const changePassword = async (userId: string, input: ChangePasswordInput) => {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) throw new ApiError(404, "User not found");

  const isMatch = await bcrypt.compare(input.currentPassword, user.password);
  if (!isMatch) throw new ApiError(401, "Current password is incorrect");

  const hashedPassword = await bcrypt.hash(input.newPassword, 10);
  await prisma.user.update({ where: { id: userId }, data: { password: hashedPassword } });

  return { message: "Password changed successfully" };
};