
const { sleep, expandVars, validUrl } = require('./helpers.js')
const { buildWebhookBody, getStatus, sendDcWebhook, genPlayersList } = require('./utils.js')
const { config, updateConfig } = require('./config.js')

if (!config.settings.ip) {
  console.log("Sorry, can't display server status without server ip. Set it in config.")
  process.exit(1)
}
if (!config.settings.useragent) {
  console.log("All good, but useragent is needed. Please, set it in config.")
  process.exit()
}

async function main() {
  // if its first program start, send the webhook and record its id
  if (config.first_run || !config.message_id) {
    const response = await sendDcWebhook("POST", "?wait=true", JSON.stringify({
      embeds: [{
        title: "loading...",
        description: "First webhook, wait a little bit and it'll load\n\n<funny gif>\n\n ",
        color: 0x0f5555
      }]
    }))

    if (response !== null) {     
      config.first_run = false
      config.message_id = response.id
      updateConfig(config)
    }
  }

  while (true) {
    const status = await getStatus(config.settings.ip, config.settings.useragent)

    if (!status.online) {
      await sendDcWebhook("PATCH", `/messages/${config.message_id}`,
        buildWebhookBody(config.webhook, config, "offline", {
          "host": status.host,
          "port": status.port,
        })
      );
    } else {
      await sendDcWebhook("PATCH", `/messages/${config.message_id}`, 
        buildWebhookBody(config.webhook, config, "online", {
          "host": status.host,
          "port": status.port,
          "version": status.version.name_clean,
          "players_max": status.players.max,
          "players_online": status.players.online,
          "players_list": genPlayersList(status.players.list),
        })
      );
    }

    await sleep((config.settings.interval ?? 60) * 1000)
  }
}



(async () => {
  await main()
})()