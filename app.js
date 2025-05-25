const path = require('node:path');
if (!process.permission || process.permission.has('child'))
  console.error("[CRITICAL SECURITY ISSUE] Child process is not allowed.");
if (process.permission && process.permission.has && !process.permission.has('fs.read', path.normalize(__dirname + '/'))) {
  console.error(`Permission denied for read file ${path.normalize(__dirname + '/')}`);
  throw new Error(`Permission denied for read file ${path.normalize(__dirname + '/')}`);
}
require("./logger")
const express = require('express');
const app = express();
require('dotenv').config({file: String('.env')});
const mailer = require('./nodemailer.js');
app.use(express.json({
  limit: '25mb',
}));
app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE");
  next();
});

/** @jsdoc
 * @api {post} /send-message/ Send email message
 * @apiName Send email message
 * @apiGroup Email
 * @apiVersion 1.0.0
 * @apiDescription Send email message
 * @apiParam {String} template - Email template
 * @apiParam {String} engine - Engine for template
 * @apiParam {String} sender - Email sender
 * @apiParam {String} sendCopy - Email copy
 * @apiParam {String} replyTo - Email replyTo
 * @apiParam {String} to - Email recipient
 * @apiParam {String} subject - Email subject
 * @apiParam {String} text - Email text
 * @apiParam {String} lang - Email language
 * @apiParam {Object} transport - Email transport
 * @apiParam {Object} params - Params for render
 * @apiSuccess {Object} data - Send email result
 * @apiError {Object} error - Error object
 * @apiError {Number} code - Error code
 */
app.post('/send-message/', (req, res) => {
  if (!req.body) return res.status(400).json({error: "Params not found.", code: 400});
  const template = String(req.body.template || "");
  const engine = String(req.body.engine || "");
  const sender = String(req.body.sender || "");
  const momentModule = String(req.body.moment || "moment");
  const sendCopy = String(req.body.sendCopy || "");
  const replyTo = String(req.body.replyTo || "");
  const to = String(req.body.to || "");
  const subject = String(req.body.subject || "");
  const text = String(req.body.text || "");
  const lang = String(req.body.lang || "");
  const transport = req.body.transport || {};
  const params = req.body.params || {};
  return mailer.sendTemplate(
    {template, engine, momentModule, sender, sendCopy, replyTo, transport},
    {to, subject, text, lang, params}
  )
    .then(sendResult => {
      console.log("Send email:", sendResult);
      return res.status(200).json({data: sendResult});
    })
    .catch(err => {
      if (err && err.message)
        return res.status(500).json({error: err.message, code: 500});
      return res.status(500).json({error: "Server error. (emailSendMessage)", code: 500});
    });
});

app.use((req, res) => {
  res.status(404).json({error: "Method on 'email service' not found", code: 404});
});
const pkgVersion = require('./package.json').version;
const server = app.listen(process.env.MAILLER_PORT || 3014, '0.0.0.0', (error) => {
  if (error) {
    throw error
  }
  console.log(`Started email service on: ${server.address().address}:${server.address().port} / Application: v${pkgVersion} / Engine: ${process.release.name} ${process.version}`);
});
