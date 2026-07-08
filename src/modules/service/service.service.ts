import { prisma } from "../../lib/prisma";
import { ApiError } from "../../utils/ApiError";
import { GetServicesQuery, GetTechniciansQuery } from "../../validators/service.validator";

export const getServices = async (query: GetServicesQuery) => {
  const { categoryId, minPrice, maxPrice, search, page, limit } = query;

  const where: any = {};

  if (categoryId) where.categoryId = categoryId;
  if (minPrice !== undefined || maxPrice !== undefined) {
    where.price = {};
    if (minPrice !== undefined) where.price.gte = minPrice;
    if (maxPrice !== undefined) where.price.lte = maxPrice;
  }
  if (search) {
    where.OR = [
      { title: { contains: search, mode: "insensitive" } },
      { description: { contains: search, mode: "insensitive" } },
    ];
  }

  const [services, total] = await Promise.all([
    prisma.service.findMany({
      where,
      skip: (page - 1) * limit,
      take: limit,
      include: {
        category: true,
        technicianProfile: {
          include: { user: { select: { id: true, name: true } } },
        },
      },
      orderBy: { createdAt: "desc" },
    }),
    prisma.service.count({ where }),
  ]);

  return {
    services,
    pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
  };
};

export const getTechnicians = async (query: GetTechniciansQuery) => {
  const { skill, page, limit } = query;

  const where: any = {};
  if (skill) where.skills = { has: skill };

  const [technicians, total] = await Promise.all([
    prisma.technicianProfile.findMany({
      where,
      skip: (page - 1) * limit,
      take: limit,
      include: {
        user: { select: { id: true, name: true, email: true } },
        services: true,
      },
    }),
    prisma.technicianProfile.count({ where }),
  ]);

  return {
    technicians,
    pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
  };
};

export const getTechnicianById = async (id: string) => {
  const technician = await prisma.technicianProfile.findUnique({
    where: { id },
    include: {
      user: { select: { id: true, name: true, email: true } },
      services: { include: { category: true } },
    },
  });

  if (!technician) {
    throw new ApiError(404, "Technician not found");
  }

  // Reviews are attached to bookings for this technician, not directly to the profile.
  // Pull them via bookings where this user was the technician.
  const reviews = await prisma.review.findMany({
    where: { booking: { technicianId: technician.userId } },
    include: { customer: { select: { id: true, name: true } } },
    orderBy: { createdAt: "desc" },
  });

  const avgRating =
    reviews.length > 0
      ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length
      : null;

  return { ...technician, reviews, avgRating };
};

export const getCategories = async () => {
  return prisma.category.findMany({ orderBy: { name: "asc" } });
};