import csv
import os
from datetime import datetime
from flask import Flask, render_template, request, redirect, url_for

app = Flask(__name__)

CSV_FILE = os.path.join(os.path.dirname(__file__), 'responses.csv')

CSV_HEADERS = [
    'timestamp',
    'full_name',
    'email',
    'country',
    'phone',
    'years_experience',
    'proficiency_level',
    'skills',
    'plugins_used',
    'plugins_other',
    'ai_experience',
    'ai_description',
    'hours_per_week',
    'start_date',
    'motivation',
    'portfolio_url',
]


def ensure_csv():
    if not os.path.exists(CSV_FILE):
        with open(CSV_FILE, 'w', newline='', encoding='utf-8') as f:
            writer = csv.DictWriter(f, fieldnames=CSV_HEADERS)
            writer.writeheader()


@app.route('/')
def index():
    return render_template('index.html')


@app.route('/submit', methods=['POST'])
def submit():
    errors = []

    required_fields = {
        'full_name': 'Full name',
        'email': 'Email address',
        'country': 'Country',
        'years_experience': 'Years of experience',
        'proficiency_level': 'Proficiency level',
        'ai_experience': 'AI/ML experience',
        'hours_per_week': 'Hours per week',
        'start_date': 'Start date',
        'motivation': 'Motivation',
    }

    for field, label in required_fields.items():
        if not request.form.get(field, '').strip():
            errors.append(f'{label} is required.')

    skills = request.form.getlist('skills')
    if not skills:
        errors.append('Please select at least one geospatial skill.')

    if errors:
        return render_template('index.html', errors=errors, form_data=request.form)

    plugins = request.form.getlist('plugins')

    row = {
        'timestamp': datetime.utcnow().strftime('%Y-%m-%d %H:%M:%S UTC'),
        'full_name': request.form.get('full_name', '').strip(),
        'email': request.form.get('email', '').strip(),
        'country': request.form.get('country', '').strip(),
        'phone': request.form.get('phone', '').strip(),
        'years_experience': request.form.get('years_experience', '').strip(),
        'proficiency_level': request.form.get('proficiency_level', '').strip(),
        'skills': '; '.join(skills),
        'plugins_used': '; '.join(plugins),
        'plugins_other': request.form.get('plugins_other', '').strip(),
        'ai_experience': request.form.get('ai_experience', '').strip(),
        'ai_description': request.form.get('ai_description', '').strip(),
        'hours_per_week': request.form.get('hours_per_week', '').strip(),
        'start_date': request.form.get('start_date', '').strip(),
        'motivation': request.form.get('motivation', '').strip(),
        'portfolio_url': request.form.get('portfolio_url', '').strip(),
    }

    ensure_csv()
    with open(CSV_FILE, 'a', newline='', encoding='utf-8') as f:
        writer = csv.DictWriter(f, fieldnames=CSV_HEADERS)
        writer.writerow(row)

    return redirect(url_for('thank_you'))


@app.route('/thank-you')
def thank_you():
    return render_template('thank_you.html')


if __name__ == '__main__':
    ensure_csv()
    app.run(debug=True)
