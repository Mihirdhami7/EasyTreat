"""
Connect the system mailbox to the Gmail API (super admin Settings page).

    POST   /api/superadmin/settings/gmail/        {redirectUri} -> {url}  Google page to open
    PUT    /api/superadmin/settings/gmail/        {code, state} -> saves the connection
    DELETE /api/superadmin/settings/gmail/        removes the connection
    POST   /api/superadmin/settings/test-email/   sends a test email to the logged-in super admin
"""
import logging
from urllib.parse import urlsplit

from django.conf import settings
from django.core import signing
from django.core.mail import EmailMessage
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.accounts.authentication import JWTAuthentication
from apps.accounts.permissions import IsSuperAdmin
from backend import gmail_api
from backend.platform_settings import get_settings, mail_configured, update_settings

from .settings_views import _public

logger = logging.getLogger(__name__)
_SALT = "gmail-connect"
_STATE_SECONDS = 15 * 60
RETURN_PATH = "/superadmin/settings"


def _error(message):
    return Response({"status": "error", "message": message}, status=400)


class GmailConnectView(APIView):
    authentication_classes = [JWTAuthentication]
    permission_classes = [IsAuthenticated, IsSuperAdmin]

    def post(self, request):
        s = get_settings(fresh=True)
        if not s["googleClientId"] or not s["googleClientSecret"]:
            return _error("Save the Google Client ID and Client Secret first.")
        redirect_uri = str(request.data.get("redirectUri") or "")
        parts = urlsplit(redirect_uri)
        # only our own site may receive the code from Google
        if f"{parts.scheme}://{parts.netloc}" not in settings.CORS_ALLOWED_ORIGINS or parts.path != RETURN_PATH or parts.query:
            return _error("This site address is not allowed. Add it to FRONTEND_URL or CORS_ALLOWED_ORIGINS on the backend.")
        state = signing.dumps({"user": request.user.email, "redirect": redirect_uri}, salt=_SALT)
        return Response({"status": "success", "url": gmail_api.consent_url(s["googleClientId"], redirect_uri, state)})

    def put(self, request):
        try:
            state = signing.loads(str(request.data.get("state") or ""), salt=_SALT, max_age=_STATE_SECONDS)
        except signing.BadSignature:
            return _error("The Google sign-in took too long or is not valid. Please connect again.")
        if state["user"] != request.user.email:
            return _error("The Google sign-in was started by another account. Please connect again.")
        s = get_settings(fresh=True)
        try:
            refresh_token, address = gmail_api.exchange_code(
                s["googleClientId"], s["googleClientSecret"], str(request.data.get("code") or ""), state["redirect"])
        except gmail_api.GmailError as exc:
            return _error(str(exc))
        saved = update_settings({"gmailRefreshToken": refresh_token, "emailAddress": address}, request.user.email)
        return Response({"status": "success", "message": f"Gmail connected: {address}", "settings": _public(saved)})

    def delete(self, request):
        token = get_settings(fresh=True)["gmailRefreshToken"]
        saved = update_settings({"gmailRefreshToken": ""}, request.user.email)
        if token:
            gmail_api.revoke(token)
        return Response({"status": "success", "message": "Gmail disconnected.", "settings": _public(saved)})


class TestEmailView(APIView):
    authentication_classes = [JWTAuthentication]
    permission_classes = [IsAuthenticated, IsSuperAdmin]

    def post(self, request):
        if not mail_configured(get_settings(fresh=True)):
            return _error("Set up an email account first.")
        try:
            EmailMessage("EasyTreat test email", "Your EasyTreat email account works.", to=[request.user.email]).send()
        except Exception as exc:  # the reason (wrong key, blocked port, ...) is what the super admin needs to see
            logger.warning("Test email failed: %s", exc)
            return _error(f"The test email could not be sent. {exc}")
        return Response({"status": "success", "message": f"Test email sent to {request.user.email}."})
