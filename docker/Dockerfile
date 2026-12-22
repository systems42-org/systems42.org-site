# Full name: Podman may ask which registry a short name means.
FROM docker.io/library/ruby:3.4-slim

LABEL description="systems42.org Jekyll dev image"

RUN apt-get update && apt-get install -y --no-install-recommends \
      build-essential git libcurl4 \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /tmp/bundle

RUN gem install bundler:2.6.9

COPY Gemfile Gemfile.lock ./

RUN bundle config set path /usr/local/bundle \
    && bundle install --frozen --jobs 4 --retry 3 \
    && mkdir -p /opt/site-deps \
    && sha256sum Gemfile.lock | awk '{ print $1 }' > /opt/site-deps/.gemfile-lock.sha256

COPY docker/jekyll-entrypoint.sh /usr/local/bin/jekyll-entrypoint
RUN chmod +x /usr/local/bin/jekyll-entrypoint

# New cache volumes take these permissions, so any user can write to them
# (docker/engine.sh runs Docker on Linux as the calling user).
RUN mkdir -p /site/.jekyll-cache /site/.sass-cache \
    && chmod 1777 /site/.jekyll-cache /site/.sass-cache

WORKDIR /site

EXPOSE 4242

ENTRYPOINT ["jekyll-entrypoint"]
CMD ["bundle", "exec", "jekyll", "serve", "--host", "0.0.0.0", "--port", "4242", "--watch"]
