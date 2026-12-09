import json
import logging
import smtplib
import ssl
import urllib.error
import urllib.request
from datetime import date, time
from email.message import EmailMessage
from email.utils import formataddr
from html import escape
from html.parser import HTMLParser

from app.config import settings

logger = logging.getLogger("uvicorn.error")


class _PlainText(HTMLParser):
    def __init__(self) -> None:
        super().__init__()
        self.parts: list[str] = []
        self.href: str | None = None
        self.skip = False  # <title> repeats the heading; leave it out of the plain text

    def handle_starttag(self, tag: str, attrs: list[tuple[str, str | None]]) -> None:
        if tag in {"br", "p", "div", "tr", "h1", "h2", "h3", "li"}:
            self.parts.append("\n")
        if tag == "a":
            self.href = dict(attrs).get("href")
        if tag == "title":
            self.skip = True

    def handle_endtag(self, tag: str) -> None:
        # Text-only mail apps cannot show a button, so the plain-text part carries the link itself.
        if tag == "a" and self.href and not self.href.startswith("mailto:"):
            self.parts.append(self.href)
        if tag == "a":
            self.href = None
        if tag == "title":
            self.skip = False

    def handle_data(self, data: str) -> None:
        value = data.strip()
        if value and not self.skip:
            self.parts.append(value)


def _plain_text(body_html: str) -> str:
    parser = _PlainText()
    parser.feed(body_html)
    return "\n".join(line for line in (part.strip() for part in parser.parts) if line)


BREVO_URL = "https://api.brevo.com/v3/smtp/email"


def _send_brevo(to: str, subject: str, body_html: str) -> None:
    payload = {
        "sender": {"name": settings.smtp_from_name, "email": settings.smtp_from_email or settings.smtp_username},
        "to": [{"email": to}],
        "subject": subject,
        "htmlContent": body_html,
        "textContent": _plain_text(body_html),
    }
    request = urllib.request.Request(
        BREVO_URL,
        data=json.dumps(payload).encode(),
        headers={"api-key": settings.brevo_api_key or "", "content-type": "application/json", "accept": "application/json"},
        method="POST",
    )
    try:
        with urllib.request.urlopen(request, timeout=15) as response:
            response.read()
    except urllib.error.HTTPError as exc:
        # Brevo explains the problem in the body (e.g. unverified sender); never log the API key.
        logger.error("Brevo email to %s failed: HTTP %s %s", to, exc.code, exc.read()[:300].decode(errors="replace"))
    except OSError as exc:
        logger.error("Brevo email to %s failed: %s", to, exc)


def _send(to: str, subject: str, body_html: str) -> None:
    if settings.brevo_api_key:
        _send_brevo(to, subject, body_html)
        return
    username = settings.smtp_username
    password = settings.smtp_password
    if not username or not password:
        # Keep local development usable without sending real mail.
        print(f"\n--- EMAIL (not sent; set BREVO_API_KEY, or SMTP_USERNAME and SMTP_PASSWORD) ---")
        print(f"To: {to}\nSubject: {subject}\n{body_html}\n--- END EMAIL ---\n")
        return

    sender = settings.smtp_from_email or username
    message = EmailMessage()
    message["From"] = formataddr((settings.smtp_from_name, sender))
    message["To"] = to
    message["Subject"] = subject
    message.set_content(_plain_text(body_html))
    message.add_alternative(body_html, subtype="html")

    try:
        context = ssl.create_default_context()
        if settings.smtp_port == 465:
            with smtplib.SMTP_SSL(settings.smtp_host, settings.smtp_port, timeout=15, context=context) as smtp:
                smtp.login(username, password)
                smtp.send_message(message)
        else:
            with smtplib.SMTP(settings.smtp_host, settings.smtp_port, timeout=15) as smtp:
                smtp.ehlo()
                smtp.starttls(context=context)
                smtp.ehlo()
                smtp.login(username, password)
                smtp.send_message(message)
    except (OSError, smtplib.SMTPException) as exc:
        logger.error("SMTP email to %s failed: %s", to, exc)


# Brand colours from shared/tokens.css (email clients cannot read CSS variables).
_NAVY, _NAVY_2, _ORANGE, _INK, _MUTED, _PAPER, _RULE = "#0b2238", "#00345e", "#fe7100", "#0e2236", "#5b6878", "#f4f6f8", "#e3e8ee"
_FONT = "'Public Sans','Segoe UI',Arial,Helvetica,sans-serif"


