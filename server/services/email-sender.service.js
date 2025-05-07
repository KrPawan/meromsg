import { error } from "console";
import nodemailer from "nodemailer";
const fs = require('fs');
export default class EmailSenderService {

    constructor(user) {
        this.user = user;
    }

    async sendEmailAsync(to, subject, templateName, replacableTokens = {}) {
        if (!templateName) return new error('Template name can not be null');

        replacableTokens.CurrentYear = (new Date()).getFullYear();
        if (this.user) {
            replacableTokens.OrgShortName = this.user.orgShortName;
        }

        let message = fs.readFileSync(templateName, 'utf8');
        if (Object.keys(replacableTokens).length) {
            Object.keys(replacableTokens).forEach(key => {
                message = message.replace(`{{${key}}}`, replacableTokens[key]);
            })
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