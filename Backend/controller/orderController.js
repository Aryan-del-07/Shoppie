const Order = require('../model/Order');
const Product = require('../model/Product');
const sendEmail = require('../utils/sendEmail');
const priceOrderItems = require('../utils/priceOrderItems');
const verifyRazorpayPayment = require('../utils/verifyRazorpayPayment');

const restoreStock = async (items) => {
  const results = await Promise.allSettled(
    items.map((item) => Product.updateOne(
      { _id: item.productId },
      { $inc: { stock: item.qty } }
    ))
  );

  results.forEach((result, index) => {
    if (result.status === 'rejected') {
      console.error(`Failed to restore stock for product ${items[index].productId}`, result.reason);
    }
  });
};

const addOrderItems = async (req, res) => {
  const reservedItems = [];

  try {
    const {
      items,
      address,
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
    } = req.body;

    const requiredAddressFields = ['fullName', 'street', 'city', 'postalCode', 'country'];
    if (
      !address ||
      requiredAddressFields.some((field) => typeof address[field] !== 'string' || !address[field].trim())
    ) {
      return res.status(400).json({ message: 'A complete shipping address is required' });
    }
    if (
      typeof razorpay_order_id !== 'string' ||
      typeof razorpay_payment_id !== 'string' ||
      typeof razorpay_signature !== 'string'
    ) {
      return res.status(400).json({ message: 'Payment verification details are required' });
    }

    const existingOrder = await Order.findOne({ paymentId: razorpay_payment_id });
    if (existingOrder) {
      if (String(existingOrder.userId) !== String(req.user._id)) {
        return res.status(409).json({ message: 'Payment has already been used' });
      }
      return res.json(existingOrder);
    }

    const pricedOrder = await priceOrderItems(items);
    const payment = await verifyRazorpayPayment({
      orderId: razorpay_order_id,
      paymentId: razorpay_payment_id,
      signature: razorpay_signature,
      userId: req.user._id,
      amountInPaise: pricedOrder.amountInPaise,
    });

    if (!payment.valid) {
      return res.status(400).json({ message: 'Payment could not be verified for this order' });
    }

    for (const item of pricedOrder.items) {
      const result = await Product.updateOne(
        { _id: item.productId, stock: { $gte: item.qty } },
        { $inc: { stock: -item.qty } }
      );

      if (result.modifiedCount !== 1) {
        const error = new Error('Insufficient stock to complete this order');
        error.status = 409;
        throw error;
      }

      reservedItems.push(item);
    }

    let createdOrder;
    try {
      createdOrder = await Order.create({
        userId: req.user._id,
        items: pricedOrder.items,
        totalAmount: pricedOrder.totalAmount,
        address,
        paymentId: razorpay_payment_id,
      });
    } catch (error) {
      await restoreStock(reservedItems);
      reservedItems.length = 0;
      throw error;
    }
    reservedItems.length = 0;

    const message = `
      <h2>Order Confirmation</h2>
      <p>Hello ${req.user.name},</p>
      <p>Your order has been successfully placed! Order ID: <strong>${createdOrder._id}</strong></p>
      <p>Total Amount Paid: ₹${pricedOrder.totalAmount.toFixed(2)}</p>
      <p>It will be shipped to: ${address.street}, ${address.city}</p>
      <p>Thank you for shopping with Shoppie!</p>
    `;

    await sendEmail({
      email: req.user.email,
      subject: 'Shoppie - Order Confirmation',
      message
    });

    return res.status(201).json(createdOrder);
  } catch (error) {
    if (reservedItems.length > 0) {
      await restoreStock(reservedItems);
    }
    return res.status(error.status || 500).json({ message: error.message });
  }
};

const getMyOrders = async (req, res) => {
  try {
    const orders = await Order.find({ userId: req.user._id });
    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getOrders = async (req, res) => {
  try {
    const orders = await Order.find({}).populate('userId', 'id name');
    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const updateOrderStatus = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);
    if (order) {
      order.status = req.body.status || order.status;
      const updatedOrder = await order.save();
      res.json(updatedOrder);
    } else {
      res.status(404).json({ message: 'Order not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { addOrderItems, getMyOrders, getOrders, updateOrderStatus };