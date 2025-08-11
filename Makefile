.PHONY: up down logs reset clean

up:
	cd docker && docker-compose up -d

down:
	cd docker && docker-compose down

logs:
	cd docker && docker-compose logs -f

reset:
	cd docker && docker-compose down -v && docker-compose up -d

ps:
	cd docker && docker-compose ps

db-shell:
	docker exec -it arrakis-postgres psql -U arrakis -d arrakis_spice

redis-shell:
	docker exec -it arrakis-redis redis-cli