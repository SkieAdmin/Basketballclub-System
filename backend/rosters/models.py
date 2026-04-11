from django.db import models

class Team(models.Model):
    team_id = models.CharField(max_length=50, unique=True) # e.g. 'gators'
    name = models.CharField(max_length=100)
    players_count = models.IntegerField(default=0)
    championships = models.IntegerField(default=0)
    primary_color = models.CharField(max_length=7, default='#7c3aed') # Hex color
    logo = models.TextField(null=True, blank=True) # Can store base64 or URL

    def __str__(self):
        return self.name

class Player(models.Model):
    first_name = models.CharField(max_length=100)
    last_name = models.CharField(max_length=100)
    position = models.CharField(max_length=100)
    number = models.IntegerField()
    team = models.ForeignKey(Team, related_name='players', on_delete=models.CASCADE)
    image = models.TextField(null=True, blank=True) # Can store base64 or path
    is_captain = models.BooleanField(default=False)

    def __str__(self):
        return f"{self.first_name} {self.last_name} ({self.team.name})"
class Schedule(models.Model):
    title = models.CharField(max_length=200, default="Match Session")
    date = models.DateField()
    time = models.TimeField()
    venue = models.CharField(max_length=200)
    home_team = models.ForeignKey(Team, on_delete=models.CASCADE, related_name='home_games', null=True, blank=True)
    away_team = models.ForeignKey(Team, on_delete=models.CASCADE, related_name='away_games', null=True, blank=True)
    home_team_name = models.CharField(max_length=200, null=True, blank=True)
    away_team_name = models.CharField(max_length=200, null=True, blank=True)
    game_type = models.CharField(max_length=100, default='League')
    home_score = models.IntegerField(null=True, blank=True)
    away_score = models.IntegerField(null=True, blank=True)

    def __str__(self):
        return f"{self.title} on {self.date}"
class TuneUpGame(models.Model):
    team_name = models.CharField(max_length=200)
    date = models.DateField()
    description = models.TextField()
    phone_number = models.CharField(max_length=20)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"Tune-up: {self.team_name} on {self.date}"

class Draftee(models.Model):
    full_name = models.CharField(max_length=200)
    position = models.CharField(max_length=100)
    contact_info = models.CharField(max_length=200)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.full_name

class News(models.Model):
    title = models.CharField(max_length=500)
    category = models.CharField(max_length=100)
    summary = models.TextField()
    description = models.TextField(null=True, blank=True)
    image = models.TextField(null=True, blank=True) # Base64 string
    date = models.CharField(max_length=100) # e.g. "1 hour ago"
    is_main = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.title

class Standing(models.Model):
    team = models.ForeignKey(Team, on_delete=models.CASCADE, related_name='standing')
    played = models.IntegerField(default=0)
    wins = models.IntegerField(default=0)
    losses = models.IntegerField(default=0)
    points_for = models.IntegerField(default=0)
    points_against = models.IntegerField(default=0)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"Standing for {self.team.name}"

class SiteSetting(models.Model):
    key = models.CharField(max_length=100, unique=True)
    value = models.TextField()

    def __str__(self):
        return f"{self.key}: {self.value}"

class HeroImage(models.Model):
    image = models.TextField() # Base64 string or URL
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"Hero Image {self.id}"

class BallclubOfficer(models.Model):
    full_name = models.CharField(max_length=200)
    position = models.CharField(max_length=200)
    image = models.TextField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)


    def __str__(self):
        return f"{self.full_name} - {self.position}"

class Album(models.Model):
    title = models.CharField(max_length=200, blank=True, null=True)
    video_url = models.TextField() # Base64 or URL or embed code
    description = models.TextField(blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.title or f"Album {self.id}"
