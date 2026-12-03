# Input & Textarea

Basic text fields: `Input`, `Label`, `Textarea`, plus the specialized `PasswordInput`, `CurrencyInput`, and `InputOTP`.

## Import

```tsx
import {
  CurrencyInput,
  Input,
  InputOTP,
  InputOTPGroup,
  InputOTPSeparator,
  InputOTPSlot,
  Label,
  PasswordInput,
  Textarea,
  GeotaggingInput,
} from "@ubud-ui/react-ui-kit";
```

## Input, Label & Textarea

Always pair `Label` with `htmlFor` + `id`:

```tsx
<div className="flex flex-col gap-2">
  <Label htmlFor="name">Full Name</Label>
  <Input id="name" placeholder="Enter your name" value={name} onChange={(e) => setName(e.target.value)} />
</div>

<Textarea placeholder="Write a description..." rows={4} />

// Disabled works for all of them
<Input placeholder="Cannot be filled" disabled />
```

## PasswordInput

A password input with a built-in show/hide toggle (eye icon on the right):

```tsx
<div className="flex flex-col gap-2">
  <Label htmlFor="password">Password</Label>
  <PasswordInput id="password" placeholder="Enter your password" value={password} onChange={(e) => setPassword(e.target.value)} />
</div>
```

- `forwardRef` to `<input>` — directly compatible with react-hook-form (`{...field}` inside `FormControl`, see [Form Standard](./form.md)).
- Accepts every `<input>` prop except `type` (managed internally: `password` ⟷ `text`).
- `containerClassName` styles the outer wrapper; `className` is still forwarded to the input itself.
- `disabled` also disables the toggle button.

## CurrencyInput

Automatic thousands-separator formatting (Indonesian locale). `value` stays a raw string (e.g. `"1000000,25"`), `scale` = number of decimal digits (separated by a comma):

```tsx
const [amount, setAmount] = useState("1000000,25");

<CurrencyInput value={amount} scale={2} onChange={(e) => setAmount(e.target.value)} />;
```

> Keep `value` as a **string** — convert it to a number only when submitting to the server.

## InputOTP

```tsx
<InputOTP maxLength={6} value={otp} onChange={setOtp}>
  <InputOTPGroup>
    <InputOTPSlot index={0} />
    <InputOTPSlot index={1} />
    <InputOTPSlot index={2} />
  </InputOTPGroup>
  <InputOTPSeparator />
  <InputOTPGroup>
    <InputOTPSlot index={3} />
    <InputOTPSlot index={4} />
    <InputOTPSlot index={5} />
  </InputOTPGroup>
</InputOTP>
```

The number of `InputOTPSlot`s (and their `index`) must match `maxLength`.

## GeotaggingInput

Point picker with an automatic fallback chain — Google Maps first, free OSM second, manual coordinate entry last:

1. **Google Maps** — used when `apiKey` is filled and the Maps API is healthy.
2. **OSM (free)** — MapLibre GL JS + OpenFreeMap vector tiles + Photon geocoder, no API key and no quota. Kicked in automatically when `apiKey` is empty, **or** when Google fails for any reason (script blocked, invalid key, unauthorized domain, billing not enabled, `gm_authFailure`, runtime init error).
3. **Manual lat/lng inputs** — used when OSM also fails (no WebGL, unreachable CDN, style not loading). Also always reachable by the user through the toggle below the map.

```tsx
<div className="flex flex-col gap-2">
  <Label>Map Input</Label>
  <GeotaggingInput
    apiKey="*****"
    value={geoValue}
    onChange={(val) => {
      console.log(val, "onchange");
    }}
    onAddressChange={(val) => {
      console.log(val, "onAddressChange");
    }}
  />
</div>
```

Leaving `apiKey` out skips Google Maps entirely (no script is downloaded) and renders the free OSM map straight away:

```tsx
<GeotaggingInput value={geoValue} onChange={setGeoValue} onAddressChange={setAddress} />
```

