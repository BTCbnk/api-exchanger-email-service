const fs = require('node:fs');
const path = require('node:path');

function parseLocalizations() {
  if (!fs.existsSync(path.normalize(__dirname + '/../config/generated-localizations.json'))) {
    return;
  }
  try {
    const localizationsFile = fs.readFileSync(path.normalize(__dirname + '/../config/generated-localizations.json'), 'utf8');
    if (localizationsFile)
      return JSON.parse(localizationsFile);
  } catch (e) {
    console.error("Error load file generated-localizations.json", e.message);
  }
}

let translates = parseLocalizations() || {};
setInterval(() => {
  const newJson = parseLocalizations()
  if (newJson)
    translates = newJson;
}, 60000); // reload file every 1 minute

module.exports = {
  __({phrase, locale}, params) {
    if (!locale) locale = 'en';
    if (!translates[locale]) {
      return;
    }
    let result = translates[locale][phrase];

    for (let key in params) {
      result = result.replace(`{{` + key + `}}`, params[key]);
    }
    return result;
  }
}
