import {
  CurrencyInput,
  GeotaggingInput,
  Input,
  InputOTP,
  InputOTPGroup,
  InputOTPSeparator,
  InputOTPSlot,
  Label,
  PasswordInput,
  Textarea,
} from "@/components";
import { useState } from "react";
import { Section } from "../../shared/section";
import { CodeSnippet, UsageDocs } from "../../shared/usage-docs";

export const InputsSection = () => {
  const [currency, setCurrency] = useState<string>("1000000,25");

  const [geoValue, setGeoValue] = useState<{ latitude: number | null; longitude: number | null }>({
    latitude: null,
    longitude: null,
  });
  const [geoAddress, setGeoAddress] = useState("");

  const [osmValue, setOsmValue] = useState<{ latitude: number | null; longitude: number | null }>({
    latitude: null,
    longitude: null,
  });
  const [osmAddress, setOsmAddress] = useState("");

  const [brokenValue, setBrokenValue] = useState<{ latitude: number | null; longitude: number | null }>({
    latitude: null,
    longitude: null,
  });

  return (
    <Section id="inputs" title="Input & Textarea" description="Input, Label, Textarea, PasswordInput, InputOTP, dan CurrencyInput.">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="flex flex-col gap-2">
          <Label htmlFor="demo-input">Nama Lengkap</Label>
          <Input id="demo-input" placeholder="Masukkan nama" />
        </div>
        <div className="flex flex-col gap-2">
          <Label>Nominal (CurrencyInput)</Label>
          <CurrencyInput value={currency} scale={2} onChange={(e) => setCurrency(e.target.value)} />
        </div>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="flex flex-col gap-2">
          <Label htmlFor="demo-password">Password</Label>
          <PasswordInput id="demo-password" placeholder="Masukkan password" />
        </div>
        <div className="flex flex-col gap-2">
          <Label>PasswordInput Disabled</Label>
          <PasswordInput placeholder="Tidak bisa diisi" disabled />
        </div>
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="demo-textarea">Deskripsi</Label>
        <Textarea id="demo-textarea" placeholder="Tulis deskripsi..." />
      </div>
      <div className="flex flex-col gap-2">
        <Label>Kode OTP</Label>
        <InputOTP maxLength={6}>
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
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="flex flex-col gap-2">
          <Label>Input Disabled</Label>
          <Input placeholder="Tidak bisa diisi" disabled />
        </div>
        <div className="flex flex-col gap-2">
          <Label>CurrencyInput Disabled</Label>
          <CurrencyInput value="150000" disabled onChange={() => {}} />
        </div>
      </div>
      <div className="flex flex-col gap-2">
        <Label>Textarea Disabled</Label>
        <Textarea placeholder="Tidak bisa diisi" disabled />
      </div>
      <div className="flex flex-col gap-2">
        <Label>Map Input</Label>
        <GeotaggingInput
          apiKey="AIzaSyC2gvM06GZqsLPdZz9s_Y4dKj0kFAamZpw"
          value={geoValue}
          onChange={(val) => {
            console.log(val, "onchange");
            setGeoValue(val);
          }}
          onAddressChange={(val) => {
            console.log(val, "onAddressChange");
            setGeoAddress(val);
          }}
        />
        {geoAddress && <p className="text-sm text-muted-foreground mt-1">Address: {geoAddress}</p>}
        <p className="text-xs text-muted-foreground mt-1">Value: {JSON.stringify(geoValue)}</p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="flex flex-col gap-2">
          <Label>Map Input — mode OSM (tanpa API key)</Label>
          <GeotaggingInput
            value={osmValue}
            onChange={(val) => {
              console.log(val, "onchange osm");
              setOsmValue(val);
            }}
            onAddressChange={(val) => {
              console.log(val, "onAddressChange osm");
              setOsmAddress(val);
            }}
          />
          {osmAddress && <p className="text-sm text-muted-foreground mt-1">Address: {osmAddress}</p>}
          <p className="text-xs text-muted-foreground mt-1">Value: {JSON.stringify(osmValue)}</p>
        </div>
        <div className="flex flex-col gap-2">
          <Label>Map Input — API key tidak valid (fallback otomatis)</Label>
          <GeotaggingInput
            apiKey="AIzaSyBRNcdwuZKrPyg50YVoIo402-tNA2JOcHw"
            value={brokenValue}
            onChange={(val) => {
              console.log(val, "onchange broken");
              setBrokenValue(val);
            }}
            onAddressChange={(val) => console.log(val, "onAddressChange broken")}
            enableOsmFallback
          />
          <p className="text-xs text-muted-foreground mt-1">Value: {JSON.stringify(brokenValue)}</p>
        </div>
      </div>
      <UsageDocs>
        <CodeSnippet
          title="Input, Label & Textarea"
          code={`
import { Input, Label, Textarea } from "@ubud-ui/react-ui-kit";

<div className="flex flex-col gap-2">
  <Label htmlFor="name">Nama Lengkap</Label>
  <Input id="name" placeholder="Masukkan nama" value={name} onChange={(e) => setName(e.target.value)} />
</div>

<Textarea placeholder="Tulis deskripsi..." rows={4} />
`}
        />
        <CodeSnippet
          title="PasswordInput"
          code={`
import { PasswordInput } from "@ubud-ui/react-ui-kit";

// Toggle show/hide bawaan; forwardRef ke <input> — langsung
// kompatibel dengan react-hook-form ({...field}) dan FormControl
<PasswordInput placeholder="Masukkan password" value={password} onChange={(e) => setPassword(e.target.value)} />
`}
        />
        <CodeSnippet
          title="CurrencyInput"
          code={`
import { CurrencyInput } from "@ubud-ui/react-ui-kit";

// Format otomatis ribuan (locale id) — value tetap string mentah
// scale = jumlah digit desimal (pisahkan dengan koma)
const [amount, setAmount] = useState("1000000,25");

<CurrencyInput value={amount} scale={2} onChange={(e) => setAmount(e.target.value)} />
`}
        />
        <CodeSnippet
          title="InputOTP"
          code={`
import { InputOTP, InputOTPGroup, InputOTPSeparator, InputOTPSlot } from "@ubud-ui/react-ui-kit";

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
`}
        />
        <CodeSnippet
          title="Geotagging (Google Maps → OSM → manual)"
          code={`
import { GeotaggingInput } from "@ubud-ui/react-ui-kit";

// Rantai fallback otomatis:
// 1. Google Maps  -> dipakai bila apiKey terisi dan API-nya sehat
// 2. OSM gratis   -> MapLibre + OpenFreeMap + Photon (tanpa key), aktif saat
//                    key kosong ATAU Google gagal (invalid key / billing / script error)
// 3. Input manual -> saat OSM ikut gagal, atau kapan pun lewat toggle
<div className="flex flex-col gap-2">
  <Label>Map Input</Label>
  <GeotaggingInput
    apiKey="*****"
    value={geoValue}
    onChange={(val) => console.log(val, "onchange")}
    onAddressChange={(val) => console.log(val, "onAddressChange")}
    // opsi fallback / toggle (semuanya default true):
    enableOsmFallback
    allowManualInput
    manualInputToggleLabel="Isi koordinat manual"
    // tampilan peta OSM:
    osmStyle="liberty"
  />
</div>

// Tanpa apiKey sama sekali -> langsung mode OSM, Google Maps tidak ikut dimuat
<GeotaggingInput value={geoValue} onChange={(val) => setGeoValue(val)} />
`}
        />
      </UsageDocs>
    </Section>
  );
};
