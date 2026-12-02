#!/usr/bin/env bash
set -euo pipefail

if [[ $(id -u) -ne 0 || ! -d /run/systemd/system ]]; then
    echo "Run this provisioner as root inside the Vagrant Ubuntu guest." >&2
    exit 1
fi

. /etc/os-release
if [[ $ID != ubuntu ]]; then
    echo "The Docker APT repository setup requires an Ubuntu guest." >&2
    exit 1
fi

export DEBIAN_FRONTEND=noninteractive
if [[ ${QR_VAGRANT_DNSSEC_KSK_2024:-0} == 1 ]]; then
    # The pinned Jammy box predates the IANA KSK-2024 root rollover.
    anchor_file=/etc/dnssec-trust-anchors.d/qr-iana-ksk-2024.positive
    anchor='. IN DS 38696 8 2 683D2D0ACB8C9B712A1948B27F741219298D0A450D612C483AF444A4C0FB2B16'
    if [[ ! -f $anchor_file || $(<"$anchor_file") != "$anchor" ]]; then
        install -d -m 0755 /etc/dnssec-trust-anchors.d
        printf '%s\n' "$anchor" >"$anchor_file"
        systemctl restart systemd-resolved
    fi
fi

apt_get=(apt-get -o Acquire::Retries=1 -o Acquire::https::Timeout=25)
"${apt_get[@]}" -o APT::Update::Error-Mode=any update
apt-get install -y --no-install-recommends ca-certificates curl
install -m 0755 -d /etc/apt/keyrings
curl --fail --silent --show-error --location https://download.docker.com/linux/ubuntu/gpg \
    --output /etc/apt/keyrings/docker.asc
chmod a+r /etc/apt/keyrings/docker.asc

cat >/etc/apt/sources.list.d/docker.sources <<EOF
Types: deb
URIs: https://download.docker.com/linux/ubuntu
Suites: ${UBUNTU_CODENAME:-$VERSION_CODENAME}
Components: stable
Architectures: $(dpkg --print-architecture)
Signed-By: /etc/apt/keyrings/docker.asc
EOF

"${apt_get[@]}" -o APT::Update::Error-Mode=any update
apt-get install -y --no-install-recommends docker-ce docker-ce-cli containerd.io \
    docker-buildx-plugin docker-compose-plugin
systemctl enable --now docker
systemctl is-active docker
docker compose version
