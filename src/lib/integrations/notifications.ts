import { NotificationChannel } from "@prisma/client";

import { env } from "@/lib/env";
import { prisma } from "@/lib/prisma";

type NotificationInput = {
  userId?: string;
  email?: string;
  subject: string;
  template: string;
  body: string;
};

export async function sendEmailNotification(input: NotificationInput) {
  let status = "queued";

  if (env.NOTIFY_PROVIDER === "resend" && env.RESEND_API_KEY && input.email) {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${env.RESEND_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: env.FROM_EMAIL,
        to: [input.email],
        subject: input.subject,
        html: `<p>${input.body}</p>`,
      }),
    });

    status = response.ok ? "sent" : "failed";
  }

  await prisma.notificationLog.create({
    data: {
      userId: input.userId,
      channel: NotificationChannel.EMAIL,
      provider: env.NOTIFY_PROVIDER,
      template: input.template,
      status,
      payload: {
        email: input.email,
        subject: input.subject,
        body: input.body,
      },
    },
  });

  return { status };
}
