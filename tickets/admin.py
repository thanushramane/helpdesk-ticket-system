from django.contrib import admin
from .models import Ticket,Comment
@admin.register(Ticket)
class TicketAdmin(admin.ModelAdmin):
    list_display=("id","title","owner","priority","status","updated")
    list_filter=("status","priority")
    search_fields=("title","description","owner__username")
admin.site.register(Comment)
