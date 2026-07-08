const toml = require('@decimalturn/toml-patch')
const fs = require('node:fs');

let rawConfig
let config
try {
  rawConfig = fs.readFileSync("config.toml", "utf8")
  try {
    config = toml.parse(rawConfig)
  } catch (err) {
    console.log(`Error while parsing config.toml: ${err}`)
    process.exit(1)
  }
} catch (err) {
  console.log(`Error while reading config.toml: ${err}`)
  process.exit(1)
}

/**
 * Updates config with new object
 * 
 * @param {Object} cfg 
 */
function updateConfig(cfg) {
  const data = toml.patch(rawConfig, cfg)

  try {
    fs.writeFileSync("config.toml", data, "utf8")
    rawConfig = data
  } catch (err) {
    console.log(`Error occured while updating config: ${err}\nNew config will be printed below, please update it manually:\n${data}`)
  }
}


module.exports = {
  config,
  updateConfig
}