| Prop                     | Type                                                      | Default                  | Description                                                                                                |
| ------------------------ | --------------------------------------------------------- | ------------------------ | ---------------------------------------------------------------------------------------------------------- |
| `apiKey`                 | `string`                                                  | —                        | Google Maps API key. Optional — empty means OSM mode.                                                      |
| `value`                  | `{ latitude: number \| null; longitude: number \| null }` | —                        | Controlled coordinates. Omit it to let the component keep its own state.                                   |
| `onChange`               | `(value) => void`                                         | —                        | Fires whenever coordinates change (map click, pin drag, search pick, manual typing).                       |
| `onAddressChange`        | `(address: string) => void`                               | —                        | Fires with the formatted address (Google Geocoder in Maps mode, Photon in OSM mode).                       |
| `enableOsmFallback`      | `boolean`                                                 | `true`                   | Allow falling back to the free OSM map. Set `false` to go straight from a Google failure to manual inputs. |
| `allowManualInput`       | `boolean`                                                 | `true`                   | Show the toggle button that swaps the map for the manual lat/lng form.                                     |
| `manualInputToggleLabel` | `string`                                                  | `"Isi koordinat manual"` | Label of the toggle button.                                                                                |
| `osmStyle`               | `"liberty" \| "positron" \| "fiord"`                      | `"liberty"`              | OpenFreeMap style used in OSM mode.                                                                        |
| `osmStyleUrl`            | `string`                                                  | —                        | Full MapLibre style URL, for self-hosted tiles. Overrides `osmStyle`.                                      |
| `mapHeight`              | `number`                                                  | `300`                    | Map height in pixels.                                                                                      |
| `placeholder`            | `string`                                                  | `"Cari lokasi..."`       | Search field placeholder.                                                                                  |
| `defaultZoom`            | `number`                                                  | `13`                     | Initial zoom (`15` in OSM mode once a point exists).                                                       |
| `defaultCenter`          | `{ lat: number; lng: number }`                            | Jakarta                  | Viewport when no coordinates are set yet.                                                                  |
| `disabled`               | `boolean`                                                 | `false`                  | Disables the whole component.                                                                              |

> The free mode loads MapLibre GL JS (~90 kB gzipped) and its CSS from jsDelivr on demand, so the ui-kit bundle stays untouched for consumers who only use Google Maps. Both maps are clamped to the Indonesia viewport, and OpenStreetMap/OpenFreeMap attribution is kept (licence requirement).

### How Google failures are detected

Google can look "fine" while being unusable, so three signals are watched:

| Signal                                                                             | Catches                                                                                  |
| ---------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------- |
| `script.onerror`                                                                   | Maps JS API blocked (CSP, offline, ad blocker)                                           |
| `window.gm_authFailure` + a Geocoder probe (`REQUEST_DENIED` / `OVER_QUERY_LIMIT`) | invalid key, unauthorized domain, billing not enabled                                    |
| `tilesloaded` watchdog (8 s)                                                       | daily quota exhausted / project disabled — Google never calls `gm_authFailure` for these |

Two behaviours worth knowing:

- **The failure is remembered for the whole page session, per API key.** `gm_authFailure` fires only _once_ per script load, so the state is kept at module level and attributed to the key of the Maps script actually present in the DOM (the prop `apiKey` is only a fallback). Without that, a component mounted later (wizard `prev`/`next`, a dialog reopened) would see the cached script, create a new Google map, and stay stuck on a blank grey map because Google never reports the failure again. Keys that were never loaded are not affected.
- **A map layer that has been mounted is hidden, never unmounted**, when another mode takes over. Google's internals keep referencing the map container and the SearchBox input from async promises; removing that DOM mid-flight throws `Failed to execute 'observe' on 'IntersectionObserver': parameter 1 is not of type 'Element'` inside the Maps bundle. Hidden layers are also why switching back from the manual form is instant.
