"""Public, read/compute-only demo endpoints."""
from django.urls import include, path

urlpatterns = [path('api/', include('rotation.urls'))]
