
const { z } = require("zod");

const qrService = require(
  "../services/qr.service"
);

const idSchema = z.number()
  .int()
  .positive()
  .max(2147483647);

const generateSchema = z.object({
  sessionId: idSchema,
  classId: idSchema
});

const verifySchema = z.object({
  token: z.string()
    .min(1)
    .max(4096)
});

async function generateQR(req, res, next) {
  try {
    const data = generateSchema.parse(req.body);

    const result = await qrService.generateQR(data);

    return res.status(200).json({
      success: true,
      message: "QR code generated",
      data: result
    });

  } catch (error) {
    next(error);
  }
}

async function verifyQR(req, res, next) {
  try {
    const { token } = verifySchema.parse(req.body);

    const result = qrService.verifyQR(token);

    return res.json({
      success: true,
      message: "QR code is valid",
      data: result
    });

  } catch (error) {
    next(error);
  }
}

module.exports = {
  generateQR,
  verifyQR
};
