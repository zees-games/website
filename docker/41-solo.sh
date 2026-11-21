#!/bin/sh
# Run by the nginx image's entrypoint before nginx starts (docker-entrypoint.d).
# Writes the include behind `/api/play/<slug>`, the route the Play Solo button
# asks how to start a game in the browser: a proxy to TMC's hotspot play API
# (TMC_API_URL) carrying TMC_HOTSPOT_TOKEN, so the token stays on the server.
# With the token unset (or either value malformed) the route answers 503 and
# Play Solo says solo play is unavailable here; Quick Play does not need it.
set -eu

out=/etc/nginx/solo.conf
umask 077
: > "$out"

api="${TMC_API_URL:-https://moddingcommunity.com}"
api="${api%/}"
token="${TMC_HOTSPOT_TOKEN:-}"

off() {
    cat > "$out" <<'CONF'
location ~ ^/api/play/ {
    default_type application/json;
    add_header Cache-Control "no-store" always;
    return 503 '{"ok":false,"code":"solo_off"}';
}
CONF
}

if [ -z "$token" ]; then
    echo "$0: TMC_HOTSPOT_TOKEN unset, Play Solo off"
    off
    exit 0
fi

# Both land inside nginx strings: an http(s) origin without quotes, spaces or
# a path, and a token of URL-safe characters only. The token is never echoed.
if ! printf '%s' "$api" | grep -Eq '^https?://[A-Za-z0-9.-]+(:[0-9]+)?$' \
    || ! printf '%s' "$token" | grep -Eq '^[A-Za-z0-9._~+/=-]+$'; then
    echo "$0: TMC_API_URL must be an http(s) origin and TMC_HOTSPOT_TOKEN plain characters, Play Solo off" >&2
    off
    exit 0
fi

# A variable proxy_pass resolves TMC's host per request, so nginx starts even
# while TMC's DNS does not answer; the resolver is the container's own.
resolver=$(awk '/^nameserver/ { print $2; exit }' /etc/resolv.conf)
case "$resolver" in *:*) resolver="[$resolver]" ;; esac

cat > "$out" <<CONF
resolver ${resolver:-127.0.0.11} valid=300s ipv6=off;
location ~ ^/api/play/(?<zg_app>[a-z0-9-]{1,64})\$ {
    limit_except GET { deny all; }
    set \$zg_tmc "$api";
    proxy_pass \$zg_tmc/api/app/v1/hotspot/play?app=\$zg_app;
    proxy_ssl_server_name on;
    proxy_set_header Authorization "Bearer $token";
    proxy_set_header Accept "application/json";
    proxy_set_header Cookie "";
    proxy_hide_header Set-Cookie;
    proxy_connect_timeout 10s;
    proxy_read_timeout 30s;
    add_header Cache-Control "no-store" always;
    add_header X-Content-Type-Options "nosniff" always;
}
location ~ ^/api/play/ {
    default_type application/json;
    return 404 '{"ok":false,"code":"not_found"}';
}
CONF
echo "$0: Play Solo on ($api)"
