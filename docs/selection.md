# Select & Selection Controls

Selection form controls: `Select`, `Checkbox`, `RadioGroup`, `Switch`, `Slider`, `Toggle`, `ToggleGroup`.

## Import

```tsx
import {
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
} from "@ubud-ui/react-ui-kit";
```

## Select

```tsx
<Select value={status} onValueChange={setStatus}>
  <SelectTrigger>
    <SelectValue placeholder="Select status" />
  </SelectTrigger>
  <SelectContent>
    <SelectItem value="active">Active</SelectItem>
    <SelectItem value="inactive">Inactive</SelectItem>
  </SelectContent>
</Select>
```

> Select fits short & static option lists. For many options / server-side search, use [Combobox](./combobox.md).

## Checkbox, RadioGroup & Switch

Always pair them with a `Label` + `htmlFor` so the clickable area is larger:

```tsx
<div className="flex items-center gap-2">
  <Checkbox id="agree" checked={agreed} onCheckedChange={(v) => setAgreed(v === true)} />
  <Label htmlFor="agree">I agree to the terms & conditions</Label>
</div>

<RadioGroup value={option} onValueChange={setOption}>
  <div className="flex items-center gap-2">
    <RadioGroupItem value="a" id="opt-a" />
    <Label htmlFor="opt-a">Option A</Label>
  </div>
</RadioGroup>

<Switch id="notif" checked={enabled} onCheckedChange={setEnabled} />
```

Note: the Checkbox `onCheckedChange` receives `boolean | "indeterminate"` — compare with `=== true` when your state is a plain boolean.

## Slider, Toggle & ToggleGroup

`Slider` always takes an **array** — pass 2 numbers for range mode:

```tsx
<Slider value={[value]} min={0} max={100} onValueChange={([v]) => setValue(v)} />
<Slider value={[min, max]} min={0} max={100} onValueChange={([lo, hi]) => setRange(lo, hi)} />

<Toggle pressed={bold} onPressedChange={setBold} aria-label="Bold">B</Toggle>

<ToggleGroup type="single" value={align} onValueChange={setAlign}>
  <ToggleGroupItem value="left">Left</ToggleGroupItem>
  <ToggleGroupItem value="center">Center</ToggleGroupItem>
</ToggleGroup>
```

`ToggleGroup type="multiple"` allows several items to be active at once (value becomes a `string[]`).
