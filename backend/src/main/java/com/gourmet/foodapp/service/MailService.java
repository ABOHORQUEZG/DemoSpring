package com.gourmet.foodapp.service;

import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.time.ZoneId;
import java.time.format.DateTimeFormatter;

import org.springframework.http.HttpStatus;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.mail.MailException;
import org.springframework.mail.MailAuthenticationException;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Service;

import com.gourmet.foodapp.config.AppMailProperties;
import com.gourmet.foodapp.exception.ApiException;

import jakarta.mail.internet.InternetAddress;
import jakarta.mail.internet.MimeMessage;

@Service
public class MailService {
  private static final Logger log = LoggerFactory.getLogger(MailService.class);
  private final JavaMailSender mailSender;
  private final AppMailProperties props;

  public MailService(JavaMailSender mailSender, AppMailProperties props) {
    this.mailSender = mailSender;
    this.props = props;
  }

  public void sendTemporaryPassword(String to, String fullName, String tempPassword, Instant expiresAt) {
    if (!props.isEnabled()) return;

    String from = props.getFrom();
    if (from == null || from.isBlank()) {
      throw new ApiException(HttpStatus.INTERNAL_SERVER_ERROR, "MAIL_CONFIG", "Configura app.mail.from (o GMAIL_USER).");
    }

    String exp = DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm")
        .withZone(ZoneId.systemDefault())
        .format(expiresAt);

    String subject = "Recuperación de contraseña - Gourmet";
    String html = """
      <div style="font-family:system-ui,Segoe UI,Arial; line-height:1.4">
        <h2>Hola %s</h2>
        <p>Tu contraseña temporal es:</p>
        <div style="padding:12px 14px; background:#0b1220; color:#fff; border-radius:10px; display:inline-block; font-size:16px">
          <b>%s</b>
        </div>
        <p style="margin-top:14px">Expira: <b>%s</b></p>
        <p>Se te pedirá cambiarla al iniciar sesión.</p>
      </div>
    """.formatted(fullName == null ? "" : fullName, tempPassword, exp);

    try {
      MimeMessage msg = mailSender.createMimeMessage();
      MimeMessageHelper helper = new MimeMessageHelper(
          msg, MimeMessageHelper.MULTIPART_MODE_MIXED_RELATED, StandardCharsets.UTF_8.name()
      );
      helper.setFrom(new InternetAddress(from));
      helper.setTo(to);
      helper.setSubject(subject);
      helper.setText(html, true);

      mailSender.send(msg);

    } catch (MailAuthenticationException e) {
      log.error("SMTP authentication failed for {}", from, e);
      throw new ApiException(HttpStatus.INTERNAL_SERVER_ERROR, "MAIL_AUTH_FAILED", "Autenticación SMTP fallida. Verifica el app password.");
    } catch (MailException e) {
      log.error("Mail send failed to {}", to, e);
      throw new ApiException(HttpStatus.INTERNAL_SERVER_ERROR, "MAIL_SEND_FAILED", "No se pudo enviar el correo.");
    } catch (Exception e) {
      log.error("Unexpected mail error to {}", to, e);
      throw new ApiException(HttpStatus.INTERNAL_SERVER_ERROR, "MAIL_SEND_FAILED", "Error al enviar correo.");
    }
  }
}