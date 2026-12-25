"""
Uploaded files (photos, certificates, licences) are stored in MongoDB (GridFS), not on the server's disk.

Free hosts such as Render wipe the disk on every restart or deploy; the database keeps the files.
The rest of the code keeps using default_storage, and file links stay /media/<name>.
"""
import mimetypes
import posixpath
import secrets

import gridfs
from django.conf import settings
from django.core.files.base import ContentFile
from django.core.files.storage import Storage
from django.http import Http404, HttpResponse
from django.utils.deconstruct import deconstructible
from django.utils.encoding import filepath_to_uri
from django.views.decorators.http import require_safe
from django.views.static import serve

# Shown in the browser; every other type is only downloaded, so an uploaded HTML/SVG file cannot run scripts.
INLINE_TYPES = {"image/png", "image/jpeg", "image/gif", "image/webp", "application/pdf"}


def _files():
    from backend.db import db  # lazy: settings are still loading when this module is first imported
    return gridfs.GridFS(db, collection="media")


@deconstructible
class MongoMediaStorage(Storage):
    def get_available_name(self, name, max_length=None):
        # the random folder keeps names unique and makes links impossible to guess
        folder, filename = posixpath.split(str(name).replace("\\", "/"))
        return posixpath.join(folder, secrets.token_urlsafe(16), self.get_valid_name(filename))

    def _save(self, name, content):
        content.seek(0)
        _files().put(content.read(), filename=name)
        return name

    def _open(self, name, mode="rb"):
        stored = _files().find_one({"filename": name})
        if stored is None:
            raise FileNotFoundError(name)
        return ContentFile(stored.read(), name=name)

    def exists(self, name):
        return _files().exists(filename=name)

    def delete(self, name):
        stored = _files().find_one({"filename": name})
        if stored is not None:
            _files().delete(stored._id)

    def size(self, name):
        return self._open(name).size

    def url(self, name):
        return settings.MEDIA_URL + filepath_to_uri(name).lstrip("/")


@require_safe
def serve_media(request, path):
    """GET /media/<path>"""
    stored = _files().find_one({"filename": path})
    if stored is None:
        if settings.DEBUG:  # local development: files uploaded before the move to MongoDB
            return serve(request, path, document_root=settings.MEDIA_ROOT)
        raise Http404("File not found")
    content_type = mimetypes.guess_type(path)[0] or "application/octet-stream"
    response = HttpResponse(stored.read(), content_type=content_type)
    if content_type not in INLINE_TYPES:
        response["Content-Disposition"] = "attachment"
    response["X-Content-Type-Options"] = "nosniff"
    response["Cache-Control"] = "private, max-age=86400"
    return response
