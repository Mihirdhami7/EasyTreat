"""
Contact form of the public site.

    POST /api/superadmin/contact/   (no login) {name, contact, hospital?, message?}

Every message is saved in `enquiries` and emailed to the system mailbox (Super Admin -> Settings -> Email).
"""
import logging
from datetime import datetime

from django.conf import settings
from django.core.mail import EmailMessage
from rest_framework import serializers
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework.throttling import AnonRateThrottle
from rest_framework.views import APIView

from backend.db import enquiries_collection
from backend.platform_settings import get_settings, mail_configured

logger = logging.getLogger(__name__)


class ContactThrottle(AnonRateThrottle):
    scope = "contact"
    rate = "5/hour"


class ContactSerializer(serializers.Serializer):
    name = serializers.CharField(max_length=80)
    contact = serializers.RegexField(r"^([^@\s]+@[^@\s]+\.[^@\s]+|\+?[\d\s()-]{8,20})$", max_length=120,
                                     error_messages={"invalid": "Enter a valid phone number or email."})
    hospital = serializers.CharField(max_length=120, allow_blank=True, required=False, default="")
    message = serializers.CharField(max_length=1000, allow_blank=True, required=False, default="")


class ContactView(APIView):
    permission_classes = [AllowAny]
    authentication_classes = []
    throttle_classes = [ContactThrottle]

    def post(self, request):
        done = Response({"status": "success", "message": "Thank you. We will get back to you soon."}, status=201)
        if request.data.get("website"):  # hidden field: only bots fill it in
            return done
        form = ContactSerializer(data=request.data)
        if not form.is_valid():
            message = next(iter(form.errors.values()))[0]
            return Response({"status": "error", "message": str(message), "errors": form.errors}, status=400)
        data = form.validated_data
        enquiries_collection.insert_one({**data, "createdAt": datetime.utcnow()})
        self._email(data)
        return done

    @staticmethod
    def _email(data):
        if not mail_configured():
            return
        body = (f"Name: {data['name']}\nPhone or email: {data['contact']}\n"
                f"Hospital: {data['hospital'] or '-'}\n\n{data['message'] or '(no message)'}")
        try:
            EmailMessage("New message from the EasyTreat website", body, settings.DEFAULT_FROM_EMAIL,
                         [get_settings()["emailAddress"]]).send(fail_silently=False)
        except Exception as exc:  # the message is already saved
            logger.warning("Contact email failed: %s", exc)