def _layout(
    preheader: str,
    heading: str,
    content: str,
    button_label: str | None = None,
    button_url: str | None = None,
    eyebrow: str | None = None,
) -> str:
    site = settings.frontend_url.rstrip("/")
    # The logo is fetched by the mail app, so it only works from a public https site (not localhost).
    mark = (
        f'<img src="{escape(site, quote=True)}/brand/logo-mark.png" width="40" height="40" alt="" '
        'style="display:block;width:40px;height:40px;border:0;border-radius:8px;background:#ffffff">'
        if site.startswith("https://") else
        f'<div style="width:40px;height:40px;border-radius:8px;background:{_ORANGE};color:{_INK};'
        'font-size:18px;font-weight:800;line-height:40px;text-align:center">B</div>'
    )
    button = ""
    if button_label and button_url:
        # Table button: renders in Outlook too. The raw URL (with its token) is never printed in the email body.
        button = (
            '<table role="presentation" cellspacing="0" cellpadding="0" style="margin:32px 0 8px"><tr>'
            f'<td style="border-radius:10px;background:{_ORANGE}">'
            f'<a href="{escape(button_url, quote=True)}" style="display:inline-block;padding:15px 30px;border-radius:10px;'
            f'background:{_ORANGE};color:{_INK};font-family:{_FONT};font-size:16px;font-weight:700;text-decoration:none">'
            f"{escape(button_label)} &rarr;</a></td></tr></table>"
            f'<p style="margin:0;color:{_MUTED};font-size:13px;line-height:1.6">Button not working? Open the BuildCo website '
            "and request a new link from the sign-in screen.</p>"
        )
    label = (
        f'<p style="margin:0 0 10px;color:#c2570a;font-size:13px;font-weight:700;letter-spacing:.2px">{escape(eyebrow)}</p>'
        if eyebrow else ""
    )
    return (
        f'<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'
        f'<meta name="color-scheme" content="light"><title>{escape(heading)}</title></head>'
        f'<body style="margin:0;padding:0;background:{_PAPER};color:{_INK};font-family:{_FONT}">'
        f'<div style="display:none;max-height:0;overflow:hidden;opacity:0">{escape(preheader)}</div>'
        f'<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:{_PAPER};padding:32px 12px">'
        '<tr><td align="center">'
        '<table role="presentation" width="600" cellspacing="0" cellpadding="0" '
        f'style="width:100%;max-width:600px;background:#ffffff;border-radius:16px;overflow:hidden;box-shadow:0 2px 12px rgba(11,34,56,.08)">'
        # Header: navy band with the mark, name, and an orange rule underneath.
        f'<tr><td style="background:{_NAVY};background-image:linear-gradient(90deg,{_NAVY},{_NAVY_2});padding:24px 36px">'
        '<table role="presentation" cellspacing="0" cellpadding="0"><tr>'
        f'<td style="vertical-align:middle">{mark}</td>'
        f'<td style="vertical-align:middle;padding-left:12px;color:#ffffff;font-size:20px;font-weight:800;letter-spacing:-.2px">BuildCo</td>'
        '</tr></table></td></tr>'
        f'<tr><td style="height:4px;line-height:4px;font-size:0;background:{_ORANGE}">&nbsp;</td></tr>'
        # Body
        '<tr><td style="padding:40px 36px 36px">'
        f'{label}<h1 style="margin:0 0 20px;color:{_INK};font-size:28px;line-height:1.2;font-weight:800;letter-spacing:-.4px">{escape(heading)}</h1>'
        f'<div style="font-size:16px;line-height:1.7;color:#3d4b5c">{content}</div>{button}'
        '</td></tr>'
        # Footer inside the card
        f'<tr><td style="padding:22px 36px;background:#f8fafc;border-top:1px solid {_RULE};color:{_MUTED};font-size:12px;line-height:1.7">'
        "This is an automated message from BuildCo, so replies are not monitored. "
        f'Need help? Visit <a href="{escape(site, quote=True)}" style="color:{_INK};font-weight:600">our website</a> to get in touch.'
        '</td></tr></table>'
        f'<p style="margin:18px 0 0;color:#98a2b3;font-size:11px">&copy; BuildCo &middot; Building and renovation</p>'
        '</td></tr></table></body></html>'
    )


def _when(preferred_date: date, preferred_time: time) -> str:
    return f"{preferred_date.strftime('%d %b %Y')} at {preferred_time.strftime('%H:%M')}"


def _summary_row(label: str, value: str) -> str:
    return (
        '<tr><td style="padding:8px 12px 8px 0;color:#667085;font-size:13px">'
        f"{escape(label)}</td><td style=\"padding:8px 0;color:#182230;font-size:14px;font-weight:600\">{escape(value)}</td></tr>"
    )


