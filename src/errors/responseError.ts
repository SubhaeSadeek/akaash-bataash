type TError = {
  field: string;
  message: string;
};
class ResponseError extends Error {
  statusCode: number;
  errors?: TError[];
  constructor(statusCode: number, message: string, errors?: TError[]) {
    super(message);
    this.statusCode = statusCode;
    if (errors !== undefined) {
      this.errors = errors;
    }
    Error.captureStackTrace(this, this.constructor);
  }
}

export default ResponseError;
