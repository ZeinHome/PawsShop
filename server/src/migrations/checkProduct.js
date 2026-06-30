require('dotenv').config();
const mongoose = require('mongoose');
const Product = require('../models/Product');

const MONGODB_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/pawsshoop';

async function checkProduct() {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log('Connected to MongoDB');

    const product = await Product.findById('6a0b0b98deff2ec1c32b4550');

    if (product) {
      console.log('Product found:');
      console.log('characteristics:', product.characteristics);
      console.log('characteristics type:', typeof product.characteristics);
      console.log('characteristics instanceof Map:', product.characteristics instanceof Map);

      if (product.characteristics instanceof Map) {
        console.log('Map entries:', Array.from(product.characteristics.entries()));
      }
    } else {
      console.log('Product not found');
    }

    process.exit(0);
  } catch (error) {
    console.error('Error:', error);
    process.exit(1);
  }
}

checkProduct();
