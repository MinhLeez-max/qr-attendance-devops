
const { z } = require("zod");

const classService = require(
  "../services/class.service"
);

const {
  idSchema,
  parseId
} = require("../utils/validation");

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
    .default("")
});

const createClassSchema = z.object({
  classCode: z.string()
    .trim()
    .min(2)
    .max(30)
    .regex(/^[a-zA-Z0-9_-]+$/),

  className: z.string()
    .trim()
    .min(2)
    .max(150),

  lecturerId: idSchema
});

const updateClassSchema = createClassSchema
  .partial()
  .refine(
    (data) => Object.keys(data).length > 0,
    "At least one field is required"
  );

const addStudentSchema = z.object({
  studentId: idSchema
});

// ==================== GET CLASSES ====================

async function getClasses(req, res) {
  const query = querySchema.parse(req.query);

  const result = await classService.getClasses(
    req.user,
    query
  );

  return res.json({
    success: true,
    data: result
  });
}

// ==================== CLASS DETAIL ====================

async function getClassById(req, res) {
  const classId = parseId(req.params.id);

  const result = await classService.getClassById(
    classId,
    req.user
  );

  return res.json({
    success: true,
    data: result
  });
}

// ==================== CREATE CLASS ====================

async function createClass(req, res) {
  const data = createClassSchema.parse(req.body);

  const result =
    await classService.createClass(data);

  return res.status(201).json({
    success: true,
    message: "Class created successfully",
    data: result
  });
}

// ==================== UPDATE CLASS ====================

async function updateClass(req, res) {
  const classId = parseId(req.params.id);

  const data = updateClassSchema.parse(req.body);

  const result = await classService.updateClass(
    classId,
    data
  );

  return res.json({
    success: true,
    message: "Class updated successfully",
    data: result
  });
}

// ==================== GET STUDENTS ====================

async function getClassStudents(req, res) {
  const classId = parseId(req.params.id);

  const result =
    await classService.getClassStudents(
      classId,
      req.user
    );

  return res.json({
    success: true,
    data: result
  });
}

// ==================== ADD STUDENT ====================

async function addStudent(req, res) {
  const classId = parseId(req.params.id);

  const { studentId } =
    addStudentSchema.parse(req.body);

  const result = await classService.addStudent(
    classId,
    studentId,
    req.user
  );

  return res.status(201).json({
    success: true,
    message: "Student added successfully",
    data: result
  });
}

// ==================== REMOVE STUDENT ====================

async function removeStudent(req, res) {
  const classId = parseId(req.params.id);

  const studentId = parseId(
    req.params.studentId
  );

  await classService.removeStudent(
    classId,
    studentId,
    req.user
  );

  return res.json({
    success: true,
    message: "Student removed successfully"
  });
}

module.exports = {
  getClasses,
  getClassById,
  createClass,
  updateClass,
  getClassStudents,
  addStudent,
  removeStudent
};
