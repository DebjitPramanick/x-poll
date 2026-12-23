.PHONY: dev client server

dev:
	@make -j2 client server

client:
	cd client && npm run dev -- --port 8001

server:
	cd server && . .venv/bin/activate && ENVIRONMENT=development uvicorn app.main:app --reload --port 8000 --log-config logging_config.json --no-access-log