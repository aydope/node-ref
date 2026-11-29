const loggedErrors = new Set();

const getErrorKey = (error) => {
  return [error.name, error.code, error.message].join(":");
};

const mongoErrorHandler = (error) => {
  if (!error) return;

  const key = getErrorKey(error);

  if (loggedErrors.has(key)) return;

  loggedErrors.add(key);

  // Mongoose Schema / Validation errors
  if (error.name === "ValidationError" || error.name === "CastError") {
    console.error("[MongoDB Schema Error]", error.message);
    return;
  }

  // Invalid MongoDB URI
  if (error.name === "MongoParseError" || error.name === "MongoAPIError") {
    console.error("[MongoDB URI Error]", error.message);
    return;
  }

  // Authentication errors
  if (error.code === 18 || error.codeName === "AuthenticationFailed") {
    console.error("[MongoDB Authentication Error]", error.message);
    return;
  }

  // Connection errors
  console.error("[MongoDB Error]", error.message);
};

export { mongoErrorHandler };
