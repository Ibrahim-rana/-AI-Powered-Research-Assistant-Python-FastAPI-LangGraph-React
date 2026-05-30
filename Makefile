install:
	cd backend && pip install -r requirements.txt
	cd frontend && npm install

dev-backend:
	cd backend && bash start.sh

dev-frontend:
	cd frontend && npm run dev

dev: 
	make dev-backend & make dev-frontend
