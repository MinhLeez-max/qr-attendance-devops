
const { z } = require("zod");

const authService = require(
  "../services/auth.service"
);

const loginSchema = z.object({
  email: z.string()
    .trim()
    .email()
    .max(254),

  password: z.string()
    .min(1)
    .max(72)
    .refine(
      (value) => Buffer.byteLength(value, "utf8") <= 72
    )
});

async function login(req, res) {
  const data = loginSchema.parse(req.body);

  const result = await authService.login(
    data.email,
    data.password
  );

  return res.status(200).json({
    success: true,
    message: "Login successful",
    data: result
  });
}

async function getMe(req, res) {
  const user = await authService.getProfile(
    req.user.id
  );

  return res.status(200).json({
    success: true,
    data: user
  });
}

module.exports = {
  login,
  getMe
};
