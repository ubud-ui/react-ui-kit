import { Combobox } from "@/components";
import { ChevronUpDownIcon, MagnifyingGlassIcon } from "@heroicons/react/24/outline";
import { useState } from "react";
import { Section } from "../../shared/section";
import { CodeSnippet, UsageDocs } from "../../shared/usage-docs";

export const ComboboxSection = () => {
  const searchOptionsData = [
    { value: "3892893", label: "Testing" },
    { value: "83928392", label: "Testing 1" },
  ];
  const [searchOptionValue, setSearchOptionValue] = useState<{ value: string; label: string } | null>(searchOptionsData[1]);
  const [searchOptions, setSearchOptions] = useState(searchOptionsData);

  return (
    <Section id="combobox" title="Combobox" description="Combobox searchable + clearable dengan custom search.">
      <div className="max-w-sm">
        <Combobox
          initialValue={searchOptionValue}
          onChange={(val: any) => setSearchOptionValue(val)}
          onClear={() => setSearchOptionValue(null)}
          options={searchOptions}
          searchable
          clearable
          customableSearch
          customableSearchPlaceholder="Cari "
          onSearch={(keyword: string) =>
            setSearchOptions(searchOptionsData.filter((it) => it.label.toLowerCase().includes(keyword.toLowerCase())))
          }
          prependIcon={<MagnifyingGlassIcon className="size-5 min-w-5" />}
          appendIcon={<ChevronUpDownIcon className="size-5 min-w-5" />}
        />
      </div>
      <UsageDocs>
        <CodeSnippet
          code={`
import { Combobox } from "@ubud-ui/react-ui-kit";

// options: { value: string; label: string }[]
const [selected, setSelected] = useState<{ value: string; label: string } | null>(null);
const [options, setOptions] = useState(allOptions);

<Combobox
  initialValue={selected}
  options={options}
  onChange={(val) => setSelected(val)}
  onClear={() => setSelected(null)}          // clearable → tombol X
  searchable
  clearable
  customableSearch                            // search dikontrol sendiri (server-side)
  onSearch={(keyword) => refetch(keyword)}    // debounce/fetch di sisi aplikasi
/>
`}
        />
      </UsageDocs>
    </Section>
  );
};
