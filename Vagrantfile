Vagrant.configure("2") do |config|
  config.vm.box = ENV.fetch("QR_VAGRANT_BOX", "generic/ubuntu2204")
  config.vm.box_version = ENV.fetch("QR_VAGRANT_BOX_VERSION", "4.3.12")
  config.vm.hostname = "qr-attendance-linux"
  config.vm.synced_folder ".", "/vagrant", disabled: true

  config.vm.provider "hyperv" do |vm, override|
    vm.vmname = "qr-attendance-linux"
    vm.cpus = 2
    vm.memory = 2048
    vm.maxmemory = 4096
    switch_name = ENV["QR_VAGRANT_HYPERV_SWITCH"]
    if switch_name && !switch_name.empty?
      override.vm.network "private_network", type: "dhcp", bridge: switch_name
    end
  end

  config.vm.provider "virtualbox" do |vm|
    vm.name = "qr-attendance-linux"
    vm.cpus = 2
    vm.memory = 4096
  end

  legacy_box = config.vm.box == "generic/ubuntu2204" && config.vm.box_version == "4.3.12"
  config.vm.provision "shell",
    path: "vagrant/provision-docker.sh",
    env: { "QR_VAGRANT_DNSSEC_KSK_2024" => legacy_box ? "1" : "0" }
end
