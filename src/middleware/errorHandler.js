export function notFoundHandler(req, res) {
  res.status(404).json({
    code: "ROUTE_NOT_FOUND",
    message: `Cannot ${req.method} ${req.originalUrl}`,
  });
}

export function globalErrorHandler(err, _req, res, _next) {
  if (err.message === "CORS_ORIGIN_NOT_ALLOWED") {
    return res.status(403).json({
      code: "CORS_FORBIDDEN",
      message: "Origin not permitted by CORS policy",
    });
  }

  console.error(
    JSON.stringify({
      level: "ERROR",
      event: "unhandled_server_error",
      message: err.message || "Internal server error",
    })
  );

  return res.status(502).json({
    code: "INTERNAL_PIPELINE_ERROR",
    message: "Unable to process audit event extraction",
  });
}
