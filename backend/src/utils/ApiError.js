// Custom error carrying an HTTP status code, so controllers can simply `throw`.
export default class ApiError extends Error {
  constructor(statusCode, message) {
    super(message);
    this.statusCode = statusCode;
  }
}
