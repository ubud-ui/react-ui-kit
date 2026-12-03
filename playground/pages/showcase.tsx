import { AccordionsSection } from "../widgets/accordion/accordions-section";
import { AppShellSection } from "../widgets/app-shell/app-shell-section";
import { AvatarsSection } from "../widgets/avatar/avatars-section";
import { BadgesSection } from "../widgets/badge/badges-section";
import { ButtonsSection } from "../widgets/button/buttons-section";
import { CarouselsSection } from "../widgets/carousel/carousels-section";
import { ChunkStorageSection } from "../widgets/chunk-storage/chunk-storage-section";
import { ComboboxSection } from "../widgets/combobox/combobox-section";
import { MultiComboboxSection } from "../widgets/multi-combobox/multi-combobox-section";
import { FormsSection } from "../widgets/form/forms-section";
import { GeotaggingSection } from "../widgets/geotagging/geotagging-section";
import { DatesSection } from "../widgets/date-picker/dates-section";
import { DialogsSection } from "../widgets/dialog/dialogs-section";
import { DropdownsSection } from "../widgets/dropdown/dropdowns-section";
import { FeedbackSection } from "../widgets/feedback/feedback-section";
import { InputsSection } from "../widgets/input/inputs-section";
import { SelectionsSection } from "../widgets/selection/selections-section";
import { SheetsSection } from "../widgets/sheet/sheets-section";
import { SidebarSection } from "../widgets/sidebar/sidebar-section";
import { StorageSection } from "../widgets/storage/storage-section";
import { TablesSection } from "../widgets/table/tables-section";
import { ToastsSection } from "../widgets/toast/toasts-section";
import { WorkflowSection } from "../widgets/workflow/workflow-section";

/** Satu halaman berisi semua demo komponen ui-kit, dipakai di playground.
 *  Tiap section hidup di playground/widgets/<komponen>/ masing-masing. */
export const Showcase = () => (
  <div id="top" className="flex flex-col gap-6 px-4 sm:px-6 container mx-auto">
    <div>
      <h1 className="text-2xl font-bold">UI Kit Playground</h1>
      <p className="text-sm text-muted-foreground mt-1">
        Semua komponen react-ui-kit dalam satu halaman — gunakan menu sidebar untuk lompat ke tiap komponen, dan theme switcher di rail kiri
        bawah untuk cek dark mode.
      </p>
    </div>
    <ButtonsSection />
    <BadgesSection />
    <AvatarsSection />
    <InputsSection />
    <SelectionsSection />
    <DatesSection />
    <ComboboxSection />
    <MultiComboboxSection />
    <FormsSection />
    <GeotaggingSection />
    <TablesSection />
    <AccordionsSection />
    <FeedbackSection />
    <CarouselsSection />
    <WorkflowSection />
    <DialogsSection />
    <SheetsSection />
    <DropdownsSection />
    <ToastsSection />
    <StorageSection />
    <ChunkStorageSection />
    <AppShellSection />
    <SidebarSection />
  </div>
);
