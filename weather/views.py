import os
import requests
from django.http import JsonResponse
from django.conf import settings
from django.views.decorators.http import require_GET
from django.views.decorators.csrf import csrf_exempt

@csrf_exempt
@require_GET
def current_weather(request):
    city = request.GET.get('city', 'London')  # default city

    api_key = settings.OPENWEATHER_API_KEY
    if not api_key:
        return JsonResponse(
            {'error': 'OpenWeather API key not configured'},
            status=500
        )

    # OpenWeatherMap current weather endpoint (metric = Celsius)
    url = 'https://api.openweathermap.org/data/2.5/weather'
    params = {
        'q': city,
        'appid': api_key,
        'units': 'metric'
    }

    try:
        response = requests.get(url, params=params, timeout=5)
        response.raise_for_status()
        data = response.json()

        # Transform data to a clean format for frontend
        result = {
            'city': data.get('name'),
            'country': data.get('sys', {}).get('country'),
            'temperature': data.get('main', {}).get('temp'),
            'feels_like': data.get('main', {}).get('feels_like'),
            'humidity': data.get('main', {}).get('humidity'),
            'pressure': data.get('main', {}).get('pressure'),
            'wind_speed': data.get('wind', {}).get('speed'),
            'weather_main': data['weather'][0]['main'] if data.get('weather') else None,
            'weather_description': data['weather'][0]['description'] if data.get('weather') else None,
            'icon': data['weather'][0]['icon'] if data.get('weather') else None,
        }

        return JsonResponse(result, status=200)

    except requests.exceptions.HTTPError as e:
        return JsonResponse({'error': 'City not found or invalid request'}, status=404)
    except Exception as e:
        return JsonResponse({'error': 'Something went wrong'}, status=500)
