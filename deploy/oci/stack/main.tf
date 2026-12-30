variable "tenancy_ocid" { type = string }
variable "region" { type = string }
variable "compartment_ocid" { type = string }
variable "ssh_public_key" {
  type        = string
  description = "Operator's SSH public key. Never paste a private key."
  validation {
    condition     = can(regex("^ssh-(ed25519|rsa) [A-Za-z0-9+/=]+( [^\\r\\n]*)?$", trimspace(var.ssh_public_key)))
    error_message = "Use one Ed25519 or RSA public key."
  }
}
variable "operator_ipv4" {
  type        = string
  description = "Single public IPv4 address for SSH, without the subnet suffix."
  validation {
    condition     = can(cidrnetmask("${var.operator_ipv4}/32"))
    error_message = "Use a single IPv4 address."
  }
}
variable "free_capacity_confirmed" {
  type        = bool
  default     = false
  description = "Confirm Always Free eligibility and unused capacity for A1, 1 OCPU, 6 GB RAM, 50 GB boot volume and networking in this home region."
}
variable "ad_index" {
  type    = number
  default = 1
}
data "oci_identity_region_subscriptions" "regions" { tenancy_id = var.tenancy_ocid }
data "oci_identity_availability_domains" "zones" { compartment_id = var.tenancy_ocid }
data "oci_core_images" "ubuntu" {
  compartment_id           = var.compartment_ocid
  operating_system         = "Canonical Ubuntu"
  operating_system_version = "24.04"
  shape                    = "VM.Standard.A1.Flex"
  sort_by                  = "TIMECREATED"
  sort_order               = "DESC"
}
resource "oci_core_vcn" "craft" {
  compartment_id = var.compartment_ocid
  display_name   = "buildmates-staging"
  cidr_blocks    = ["10.96.0.0/16"]
  lifecycle {
    prevent_destroy = true
    precondition {
      condition     = var.free_capacity_confirmed && contains([for r in data.oci_identity_region_subscriptions.regions.region_subscriptions : r.region_name if r.is_home_region], var.region)
      error_message = "Check Always Free capacity in the tenancy home region before applying."
    }
  }
}
resource "oci_core_internet_gateway" "outbound" {
  compartment_id = var.compartment_ocid
  vcn_id         = oci_core_vcn.craft.id
  display_name   = "buildmates-staging-gateway"
  enabled        = true
}
resource "oci_core_route_table" "routes" {
  compartment_id = var.compartment_ocid
  vcn_id         = oci_core_vcn.craft.id
  route_rules {
    destination       = "0.0.0.0/0"
    network_entity_id = oci_core_internet_gateway.outbound.id
  }
}
resource "oci_core_security_list" "restricted" {
  compartment_id = var.compartment_ocid
  vcn_id         = oci_core_vcn.craft.id
  display_name   = "buildmates-staging-restricted"
  ingress_security_rules {
    protocol = "6"
    source   = "${var.operator_ipv4}/32"
    tcp_options {
      min = 22
      max = 22
    }
  }
  egress_security_rules {
    protocol    = "all"
    destination = "0.0.0.0/0"
  }
}
resource "oci_core_subnet" "stage" {
  compartment_id    = var.compartment_ocid
  vcn_id            = oci_core_vcn.craft.id
  cidr_block        = "10.96.1.0/24"
  security_list_ids = [oci_core_security_list.restricted.id]
  route_table_id    = oci_core_route_table.routes.id
}
resource "oci_core_instance" "stage" {
  compartment_id      = var.compartment_ocid
  availability_domain = data.oci_identity_availability_domains.zones.availability_domains[var.ad_index - 1].name
  display_name        = "buildmates-craft-staging"
  shape               = "VM.Standard.A1.Flex"
  shape_config {
    ocpus         = 1
    memory_in_gbs = 6
  }
  create_vnic_details {
    subnet_id        = oci_core_subnet.stage.id
    assign_public_ip = true
  }
  source_details {
    source_type             = "image"
    source_id               = data.oci_core_images.ubuntu.images[0].id
    boot_volume_size_in_gbs = 50
    boot_volume_vpus_per_gb = 10
  }
  metadata = {
    ssh_authorized_keys = trimspace(var.ssh_public_key)
    user_data           = filebase64("${path.module}/bootstrap.sh")
  }
  instance_options { are_legacy_imds_endpoints_disabled = true }
  lifecycle {
    prevent_destroy = true
    ignore_changes  = [source_details[0].source_id]
  }
}
output "staging_ip" { value = oci_core_instance.stage.public_ip }
