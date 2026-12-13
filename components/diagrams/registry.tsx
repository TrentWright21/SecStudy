"use client";
import type { ComponentType } from "react";
import type { DiagramName } from "./names";
import { CiaTriadClassifier } from "./cia-triad-classifier";
import { AaaFlow } from "./aaa-flow";
import { ControlGrid } from "./control-grid";
import { AiIncidentClassifier, ChangeSequence, FacilityWalk, ThreatActorProfiler, TlsHandshake } from "./exercises";
import { CvssBuilder } from "./cvss-builder";
import { InboxTriage } from "./inbox-triage";
import { AttackSurfaceMap } from "./attack-surface-map";
import { PipelineReview } from "./pipeline-review";
import { EndpointLogHunt } from "./endpoint-log-hunt";
import { PacketCaptureLab } from "./packet-capture-lab";
import { AuthFailureLab } from "./auth-failure-lab";
import { SharedResponsibility } from "./shared-responsibility";
import { ArchitecturePicker } from "./architecture-picker";
import { SegmentationLab } from "./segmentation-lab";
import { ZeroTrustSimulator } from "./zero-trust-simulator";
import { DataLabeler } from "./data-labeler";
import { DataTransformer } from "./data-transformer";
import { DrStrategyLab } from "./dr-strategy-lab";
import { RecoveryTimeline } from "./recovery-timeline";
import { ServerHardeningLab } from "./server-hardening-lab";
import { FirewallRulesLab } from "./firewall-rules-lab";
import { EmailAuthTracer } from "./email-auth-tracer";
import { ScanReviewLab } from "./scan-review-lab";
import { PriorityLab } from "./priority-lab";
import { SiemAlertLab } from "./siem-alert-lab";
import { FederationFlowExplorer } from "./federation-flow-explorer";
import { AccessControlLab } from "./access-control-lab";
import { AutomationGuardrailsLab } from "./automation-guardrails-lab";
import { IncidentLifecycleWalkthrough } from "./incident-lifecycle-walkthrough";
import { RansomwareDecisionLab } from "./ransomware-decision-lab";
import { InvestigationTimelineLab } from "./investigation-timeline-lab";
import { GovernanceHierarchySorter } from "./governance-hierarchy-sorter";
import { RiskTreatmentLab } from "./risk-treatment-lab";
import { ThirdPartyRiskLab } from "./third-party-risk-lab";
import { PrivacyRequestTriage } from "./privacy-request-triage";
import { IntrusionModelsLab } from "./intrusion-models-lab";
import { AwarenessProgramLab } from "./awareness-program-lab";
import { PacketJourney } from "./packet-journey";
import { EncryptionDemo } from "./encryption-demo";
import { HashSignatureDemo } from "./hash-signature-demo";
import { CertChain } from "./cert-chain";

/** Maps lesson `visuals[].component` names to interactive components. */
export const DIAGRAMS: Record<DiagramName, ComponentType> = {
  CiaTriadClassifier,
  AaaFlow,
  ControlGrid,
  ChangeSequence,
  EncryptionDemo,
  HashSignatureDemo,
  CertChain,
  TlsHandshake,
  ThreatActorProfiler,
  CvssBuilder,
  InboxTriage,
  AttackSurfaceMap,
  FacilityWalk,
  PipelineReview,
  AiIncidentClassifier,
  EndpointLogHunt,
  PacketCaptureLab,
  AuthFailureLab,
  SharedResponsibility,
  ArchitecturePicker,
  SegmentationLab,
  ZeroTrustSimulator,
  DataLabeler,
  DataTransformer,
  DrStrategyLab,
  RecoveryTimeline,
  ServerHardeningLab,
  FirewallRulesLab,
  EmailAuthTracer,
  ScanReviewLab,
  PriorityLab,
  SiemAlertLab,
  FederationFlowExplorer,
  AccessControlLab,
  AutomationGuardrailsLab,
  IncidentLifecycleWalkthrough,
  RansomwareDecisionLab,
  InvestigationTimelineLab,
  GovernanceHierarchySorter,
  RiskTreatmentLab,
  ThirdPartyRiskLab,
  PrivacyRequestTriage,
  IntrusionModelsLab,
  AwarenessProgramLab,
  PacketJourney,
};

export function Diagram({ name }: { name: string }) {
  const C = DIAGRAMS[name as DiagramName];
  if (!C) return <p className="text-sm text-danger">Unknown diagram: {name}</p>;
  return <C />;
}
