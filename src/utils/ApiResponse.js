/**
 * Standardised API response helpers.
 *
 * Success shape:  { success: true,  data: <payload> }
 * Error shape:    { success: false, message: <string>, errors?: [...] }
 */

/**
 * Send a successful JSON response.
 *
 * @param {import('express').Response} res
 * @param {number} statusCode  - HTTP 2xx status code
 * @param {*}      data        - Payload to return
 * @param {string} [message]   - Optional human-readable message
 */
const sendSuccess = (res, statusCode, data, message = "Success") => {
  return res.status(statusCode).json({
    success: true,
    message,
    data,
  });
};

/**
 * Send an error JSON response.
 *
 * @param {import('express').Response} res
 * @param {number}   statusCode
 * @param {string}   message
 * @param {Array}    [errors]  - Optional field-level errors
 */
const sendError = (res, statusCode, message, errors = []) => {
  const body = { success: false, message };
  if (errors.length > 0) body.errors = errors;
  return res.status(statusCode).json(body);
};

module.exports = { sendSuccess, sendError };
