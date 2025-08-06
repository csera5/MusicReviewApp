# Django Project Setup

## Project Description

This project is a Django-based application that includes the following packages:
- Django (5.1.2)
- Django REST Framework
- Spotipy for Spotify integration
- MySQL connector
- Redis for caching

---

## Prerequisites

### Install MySQL

```bash
brew install mysql
mysql --version
```

### Install PostgreSQL
```bash
brew install postgresql
```

Verify
```bash
mysql --version
```

### Install Redis
```bash
brew install redis
brew services start redis
redis-server --version
```

### Clone repository & go to backend dir
```bash
cd backend
```

### Create VENV
```bash
python3 -m venv djangoenv
```

### Activate VENV
```bash
source djangoenv/bin/activate
```
### Install pip packges needed for project
```bash
pip install -r requirements.txt
```

### Setup local Django DB
```bash
mysql -u root -p
CREATE DATABASE your_database_name;
```

### Update Database Credentials in settings.py
In the DATABASES section of settings.py, update the credentials:
```bash
DATABASES = {
    'default': {
        'ENGINE': 'django.db.backends.mysql',
        'NAME': 'your_database_name',
        'USER': 'your_mysql_user',
        'PASSWORD': 'your_mysql_password',
        'HOST': 'localhost',
        'PORT': '3306',
    }
}
```

### Run Database Migrations
```bash
python manage.py migrate
```
### Start the Development Server
```bash
python manage.py runserver
```

Deactivate VENV as needed
```bash
deactivate
```

### Connect to DB
```bash
mysql -h cs542.czgqyq6aslj1.us-east-2.rds.amazonaws.com -u cs542db -p
```

### AWS RDS Connect Info

DB Name
```bash
cs542
```

User
```bash
cs542db
```

Password
```bash
cs542Fall2024
```
Host
```bash
cs542.czgqyq6aslj1.us-east-2.rds.amazonaws.com
```
Port
```bash
3306
```
