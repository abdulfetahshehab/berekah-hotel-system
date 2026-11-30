import { prisma } from "../config/db.js";

async function generateFoodCode(category) {
  const prefix = category.trim().slice(0, 3).toUpperCase();

  const last = await prisma.food.findFirst({
    where: { foodCode: { startsWith: `${prefix}-` } },
    orderBy: { foodCode: "desc" },
    select: { foodCode: true },
  });

  const next = last ? parseInt(last.foodCode.split("-")[1], 10) + 1 : 1;
  return `${prefix}-${String(next).padStart(3, "0")}`;
}
 
// Render and list Food
export async function listFoods(req, res, next) {
  try {
    const foodLists = await prisma.food.findMany({
      where: { isActive: true,
        status : "AVAILABLE",
       },
      orderBy: { id: "desc" },
      select: {
        id: true,
        foodCode: true,
        name: true,
        description: true,
        price: true,
        image: true,
        status: true,
        categoryId: true,
        category: { select: { id: true, slug: true, label: true } },
      },
    });

    res.json({
      success: true,
      foods: foodLists,
    });
  } catch (error) {
    next(error);
  }
}

// create new food

export async function createFood(req, res, next) {
  try {
    const {
      newFoodName,
      newFoodCategory,
      newFoodPrice,
      newFoodDescription,
      newFoodimage,
      newFoodAvailability,
    } = req.body;

    const isExistName = await prisma.food.findFirst({
      where: { name: { equals: newFoodName, mode: "insensitive" } },
    });
    if (isExistName) {
      res.status(400).json({
        success: false,
        message: "This Name is alaready exist",
      });
      return;
    }
    const category = await prisma.foodCategory.findUnique({
      where: { slug: newFoodCategory },
      select: { id: true, slug: true },
    });

    if (!category) {
      res.status(404).json({
        success: false,
        message: "This Category does not exist",
      });
      return;
    }
    const status = (newFoodAvailability || "available").toUpperCase();

    const newFoodCode = await generateFoodCode(newFoodCategory);

    const foodCreated = await prisma.food.create({
      data: {
        foodCode: newFoodCode,
        name: newFoodName,
        description: newFoodDescription || null,
        categoryId: category.id,
        price: newFoodPrice,
        image: newFoodimage || null,
        status: status,
      },
    });
    res.status(201).json({
      success: true,
      message: "Food Created",
      food: foodCreated,
    });
  } catch (error) {
    next(error);
  }
}

// Update Food
export async function updateFood(req, res, next) {
  try {
    // 1. Read id from URL
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid food id.",
      });
    }

    // 2. Check the food exists
    const existing = await prisma.food.findUnique({ where: { id } });
    if (!existing) {
      return res.status(404).json({
        success: false,
        message: "Food not found.",
      });
    }

    const data = {};
    const body = req.body;

    // 3. Name (with duplicate check, excluding itself)
    if (body.name !== undefined) {
      const dup = await prisma.food.findFirst({
        where: {
          name: { equals: body.name, mode: "insensitive" },
          NOT: { id },
        },
      });
      if (dup) {
        return res.status(400).json({
          success: false,
          message: "A food with this name already exists.",
        });
      }
      data.name = body.name;
    }
    if (body.price !== undefined) {
      data.price = body.price;
    }
    if (body.description !== undefined) {
      data.description = body.description || null;
    }
    if (body.image !== undefined) {
      data.image = body.image || null;
    }
    if (body.status !== undefined) {
      data.status = body.status.toUpperCase();
    }
    // 7. Category (lookup by slug)
    if (body.category !== undefined) {
      const category = await prisma.foodCategory.findUnique({
        where: { slug: String(body.category) },
        select: { id: true },
      });
      if (!category) {
        return res
          .status(404)
          .json({ success: false, message: "Category not found." });
      }
      data.categoryId = category.id;

    }

    // Ensure at least one field is being updated
    if (Object.keys(data).length === 0) {
      return res
        .status(400)
        .json({ success: false, message: "No fields to update." });
    }

    // 10. Perform the update
    const food = await prisma.food.update({
      where: { id },
      data,
    });

    res.status(200).json({
      success: true,
      message: "Food successfully updated.",
      food,
    });
  } catch (error) {
    next(error);
  }
}

// Update food status
export async function toggleFoodStatus(req, res, next) {
  try {
    const id = Number(req.params.id);
    const food = await prisma.food.findUnique({
      where: { id },
    });
    if (!food) {
      return res.status(404).json({
        success: false,
        message: "Food Not Found.",
      });
    }
    const currentStatus = food.status;
    const newStatus =
      currentStatus === "AVAILABLE" ? "UNAVAILABLE" : "AVAILABLE";

    await prisma.food.update({
      where: { id },
      data: {
        status: newStatus,
      },
    });
    res.status(200).json({
      success: true,
      message: "Status Updated.",
    });
  } catch (error) {
    next(error);
  }
}

// Delete Food(Deactivate)
export async function softDeleteFood(req, res, next) {
  try {
    const id = Number(req.params.id);
    const food = await prisma.food.findUnique({
      where: { id },
    });
    if (!food) {
      return res.status(404).json({
        success: false,
        message: "Food Not Found.",
      });
    }
    // We set isActive to false to hide it from the table
    await prisma.food.update({
      where: { id },
      data: { isActive: false },
    });

    res.status(200).json({
      success: true,
      message: "Food deleted Successfully.",
    });
  } catch (error) {
    next(error);
  }
}
