import { Request, Response, NextFunction } from 'express';

export interface AppError extends Error {
  statusCode?: number;
  isOperational?: boolean;
}

export const errorHandler = (
  err: AppError,
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const statusCode = err.statusCode || 500;
  const message = err.message || 'Internal Server Error';

  console.error(`Error ${statusCode}: ${message}`);
  console.error(err.stack);

  res.status(statusCode).json({
    success: false,
    error: message,
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
  });
};


const errorMiddleware = (
  err: any,
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    let error = { ...err };
    error.message = err.message;

    // MongoDB CastError (invalid ObjectId)
    if (err.name === "CastError") {
      const message = 'Resource not found';
      error = new Error(message) as AppError;
      error.statusCode = 404;
    }

    // MongoDB duplicate key error
    if (err.code === 11000) {
      const message = 'Duplicate field values entered';
      error = new Error(message) as AppError;
      error.statusCode = 400;
    }

    // MongoDB validation error
    if (err.name === "ValidationError") {
      const message = Object.values(err.errors).map((val: any) => val.message).join(', ');
      error = new Error(message) as AppError;
      error.statusCode = 400; // Should be 400 for validation errors, not 404
    }

    res.status(error.statusCode || 500).json({
      success: false,
      error: error.message || "Server Error"
    });
  } catch (catchError) {
    // Fallback error response
    res.status(500).json({
      success: false,
      error: "Internal Server Error"
    });
  }
};

export { errorMiddleware };

export const notFound = (req: Request, res: Response, next: NextFunction) => {
  const error = new Error(`Not found - ${req.originalUrl}`) as AppError;
  error.statusCode = 404;
  next(error);
};