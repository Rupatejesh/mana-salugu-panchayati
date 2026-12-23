/**
 * Express 5-safe Zod validation middleware.
 * Stores parsed output on `req.validated` so read-only `req.query` is never mutated.
 */
export function validate(schemas = {}) {
  return (req, _res, next) => {
    try {
      req.validated = {};
      if (schemas.params) req.validated.params = schemas.params.parse(req.params);
      if (schemas.query) req.validated.query = schemas.query.parse(req.query);
      if (schemas.body) req.validated.body = schemas.body.parse(req.body);
      return next();
    } catch (err) {
      return next(err);
    }
  };
}
