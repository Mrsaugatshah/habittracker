from django.shortcuts import render

# Create your views here.

from .models import Habit

def home(request):
    habits = Habit.objects.all()
    return render(request, 'home.html', {'habits': habits})