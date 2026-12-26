# The API's image: the devtab-api binary (api/), listening on 8080 (public)
# and 8081 (internal). Build from the repository's root:
#
#   docker build -f api/Dockerfile -t devtab-api .
#
# .github/workflows/api-image.yml publishes it for linux/arm64 on a native
# arm runner. Settings are DEVTAB_* environment variables and secrets are
# files (*_FILE), both the deployment's: nothing secret is baked in. The
# image carries config/plans.toml and config/key-plan.json, the defaults of
# `devtab-api admin plans …` and `admin keys …`, run from /app.
#
# The release and its commit are build arguments, from the tag
# (api/src/versions.rs); a build without them says `dev`:
#
#   --build-arg DEVTAB_BUILD_VERSION=0.1.0 --build-arg DEVTAB_BUILD_SHA=<sha>

ARG RUST_VERSION=1.94.1

# The crates the API is built on, compiled with an empty API in its place: a
# layer that changes only with Cargo.lock, the manifests or the toolchain, so
# that a build whose cache has it (.github/workflows/ci.yml) compiles the API
# alone. The empty API's own output goes: Cargo tells what is new by the
# files' times, and a checkout's may be older than it.
FROM rust:${RUST_VERSION}-slim-bookworm AS crates
WORKDIR /src
ENV CARGO_TERM_COLOR=never
COPY rust-toolchain.toml Cargo.toml Cargo.lock ./
COPY api/Cargo.toml ./api/
RUN --mount=type=cache,target=/usr/local/cargo/registry,sharing=locked \
    mkdir api/src && touch api/src/lib.rs && echo 'fn main() {}' > api/src/main.rs \
    && cargo build --locked --release -p devtab-api --bin devtab-api \
    && cargo clean --release -p devtab-api \
    && rm -r api/src

FROM crates AS build
# Queries are checked against .sqlx/, not a live database.
ENV SQLX_OFFLINE=true
COPY clippy.toml LICENSE.md ./
COPY .sqlx ./.sqlx
COPY api ./api
COPY config ./config
COPY mail/listmonk ./mail/listmonk
COPY contract ./contract
ARG DEVTAB_BUILD_VERSION=dev
ARG DEVTAB_BUILD_SHA=dev
RUN --mount=type=cache,target=/usr/local/cargo/registry,sharing=locked \
    cargo build --locked --release -p devtab-api --bin devtab-api \
    && cp target/release/devtab-api /devtab-api \
    && rm -r target

# glibc and CA roots, no shell; runs as UID/GID 65532.
FROM gcr.io/distroless/cc-debian12:nonroot
WORKDIR /app
COPY --from=build /devtab-api /usr/local/bin/devtab-api
COPY --from=build /src/config/plans.toml /src/config/key-plan.json ./config/
USER 65532:65532
EXPOSE 8080 8081
ENTRYPOINT ["/usr/local/bin/devtab-api"]
CMD ["serve"]
