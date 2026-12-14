"""
scanner/middleware.py

Replaces Django's X-Frame-Options middleware. X-Frame-Options can only say
DENY or SAMEORIGIN, which blocks the Hugging Face Space page from showing the
app in its <iframe>. A CSP frame-ancestors header lets us allow exactly
huggingface.co (plus our own origin) while still blocking clickjacking from
any other site.
"""

from django.conf import settings


class FrameAncestorsMiddleware:
    def __init__(self, get_response):
        self.get_response = get_response
        sources = getattr(settings, 'FRAME_ANCESTORS', ["'self'"])
        self.header = 'frame-ancestors ' + ' '.join(sources)

    def __call__(self, request):
        response = self.get_response(request)
        response.setdefault('Content-Security-Policy', self.header)
        return response
