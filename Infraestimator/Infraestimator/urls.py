"""
Infraestimator/urls.py
"""

from django.conf import settings
from django.contrib import admin
from django.urls import path, include, re_path
from django.views.static import serve

urlpatterns = [
    path('admin/', admin.site.urls),
    path('', include('scanner.urls')),          # all scanner routes at root
    # Serve uploaded scan images (local fallback when Cloudinary isn't configured)
    re_path(r'^media/(?P<path>.*)$', serve, {'document_root': settings.MEDIA_ROOT}),
]

# Friendly page when a rate limit (django-ratelimit) or permission check trips
handler403 = 'scanner.views.handler403'
