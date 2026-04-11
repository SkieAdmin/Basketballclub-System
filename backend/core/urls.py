"""
URL configuration for core project.

The `urlpatterns` list routes URLs to views. For more information please see:
    https://docs.djangoproject.com/en/6.0/topics/http/urls/
Examples:
Function views
    1. Add an import:  from my_app import views
    2. Add a URL to urlpatterns:  path('', views.home, name='home')
Class-based views
    1. Add an import:  from other_app.views import Home
    2. Add a URL to urlpatterns:  path('', Home.as_view(), name='home')
Including another URLconf
    1. Import the include() function: from django.urls import include, path
    2. Add a URL to urlpatterns:  path('blog/', include('blog.urls'))
"""
from django.contrib import admin
from django.urls import path, include
from rest_framework.routers import DefaultRouter
from rosters.views import TeamViewSet, PlayerViewSet, ScheduleViewSet, TuneUpGameViewSet, DrafteeViewSet, NewsViewSet, StandingViewSet, ChangePasswordView, SiteSettingViewSet, HeroImageViewSet, BallclubOfficerViewSet, AlbumViewSet
from rest_framework_simplejwt.views import (
    TokenObtainPairView,
    TokenRefreshView,
)

router = DefaultRouter()
router.register(r'teams', TeamViewSet)
router.register(r'players', PlayerViewSet)
router.register(r'schedules', ScheduleViewSet)
router.register(r'tune-up-games', TuneUpGameViewSet)
router.register(r'draftees', DrafteeViewSet)
router.register(r'news', NewsViewSet)
router.register(r'standings', StandingViewSet)
router.register(r'site-settings', SiteSettingViewSet)
router.register(r'hero-images', HeroImageViewSet)
router.register(r'ballclub-officers', BallclubOfficerViewSet)
router.register(r'albums', AlbumViewSet)

urlpatterns = [
    path('admin/', admin.site.urls),
    path('api/', include(router.urls)),
    path('api/token/', TokenObtainPairView.as_view(), name='token_obtain_pair'),
    path('api/token/refresh/', TokenRefreshView.as_view(), name='token_refresh'),
    path('api/change-password/', ChangePasswordView.as_view(), name='change_password'),
]
