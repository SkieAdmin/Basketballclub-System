from django.contrib import admin
from .models import Team, Player, Schedule, TuneUpGame, Draftee

@admin.register(Draftee)
class DrafteeAdmin(admin.ModelAdmin):
    list_display = ('full_name', 'position', 'contact_info', 'created_at')
    search_fields = ('full_name', 'position', 'contact_info')
    list_filter = ('position', 'created_at')

@admin.register(Team)
class TeamAdmin(admin.ModelAdmin):
    list_display = ('name', 'team_id', 'players_count', 'championships')
    search_fields = ('name', 'team_id')

@admin.register(Player)
class PlayerAdmin(admin.ModelAdmin):
    list_display = ('first_name', 'last_name', 'team', 'position', 'number')
    list_filter = ('team', 'position')
    search_fields = ('first_name', 'last_name')

@admin.register(Schedule)
class ScheduleAdmin(admin.ModelAdmin):
    list_display = ('title', 'date', 'time', 'home_team', 'away_team', 'game_type')
    list_filter = ('date', 'game_type')
    search_fields = ('title', 'venue')

@admin.register(TuneUpGame)
class TuneUpGameAdmin(admin.ModelAdmin):
    list_display = ('team_name', 'date', 'phone_number', 'created_at')
    list_filter = ('date',)
    search_fields = ('team_name', 'description', 'phone_number')
