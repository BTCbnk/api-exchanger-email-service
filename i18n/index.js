const i18n = require("./core");

module.exports = (locale, defaultLang) => {
  if (!locale) locale = 'en';
  if (locale === 'ua') locale = 'uk';
  return {
    LANG: locale,
    _t(key, params) {
      const txt = i18n.__({phrase: key, locale: locale}, params) || i18n.__({phrase: key, locale: defaultLang}, params) || key;
      if (!txt || txt === key) {
        console.error("[CRITICAL ERROR] Translation not found,", locale, '-', key);
      }
      return txt;
    }
  }
}
