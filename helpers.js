const URL = require("url").URL

/**
 * Sleep given amount of milliseconds
 * 
 * @param {number} ms 
 * @returns 
 */
function sleep(ms) {
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
}

/**
 * Expand all given variables (placeholders)
 * 
 * @param {String} text 
 * @param {Object} vars 
 * @returns
 */
function expandVars(text, vars) {
  if (!text) return text

  for (const v in vars) {
    text = text.replaceAll(`%${v}%`, vars[v])
  }

  return text
}

/**
 * Check if passed string is a valid url
 * 
 * @param {String} text
 * @returns {boolean}
 */
function validUrl(text) {
  try {
    new URL(text);
    return true;
  } catch (err) {
    return false;
  }
}


module.exports = {
  sleep,
  expandVars,
  validUrl
}
