const nodemailer = require('nodemailer');
const ejs = require('ejs');
const handlebars = require('handlebars');
const moment = require('moment');
const mjml = require('mjml');
const momentTimezone = require('moment-timezone');
const I18N = require('./i18n');


handlebars.registerHelper('ifEquals', function (arg1, arg2, options) {
  return (arg1 === arg2) ? options.fn(this) : options.inverse(this);
});
handlebars.registerHelper("concat", function (...args) {
  args.pop(); // Remove the last argument which is the options object
  return args.join('');
});
handlebars.registerHelper("$t", function (key, option) {
  const t = I18N(this.LANG)
  return t._t(key, option.hash);
});
handlebars.registerHelper("$moment", function (date, option) {
  let dateValue = momentTimezone(date);
  if (option.hash.tz)
    dateValue = dateValue.tz(option.hash.tz);
  if (option.hash.utc)
    dateValue = dateValue.utc();
  if (option.hash.add)
    dateValue = dateValue.add(...option.hash.add.split(" "));
  if (option.hash.format)
    dateValue = dateValue.format(option.hash.format);
  return dateValue;
});

const renderTemplate = async ({template, engine, momentModule, params, lang}) => {
  if (!template) return "";
  engine = String(engine || "ejs");
  if (!params) params = {};

  if (engine === "handlebars") {
    params.LANG = lang || "en";
    return handlebars.compile(template)(params);
  }

  if (engine === "ejs") {
    const t = I18N(lang || "en")
    params.settings = undefined;
    return ejs
      .render(template, {
        ...params,
        moment: (momentModule === "moment-timezone") ? momentTimezone : moment,
        t: t._t
      }, {
        async: true
      })
      .catch(error_render => {
        console.error('{SMTP} -> Error render EJS for mail (renderTemplate):', error_render);
        return Promise.reject({message: error_render.message || "Error render EJS for mail"})
      });
  }
}

const sendTemplate = async ({template, engine, momentModule, sender, sendCopy, replyTo, transport},
                            {to, subject, text, lang, params}) => {
  if (!transport || !transport.auth) {
    return Promise.reject({message: "SMTP setup incorrect please check object mailer:auth."})
  }
  sender = String(sender || "");
  engine = String(engine || "");
  sendCopy = String(sendCopy || "");
  replyTo = String(replyTo || "");

  // Render .ejs or handlebars template
  let html = template ? await renderTemplate({
    engine,
    template,
    momentModule,
    params,
    lang
  }) : "";

  // Build MJML template (if MJML tags are present)
  if (html.includes("<mjml>") && html.includes("</mjml>")) {
    html = mjml(html, {keepComments: false}).html;
  }

  if (!transport.proxy) transport.proxy = undefined;
  const mailOptions = {
    from: sender || transport.auth.user,
    to: String(to),
    ...(sendCopy ? ({bcc: sendCopy}) : ({})),
    ...(replyTo ? ({replyTo: replyTo}) : ({})),
    subject: String(subject),
    text: String(text),
    html: String(html || text)
  };
  // Send Email with nodemailer
  const transporter = nodemailer.createTransport(transport);
  if (transport.proxy && transport.proxy.startsWith("socks"))
    transporter.set("proxy_socks_module", require("socks"));
  console.log(`{SMTP} -> Sending... Mail to: ${to} subject: ${subject}`)
  return transporter
    .sendMail(mailOptions)
    .then(info => {
      console.log(`{SMTP} -> Message sent to ${to} subject: ${subject} MessageId: ${info.messageId}`);
      return info;
    })
    .catch(error => {
      console.error(`{SMTP} -> Error sendTemplate mail to: ${to} subject: ${subject}`, error);
      return Promise.reject({message: "Server error send mail"});
    });
};
module.exports.sendTemplate = sendTemplate;