def send_verification_email(to: str, name: str, token: str) -> None:
    link = f"{settings.frontend_url}/verify-email?token={token}"
    content = (
        f"<p>Hello {escape(name)},</p><p>Thanks for creating a BuildCo account. Confirm your email address to start booking our services.</p>"
        '<p style="font-size:13px;color:#667085">This verification link expires in 24 hours. If you did not create an account, you can ignore this email.</p>'
    )
    _send(to, "Confirm your BuildCo email address", _layout("Confirm your email to finish setting up your account.", "Verify your email", content, "Verify email", link, eyebrow="Account"))


def send_password_reset_email(to: str, name: str, token: str) -> None:
    link = f"{settings.frontend_url}/reset-password?token={token}"
    content = (
        f"<p>Hello {escape(name)},</p><p>We received a request to reset the password for your BuildCo account.</p>"
        '<p style="font-size:13px;color:#667085">This link expires in 30 minutes. If you did not request a reset, you can ignore this email; your password will remain unchanged.</p>'
    )
    _send(to, "Reset your BuildCo password", _layout("Use the secure link to reset your password.", "Reset your password", content, "Reset password", link, eyebrow="Security"))


def send_booking_received(to: str, name: str, service_title: str, preferred_date: date, preferred_time: time) -> None:
    when = _when(preferred_date, preferred_time)
    content = (
        f"<p>Hello {escape(name)},</p><p>We’ve received your booking request. Our team will review the details and email you when a decision has been made.</p>"
        '<table role="presentation" cellspacing="0" cellpadding="0" style="width:100%;margin:20px 0;background:#f7f9fc;border-radius:8px;padding:12px">'
        f"{_summary_row('Service', service_title)}{_summary_row('Preferred appointment', when)}"
        '<tr><td style="padding:8px 12px 8px 0;color:#667085;font-size:13px">Status</td>'
        '<td style="padding:8px 0"><span style="display:inline-block;background:#fff1c2;color:#8a4b08;padding:3px 10px;border-radius:20px;font-size:12px;font-weight:600">Pending review</span></td></tr>'
        "</table><p>Thank you for choosing BuildCo.</p>"
    )
    _send(to, "We received your BuildCo booking request", _layout("Your booking request is now pending review.", "Booking request received", content, eyebrow="Booking"))


def send_admin_new_booking(customer_name: str, customer_email: str, service_title: str, preferred_date: date, preferred_time: time, message: str | None) -> None:
    if not settings.admin_notify_email:
        return
    content = (
        '<p>A new service booking is waiting for review.</p>'
        '<table role="presentation" cellspacing="0" cellpadding="0" style="width:100%;margin:20px 0;background:#f7f9fc;border-radius:8px;padding:12px">'
        f"{_summary_row('Customer', customer_name)}{_summary_row('Email', customer_email)}"
        f"{_summary_row('Service', service_title)}{_summary_row('Preferred appointment', _when(preferred_date, preferred_time))}"
        "</table>"
        f'<p style="margin-bottom:4px;font-weight:600;color:#344054">Customer message</p><blockquote style="margin:0;padding:12px 16px;border-left:3px solid #f79009;background:#fffaf2;color:#475467">{escape(message or "No message provided.")}</blockquote>'
    )
    _send(settings.admin_notify_email, "New BuildCo booking request", _layout("A customer submitted a new service request.", "New booking request", content, eyebrow="Admin"))


def send_status_update(to: str, name: str, service_title: str, status: str, admin_note: str | None) -> None:
    decision = status.capitalize()
    # approved / completed read as good news (green); rejected in red.
    tone, soft = ("#b42318", "#fdecea") if status == "rejected" else ("#067647", "#e7f6ec")
    note = (
        '<div style="margin-top:20px;padding:14px 16px;border-left:3px solid #f79009;background:#fffaf2">'
        '<p style="margin:0 0 6px;font-weight:600;color:#344054">Note from our team</p>'
        f'<p style="margin:0">{escape(admin_note)}</p></div>'
        if admin_note else ""
    )
    content = (
        f"<p>Hello {escape(name)},</p><p>There’s an update about your BuildCo booking for <strong>{escape(service_title)}</strong>.</p>"
        f'<p style="margin:20px 0"><span style="display:inline-block;background:{soft};color:{tone};padding:6px 12px;border-radius:20px;font-weight:700">{escape(decision)}</span></p>'
        f"{note}<p>Thank you for choosing BuildCo.</p>"
    )
    _send(to, f"Your BuildCo booking was {status}", _layout(f"Your booking has been {status}.", f"Booking {decision.lower()}", content, eyebrow="Booking update"))
