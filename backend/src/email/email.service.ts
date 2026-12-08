import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as nodemailer from 'nodemailer';

@Injectable()
export class EmailService {
  private transporter: nodemailer.Transporter;

  constructor(private configService: ConfigService) {
    //crete connection with Brevo
    this.transporter = nodemailer.createTransport({
      host: this.configService.get<string>('SMTP_HOST'),
      port: Number(this.configService.get<string>('SMTP_PORT')),
      secure: false,//we used port 587 that user STARTTLS
      auth: {
        user: this.configService.get<string>('SMTP_USER'),
        pass: this.configService.get<string>('SMTP_PASSWORD'),
      },
    });
  }

  async sendPasswordResetEmail(email: string, resetLink: string) {
    await this.transporter.sendMail({
      from: this.configService.get<string>('EMAIL_FROM'),
      to: email,
      subject: 'Reset Your Subol Password',
      html: `
        <h2>Password Reset</h2>
        <p>You requested to reset your Subol password.</p>
        <p>Click the link below to choose a new password:</p>
        <a href="${resetLink}">Reset My Password</a>
        <p>This link expires in 15 minutes.</p>
      `,
    });
  }
}