// An error that carries an HTTP status code, e.g. new HttpError(404, 'Patient not found')
class HttpError extends Error {
  constructor(status, message, errors) {
    super(message);
    this.status = status;
    this.errors = errors; // optional list of validation messages
  }
}

module.exports = HttpError;
