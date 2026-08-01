import {
  BigRadio,
  Checkbox,
  Label,
  RadioGroup,
  RadioGroupItem,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Slider,
  Switch,
  Toggle,
  ToggleGroup,
  ToggleGroupItem,
} from "@/components";
import { useState } from "react";
import { Row, Section } from "../../shared/section";
import { CodeSnippet, UsageDocs } from "../../shared/usage-docs";

export const SelectionsSection = () => {
  const [sliderValue, setSliderValue] = useState<number[]>([25, 75]);
  const [workdays, setWorkdays] = useState("5");

  return (
    <Section id="selections" title="Select & Kontrol" description="Select, Checkbox, RadioGroup, Switch, Slider, Toggle.">
      <div className="grid gap-4 sm:grid-cols-2">
        <Select>
          <SelectTrigger>
            <SelectValue placeholder="Pilih status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="active">Aktif</SelectItem>
            <SelectItem value="inactive">Nonaktif</SelectItem>
            <SelectItem value="draft">Draft</SelectItem>
          </SelectContent>
        </Select>
        <RadioGroup defaultValue="a" className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <RadioGroupItem value="a" id="radio-a" />
            <Label htmlFor="radio-a">Opsi A</Label>
          </div>
          <div className="flex items-center gap-2">
            <RadioGroupItem value="b" id="radio-b" />
            <Label htmlFor="radio-b">Opsi B</Label>
          </div>
        </RadioGroup>
      </div>
      <Row>
        <div className="flex items-center gap-2">
          <Checkbox id="demo-check" defaultChecked />
          <Label htmlFor="demo-check">Setuju syarat & ketentuan</Label>
        </div>
        <div className="flex items-center gap-2">
          <Switch id="demo-switch" />
          <Label htmlFor="demo-switch">Notifikasi email</Label>
        </div>
        <Toggle aria-label="Bold">B</Toggle>
        <ToggleGroup type="single" defaultValue="center">
          <ToggleGroupItem value="left">Kiri</ToggleGroupItem>
          <ToggleGroupItem value="center">Tengah</ToggleGroupItem>
          <ToggleGroupItem value="right">Kanan</ToggleGroupItem>
        </ToggleGroup>
      </Row>
      <div>
        <Label>
          Slider: {sliderValue[0]} - {sliderValue[1]}
        </Label>
        <Slider value={sliderValue} min={0} max={100} onValueChange={setSliderValue} className="mt-2" />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <Label>Slider tunggal</Label>
          <Slider defaultValue={[40]} min={0} max={100} className="mt-2" />
        </div>
        <div>
          <Label>Slider disabled</Label>
          <Slider defaultValue={[60]} min={0} max={100} disabled className="mt-2" />
        </div>
      </div>
      <div>
        <Label>BigRadio — card-style radio</Label>
        <BigRadio
          className="mt-2"
          value={workdays}
          onChange={setWorkdays}
          options={[
            { value: "5", label: "5 working days", description: "2 days off per week" },
            { value: "6", label: "6 working days", description: "1 day off per week" },
          ]}
        />
      </div>
      <UsageDocs>
        <CodeSnippet
          title="Select"
          code={`
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@ubud-ui/react-ui-kit";

<Select value={status} onValueChange={setStatus}>
  <SelectTrigger>
    <SelectValue placeholder="Pilih status" />
  </SelectTrigger>
  <SelectContent>
    <SelectItem value="active">Aktif</SelectItem>
    <SelectItem value="inactive">Nonaktif</SelectItem>
  </SelectContent>
</Select>
`}
        />
        <CodeSnippet
          title="Checkbox, RadioGroup & Switch"
          code={`
import { Checkbox, Label, RadioGroup, RadioGroupItem, Switch } from "@ubud-ui/react-ui-kit";

// Selalu pasangkan dengan Label + htmlFor agar area klik lebih luas
<div className="flex items-center gap-2">
  <Checkbox id="agree" checked={agreed} onCheckedChange={(v) => setAgreed(v === true)} />
  <Label htmlFor="agree">Setuju syarat & ketentuan</Label>
</div>

<RadioGroup value={option} onValueChange={setOption}>
  <div className="flex items-center gap-2">
    <RadioGroupItem value="a" id="opt-a" />
    <Label htmlFor="opt-a">Opsi A</Label>
  </div>
</RadioGroup>

<Switch id="notif" checked={enabled} onCheckedChange={setEnabled} />
`}
        />
        <CodeSnippet
          title="Slider, Toggle & ToggleGroup"
          code={`
import { Slider, Toggle, ToggleGroup, ToggleGroupItem } from "@ubud-ui/react-ui-kit";

// Slider value selalu array — isi 2 angka untuk mode range
<Slider value={[min, max]} min={0} max={100} onValueChange={([lo, hi]) => setRange(lo, hi)} />

<Toggle pressed={bold} onPressedChange={setBold} aria-label="Bold">B</Toggle>

<ToggleGroup type="single" value={align} onValueChange={setAlign}>
  <ToggleGroupItem value="left">Kiri</ToggleGroupItem>
  <ToggleGroupItem value="center">Tengah</ToggleGroupItem>
</ToggleGroup>
`}
        />
        <CodeSnippet
          title="BigRadio (card-style radio)"
          code={`
import { BigRadio } from "@ubud-ui/react-ui-kit";

const [value, setValue] = useState("5");

<BigRadio
  value={value}
  onChange={setValue}
  columns={2}   // 1 | 2 | 3 | 4 — responsive grid
  options={[
    { value: "5", label: "5 working days", description: "2 days off per week" },
    { value: "6", label: "6 working days", description: "1 day off per week" },
    { value: "7", label: "7 working days", description: "No days off", disabled: true },
  ]}
/>
`}
        />
      </UsageDocs>
    </Section>
  );
};
