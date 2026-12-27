"""
Sends email through the Gmail API (HTTPS), so it also works where the SMTP ports are blocked (free Render).

The super admin connects a Gmail account once on the Settings page (Google sign-in). Google then gives a
refresh token, which is stored in the platform settings and exchanged here for short-lived access tokens.
The permission asked for is "send email" only: the app cannot read the mailbox.
"""
import time
from urllib.parse import urlencode

import jwt
import requests
from django.conf import settings

AUTH_URL = "https://accounts.google.com/o/oauth2/v2/auth"
TOKEN_URL = "https://oauth2.googleapis.com/token"
REVOKE_URL = "https://oauth2.googleapis.com/revoke"
SEND_URL = "https://gmail.googleapis.com/upload/gmail/v1/users/me/messages/send"
SEND_SCOPE = "https://www.googleapis.com/auth/gmail.send"

_access = {"for": None, "token": "", "until": 0.0}  # last access token, reused until it runs out


class GmailError(RuntimeError):
    """Google refused; the text is safe to show to the super admin."""


def consent_url(client_id, redirect_uri, state):
    """Google page where the owner of the mailbox allows sending."""
    return f"{AUTH_URL}?" + urlencode({
        "client_id": client_id, "redirect_uri": redirect_uri, "response_type": "code",
        "scope": f"openid email {SEND_SCOPE}", "state": state,
        "access_type": "offline", "prompt": "consent",  # both are needed to always get a refresh token
    })


def _token_request(data):
    try:
        response = requests.post(TOKEN_URL, data=data, timeout=settings.EMAIL_TIMEOUT)
        body = response.json()
    except (requests.RequestException, ValueError) as exc:
        raise GmailError("Could not reach Google. Please try again.") from exc
    if response.ok:
        return body
    error = body.get("error")
    if error == "invalid_grant":
        raise GmailError("The Gmail connection has expired or was removed. Connect Gmail again on the Settings page.")
    if error in ("invalid_client", "unauthorized_client"):
        raise GmailError("Google rejected the Client ID or Client Secret.")
    raise GmailError(f"Google refused the request: {body.get('error_description') or error}")


def exchange_code(client_id, client_secret, code, redirect_uri):
    """Code from the Google page -> (refresh_token, gmail address)."""
    body = _token_request({"client_id": client_id, "client_secret": client_secret, "code": code,
                           "redirect_uri": redirect_uri, "grant_type": "authorization_code"})
    if SEND_SCOPE not in (body.get("scope") or "").split():
        raise GmailError("Permission to send email was not given. Connect again and tick “Send email on your behalf”.")
    # the token comes straight from Google over HTTPS, so its signature does not need checking
    address = jwt.decode(body.get("id_token") or "", options={"verify_signature": False}).get("email", "").lower()
    if not body.get("refresh_token") or not address:
        raise GmailError("Google did not return a lasting permission. Please connect again.")
    return body["refresh_token"], address


def _access_token(client_id, client_secret, refresh_token, fresh=False):
    key = (client_id, client_secret, refresh_token)
    if not fresh and _access["for"] == key and time.time() < _access["until"]:
        return _access["token"]
    body = _token_request({"client_id": client_id, "client_secret": client_secret,
                           "refresh_token": refresh_token, "grant_type": "refresh_token"})
    _access.update({"for": key, "token": body["access_token"], "until": time.time() + body.get("expires_in", 3600) - 120})
    return _access["token"]


def send(account, message):
    """Send one Django email. `account` is (client_id, client_secret, refresh_token)."""
    mime = message.message()
    if message.bcc:  # Django leaves Bcc out; Gmail reads it from here and removes it before delivery
        mime["Bcc"] = ", ".join(message.bcc)
    raw = mime.as_bytes()
    for fresh in (False, True):  # a token that was withdrawn early gets one new try
        token = _access_token(*account, fresh=fresh)
        try:
            response = requests.post(SEND_URL, params={"uploadType": "media"}, data=raw, timeout=settings.EMAIL_TIMEOUT,
                                     headers={"Authorization": f"Bearer {token}", "Content-Type": "message/rfc822"})
        except requests.RequestException as exc:
            raise GmailError("Could not reach Gmail. Please try again.") from exc
        if response.status_code != 401:
            break
    if not response.ok:
        try:
            reason = response.json()["error"]["message"]
        except (ValueError, KeyError, TypeError):
            reason = response.text[:200]
        raise GmailError(f"Gmail refused the email ({response.status_code}): {reason}")


def revoke(refresh_token):
    """Tell Google the permission is no longer needed. Best effort: the token is deleted here anyway."""
    try:
        requests.post(REVOKE_URL, data={"token": refresh_token}, timeout=settings.EMAIL_TIMEOUT)
    except requests.RequestException:
        pass
