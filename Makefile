.DEFAULT_GOAL := help

# Fixed local dev port for this site, so it can run next to the other 42-family
# dev servers (arc42.org uses 4200).
SITE_PORT ?= 4242
# The browser listens here for live reload. The page asks for this port, so it is
# the same outside the container.
RELOAD_PORT := 35742

# Docker or Podman: docker/engine.sh finds the one that runs, Docker first.
# To choose yourself: make dev SITE_ENGINE=podman
export SITE_ENGINE
ENGINE    := docker/engine.sh
IMAGE     := systems42-site:latest
CONTAINER := systems42-site-dev
CACHES    := systems42-site-jekyll-cache systems42-site-sass-cache
RUN       := $(ENGINE) run --rm --init -v "$(CURDIR)":/site \
	-v systems42-site-jekyll-cache:/site/.jekyll-cache \
	-v systems42-site-sass-cache:/site/.sass-cache

# Removes the dev container from both engines: it may run in the one that
# docker/engine.sh does not pick now.
REMOVE_DEV = for e in docker podman $(SITE_ENGINE); do $$e rm -f $(CONTAINER) >/dev/null 2>&1 || true; done

.PHONY: help dev build stop site flyer check-links lock clean update shell logs

help: ## Show this help
	@grep -E '^[a-zA-Z_-]+:.*?## .*$$' $(MAKEFILE_LIST) | sort | awk 'BEGIN {FS = ":.*?## "}; {printf "  \033[36m%-12s\033[0m %s\n", $$1, $$2}'
	@echo ""
	@echo "  Docker or Podman: make picks the one that runs, Docker first."
	@echo "  To choose:  make dev SITE_ENGINE=podman   (or SITE_ENGINE=docker)"
	@echo "  Now in use: $$($(ENGINE) 2>/dev/null || echo 'none, start Docker or Podman')"

dev: build ## Start the local Jekyll dev server with live reload (http://localhost:4242)
	@$(REMOVE_DEV)
	@holder=$$($(ENGINE) ps --format '{{.Names}} {{.Ports}}' | awk '/:$(SITE_PORT)->/ { print $$1; exit }'); \
	if [ -n "$$holder" ]; then \
		echo "==> Port $(SITE_PORT) is already in use by container $$holder. Stop it first: $$($(ENGINE)) stop $$holder"; \
		exit 1; \
	fi
	@echo "==> Open http://localhost:$(SITE_PORT)  (not http://0.0.0.0:$(SITE_PORT), Firefox refuses that)"
	$(RUN) --name $(CONTAINER) --stop-signal SIGINT -p $(SITE_PORT):$(SITE_PORT) -p $(RELOAD_PORT):$(RELOAD_PORT) -e JEKYLL_ENV=development $(IMAGE) \
		bundle exec jekyll serve --host 0.0.0.0 --port $(SITE_PORT) --watch --livereload --livereload-port $(RELOAD_PORT) --force_polling

build: Gemfile.lock ## Build the dev image (systems42-site:latest) from the Gemfile-pinned gems
	$(ENGINE) build -t $(IMAGE) -f docker/Dockerfile .

stop: ## Stop and remove the running dev container
	@$(REMOVE_DEV)

site: build ## Generate the static site into _site/ (production settings)
	$(RUN) -e JEKYLL_ENV=production $(IMAGE) bundle exec jekyll build

flyer: site node_modules ## Print the flyers (_flyers/) to PDF into _site/assets/ (needs Node; installs Playwright on first run)
	npm run flyer

# Playwright and its headless Chromium for `make flyer`; reinstalled when package-lock.json changes.
node_modules: package-lock.json
	npm ci
	npx playwright install --only-shell chromium
	@touch node_modules

check-links: flyer ## Validate internal links, images and HTML in the built _site (html-proofer)
	$(RUN) $(IMAGE) bundle exec htmlproofer ./_site --disable-external --allow-hash-href --ignore-urls '/^\/privacy\/|^\/imprint\//'

# `lock` and `update` use the plain ruby image, not the dev image: that one cannot
# be built while Gemfile.lock does not match an edited Gemfile.
BUNDLE_LOCK = $(ENGINE) run --rm -v "$(CURDIR)":/site -w /site docker.io/library/ruby:3.4-slim \
	sh -c "gem install bundler:2.6.9 >/dev/null && bundle lock $(1)"

lock: ## Bring Gemfile.lock in line with the Gemfile, keeping gem versions where possible
	$(call BUNDLE_LOCK)

update: ## Update all gems in Gemfile.lock to their latest allowed versions
	$(call BUNDLE_LOCK,--update)

Gemfile.lock:
	$(MAKE) lock

clean: ## Remove generated _site and the cache volumes (a full reset)
	rm -rf _site .sass-cache .jekyll-cache .jekyll-metadata
	@$(REMOVE_DEV)
	-$(ENGINE) volume rm -f $(CACHES)

shell: build ## Open a shell inside the dev container
	$(RUN) -it $(IMAGE) bash

logs: ## Tail logs from the running dev container
	$(ENGINE) logs -f $(CONTAINER)
