const nodemailer = require("nodemailer");

function createPasswordMailer(env = process.env) {
  const { SMTP_HOST: host, SMTP_USER: user, SMTP_PASS: pass, SMTP_FROM: from } = env;
  const port = Number(env.SMTP_PORT || 587);
  if (
    !host ||
    !user ||
    !pass ||
    !from ||
    !Number.isInteger(port) ||
    port < 1 ||
    port > 65535
  ) {
    return null;
  }
  const transport = nodemailer.createTransport({
    host,
    port,
    secure: port === 465,
    requireTLS: true,
    auth: { user, pass },
    connectionTimeout: 10000,
    greetingTimeout: 10000,
    socketTimeout: 20000,
    disableFileAccess: true,
    disableUrlAccess: true,
  });

  return (email, password, locale) => {
    const ru = locale === "ru";
    return transport.sendMail({
      from,
      to: { address: email },
      subject: ru
        ? "ЛАПКИ SHOP — восстановление пароля"
        : "ЛАПКИ SHOP — відновлення пароля",
      text: [
        ru
          ? "Ваш новый пароль для входа в ЛАПКИ SHOP"
          : "Ваш новий пароль для входу в ЛАПКИ SHOP",
        password,
        ru
          ? "Войдите с этим паролем вместо старого. После первого входа он станет постоянным. Изменить его можно в личном кабинете в разделе «Изменить пароль»."
          : "Увійдіть із цим паролем замість старого. Після першого входу він стане постійним. Змінити його можна в особистому кабінеті в розділі «Змінити пароль».",
        ru
          ? "Никому не сообщайте пароль. Если вы не запрашивали восстановление, просто проигнорируйте письмо."
          : "Нікому не повідомляйте пароль. Якщо ви не запитували відновлення, просто проігноруйте лист.",
      ].join("\n\n"),
    });
  };
}

module.exports = { createPasswordMailer };
