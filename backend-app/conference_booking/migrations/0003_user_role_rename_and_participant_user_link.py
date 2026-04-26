from django.db import migrations, models
import django.db.models.deletion


def migrate_viewer_role_to_user(apps, schema_editor):
    User = apps.get_model('conference_booking', 'User')
    User.objects.filter(role='viewer').update(role='user')


class Migration(migrations.Migration):

    dependencies = [
        ('conference_booking', '0002_event_public_fields_registration_ticket_type'),
    ]

    operations = [
        migrations.AlterField(
            model_name='user',
            name='role',
            field=models.CharField(
                choices=[('admin', 'Admin / Editor'), ('user', 'User')],
                default='user',
                max_length=10,
            ),
        ),
        migrations.AddField(
            model_name='participant',
            name='user',
            field=models.OneToOneField(
                blank=True,
                null=True,
                on_delete=django.db.models.deletion.SET_NULL,
                related_name='participant_profile',
                to='conference_booking.user',
            ),
        ),
        migrations.RunPython(migrate_viewer_role_to_user, migrations.RunPython.noop),
    ]
