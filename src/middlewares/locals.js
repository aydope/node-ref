export const initializeLocals = (req, res, next) => {
  res.locals.user = null;
  res.locals.hasAuthenticated = false;

  next();
};
