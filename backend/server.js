require("dotenv").config();
const express = require("express");
const nodemailer = require("nodemailer");
const cors = require("cors");
const fs = require("fs");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

function loadTranslations(lang) {
  try {
    const filePath = path.join(
      __dirname,
      "../frontend/languages",
      `${lang}.json`
    );
    const fileContent = fs.readFileSync(filePath, "utf8");
    return JSON.parse(fileContent);
  } catch (error) {
    console.error(`Error loading translations for ${lang}:`, error);
    const defaultPath = path.join(
      __dirname,
      "../frontend/languages",
      "en.json"
    );
    const defaultContent = fs.readFileSync(defaultPath, "utf8");
    return JSON.parse(defaultContent);
  }
}

function formatCartItems(cart, translations) {
  let html = '<ul style="list-style: none; padding: 0;">';
  cart.forEach((item) => {
    const name =
      typeof item.name === "object"
        ? item.name[translations.lang || "en"]
        : item.name;
    const price = (item.price * item.quantity).toFixed(2);
    html += `
            <li style="padding: 10px; border-bottom: 1px solid #eee;">
                <strong>${name}</strong> - ${translations.cart.quantity}: ${item.quantity} - $${price}
            </li>
        `;
  });
  html += "</ul>";
  return html;
}

app.post("/api/send-order", async (req, res) => {
  try {
    const { name, email, phone, address, cart, total, language } = req.body;

    if (!name || !email || !phone || !address || !cart || !total) {
      return res.status(400).json({
        success: false,
        message: "Missing required fields",
      });
    }

    const translations = loadTranslations(language || "en");
    translations.lang = language || "en";

    const cartItemsHtml = formatCartItems(cart, translations);

    const mailOptions = {
      from: process.env.EMAIL_USER,
      to: process.env.EMAIL_TO,
      subject: `New Order from ${name} - Pet Paradise Shop`,
      html: `
                <!DOCTYPE html>
                <html>
                <head>
                    <style>
                        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
                        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
                        .header { background: linear-gradient(135deg, #FF6B35 0%, #4ECDC4 100%); color: white; padding: 20px; border-radius: 10px 10px 0 0; }
                        .content { background: #f8f9fa; padding: 20px; border-radius: 0 0 10px 10px; }
                        .info-row { margin: 10px 0; }
                        .label { font-weight: bold; color: #2C3E50; }
                        .total { font-size: 1.5em; font-weight: bold; color: #FF6B35; margin-top: 20px; padding-top: 20px; border-top: 2px solid #2C3E50; }
                    </style>
                </head>
                <body>
                    <div class="container">
                        <div class="header">
                            <h1>${translations.order.title}</h1>
                        </div>
                        <div class="content">
                            <h2>${translations.order.name}</h2>
                            <div class="info-row">
                                <span class="label">${
                                  translations.order.name
                                }:</span> ${name}
                            </div>
                            <div class="info-row">
                                <span class="label">${
                                  translations.order.email
                                }:</span> ${email}
                            </div>
                            <div class="info-row">
                                <span class="label">${
                                  translations.order.phone
                                }:</span> ${phone}
                            </div>
                            <div class="info-row">
                                <span class="label">${
                                  translations.order.address
                                }:</span> ${address}
                            </div>
                            
                            <h2 style="margin-top: 30px;">${
                              translations.order.order_summary
                            }</h2>
                            ${cartItemsHtml}
                            
                            <div class="total">
                                ${translations.cart.total}: $${total.toFixed(2)}
                            </div>
                        </div>
                    </div>
                </body>
                </html>
            `,
    };

    await transporter.sendMail(mailOptions);

    res.json({
      success: true,
      message: translations.order.success || "Order sent successfully!",
    });
  } catch (error) {
    console.error("Error sending email:", error);
    res.status(500).json({
      success: false,
      message: "Error sending order. Please try again.",
    });
  }
});

app.use((err, req, res, next) => {
  console.error("Error:", err);
  res.status(500).json({
    success: false,
    message: "Internal server error",
  });
});

app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});
