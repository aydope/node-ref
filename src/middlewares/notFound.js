export default (req, res) => {
  const timestamp = new Date().toISOString();
  const message = `Route ${req.method} ${req.originalUrl} not found`;

  console.warn(`[404] ${timestamp} - ${message}`);

  const isAjax = req.xhr;

  const isNavigation =
    req.get("Sec-Fetch-Mode") === "navigate" &&
    req.get("Sec-Fetch-Dest") === "document";

  const response = {
    ok: false,
    error: "NotFound",
    message,
    path: req.originalUrl,
    method: req.method,
    timestamp,
  };

  if (isAjax || !isNavigation) {
    return res.status(404).json(response);
  }

  if (isNavigation) {
    return res.status(404).render("404", {
      message,
      timestamp,
    });
  }

  // Default: JSON response
  return res.status(404).json(response);
};
