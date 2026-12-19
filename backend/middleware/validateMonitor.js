const ALLOWED_METHODS = ['GET', 'HEAD'];
const ALLOWED_INTERVALS = [30, 60, 300];

const isValidHttpUrl = (value) => {
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
};

const validateMonitor = (req, res, next) => {
  const isUpdate = req.method === 'PATCH';
  const { name, url, method, intervalSeconds, expectedStatus, timeoutMs, isActive } = req.body || {};
  const errors = [];

  if (!isUpdate || name !== undefined) {
    if (typeof name !== 'string' || name.trim().length === 0) {
      errors.push('name must be a non-empty string.');
    } else if (name.trim().length > 100) {
      errors.push('name cannot exceed 100 characters.');
    }
  }

  if (!isUpdate || url !== undefined) {
    if (typeof url !== 'string' || !isValidHttpUrl(url.trim())) {
      errors.push('url must be a valid http:// or https:// URL.');
    }
  }

  if (method !== undefined && !ALLOWED_METHODS.includes(method)) {
    errors.push(`method must be one of: ${ALLOWED_METHODS.join(', ')}.`);
  }

  if (intervalSeconds !== undefined) {
    const parsedInterval = Number(intervalSeconds);
    if (!ALLOWED_INTERVALS.includes(parsedInterval)) {
      errors.push(`intervalSeconds must be one of: ${ALLOWED_INTERVALS.join(', ')}.`);
    }
  }

  if (expectedStatus !== undefined) {
    const parsedStatus = Number(expectedStatus);
    if (!Number.isInteger(parsedStatus) || parsedStatus < 100 || parsedStatus > 599) {
      errors.push('expectedStatus must be an integer between 100 and 599.');
    }
  }

  if (timeoutMs !== undefined) {
    const parsedTimeout = Number(timeoutMs);
    if (!Number.isInteger(parsedTimeout) || parsedTimeout < 500 || parsedTimeout > 30000) {
      errors.push('timeoutMs must be an integer between 500 and 30000.');
    }
  }

  if (isActive !== undefined && typeof isActive !== 'boolean') {
    errors.push('isActive must be a boolean.');
  }

  if (errors.length > 0) {
    return res.status(400).json({
      error: 'Validation failed',
      details: errors,
    });
  }

  next();
};

module.exports = validateMonitor;
