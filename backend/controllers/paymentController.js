import crypto from "crypto";
import Razorpay from "razorpay";

const config = (req, res) =>
  res.send({
    razorpayKeyId: process.env.RAZORPAY_KEY_ID,
    razorpayKeySecret: process.env.RAZORPAY_KEY_SECRET,
  });

const order = async (req, res, next) => {
  try {
    const razorpay = new Razorpay({
      key_id: process.env.RAZORPAY_KEY_ID,
      key_secret: process.env.RAZORPAY_KEY_SECRET,
    });

    const options = req.body;

    const order = await razorpay.orders.create(options);

    if (!order) {
      res.statusCode = 500;
      throw new Error("No order");
    }
    res.status(201).json(order);
  } catch (error) {
    next(error);
  }
};

const validate = (req, res) => {
  const { razorpay_order_id, razorpay_payment_id, razorpay_signature } =
    req.body;

  const generatedSignature = crypto
    .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
    .update(`${razorpay_order_id}|${razorpay_payment_id}`)
    .digest("hex");
  // console.log(generatedSignature, razorpay_signature);

  if (generatedSignature !== razorpay_signature) {
    res.statusCode = 400;
    throw new Error("payment is not legit!");
  }
  res.status(201).json({
    id: razorpay_payment_id,
    status: "success",
    message: "payment is successful",
    updateTime: new Date().toLocaleTimeString(),
  });
};
import CryptoJS from "crypto-js";
function generateEsewaSignature(message) {
  const secretKey = process.env.ESEWA_SECRET_CODE;

  if (!secretKey) {
    throw new Error("Missing ESEWA_SECRET_KEY in environment variables.");
  }

  const hash = CryptoJS.HmacSHA256(message, secretKey);
  const hashInBase64 = CryptoJS.enc.Base64.stringify(hash);

  return hashInBase64;
}

import { v4 as uuidv4 } from "uuid";

async function esewaPayment(req, res) {
  try {
    const { amount } = await req.body;

    console.log(amount);

    // Validate inputs
    if (!amount) {
      return res
        .status(400)
        .json({ error: "Missing required fields" }, { status: 400 });
    }

    // Generate signature
    const transactionUuid = uuidv4();
    const message = [
      `total_amount=${amount}`,
      `transaction_uuid=${transactionUuid}`,
      `product_code=${process.env.ESEWA_MERCHANT_CODE}`,
    ].join(",");

    const signature = generateEsewaSignature(message);

    return res.status(200).json({
      paymentUrl: `${process.env.ESEWA_BASE_URL}/api/epay/main/v2/form`,
      params: {
        amount: amount,
        tax_amount: "0.00",
        total_amount: amount,
        product_service_charge: "0.00",
        product_delivery_charge: "0.00",
        transaction_uuid: transactionUuid,
        product_code: process.env.ESEWA_MERCHANT_CODE,
        signature,
        success_url: `${process.env.ESEWA_SUCCESS_URL}`,
        failure_url: `${process.env.ESEWA_FAILURE_URL}`,
        signed_field_names: "total_amount,transaction_uuid,product_code",
      },
    });
  } catch (error) {
    console.error("Payment error:", error);
    return res
      .status(500)
      .json({ error: error.message || "Payment failed" }, { status: 500 });
  }
}

export { config, order, validate, esewaPayment };
