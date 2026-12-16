const crypto = require('crypto');
const Razorpay = require('razorpay');

const verifyRazorpayPayment = async ({
  orderId,
  paymentId,
  signature,
  userId,
  amountInPaise,
}) => {
  const keyId = process.env.RAZORPAY_KEY_ID;
  const keySecret = process.env.RAZORPAY_KEY_SECRET;
  if (!keyId || !keySecret) {
    const error = new Error('Payment is not configured');
    error.status = 503;
    throw error;
  }

  if (
    typeof orderId !== 'string' ||
    typeof paymentId !== 'string' ||
    typeof signature !== 'string' ||
    !/^[a-f0-9]{64}$/i.test(signature)
  ) {
    return { valid: false };
  }

  const expectedSignature = crypto
    .createHmac('sha256', keySecret)
    .update(`${orderId}|${paymentId}`)
    .digest();
  const suppliedSignature = Buffer.from(signature, 'hex');
  if (!crypto.timingSafeEqual(suppliedSignature, expectedSignature)) {
    return { valid: false };
  }

  const razorpay = new Razorpay({ key_id: keyId, key_secret: keySecret });
  const [order, payment] = await Promise.all([
    razorpay.orders.fetch(orderId),
    razorpay.payments.fetch(paymentId),
  ]);

  const valid =
    payment.order_id === orderId &&
    payment.status === 'captured' &&
    payment.currency === 'INR' &&
    payment.amount === order.amount &&
    order.notes?.userId === String(userId) &&
    (amountInPaise === undefined || order.amount === amountInPaise);

  return { valid, order, payment };
};

module.exports = verifyRazorpayPayment;
