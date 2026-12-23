// Usage: router.post('/', validate(schema), handler)
// Replaces req.body with the parsed (cleaned) data. ZodErrors go to errorHandler.
export const validate = (schema) => (req, _res, next) => {
  req.body = schema.parse(req.body);
  next();
};
