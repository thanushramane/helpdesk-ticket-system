from django.contrib import admin
from django.contrib.auth import views as auth_views
from django.urls import path
from tickets import views
urlpatterns=[
 path("admin/",admin.site.urls),path("accounts/login/",auth_views.LoginView.as_view(),name="login"),
 path("accounts/logout/",auth_views.LogoutView.as_view(),name="logout"),
 path("accounts/register/",views.register,name="register"),
 path("",views.dashboard,name="dashboard"),path("tickets/new/",views.create_ticket,name="create_ticket"),
 path("tickets/<int:pk>/",views.detail,name="detail"),
]
