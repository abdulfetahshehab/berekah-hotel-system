export const validate = (schema) => (req, res, next) => {
  try {
    // 1. Pass the request body through the Zod schema
    schema.parse(req.body);

    // 2. If it passes, move to the next function (the controller)
    next();
  } catch (error) {
    // 3. If it fails, extract the Zod errors and send them to the frontend
    if (error.issues) {
      const errorMessages = error.issues.map((err) => ({
        field: err.path.join("."),
        message: err.message,
      }));

      return res.status(400).json({
        success: false,
        message: "Validation Failed",
        errors: errorMessages,
      });
    }

    // If it's a different kind of error, pass it to the global error handler
    next(error);
  }
};
