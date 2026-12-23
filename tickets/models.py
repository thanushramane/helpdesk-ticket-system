from django.conf import settings
from django.db import models
class Ticket(models.Model):
    class Status(models.TextChoices):
        OPEN="OPEN","Open"
        IN_PROGRESS="IN_PROGRESS","In progress"
        RESOLVED="RESOLVED","Resolved"
    class Priority(models.TextChoices):
        LOW="LOW","Low"
        NORMAL="NORMAL","Normal"
        HIGH="HIGH","High"
    title=models.CharField(max_length=150)
    description=models.TextField(max_length=3000)
    owner=models.ForeignKey(settings.AUTH_USER_MODEL,on_delete=models.CASCADE,related_name="tickets")
    priority=models.CharField(max_length=10,choices=Priority.choices,default=Priority.NORMAL)
    status=models.CharField(max_length=20,choices=Status.choices,default=Status.OPEN)
    created=models.DateTimeField(auto_now_add=True)
    updated=models.DateTimeField(auto_now=True)
    class Meta:
        ordering=["-updated"]
    def __str__(self): return self.title
class Comment(models.Model):
    ticket=models.ForeignKey(Ticket,on_delete=models.CASCADE,related_name="comments")
    author=models.ForeignKey(settings.AUTH_USER_MODEL,on_delete=models.CASCADE)
    body=models.TextField(max_length=2000)
    created=models.DateTimeField(auto_now_add=True)
    class Meta:
        ordering=["created"]
