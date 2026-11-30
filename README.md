# DailyWord – Tamil Catholic Daily Mass Readings

Premium React/Vite and Spring Boot reading experience for Tamil Catholic Mass readings.

## Important content policy

No free documented REST source was found that licenses complete Tamil Catholic daily Mass text for redistribution. This project deliberately does **not** scrape or manufacture readings. It embeds Catholic Gallery's official Tamil widget (which preserves its attribution and own date navigation) and provides a database-backed API for text obtained under a written licence or from an authorized provider.

Catholic Gallery documents its Tamil widget and requires its content/attribution to remain intact: https://www.catholicgallery.org/widget/free-mass-readings-widget-for-your-website-or-blog/

## Run locally

Frontend: `cd frontend; npm install; npm run dev`

Backend: configure `SPRING_DATASOURCE_URL`, `SPRING_DATASOURCE_USERNAME`, and `SPRING_DATASOURCE_PASSWORD`, then `cd backend/dailyword; ./mvnw spring-boot:run`.

Set `VITE_API_BASE_URL=https://your-api.example/api` in Vercel and `CORS_ALLOWED_ORIGINS=https://your-site.vercel.app` in Render. The database's `daily_readings` and `reading_sections` tables preserve source name, source URL, licence note, references, and exact licensed content. The Vercel configuration intentionally has no placeholder proxy URL; use the Vercel environment variable for the deployed Render API URL.

Render checks `/actuator/health`. The Docker image builds the Spring Boot service with Maven and runs it on Render's supplied `PORT`.
