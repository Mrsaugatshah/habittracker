from django.urls import path
from . import views

urlpatterns = [
    path('', views.home, name='home'),  # '' means homepage of your app
]