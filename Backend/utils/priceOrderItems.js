const mongoose = require('mongoose');
const Product = require('../model/Product');

const createError = (status, message) => Object.assign(new Error(message), { status });

const priceOrderItems = async (items) => {
  if (!Array.isArray(items) || items.length === 0) {
    throw createError(400, 'Order must contain at least one item');
  }

  const requestedItems = [];
  const productIds = new Set();

  for (const item of items) {
    const productId = String(item?.productId || '');
    const qty = Number(item?.qty);

    if (!mongoose.Types.ObjectId.isValid(productId)) {
      throw createError(400, 'An order item has an invalid product ID');
    }
    if (!Number.isSafeInteger(qty) || qty < 1) {
      throw createError(400, 'Item quantities must be positive whole numbers');
    }
    if (productIds.has(productId)) {
      throw createError(400, 'Each product may only appear once in an order');
    }

    productIds.add(productId);
    requestedItems.push({ productId, qty });
  }

  const products = await Product.find({ _id: { $in: [...productIds] } });
  if (products.length !== requestedItems.length) {
    throw createError(404, 'One or more products could not be found');
  }

  const productsById = new Map(products.map((product) => [String(product._id), product]));
  const pricedItems = requestedItems.map(({ productId, qty }) => {
    const product = productsById.get(productId);

    if (!Number.isFinite(product.price) || product.price < 0) {
      throw createError(400, `Product ${product.name} has an invalid price`);
    }
    if (product.stock < qty) {
      throw createError(409, `Insufficient stock for ${product.name}`);
    }

    return { productId: product._id, qty, price: product.price };
  });

  const totalAmount = pricedItems.reduce((total, item) => total + item.price * item.qty, 0);
  const amountInPaise = Math.round(totalAmount * 100);
  if (!Number.isSafeInteger(amountInPaise) || amountInPaise <= 0) {
    throw createError(400, 'Order total must be greater than zero');
  }

  return { items: pricedItems, totalAmount, amountInPaise };
};

module.exports = priceOrderItems;
