# DC-MC Status
Webhook manager to show your Minecraft server status as Discord webhook.


## Features
- [x] Discord webhook in any channel
- [x] Customizable text and webhook look
- [x] Add/remove webhook fields
- [x] Placeholders in any webhook text
    - [x] Server info
    - [x] Dynamic server state placeholders
    - [x] Custom static placeholders
- [x] Minecraft server info from mcstatus.io
- [ ] Webhook thumbnail as server's favicon, via 0x0.st

## Usage?
1. Clone the repository and cd in it.
```shell
git clone https://github.com/Grummmy/dc-mc_status && cd dc-mc_status
```
2. Install all npm dependencies.
```
npm install
```
3. Create a discord webhook and paste it into `.env` file, under `DISCORD_WEBHOOK` name. Example:
```env
DISCORD_WEBHOOK=https://discord.com/api/webhooks/9835019399310365294/J_ekdjNed39qNdiei3Nd0AocDPqs0S_Pw4Vd-spw2cnAdkEId42Wd9acEcLk33dTi-lO
```
4. Fill out the config, you need `settings.ip` and some content in `webhook` section. In all text fields inside `webhook` section you can use [placeholders](https://github.com/Grummmy/dc-mc_status#placeholders).
5. That's all, just run it.
```shell
node main.js
```

## How it works?
Program queries your Minecraft server through mcstatus.io API every minute (by default). Query result will determine placeholders info, using which you can have pseudo-static message with dynamic information.

Query result determines state, according to which different state variables are choosen from config. There are 2 states: Online and Offline. According to the answer you can setup different webhook colors, icons, text. But main message, the skelet, will be the same.

There are also other, state-independent variables like values from settings (ip, interval etc). Online state provides additional variables, like `%players_total%` or `players_online`. More on all placeholders [here](https://github.com/Grummmy/dc-mc_status#placeholders).

## Config
Config is in [TOML](https://toml.io/) format, it should be in the working directory when starting the program. Most values are obvious, which aren't, have comments. Please fill out useragent, it should include your contacts. It is needed for mcstatus.io and 0x0.st APIs. If they have any problems, or they don't like usage of this program they might want to contact you, so you stop it or your ip gets banned.

You can set dynamic embed color according to server state. To do this, set `webhook.color` to `-1`, and create `online.color` and `offline.color`. State color variables should be numbers. You can use hex there, in form of `0xFFFFFF` number.

Example config:
```toml

# dont touch if its not first start
first_run = true
message_id = ""


# each settings is available as placeholder
[settings]
ip = "localhost"
port = 25565
interval = 60 # query interval in seconds
# players_list placeholder configuration
# its constructed in same, simple pattern:
# <start> + <player> + <sep> + ... + <player> + <end>
# "..." is other players followed by <sep>
pl_start = " - `"
pl_sep = "`\n - `"
pl_end = "`"
pl_none = "- *None*" # string to use if there are no players
# PLEASE fill useragent with your server name and contact info
# it is used for querying service, if they dont like your usage
# or have any problems, they might want to contact you
# recommended format: DC-MCstatus (<contacts>)
useragent = ""


[webhook]
# webhook account setup, leave empty to use default ones
username = "Minecraft Status"
avatar = "" # accepts only valid url OR placeholder OR empty for no avatar
# webhook contents
title = "%server_name%"
description = "Current Players:\n%players_list%"
color = -1 # set to color number or -1 to use state color
timestamp = true # whether to show query timestamp or not


# webhook fields, add any of your choice or remove completely
# values else than name, value and inline will be ignored
[[webhook.fields]]
name = "Status"
value = "%status%"
inline = true

[[webhook.fields]]
name = "Players"
value = "%players_online%/%players_max%"
inline = true


# webhook thumbnail, find out more on available field:
#   https://docs.discord.com/developers/resources/message#embed-object-embed-image-structure
[webhook.thumbnail]
url = "" # accepts only valid url OR placeholder OR empty for no thumbnail


[webhook.footer]
text = "very cool!"
icon = "" # accepts only valid url OR placeholder OR empty for no icon


# state placeholders
# if argument is expected to be a url (for example avatar)
#   you use a placeholder OR a valid url - not a combination.
[online]
status = "Online <3"
color = 0x00ff00

[offline]
status = "Offline :("
color = 0xff0000
version = "x.x"
players_max = "idk"
players_online = "+- 0"
players_list = "*  offline*"


# your, custom, static placeholders
[custom]
server_name = "You Server Name"
```

## Placeholders
Placeholders are used with percent signs (`%`), example: `%placeholder%`. Placeholders are available for use in each text/string field in __webhook__ configuration section. Placeholder values can contain any characters.

#### All available placeholders

| Name | Config value | Description |
|------|--------------|-------------|
| `%ip%` | `settings.ip` | Server IP the program is monitoring |
| `%port%` | `settings.port` | Server port |
| `%interval%` | `settings.interval` | Query interval in seconds |
| `%status%` | `[online\|offline].status` | State-dependent server status string |
| `*any*` | `[online\|offline].*` | Any other state-dependent placeholder you can define |
| `*any*` | `custom.*` | Any other static placeholder you can define |
| `%host%` | *none*, resolved by ip | Domain or another ip tied to the provided IP, if any |
| `%vestion%` | *none*, special to online state | Server version |
| `%players_max%` | *none*, special to online state | Max number of players reported by the server                               |
| `%players_online%`| *none*, special to online state | Number of currently online players reported by the server                   |
| `%players_list%` | *none*, special to online state | List of online players' usernames (format configurable in config, `via settings.pl_*`) |
<!-- | `%favicon%`       | *none*, special to online state | URL to server favicon, if set                                               | -->

`%version%`, `%players_max%` and `players_online` placeholders are provided ONLY if state is online. If server is offline, webhook will contain literally `%version%` and etc. To avoid this, placeholders with same names are added to `offline` config section.
