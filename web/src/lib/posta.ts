import "server-only";

import nodemailer from "nodemailer";

export type EpostaEk = {
  filename: string;
  content: Buffer;
  contentType?: string;
};

export function smtpAyarlari() {
  const host = process.env.SMTP_HOST?.trim();
  const port = Number(process.env.SMTP_PORT ?? 465);
  const secure =
    port === 465
      ? true
      : port === 587
        ? false
        : process.env.SMTP_SECURE?.trim().toLowerCase() === "true";
  const user = process.env.SMTP_USER?.trim();
  const pass = process.env.SMTP_PASS?.trim();
  const fromName = process.env.MAIL_FROM_NAME?.trim();
  const from =
    process.env.SMTP_FROM?.trim() ||
    (fromName && user ? { name: fromName, address: user } : user);
  const to =
    process.env.MAIL_NOTIFY_TO?.trim() || process.env.SMTP_TO?.trim();

  return { host, port, secure, user, pass, from, to };
}

export function smtpHazirMi(): boolean {
  const { host, user, pass } = smtpAyarlari();
  return Boolean(host && user && pass);
}

export async function epostaGonder({
  alici,
  replyTo,
  konu,
  metinIcerik,
  ekler,
}: {
  alici: string;
  replyTo?: string;
  konu: string;
  metinIcerik: string;
  ekler?: EpostaEk[];
}): Promise<{ gonderildi: boolean; hata?: string }> {
  const { host, port, secure, user, pass, from } = smtpAyarlari();

  if (!host || !user || !pass || !from) {
    return {
      gonderildi: false,
      hata: "SMTP ortam değişkenleri tanımlı değil.",
    };
  }

  try {
    const transporter = nodemailer.createTransport({
      host,
      port,
      secure,
      auth: { user, pass },
    });

    await transporter.sendMail({
      from,
      to: alici,
      replyTo,
      subject: konu,
      text: metinIcerik,
      attachments: ekler?.length ? ekler : undefined,
    });

    return { gonderildi: true };
  } catch (err) {
    const mesaj = err instanceof Error ? err.message : "E-posta gönderilemedi.";
    return { gonderildi: false, hata: mesaj };
  }
}
