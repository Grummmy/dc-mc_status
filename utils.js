require('dotenv').config()

const { expandVars, validUrl } = require('./helpers.js')
const { config } = require('./config.js')

/**
 * Gathers placeholders from config, returning correct state placeholders
 * 
 * @param {Object} config 
 * @param {String} state 
 * @returns {Object}
 */
function getPlaceholders(config, state) {
  let placeholders = {
    ...config.custom,
    ...config.settings
  }

  if (state === "online" || state === "offline") {
    for (const k in config[state]) {
      placeholders[k] = config[state][k]
    }
  }

  return placeholders
}

/**
 * Builds fetch body for webhook
 * 
 * @param {Object} webhook webhook configuration
 * @param {Object} config
 * @param {String} state "online" or "offline"
 * @param {Object} extra extra placeholders like players_list
 * @returns {String}
 */
function buildWebhookBody(webhook, config, state, extra) {
  let body = {}
  const placeholders = {
    ...getPlaceholders(config, state),
    ...extra
  }

  if (webhook.username) { // add username, if exists
    body.username = webhook.username
  }
  if (webhook.avatar) { // add avavtar, if its a valid url
    if (validUrl(webhook.avatar)) {
      body.avatar_url = webhook.avatar
    } else {
      const expanded = expandVars(webhook.avatar, placeholders)
      if (validUrl(expanded)) {
        body.avatar_url = expanded
      }
    }
  }

  body.embeds = [{}]
  if (webhook.title) { // set title if present
    body.embeds[0].title = expandVars(webhook.title, placeholders)
  }
  if (webhook.description) { // set description if present
    body.embeds[0].description = expandVars(webhook.description, placeholders)
  }
  if (Object.hasOwn(webhook, "color")) { // set color if present and according to state
    if (webhook.color === -1 && config[state]?.color >= 0) {
      body.embeds[0].color = config[state].color
    } else {
      body.embeds[0].color = webhook.color
    }
  }
  if (webhook.timestamp) { // add timestamp, if wanted
    body.embeds[0].timestamp = (new Date()).toISOString()
  }

  // add fields and check if they have only acceptable values
  if (Object.hasOwn(webhook, "fields")) {
    body.embeds[0].fields = []
    for (const field of webhook.fields) {
      let obj = {}
      
      for (const k of ["name", "value", "inline"]) {
        if (field[k]) {
          if (k !== "inline") {
            obj[k] = expandVars(field[k], placeholders)
          } else {
            obj[k] = field[k]
          }
        }
      }

      body.embeds[0].fields.push(obj)
    }
  }

  if (webhook.thumbnail) { // add thumbnail and check if its a valid url
    if (validUrl(webhook.thumbnail.url)) {
      body.embeds[0].thumbnail = { url: webhook.thumbnail }
    } else {
      const expanded = expandVars(webhook.thumbnail, placeholders)
      if (validUrl(expanded)) {
        body.embeds[0].thumbnail = { url: expanded }
      }
    }
  }

  // webhook footer configuration
  if (webhook.footer_text || webhook.footer_icon) {
    // if footer text or icon exists, create add footer object
    body.embeds[0].footer = {}
  }
  if (webhook.footer_text) { // add text
    body.embeds[0].footer.text = expandVars(webhook.footer_text, placeholders)
  }
  if (webhook.footer_icon) { // add icon to footer
    if (validUrl(webhook.footer_icon)) {
      body.embeds[0].footer.icon_url = webhook.footer_icon
    } else {
      const expanded = expandVars(webhook.footer_icon, placeholders)
      if (validUrl(expanded)) {
        body.embeds[0].footer.icon_url = expanded
      }
    }
  }

  // console.log(JSON.stringify(body, null, 2))
  return JSON.stringify(body)
}

/**
 * Returns server status
 * 
 * @param {string} host 
 * @param {string} useragent useragent string, mostly for contacts
 */
async function getStatus(host, useragent) {
  const response = await fetch(`https://api.mcstatus.io/v2/status/java/${host}?query=false`, {
    headers: {
      'User-Agent': useragent,
      'Content-Type': 'application/json',
    },
  });

  return response.json()
}

/**
 * Sends discord webhook or its update and handles errors
 * 
 * @param {string} method
 * @param {string} path 
 * @param {string} body 
 * @returns {Response}
 */
async function sendDcWebhook(method, path, body) {
  const response = await fetch(process.env.DISCORD_WEBHOOK+path, {
    method: method,
    headers: {
      'User-Agent': config.settings.useragent,
      'Content-Type': 'application/json',
    },
    body: body
  })
  
  if (response.status !== 200) {
    console.log(`Discord API returned ${response.status} status code, something has happend:`)
    console.log(await response.text())
    return null
  }

  const data = await response.json()
  return data
}

/**
 * Constructs players_list placeholder by config-defined rules
 * 
 * @param {Array} list 
 * @returns {string}
 */
function genPlayersList(list) {
  return list.length > 0
    ? config.settings.pl_start
      + list.reduce((prev, val) => { prev.push(val.name_raw); return prev }, [])
        .join(config.settings.pl_sep)
      + config.settings.pl_end
    : config.settings.pl_none
}

module.exports = {
  buildWebhookBody,
  getStatus,
  sendDcWebhook,
  genPlayersList
}
