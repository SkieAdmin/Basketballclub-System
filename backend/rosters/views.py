from rest_framework import viewsets, permissions, status
from rest_framework.views import APIView
from rest_framework.response import Response
from django.contrib.auth.models import User
from .models import Team, Player, Schedule, TuneUpGame, Draftee, News, Standing, SiteSetting, HeroImage, BallclubOfficer, Album
from .serializers import (
    TeamSerializer, PlayerSerializer, ScheduleSerializer, 
    TuneUpGameSerializer, DrafteeSerializer, NewsSerializer, StandingSerializer,
    SiteSettingSerializer, HeroImageSerializer, BallclubOfficerSerializer, AlbumSerializer
)

class NewsViewSet(viewsets.ModelViewSet):
    queryset = News.objects.all().order_by('-created_at')
    serializer_class = NewsSerializer
    permission_classes = [permissions.AllowAny]

class DrafteeViewSet(viewsets.ModelViewSet):
    queryset = Draftee.objects.all()
    serializer_class = DrafteeSerializer
    permission_classes = [permissions.AllowAny]

class TuneUpGameViewSet(viewsets.ModelViewSet):
    queryset = TuneUpGame.objects.all()
    serializer_class = TuneUpGameSerializer
    permission_classes = [permissions.AllowAny]

class TeamViewSet(viewsets.ModelViewSet):
    queryset = Team.objects.all()
    serializer_class = TeamSerializer
    lookup_field = 'team_id'

class PlayerViewSet(viewsets.ModelViewSet):
    queryset = Player.objects.all()
    serializer_class = PlayerSerializer

class ScheduleViewSet(viewsets.ModelViewSet):
    queryset = Schedule.objects.all()
    serializer_class = ScheduleSerializer

class StandingViewSet(viewsets.ModelViewSet):
    queryset = Standing.objects.all()
    serializer_class = StandingSerializer
    permission_classes = [permissions.AllowAny]

class ChangePasswordView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        user = request.user
        old_password = request.data.get("old_password")
        new_password = request.data.get("new_password")

        if not old_password or not new_password:
            return Response({"error": "Both old and new password are required."}, status=status.HTTP_400_BAD_REQUEST)

        if not user.check_password(old_password):
            return Response({"error": "Incorrect old password."}, status=status.HTTP_400_BAD_REQUEST)

        user.set_password(new_password)
        user.save()

        return Response({"message": "Password changed successfully."}, status=status.HTTP_200_OK)

class SiteSettingViewSet(viewsets.ModelViewSet):
    queryset = SiteSetting.objects.all()
    serializer_class = SiteSettingSerializer
    permission_classes = [permissions.AllowAny]

class HeroImageViewSet(viewsets.ModelViewSet):
    queryset = HeroImage.objects.all().order_by('-created_at')
    serializer_class = HeroImageSerializer
    permission_classes = [permissions.AllowAny]

class BallclubOfficerViewSet(viewsets.ModelViewSet):
    queryset = BallclubOfficer.objects.all().order_by('id')
    serializer_class = BallclubOfficerSerializer
    permission_classes = [permissions.AllowAny]

class AlbumViewSet(viewsets.ModelViewSet):
    queryset = Album.objects.all().order_by('-created_at')
    serializer_class = AlbumSerializer
    permission_classes = [permissions.AllowAny]
