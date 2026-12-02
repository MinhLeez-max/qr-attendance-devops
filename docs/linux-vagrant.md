# Linux VM with Vagrant

## Windows host requirements

The Vagrant guest uses Ubuntu 22.04 and 2 virtual CPUs. Hyper-V starts with 2 GiB RAM and allows up to 4 GiB. VirtualBox allocates 4 GiB. On a 16 GiB host, run one VM for the exercise. Check permission and provider availability before starting a VM. Hyper-V uses an existing virtual switch and obtains an address via DHCP. The guest does not depend on a host synced folder. [Hyper-V usage](https://developer.hashicorp.com/vagrant/docs/providers/hyperv/usage) · [Hyper-V networking limits](https://developer.hashicorp.com/vagrant/docs/providers/hyperv/limitations)

From a PowerShell session with Hyper-V permissions, inspect the host storage paths and available switches:

```powershell
vagrant --version
Get-VMSwitch
Get-VMHost | Select-Object VirtualMachinePath, VirtualHardDiskPath
```

Before downloading a box, check free space on the box cache drive and the drive where the provider creates VM disks. The lab stores the box cache in the repository's ignored `tmp/vagrant-home` directory. Vagrant 2.4.9 imports Hyper-V guest disks into the machine data directory under `.vagrant` by default. The default box is `generic/ubuntu2204` at `4.3.12`. If using a different trusted Ubuntu box, set both `QR_VAGRANT_BOX` and `QR_VAGRANT_BOX_VERSION` to a version available for the selected provider. [Box publisher](https://github.com/lavabit/robox) · [Hyper-V import implementation](https://github.com/hashicorp/vagrant/blob/v2.4.9/plugins/providers/hyperv/action/import.rb)

## Start and inspect the guest

```powershell
$env:VAGRANT_HOME = Join-Path (Get-Location) 'tmp\vagrant-home'
$env:QR_VAGRANT_HYPERV_SWITCH = 'Default Switch'
vagrant validate
vagrant up --provider=hyperv
vagrant ssh-config
vagrant ssh -c 'id; ip -brief address; systemctl is-active docker; sudo docker compose version'
```

The provisioner installs Docker Engine and Compose from Docker's signed Ubuntu repository, then enables the Docker systemd service. Run Docker commands with `sudo` in the guest. [Docker Engine for Ubuntu](https://docs.docker.com/engine/install/ubuntu/)

For the pinned Jammy box, the provisioner also configures IANA's KSK-2024 root trust anchor because the box predates the 2026 rollover. DNSSEC validation stays enabled. If using a newer box, its normal system updates manage the trust anchor. [IANA trust anchors and rollover](https://www.iana.org/dnssec/files) · [systemd trust anchor format](https://www.freedesktop.org/software/systemd/man/latest/dnssec-trust-anchors.d.html)

## Run the application smoke test over SSH

Use an archive from a Git revision that contains the Linux smoke script. This transfers tracked source without sharing local environment files.

```powershell
New-Item -ItemType Directory -Force tmp | Out-Null
git archive --format=tar --output=tmp/qr-attendance-source.tar HEAD
vagrant upload tmp/qr-attendance-source.tar /tmp/qr-attendance-source.tar
vagrant ssh -c 'source_dir=$(mktemp -d); tar -xf /tmp/qr-attendance-source.tar -C "$source_dir" && sudo env COMPOSE_PARALLEL_LIMIT=1 bash "$source_dir/scripts/smoke-linux.sh"'
```

The smoke script generates temporary process credentials and starts a private Compose project with PostgreSQL on tmpfs and no published ports. It waits for migration and the four service health checks, verifies Nginx and the proxied API, and removes the test containers and networks. To run the regular stack in the guest, follow the [Compose configuration](docker-compose.md). The default frontend binds to guest loopback. Use an SSH local port forward if accessing it from Windows.

## Lesson 10 verification

On 02/12/2026, `ruby -c Vagrantfile` and `bash -n` on both shell scripts passed. Running `bash scripts/smoke-linux.sh` from Ubuntu 26.04.1 LTS in WSL with Docker Engine 29.8.0 and Compose 5.5.1 passed in project `qr-attendance-linux-c871fc31`. Prisma migration exited 0, all four services became healthy, and Nginx returned the expected API response. The run published no ports and removed its test containers and networks.

The WSL run used Docker Desktop integration. A separate run then passed on the actual Hyper-V guest:

| Check | Result |
|---|---|
| Windows installer | Vagrant 2.4.9 installed from the official SHA-256-verified MSI. The installer requested a Windows restart (3010), which remained deferred. |
| Validation and box | Elevated `vagrant validate` passed. Vagrant verified the checksum for `generic/ubuntu2204` 4.3.12, Hyper-V amd64, cached on D. |
| Boot and SSH | Guest Ubuntu 22.04.3 LTS booted with 2 vCPUs, about 1.9 GiB visible RAM and 53 GiB available guest disk before the application build. It obtained an address on Default Switch, and SSH ran as the `vagrant` user. The guest VHDX was under the repository's ignored `.vagrant` directory on D. |
| Provisioning | After the DNSSEC trust-anchor update, the provisioner installed Docker Engine 29.10.1 and Compose v5.8.1. `systemctl is-active docker` returned `active`. |
| Application | Project `qr-attendance-linux-8e275124` built sequentially in the guest, ran Prisma migration, reported four healthy services and returned the expected API response through Nginx. The smoke script removed its containers and networks, and `vagrant halt` completed. |

The first import needed an explicit memory ceiling. The first boot attempt could not allocate 4 GiB on the host, so the confirmed VM was tested with 2 GiB startup RAM and a 4 GiB ceiling. The VirtualBox provider was configured but has not been run.
