from django.test import TestCase
from django.contrib.auth import get_user_model
from django.urls import reverse
from .models import Ticket,Comment
class TicketTests(TestCase):
    def setUp(self):
        User=get_user_model()
        self.owner=User.objects.create_user(username="owner",password="test-password-A90!")
        self.other=User.objects.create_user(username="other",password="test-password-A90!")
        self.staff=User.objects.create_user(username="staff",password="test-password-A90!",is_staff=True)
        self.ticket=Ticket.objects.create(title="Laptop issue",description="Screen problem",owner=self.owner)
        self.url=reverse("detail",args=[self.ticket.pk])
    def test_requires_login(self):
        self.assertEqual(self.client.get(reverse("dashboard")).status_code,302)
    def test_create_and_comment(self):
        self.client.force_login(self.owner)
        response=self.client.post(reverse("create_ticket"),{"title":"VPN","description":"No access","priority":"HIGH"})
        self.assertEqual(response.status_code,302)
        self.assertEqual(Ticket.objects.get(title="VPN").owner,self.owner)
        self.assertEqual(self.client.post(self.url,{"action":"comment","body":"More details"}).status_code,302)
        self.assertEqual(Comment.objects.get().author,self.owner)
    def test_owner_isolation(self):
        self.client.force_login(self.other)
        self.assertEqual(self.client.get(self.url).status_code,404)
        self.assertEqual(self.client.post(self.url,{"action":"comment","body":"Unauthorized"}).status_code,404)
        self.assertNotContains(self.client.get(reverse("dashboard")),"Laptop issue")
    def test_role_permissions(self):
        self.client.force_login(self.owner)
        self.assertEqual(self.client.post(self.url,{"action":"status","status":"RESOLVED","priority":"HIGH"}).status_code,403)
        self.client.force_login(self.staff)
        self.assertEqual(self.client.post(self.url,{"action":"status","status":"RESOLVED","priority":"HIGH"}).status_code,302)
        self.ticket.refresh_from_db()
        self.assertEqual(self.ticket.status,"RESOLVED")
    def test_invalid_fields(self):
        self.client.force_login(self.owner)
        self.assertContains(self.client.post(reverse("create_ticket"),{"title":"","description":"","priority":"UNKNOWN"}),"This field is required")
