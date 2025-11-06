import { transporter, sender } from "../lib/nodemailer.js";
import {
  createCommentNotificationEmailTemplate,
  createConnectionAcceptedEmailTemplate,
  createWelcomeEmailTemplate,
} from "./emailTemplates.js";

// --- Welcome Email ---
export const sendWelcomeEmail = async (email, name, profileUrl) => {
  try {
    const info = await transporter.sendMail({
      from: sender,
      to: email,
      subject: "Welcome to UnLinked 🎉",
      html: createWelcomeEmailTemplate(name, profileUrl),
    });

    console.log("✅ Welcome Email sent successfully:", info.messageId);
  } catch (error) {
    console.error("❌ Error sending Welcome Email:", error);
    throw error;
  }
};

// --- Comment Notification Email ---
export const sendCommentNotificationEmail = async (
  recipientEmail,
  recipientName,
  commenterName,
  postUrl,
  commentContent
) => {
  try {
    const info = await transporter.sendMail({
      from: sender,
      to: recipientEmail,
      subject: "💬 New Comment on Your Post",
      html: createCommentNotificationEmailTemplate(
        recipientName,
        commenterName,
        postUrl,
        commentContent
      ),
    });

    console.log("✅ Comment Notification Email sent:", info.messageId);
  } catch (error) {
    console.error("❌ Error sending Comment Notification Email:", error);
    throw error;
  }
};

// --- Connection Accepted Email ---
export const sendConnectionAcceptedEmail = async (
  senderEmail,
  senderName,
  recipientName,
  profileUrl
) => {
  try {
    const info = await transporter.sendMail({
      from: sender,
      to: senderEmail,
      subject: `${recipientName} accepted your connection request 🎯`,
      html: createConnectionAcceptedEmailTemplate(
        senderName,
        recipientName,
        profileUrl
      ),
    });

    console.log("✅ Connection Accepted Email sent:", info.messageId);
  } catch (error) {
    console.error("❌ Error sending Connection Accepted Email:", error);
    throw error;
  }
};
