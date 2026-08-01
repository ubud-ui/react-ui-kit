import { MultiCombobox, type ComboboxOption } from "@/components";
import { useState } from "react";
import { Section } from "../../shared/section";
import { CodeSnippet, UsageDocs } from "../../shared/usage-docs";

const SKILL_OPTIONS: ComboboxOption[] = [
  { value: "react", label: "React" },
  { value: "vue", label: "Vue" },
  { value: "angular", label: "Angular" },
  { value: "svelte", label: "Svelte" },
  { value: "solid", label: "SolidJS" },
  { value: "next", label: "Next.js" },
];

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const MultiComboboxSection = () => {
  // 1. Basic multi-select from a fixed option list.
  const [skills, setSkills] = useState<ComboboxOption[]>([SKILL_OPTIONS[0]]);

  // 2. Select from options OR create a new one from the typed keyword.
  const [tags, setTags] = useState<ComboboxOption[]>([]);

  // 3. Pure free-typing (email contacts): type + Enter/Tab to add.
  const [emails, setEmails] = useState<ComboboxOption[]>([]);

  return (
    <Section
      id="multi-combobox"
      title="Multi Combobox"
      description="Multi-select dengan chips: pilih dari opsi, buat opsi baru dari ketikan, atau mode free-input (contoh: email). Navigasi keyboard: ↑ ↓ untuk pindah opsi, Enter untuk memilih, Tab/Enter untuk menambah di mode free-input."
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="flex flex-col gap-1.5">
          <span className="text-sm font-medium">Select from options</span>
          <MultiCombobox
            options={SKILL_OPTIONS}
            initialValue={skills}
            onChange={setSkills}
            placeholder="Select skills..."
            searchPlaceholder="Search skills..."
            maxSelections={4}
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <span className="text-sm font-medium">Select or create new</span>
          <MultiCombobox
            options={SKILL_OPTIONS}
            initialValue={tags}
            onChange={setTags}
            customableSearch
            customableSearchPlaceholder="Add tag"
            placeholder="Select or type a tag..."
            searchPlaceholder="Type to search or create..."
          />
        </div>

        <div className="flex flex-col gap-1.5 sm:col-span-2">
          <span className="text-sm font-medium">Free input — email contacts (Enter / Tab / comma to add, paste multiple supported)</span>
          <MultiCombobox
            options={[]}
            freeInput
            validate={(value) => EMAIL_REGEX.test(value)}
            initialValue={emails}
            onChange={setEmails}
            placeholder="Type an email then press Enter..."
          />
        </div>
      </div>

      <UsageDocs>
        <CodeSnippet
          title="Basic multi-select"
          code={`
import { MultiCombobox } from "@ubud-ui/react-ui-kit";

// options & value: { value: string; label: string }[]
const [selected, setSelected] = useState(options.slice(0, 1));

<MultiCombobox
  options={options}
  initialValue={selected}
  onChange={(values) => setSelected(values)}
  placeholder="Select skills..."
  searchable              // search input inside the dropdown (default: true)
  maxSelections={4}       // optional limit
/>
`}
        />
        <CodeSnippet
          title="Select or create from typed keyword"
          code={`
<MultiCombobox
  options={options}
  initialValue={tags}
  onChange={(values) => setTags(values)}
  customableSearch                          // shows 'Add "keyword"' row
  customableSearchPlaceholder="Add tag"
  onSearch={(keyword) => refetch(keyword)}  // optional server-side search
/>
`}
        />
        <CodeSnippet
          title="Free input mode (e.g. email contacts)"
          code={`
const EMAIL_REGEX = /^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/;

<MultiCombobox
  options={[]}
  freeInput                                  // tag-input style, no dropdown
  validate={(value) => EMAIL_REGEX.test(value)}
  initialValue={emails}
  onChange={(values) => setEmails(values)}
  placeholder="Type an email then press Enter..."
/>

// UX: Enter / Tab / comma adds the typed value, Backspace removes the
// last chip, and pasting "a@mail.com, b@mail.com" adds both at once.
`}
        />
      </UsageDocs>
    </Section>
  );
};
