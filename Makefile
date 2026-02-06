.PHONY: build
build:
	@echo "Building ts code..."
	rm -rf dist
	pnpm tsc -p tsconfig.build.json

.PHONY: test
test:
	NODE_OPTIONS=--require\ ./tests/os-cpus-patch.cjs TS_NODE_PROJECT=tsconfig.test.json pnpm nyc -a --concurrency 1 --reporter=html --reporter=text \
		ts-mocha \
		--require jsdom-global/register \
		"tests/**/*.test.ts" \
		--timeout 300000 \
		--exit

.PHONY: lint
lint:
	@echo "Linting code..."
	./node_modules/.bin/eslint ./src --ext .js,.ts
