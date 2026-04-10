import os
import django

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'core.settings')
django.setup()

from rosters.models import SiteSetting

SiteSetting.objects.get_or_create(key='hero_alert', defaults={'value': 'SEASON 4 • Coming Soon'})
print("Seeded 'hero_alert' settings.")
