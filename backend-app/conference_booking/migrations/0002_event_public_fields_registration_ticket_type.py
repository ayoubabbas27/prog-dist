from django.db import migrations, models


class Migration(migrations.Migration):

    dependencies = [
        ('conference_booking', '0001_initial'),
    ]

    operations = [
        migrations.AddField(
            model_name='event',
            name='category',
            field=models.CharField(choices=[('Technology', 'Technology'), ('Design', 'Design'), ('Development', 'Development'), ('Business', 'Business'), ('Marketing', 'Marketing')], default='Technology', max_length=50),
        ),
        migrations.AddField(
            model_name='event',
            name='price',
            field=models.DecimalField(decimal_places=2, default=0, max_digits=10),
        ),
        migrations.AddField(
            model_name='event',
            name='image',
            field=models.URLField(blank=True, default=''),
        ),
        migrations.AddField(
            model_name='registration',
            name='ticket_type',
            field=models.CharField(choices=[('standard', 'Standard'), ('vip', 'VIP'), ('online', 'Online')], default='standard', max_length=20),
        ),
    ]