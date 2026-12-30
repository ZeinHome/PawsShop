const Product = require("../models/Product");
const getVariantPrice = require("../lib/variantPrice");

// Получить все продукты с фильтрацией
const getProducts = async (req, res) => {
  try {
    const {
      category,
      subcategory,
      flavors,
      age,
      size,
      special,
      brand,
      sale,
      popular,
      available,
    } = req.query;

    const filter = {};

    if (available !== undefined) {
      if (available !== "true" && available !== "false") {
        return res.status(400).json({ message: "Invalid available filter" });
      }

      filter["variants.availability"] = available === "true"
        ? "in_stock"
        : { $ne: "in_stock" };
    }

    if (category) filter.category = category;
    if (subcategory) filter.subcategory = subcategory;
    if (brand) filter["brand.slug"] = brand;
    if (popular === "true") filter.isPopular = true;

    // Фильтрация по множественным параметрам
    if (flavors) {
      const flavorsArray = flavors.split(",");
      filter["filters.flavors"] = { $in: flavorsArray };
    }

    if (age) {
      const ageArray = age.split(",");
      filter["filters.age"] = { $in: ageArray };
    }

    if (size) {
      const sizeArray = size.split(",");
      filter["filters.size"] = { $in: sizeArray };
    }

    if (special) {
      const specialArray = special.split(",");
      filter["filters.special"] = { $in: specialArray };
    }

    // Compare old and current prices on the same variant, as in the cart.
    if (sale === "true") {
      filter["variants.price.old"] = { $gt: 0 };
    }

    const products = await Product.find(filter).sort({ createdAt: -1 });
    if (sale === "true") {
      return res.json(products.filter((product) =>
        product.variants.some((variant) => getVariantPrice(variant)?.salePrice != null),
      ));
    }
    res.json(products);
  } catch (error) {
    console.error("Error fetching products:", error);
    res.status(500).json({ message: "Server error" });
  }
};

// Получить продукт по slug
const getProductBySlug = async (req, res) => {
  try {
    const { slug } = req.params;
    const product = await Product.findOne({ slug });

    if (!product) {
      return res.status(404).json({
        message: "Product not found",
      });
    }

    res.json(product);
  } catch (error) {
    console.error("Error fetching product:", error);
    res.status(500).json({ message: "Server error" });
  }
};

// Получить продукт по ID
const getProductById = async (req, res) => {
  try {
    const { id } = req.params;
    const product = await Product.findById(id);

    if (!product) {
      return res.status(404).json({
        message: "Product not found",
      });
    }

    // Преобразуем продукт в объект
    const productObj = product.toObject();

    // Преобразуем Map в обычный объект
    if (productObj.characteristics instanceof Map) {
      productObj.characteristics = Object.fromEntries(productObj.characteristics);
    } else if (!productObj.characteristics) {
      productObj.characteristics = {};
    }

    res.json(productObj);
  } catch (error) {
    console.error("Error fetching product by ID:", error);
    res.status(500).json({ message: "Server error" });
  }
};

// Создать продукт
const createProduct = async (req, res) => {
  try {
    const product = new Product(req.body);
    await product.save();
    res.status(201).json(product);
  } catch (error) {
    res.status(400).json({ message: error.code === 11000 ? "Товар уже существует" : "Проверьте поля товара" });
  }
};

// Обновить продукт
const updateProduct = async (req, res) => {
  try {
    const { id } = req.params;
    const product = await Product.findByIdAndUpdate(id, req.body, {
      returnDocument: "after",
      runValidators: true,
    });

    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }

    res.json(product);
  } catch (error) {
    res.status(400).json({ message: error.code === 11000 ? "Товар уже существует" : "Проверьте поля товара" });
  }
};

// Удалить продукт
const deleteProduct = async (req, res) => {
  try {
    const { id } = req.params;
    const product = await Product.findByIdAndDelete(id);

    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }

    res.json({ message: "Product deleted successfully" });
  } catch (error) {
    console.error("Error deleting product:", error);
    res.status(500).json({ message: "Server error" });
  }
};

module.exports = {
  getProducts,
  getProductBySlug,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
};
