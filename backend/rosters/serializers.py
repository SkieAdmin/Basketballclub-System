from rest_framework import serializers
from .models import Team, Player, Schedule, TuneUpGame, Draftee, News, Standing, SiteSetting, HeroImage, BallclubOfficer, Album

class NewsSerializer(serializers.ModelSerializer):
    class Meta:
        model = News
        fields = ['id', 'title', 'category', 'summary', 'description', 'image', 'date', 'is_main', 'created_at']

class DrafteeSerializer(serializers.ModelSerializer):
    class Meta:
        model = Draftee
        fields = ['id', 'full_name', 'position', 'contact_info', 'created_at']

class TuneUpGameSerializer(serializers.ModelSerializer):
    class Meta:
        model = TuneUpGame
        fields = ['id', 'team_name', 'date', 'description', 'phone_number', 'created_at']

class ScheduleSerializer(serializers.ModelSerializer):
    home_team_name = serializers.CharField(required=False, allow_null=True, allow_blank=True)
    away_team_name = serializers.CharField(required=False, allow_null=True, allow_blank=True)
    home_team_slug = serializers.ReadOnlyField(source='home_team.team_id')
    away_team_slug = serializers.ReadOnlyField(source='away_team.team_id')
    home_team_logo = serializers.ReadOnlyField(source='home_team.logo')
    away_team_logo = serializers.ReadOnlyField(source='away_team.logo')

    class Meta:
        model = Schedule
        fields = ['id', 'title', 'date', 'time', 'venue', 'home_team', 'away_team', 'home_team_name', 'away_team_name', 'home_team_slug', 'away_team_slug', 'home_team_logo', 'away_team_logo', 'game_type', 'home_score', 'away_score']

    def to_representation(self, instance):
        ret = super().to_representation(instance)
        # Fallback to typed name if no linked team
        if instance.home_team:
            ret['home_team_name'] = instance.home_team.name
        if instance.away_team:
            ret['away_team_name'] = instance.away_team.name
        return ret

class PlayerSerializer(serializers.ModelSerializer):
    team_name = serializers.ReadOnlyField(source='team.name')
    team_id_slug = serializers.ReadOnlyField(source='team.team_id')

    class Meta:
        model = Player
        fields = ['id', 'first_name', 'last_name', 'position', 'number', 'team', 'team_name', 'team_id_slug', 'image', 'is_captain']

class TeamSerializer(serializers.ModelSerializer):
    players = PlayerSerializer(many=True, read_only=True)
    players_count = serializers.SerializerMethodField()

    class Meta:
        model = Team
        fields = ['id', 'team_id', 'name', 'players_count', 'championships', 'primary_color', 'logo', 'players']

    def get_players_count(self, obj):
        return obj.players.count()

class StandingSerializer(serializers.ModelSerializer):
    team_name = serializers.ReadOnlyField(source='team.name')
    team_logo = serializers.ReadOnlyField(source='team.logo')
    class Meta:
        model = Standing
        fields = ['id', 'team', 'team_name', 'team_logo', 'played', 'wins', 'losses', 'points_for', 'points_against', 'updated_at']

class SiteSettingSerializer(serializers.ModelSerializer):
    class Meta:
        model = SiteSetting
        fields = ['id', 'key', 'value']

class HeroImageSerializer(serializers.ModelSerializer):
    class Meta:
        model = HeroImage
        fields = ['id', 'image', 'is_active', 'created_at']

class BallclubOfficerSerializer(serializers.ModelSerializer):
    class Meta:
        model = BallclubOfficer
        fields = ['id', 'full_name', 'position', 'image', 'created_at']

class AlbumSerializer(serializers.ModelSerializer):
    class Meta:
        model = Album
        fields = ['id', 'title', 'video_url', 'description', 'created_at']
