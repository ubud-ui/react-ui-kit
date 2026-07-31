import { Section } from "../../shared/section";
import { UsageDocs } from "../../shared/usage-docs";
import { WorkflowBoardDemo } from "./workflow-demo";
import { WorkflowBoardDocs } from "./workflow-docs";

export const WorkflowSection = () => (
  <Section
    id="workflow"
    title="Workflow Board"
    description="Board seleksi berbasis rule workflow — kanban drag & drop, grid, list, multi-select, bulk bar floating, dan pagination event-driven."
  >
    <WorkflowBoardDemo />

    {/* Dokumentasi cara pakai — collapsible supaya section tidak penuh;
        isinya accordion per topik, termasuk integrasi server (tanstack
        infinite query, fetch append, refine.dev). */}
    <UsageDocs title="Dokumentasi & cara pakai (lengkap dengan integrasi server)">
      <WorkflowBoardDocs />
    </UsageDocs>
  </Section>
);
