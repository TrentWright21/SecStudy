/** The Day 47 exercise's vendor registry for a fictional company. Every vendor, date and figure is invented. */
import type { Vendor } from "./registry";

export const TODAY = "2026-12";

export const VENDORS: Vendor[] = [
  { id: "V-01", name: "Stratus Hosting", service: "Cloud hosting", tier: "critical", data: "confidential", lastAssessed: "2026-05", attestationTo: "2027-03", rightToAudit: true, monthlyAvailability: [99.99, 99.97, 100, 99.95, 99.98, 100], slaTarget: 99.9, region: "home" },
  { id: "V-02", name: "Ledgerline Payroll", service: "Payroll bureau", tier: "critical", data: "confidential", lastAssessed: "2025-02", attestationTo: "2027-01", rightToAudit: true, monthlyAvailability: [99.9, 99.8, 99.9, 100, 99.7, 99.9], slaTarget: 99.5, region: "home" },
  { id: "V-03", name: "Brightmail", service: "Email marketing", tier: "important", data: "confidential", lastAssessed: "2026-02", attestationTo: "2026-06", rightToAudit: true, monthlyAvailability: [99.6, 99.9, 99.8, 99.7, 99.9, 99.8], slaTarget: 99.5, region: "home" },
  { id: "V-04", name: "Fennel IT Services", service: "Managed IT support", tier: "critical", data: "confidential", lastAssessed: "2026-08", attestationTo: "2027-06", rightToAudit: false, monthlyAvailability: [100, 100, 99.9, 100, 100, 99.9], slaTarget: 99.5, region: "home" },
  { id: "V-05", name: "Northlink Telecom", service: "Internet access", tier: "critical", data: "none", lastAssessed: "2026-03", rightToAudit: true, monthlyAvailability: [99.2, 99.95, 98.7, 99.4, 99.93, 99.1], slaTarget: 99.9, region: "home" },
  { id: "V-06", name: "Inkwell Supplies", service: "Stationery", tier: "low", data: "none", rightToAudit: false, region: "home" },
  { id: "V-07", name: "Vaultkeep Backup", service: "Offsite backup", tier: "critical", data: "confidential", lastAssessed: "2026-09", attestationTo: "2027-04", rightToAudit: true, monthlyAvailability: [100, 99.99, 100, 100, 99.98, 100], slaTarget: 99.9, region: "abroad" },
  { id: "V-08", name: "Tallybook", service: "Accounting software", tier: "important", data: "confidential", lastAssessed: "2025-03", attestationTo: "2027-02", rightToAudit: true, monthlyAvailability: [99.9, 99.4, 99.8, 99.9, 99.7, 99.9], slaTarget: 99.5, region: "home" },
  { id: "V-09", name: "Paystream", service: "Card payments", tier: "critical", data: "confidential", attestationTo: "2027-05", rightToAudit: true, monthlyAvailability: [99.99, 100, 99.98, 99.99, 100, 99.97], slaTarget: 99.95, region: "home" },
  { id: "V-10", name: "Pixel and Pine", service: "Website design", tier: "important", data: "internal", lastAssessed: "2026-06", rightToAudit: false, region: "home" },
  { id: "V-11", name: "Rosterly", service: "HR records", tier: "important", data: "confidential", lastAssessed: "2026-04", rightToAudit: false, monthlyAvailability: [99.8, 99.9, 99.7, 99.9, 99.9, 99.6], slaTarget: 99.5, region: "home" },
];
