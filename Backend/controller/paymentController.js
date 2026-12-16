const Razorpay = require('razorpay');
const priceOrderItems = require('../utils/priceOrderItems');
const verifyRazorpayPayment = require('../utils/verifyRazorpayPayment');

const createOrder = async (req, res) => {
  try {
    const keyId = process.env.RAZORPAY_KEY_ID;
    const keySecret = process.env.RAZORPAY_KEY_SECRET;
    if (!keyId || !keySecret) {
      return res.status(503).json({ message: 'Payment is not configured' });
    }

    const { amountInPaise } = await priceOrderItems(req.body.items);

    const instance = new Razorpay({
      key_id: keyId,
      key_secret: keySecret,
    });
    
    const options = {
      amount: amountInPaise,
      currency: "INR",
      notes: { userId: String(req.user._id) },
    };
    
    const order = await instance.orders.create(options);
    res.status(201).json({ ...order, keyId });
  } catch (error) {
    res.status(error.status || 500).json({ message: error.message });
  }
};

const verifyPayment = async (req, res) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;
    const result = await verifyRazorpayPayment({
      orderId: razorpay_order_id,
      paymentId: razorpay_payment_id,
      signature: razorpay_signature,
      userId: req.user._id,
    });

    if (result.valid) {
      return res.json({ message: 'Payment verified successfully' });
    }

    return res.status(400).json({ message: 'Payment could not be verified' });
  } catch (error) {
    res.status(error.status || 500).json({ message: error.message });
  }
};

module.exports = { createOrder, verifyPayment };