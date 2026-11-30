import { prisma } from "../config/db.js";

function slugify(text) {
  return String(text)
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export async function listCategories(req, res, next) {
  try {
    const categories = await prisma.foodCategory.findMany({
      where: { status: "ACTIVE" },
      orderBy: { sortOrder: "asc" },
      select: {
        id: true,
        slug: true,
        label: true,
        sortOrder: true,
      },
    });

    res.json({ success: true, categories });
  } catch (err) {
    next(err);
  }
}

export async function createCategory(req, res, next) {
  try {
    const { label, sortOrder } = req.body;

    if (!label || !label.trim()) {
      return res.status(400).json({
        success: false,
        message: "Category label is required.",
      });
    }

    const slug = slugify(label);

    const existing = await prisma.foodCategory.findUnique({
      where: { slug },
    });

    if (existing) {
      return res.status(409).json({
        success: false,
        message: "A category with this name already exists.",
      });
    }

    const category = await prisma.foodCategory.create({
      data: {
        slug,
        label: label.trim(),
        sortOrder: Number(sortOrder) || 0,
      },
    });

    res
      .status(201)
      .json({ success: true, message: "Category created.", category });
  } catch (err) {
    next(err);
  }
}

export async function updateCategory(req, res, next) {
  try {
    const id = Number(req.params.id);
    const { label, sortOrder, status } = req.body;

    const existing = await prisma.foodCategory.findUnique({ where: { id } });

    if (!existing) {
      return res.status(404).json({
        success: false,
        message: "Category not found.",
      });
    }

    const data = {};

    if (label !== undefined) {
      data.label = label.trim();
      data.slug = slugify(label);
    }
    if (sortOrder !== undefined) {
      data.sortOrder = Number(sortOrder) || 0;
    }
    if (status !== undefined) {
      if (!["ACTIVE", "INACTIVE"].includes(status)) {
        return res.status(400).json({
          success: false,
          message: "Invalid status.",
        });
      }
      data.status = status;
    }

    const category = await prisma.foodCategory.update({
      where: { id },
      data,
    });

    res.json({ success: true, category });
  } catch (err) {
    next(err);
  }
}

export async function deleteCategory(req, res, next) {
  try {
    const id = Number(req.params.id);
    const existing = await prisma.foodCategory.findUnique({ where: { id } });

    if (!existing) {
      return res.status(404).json({
        success: false,
        message: "Category not found.",
      });
    }
    await prisma.foodCategory.update({
      where: { id },
      data: { status: "INACTIVE" },
    });
  } catch (err) {
    next(err);
  }
}
 
