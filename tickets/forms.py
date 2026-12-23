from django import forms
from .models import Ticket, Comment
class TicketForm(forms.ModelForm):
    class Meta:
        model=Ticket
        fields=["title","description","priority"]
        widgets={"description":forms.Textarea(attrs={"rows":5})}
class StatusForm(forms.ModelForm):
    class Meta:
        model=Ticket
        fields=["status","priority"]
class CommentForm(forms.ModelForm):
    class Meta:
        model=Comment
        fields=["body"]
        labels={"body":"Add a comment"}
        widgets={"body":forms.Textarea(attrs={"rows":3})}
