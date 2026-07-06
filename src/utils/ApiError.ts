export class ApiError extends Error {
  statusCode: number;
  errorDetails: any;

  constructor(statusCode: number, message: string, errorDetails: any = null) {
    super(message);
    this.statusCode = statusCode;
    this.errorDetails = errorDetails;
  }
}