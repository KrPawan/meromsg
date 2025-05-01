import nodemailer from "nodemailer";
const fs = require('fs');
export default class EmailSenderService {
    async sendEmailAsync(to, subject, message, templateName, replacableTokens = {}) {
        if (!message) {
            message = fs.readFileSync(`server/services/templates/${templateName}.html`, 'utf8');
            if (Object.keys(replacableTokens).length) {
                Object.keys(replacableTokens).forEach(key => {
                    message = message.replace(`{{${key}}}`, replacableTokens[key]);
                })
            }
        }

        const transporter = nodemailer.createTransport({
            service: 'gmail',
            auth: {
                user: process.env.EMAIL_USERNAME,
                pass: process.env.EMAIL_PASSWORD, // NOT your Gmail password. Use an App Password.
            },
        });

        const mailOptions = {
            from: 'Nidhi Labs',
            sender: process.env.FROM_EMAIL,
            to: to,
            subject: subject,
            html: message,
        };

        try {
            await transporter.sendMail(mailOptions);
        } catch (error) {
            console.error(error);
        }
    }
}

export class Templates {
    static INVITATION = 'server/services/templates/invitation.html';
    static FORGOTPASSWORD = 'server/services/templates/forgot-password.html';
}