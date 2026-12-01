
const { z } = require("zod");

const userService = require(
  "../services/user.service"
);

const querySchema = z.object({
  page: z.coerce.number()
    .int()
    .min(1)
    .max(100000)
    .default(1),

  limit: z.coerce.number()
    .int()
    .min(1)
    .max(100)
    .default(10),

  search: z.string()
    .trim()
    .max(100)
    .default(""),

  role: z.enum([
    "ADMIN",
    "LECTURER",
    "STUDENT"
  ]).optional()
});

async function getUsers(req, res) {
  const query = querySchema.parse(req.query);

  const result = await userService.getUsers(query);

  return res.status(200).json({
    success: true,
    data: result
  });
}

async function getStudents(req, res) {
  const query = querySchema.parse(req.query);

  const result = await userService.getUsers({
    ...query,
    role: "STUDENT"
  });

  return res.status(200).json({
    success: true,
    data: result
  });
}

async function getLecturers(req, res) {
  const query = querySchema.parse(req.query);

  const result = await userService.getUsers({
    ...query,
    role: "LECTURER"
  });

  return res.status(200).json({
    success: true,
    data: result
  });
}

module.exports = {
  getUsers,
  getStudents,
  getLecturers
};
