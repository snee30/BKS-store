import { transporter } from "../config/email.js";
import Order from "../models/orderModel.js";
import User from "../models/userModel.js";

const DAYS_25 = 25 * 24 * 60 * 60 * 1000;

export const sendPurchaseCampaign = async (req, res) => {
  try {
    const users = await User.find({});
    const now = Date.now();

    const usersRecentPurchase = [];
    const usersNoPurchase = [];

    for (const user of users) {
      const orders = await Order.find({ user: user._id });

      if (orders.length === 0) {
        // SEGMENT B — no purchase ever
        usersNoPurchase.push(user);
        continue;
      }

      // Sort orders by latest
      const latestOrder = orders.sort(
        (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
      )[0];

      const lastPurchaseDate = new Date(latestOrder.createdAt).getTime();

      if (now - lastPurchaseDate <= DAYS_25) {
        // SEGMENT A — recent purchase
        usersRecentPurchase.push(user);
      } else {
        // Treat as non-recent purchase
        usersNoPurchase.push(user);
      }
    }

    // Send emails
    const sendMail = async (targetUser, subject, html) => {
      await transporter.sendMail({
        from: process.env.EMAIL,
        to: targetUser.email,
        subject,
        html,
      });
    };

    // SEGMENT A — send 10% discount
    for (const user of usersRecentPurchase) {
      await sendMail(
        user,
        "Special 10% Off on Your Next Purchase!",
        `
          <h2>Hello ${user.name},</h2>
          <p>Thank you for shopping with us recently!</p>
          <p>Here’s a special <b>10% discount</b> on your next order.</p>
          <p>Use code: <b>NEXT10</b></p>
        `
      );
    }

    // SEGMENT B — first purchase discount
    for (const user of usersNoPurchase) {
      await sendMail(
        user,
        "Enjoy 20% Off on Your First Purchase!",
        `
          <h2>Hello ${user.name},</h2>
          <p>We noticed you haven't made a purchase yet.</p>
          <p>Here’s a special <b>20% discount</b> just for you!</p>
          <p>Use code: <b>FIRST20</b></p>
        `
      );
    }

    res.json({
      success: true,
      recentPurchaseUsers: usersRecentPurchase.length,
      noPurchaseUsers: usersNoPurchase.length,
      message: "Campaign emails sent successfully!",
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Email campaign failed." });
  }
};
