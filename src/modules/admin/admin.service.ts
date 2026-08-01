import { prisma } from "../../lib/prisma";
import { ApiError } from "../../utils/ApiError";
import { UpdateUserStatusInput, CreateCategoryInput } from "../../validators/admin.validator";

export const getAllUsers = async () => {
  return prisma.user.findMany({
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      isBanned: true,
      createdAt: true,
    },
    orderBy: { createdAt: "desc" },
  });
};

export const updateUserStatus = async (userId: string, input: UpdateUserStatusInput) => {
  const user = await prisma.user.findUnique({ where: { id: userId } });

  if (!user) {
    throw new ApiError(404, "User not found");
  }

  if (user.role === "ADMIN") {
    throw new ApiError(400, "Cannot ban another admin");
  }

  return prisma.user.update({
    where: { id: userId },
    data: { isBanned: input.isBanned },
    select: { id: true, name: true, email: true, role: true, isBanned: true },
  });
};

export const getAllBookings = async () => {
  return prisma.booking.findMany({
    include: {
      customer: { select: { id: true, name: true, email: true } },
      technician: { select: { id: true, name: true, email: true } },
      service: { include: { category: true } },
      payment: true,
      review: true,
    },
    orderBy: { createdAt: "desc" },
  });
};

export const getAllCategories = async () => {
  return prisma.category.findMany({ orderBy: { name: "asc" } });
};

export const createCategory = async (input: CreateCategoryInput) => {
  const existing = await prisma.category.findUnique({ where: { name: input.name } });

  if (existing) {
    throw new ApiError(409, "Category already exists");
  }

  return prisma.category.create({ data: input });
};
export const deleteCategory = async (categoryId: string) => {
  const category = await prisma.category.findUnique({ where: { id: categoryId } });

  if (!category) {
    throw new ApiError(404, "Category not found");
  }

  const servicesUsingCategory = await prisma.service.count({ where: { categoryId } });
  if (servicesUsingCategory > 0) {
    throw new ApiError(400, "Cannot delete a category that has services assigned to it");
  }

  await prisma.category.delete({ where: { id: categoryId } });
  return { id: categoryId };
};