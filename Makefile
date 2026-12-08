


all: up

build:
	docker compose build

up:
	docker compose up -d --build

down:
	docker compose down

clean:
	docker compose down --rmi all

fclean:
	docker compose down --rmi all -v

re: clean up

.PHONY: all build up down clean fclean re
