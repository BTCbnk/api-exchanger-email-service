const nodemailer = require('nodemailer');
const ejs = require('ejs');
const handlebars = require('handlebars');
const moment = require('moment');
const momentTimezone = require('moment-timezone');
const I18N = require('./i18n');

const renderTemplate = async ({template, engine, momentModule, params, lang}) => {
  if (!template) return "";
  const t = I18N(lang || "en")
  engine = String(engine || "ejs");
  if (!params) params = {};


  if (engine === "ejs") {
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
  const transporter = nodemailer.createTransport(transport);

  const html = await renderTemplate({
    engine,
    template,
    momentModule,
    params,
    lang
  });

  const mailOptions = {
    from: sender || transport.auth.user,
    to: String(to),
    ...(sendCopy ? ({bcc: sendCopy}) : ({})),
    ...(replyTo ? ({replyTo: replyTo}) : ({})),
    subject: String(subject),
    text: String(text),
    html: String(html || text)
  };
  return transporter
    .sendMail(mailOptions)
    .catch(error => {
      console.error('{SMTP} -> Error sendTemplate mail sendMail:', error);
      return Promise.reject({message: "Server error send mail"});
    });
};
module.exports.sendTemplate = sendTemplate;
