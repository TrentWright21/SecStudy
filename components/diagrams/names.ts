/**
 * Names of interactive diagram components that lessons may reference.
 * Kept separate from the React registry so the content validator (Node) can
 * import it without pulling in React.
 */
export const DIAGRAM_NAMES = ["CiaTriadClassifier", "AaaFlow", "ControlGrid", "ChangeSequence", "EncryptionDemo", "HashSignatureDemo", "CertChain", "TlsHandshake", "ThreatActorProfiler", "CvssBuilder", "InboxTriage", "AttackSurfaceMap", "FacilityWalk", "PipelineReview", "AiIncidentClassifier", "EndpointLogHunt", "PacketCaptureLab", "AuthFailureLab", "SharedResponsibility", "ArchitecturePicker", "SegmentationLab", "ZeroTrustSimulator", "DataLabeler", "DataTransformer", "DrStrategyLab", "RecoveryTimeline", "ServerHardeningLab", "FirewallRulesLab", "EmailAuthTracer", "ScanReviewLab", "PriorityLab", "SiemAlertLab", "FederationFlowExplorer", "AccessControlLab", "AutomationGuardrailsLab", "IncidentLifecycleWalkthrough", "RansomwareDecisionLab", "InvestigationTimelineLab", "GovernanceHierarchySorter", "RiskTreatmentLab", "ThirdPartyRiskLab", "PrivacyRequestTriage", "IntrusionModelsLab", "AwarenessProgramLab", "PacketJourney"] as const;
export type DiagramName = (typeof DIAGRAM_NAMES)[number];
