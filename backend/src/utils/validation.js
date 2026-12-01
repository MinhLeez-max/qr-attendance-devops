
const { z } = require("zod");

const idSchema = z.coerce.number()
  .int()
  .positive()
  .max(2147483647);

function parseId(value) {
  return idSchema.parse(value);
}

module.exports = {
  idSchema,
  parseId
};
