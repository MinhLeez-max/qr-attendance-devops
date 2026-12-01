
const { z } = require("zod");

const attendanceService = require(
  "../services/attendance.service"
);

const {
  idSchema,
  parseId
} = require("../utils/validation");

const createSessionSchema = z.object({
  classId: idSchema,

  title: z.string()
    .trim()
    .min(2)
    .max(150)
});

const paginationSchema = z.object({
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

  classId: idSchema.optional()
});

const sessionQuerySchema =
  paginationSchema.extend({
    status: z.enum([
      "OPEN",
      "CLOSED"
    ]).optional()
  });

// ==================== CREATE SESSION ====================

async function createSession(req, res) {
  const data = createSessionSchema.parse(
    req.body
  );

  const result =
    await attendanceService.createSession(
      data,
      req.user
    );

  return res.status(201).json({
    success: true,
    message: "Attendance session created",
    data: result
  });
}

// ==================== GET SESSIONS ====================

async function getSessions(req, res) {
  const query = sessionQuerySchema.parse(
    req.query
  );

  const result =
    await attendanceService.getSessions(
      req.user,
      query
    );

  return res.json({
    success: true,
    data: result
  });
}

// ==================== SESSION DETAIL ====================

async function getSessionById(req, res) {
  const sessionId = parseId(req.params.id);

  const result =
    await attendanceService.getSessionById(
      sessionId,
      req.user
    );

  return res.json({
    success: true,
    data: result
  });
}

// ==================== CLOSE SESSION ====================

async function closeSession(req, res) {
  const sessionId = parseId(req.params.id);

  const result =
    await attendanceService.closeSession(
      sessionId,
      req.user
    );

  return res.json({
    success: true,
    message: "Attendance session closed",
    data: result
  });
}

// ==================== GET RECORDS ====================

async function getSessionRecords(req, res) {
  const sessionId = parseId(req.params.id);

  const result =
    await attendanceService.getSessionRecords(
      sessionId,
      req.user
    );

  return res.json({
    success: true,
    data: result
  });
}

// ==================== STUDENT HISTORY ====================

async function getHistory(req, res) {
  const query = paginationSchema.parse(
    req.query
  );

  const result =
    await attendanceService.getHistory(
      req.user,
      query
    );

  return res.json({
    success: true,
    data: result
  });
}

const checkInSchema = z.object({
  token: z.string()
    .min(1)
    .max(4096)
});

async function generateSessionQR(req, res) {
  const sessionId = parseId(req.params.id);

  const result =
    await attendanceService.generateSessionQR(
      sessionId,
      req.user
    );

  return res.status(200).json({
    success: true,
    message: "QR code generated",
    data: result
  });
}

async function checkIn(req, res) {
  const { token } = checkInSchema.parse(
    req.body
  );

  const result =
    await attendanceService.checkIn(
      token,
      req.user
    );

  return res.status(201).json({
    success: true,
    message: "Attendance recorded successfully",
    data: result
  });
}

module.exports = {
  createSession,
  getSessions,
  getSessionById,
  closeSession,
  getSessionRecords,
  getHistory,
  generateSessionQR,
  checkIn
};
