from django.contrib.auth import login
from django.contrib.auth.decorators import login_required
from django.contrib.auth.forms import UserCreationForm
from django.contrib import messages
from django.db.models import Q
from django.shortcuts import get_object_or_404,redirect,render
from django.http import HttpResponseForbidden,HttpResponseBadRequest
from .forms import TicketForm,StatusForm,CommentForm
from .models import Ticket
def register(request):
    if request.user.is_authenticated: return redirect("dashboard")
    form=UserCreationForm(request.POST if request.method=="POST" else None)
    if request.method=="POST" and form.is_valid():
        login(request,form.save())
        return redirect("dashboard")
    return render(request,"registration/register.html",{"form":form})
def visible(user):
    base=Ticket.objects.select_related("owner")
    return base if user.is_staff else base.filter(owner=user)
@login_required
def dashboard(request):
    base=visible(request.user)
    counts={s:base.filter(status=s).count() for s in Ticket.Status.values}
    query=request.GET.get("q","").strip()[:100]
    status=request.GET.get("status","")
    rows=base
    if query: rows=rows.filter(Q(title__icontains=query)|Q(description__icontains=query))
    if status in Ticket.Status.values: rows=rows.filter(status=status)
    return render(request,"tickets/dashboard.html",{"tickets":rows,"counts":counts,"total":sum(counts.values()),"query":query,"current_status":status,"statuses":Ticket.Status.choices})
@login_required
def create_ticket(request):
    form=TicketForm(request.POST if request.method=="POST" else None)
    if request.method=="POST" and form.is_valid():
        ticket=form.save(commit=False);ticket.owner=request.user;ticket.save()
        messages.success(request,"Ticket created.")
        return redirect("detail",pk=ticket.pk)
    return render(request,"tickets/create.html",{"form":form})
@login_required
def detail(request,pk):
    ticket=get_object_or_404(visible(request.user),pk=pk)
    status_form=StatusForm(instance=ticket); comment_form=CommentForm()
    if request.method=="POST":
        action=request.POST.get("action")
        if action=="status":
            if not request.user.is_staff:return HttpResponseForbidden("Only support staff can update status.")
            status_form=StatusForm(request.POST,instance=ticket)
            if status_form.is_valid():
                status_form.save();messages.success(request,"Ticket updated.")
                return redirect("detail",pk=pk)
        elif action=="comment":
            comment_form=CommentForm(request.POST)
            if comment_form.is_valid():
                comment=comment_form.save(commit=False);comment.ticket=ticket;comment.author=request.user;comment.save()
                messages.success(request,"Comment added.")
                return redirect("detail",pk=pk)
        else:return HttpResponseBadRequest("Unknown action")
    return render(request,"tickets/detail.html",{"ticket":ticket,"status_form":status_form,"comment_form":comment_form,"comments":ticket.comments.select_related("author")})
