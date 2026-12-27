"""
Email backend that sends with the account chosen on the super admin Settings page.

    Gmail connected     -> Gmail API over HTTPS (works on Render's free plan, which blocks the SMTP ports)
    Brevo API key saved -> Brevo's HTTPS API (works there too)
    otherwise           -> Gmail SMTP (address + App Password)

Every email in the app (sign-up codes, password reset, invitations, prescription PDFs)
goes through Django's mail system, so changing the account needs no code change.
"""
import base64

import requests
from django.conf import settings
from django.core.mail.backends.smtp import EmailBackend as SMTPBackend

from backend import gmail_api
from backend.platform_settings import brevo_api_key, gmail_account, mail_config, mail_sender

BREVO_URL = "https://api.brevo.com/v3/smtp/email"


def _brevo_payload(message):
    name, address = mail_sender()
    payload = {
        "sender": {"email": address, **({"name": name} if name else {})},
        "to": [{"email": to} for to in message.to],
        "subject": message.subject,
        "textContent": message.body,
    }
    for content, mimetype in getattr(message, "alternatives", None) or []:
        if mimetype == "text/html":
            payload["htmlContent"] = content
    attachments = []
    for filename, content, _ in message.attachments:
        data = content.encode("utf-8") if isinstance(content, str) else content
        attachments.append({"name": filename, "content": base64.b64encode(data).decode("ascii")})
    if attachments:
        payload["attachment"] = attachments
    return payload


class SettingsEmailBackend(SMTPBackend):
    def __init__(self, *args, username=None, password=None, **kwargs):
        address, app_password, _ = mail_config()
        super().__init__(*args, username=username or address, password=password or app_password, **kwargs)

    def send_messages(self, email_messages):
        gmail, api_key = gmail_account(), brevo_api_key()
        if api_key and not gmail:
            return sum(self._send_with_brevo(api_key, message) for message in email_messages)
        _, _, from_header = mail_config()
        if from_header:
            for message in email_messages:
                message.from_email = from_header  # always send as the system mailbox
        if gmail:
            return sum(self._send_with_gmail(gmail, message) for message in email_messages)
        return super().send_messages(email_messages)

    def _send_with_gmail(self, account, message):
        if not message.recipients():
            return 0
        try:
            gmail_api.send(account, message)
        except gmail_api.GmailError:
            if not self.fail_silently:
                raise
            return 0
        return 1

    def _send_with_brevo(self, api_key, message):
        if not message.to:
            return 0
        try:
            response = requests.post(BREVO_URL, json=_brevo_payload(message),
                                     headers={"api-key": api_key, "accept": "application/json"},
                                     timeout=settings.EMAIL_TIMEOUT)
            if not response.ok:  # Brevo explains the reason, e.g. "Key not found" or an unverified sender
                raise RuntimeError(f"Brevo refused the email ({response.status_code}): {response.text[:300]}")
        except (requests.RequestException, RuntimeError):
            if not self.fail_silently:
                raise
            return 0
        return 1
